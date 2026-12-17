#!/usr/bin/env python3
"""새 번역서 자동 감지·등록 스크립트 (GitHub Actions에서 실행).

예스24 Open API에서 '이연승'을 최신순으로 검색해, 저자 표기가
'○○ 저/이연승 역'인 책을 books.js와 비교합니다.

  확실한 신간  -> books.js에 바로 추가 (Actions가 main에 커밋)
  애매한 후보  -> auto_candidates.json에 기록 (Actions가 책마다 PR 생성)

사용법:
  python tools/auto_register.py scan            # 검색 + 확실한 책 반영 + 후보 기록
  python tools/auto_register.py add <ISBN13>    # 후보 1권을 books.js에 추가 (PR 브랜치용)
  python tools/auto_register.py ignore <ISBN13> ...  # 거절된 책을 다시 제안하지 않도록 기록

환경 변수: YES24_API_KEY (필수. 없으면 같은 폴더의 YES24_API_KEY.txt를 읽음)
          YES24_FIXTURE (테스트용: 예스24 응답 JSON 파일 경로)
"""
import datetime as dt
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BOOKS = ROOT / 'books.js'
COVERS = ROOT / 'covers'
TOOLS = ROOT / 'tools'
KNOWN = TOOLS / 'known_isbns.txt'      # 첫 실행 때 만든 기준 목록 + 처리된 ISBN
IGNORE = TOOLS / 'ignore_isbns.txt'    # PR을 닫아(거절해) 다시 제안하지 않을 ISBN
CANDIDATES = ROOT / 'auto_candidates.json'   # 커밋하지 않는 작업 파일
SUMMARY = ROOT / 'auto_summary.md'           # 커밋하지 않는 작업 파일
REPORT = ROOT / 'BOOK_SYNC_REPORT.md'        # 첫 실행 점검 보고서

TRANSLATOR = '이연승'
RECENT_DAYS = 365   # 이보다 오래된 '새' 책은 확실하다고 보지 않음
KST = dt.timezone(dt.timedelta(hours=9))
TODAY = dt.datetime.now(KST).date()
UA = {'User-Agent': 'nazoyaku-auto-register/1.0 (+https://nazoyaku.com)'}


# ---------- books.js 읽기/쓰기 (기존 BOOK_UPDATE.py와 같은 형식 유지) ----------
def load_books():
    raw = BOOKS.read_bytes().decode('utf-8')   # 줄바꿈(CRLF) 그대로 보존
    m = re.search(r'const\s+books\s*=\s*(\[.*\])\s*;', raw, re.S)
    if not m:
        raise SystemExit('books.js에서 도서 목록을 찾지 못했습니다.')
    return raw, m, json.loads(m.group(1))


def save_books(raw, m, books):
    body = json.dumps(books, ensure_ascii=False, indent=2)
    if '\r\n' in raw:
        body = body.replace('\n', '\r\n')
    new = raw[:m.start(1)] + body + raw[m.end(1):]
    BOOKS.write_bytes(new.encode('utf-8'))


def read_set(path):
    if not path.exists():
        return set()
    return {l.strip() for l in path.read_text(encoding='utf-8').splitlines()
            if l.strip() and not l.startswith('#')}


def write_set(path, values, header):
    path.write_text(header + '\n' + '\n'.join(sorted(values)) + '\n', encoding='utf-8')


def norm(s):
    s = str(s or '').lower()
    s = re.sub(r'\(.*?\)|\[.*?\]', '', s)
    return re.sub(r'[\s\W_]+', '', s)


# ---------- 예스24 API ----------
def api_key():
    key = os.environ.get('YES24_API_KEY', '').strip()
    if not key and (ROOT / 'YES24_API_KEY.txt').exists():
        key = (ROOT / 'YES24_API_KEY.txt').read_text(encoding='utf-8-sig').strip()
    if not key:
        raise SystemExit('YES24_API_KEY가 설정되지 않았습니다. (GitHub > Settings > Secrets)')
    return key


def yes24_items():
    fixture = os.environ.get('YES24_FIXTURE')
    if fixture:
        data = json.loads(Path(fixture).read_text(encoding='utf-8'))
        data = data.get('search_recent', data)
        return data['data']['items']
    key = api_key()
    items = []
    for page in range(1, 4):  # 최신순 최대 300건
        q = urllib.parse.urlencode({'query': TRANSLATOR, 'category': 'BOOK', 'sort': 'RECENT',
                                    'page': page, 'pageSize': 100, 'detail': 'Y'})
        req = urllib.request.Request('https://apis.yes24.com/v1/goods/itemList?' + q,
                                     headers={**UA, 'X-Api-Key': key})
        with urllib.request.urlopen(req, timeout=30) as r:
            data = json.loads(r.read().decode('utf-8'))
        if not data.get('success'):
            raise SystemExit(f"예스24 API 오류: {data.get('errorCode')} {data.get('message')}")
        page_items = data['data'].get('items') or []
        items += page_items
        if len(page_items) < 100:
            break
    return items


# ---------- 후보 정리 ----------
def translator_role(author):
    """'○○ 저/이연승 역' -> 'sole', 여러 명 공역 -> 'co', 역자 아님 -> None"""
    for seg in str(author or '').split('/'):
        seg = seg.strip()
        if re.search(r'\s(역|옮김|번역)$', seg) and TRANSLATOR in seg:
            names = [n.strip() for n in re.sub(r'\s(역|옮김|번역)$', '', seg).split(',')]
            return 'sole' if names == [TRANSLATOR] else 'co'
    return None


def original_author(author):
    """'오승호(고 가쓰히로) 저/이연승 역' -> '오승호'"""
    for seg in str(author or '').split('/'):
        seg = seg.strip()
        if re.search(r'\s(저|글|지음|원작|공저)$', seg):
            seg = re.sub(r'\s(저|글|지음|원작|공저)$', '', seg)
            return ', '.join(re.sub(r'\(.*?\)', '', n).strip() for n in seg.split(','))
    return ''


def parse_date(s):
    s = re.sub(r'\D', '', str(s or ''))[:8]
    try:
        return dt.date(int(s[:4]), int(s[4:6]), int(s[6:8]))
    except (ValueError, IndexError):
        return None


def from_yes24(it):
    d = parse_date(it.get('publishDate'))
    title = str(it.get('title') or '').strip()
    sub = str(it.get('subTitle') or '').strip()
    return {
        'isbn': str(it.get('isbn13') or '').strip(),
        'title': title,
        'official_title': f'{title} - {sub}' if sub else title,
        'author': original_author(it.get('author')),
        'author_raw': it.get('author', ''),
        'role': translator_role(it.get('author')),
        'publisher': str(it.get('publisher') or '').strip(),
        'pub_date': d.isoformat() if d else '',
        'url': it.get('link', ''),
        'cover_url': re.sub(r'/L$', '/XL', it.get('cover', '') or ''),
        'status': it.get('itemStatus', ''),
        'category': it.get('goodsSortNm', ''),
        'title_ja_raw': it.get('originalTitle') or '',   # 정리·복원은 실제 등록할 책에만 (make_entry)
        'source': '예스24',
    }


def existing_keys(books):
    isbns = {str(b.get('isbn') or '').strip() for b in books} - {''}
    titles = set()
    for b in books:
        for k in ('title', 'official_title', 'original_title'):
            if b.get(k):
                titles.add(norm(b[k]))
    titles.discard('')
    return isbns, titles


def judge(c, known_publishers):
    """확실하면 (True, []), 애매하면 (False, [이유...])"""
    reasons = []
    if c['role'] != 'sole':
        reasons.append('여러 명이 함께 번역한 책 (다른 이연승일 수 있음)')
    if c['publisher'] not in known_publishers:
        reasons.append(f"처음 보는 출판사({c['publisher'] or '없음'})")
    if '소설' not in c['category']:
        reasons.append(f"소설이 아닌 분야({c['category'] or '없음'})")
    d = parse_date(c['pub_date'])
    if not d:
        reasons.append('출간일 정보 없음')
    elif (TODAY - d).days > RECENT_DAYS:
        reasons.append(f'출간일이 오래됨({c["pub_date"]}) — 기존 책의 다른 판일 수 있음')
    if re.search(r'세트|전\s*\d+\s*권|합본|박스', c['title']):
        reasons.append('세트/합본으로 보임')
    return (not reasons), reasons


def gather():
    found = {}
    for it in yes24_items():
        c = from_yes24(it)
        if c['isbn'] and not c['isbn'].startswith('880') and c['role']:
            found.setdefault(c['isbn'], c)
    return found


# ---------- 일본어 원서명 (title_ja) ----------
OLD_KANJI = str.maketrans({'圖': '図', '雙': '双', '鎭': '鎮', '僞': '偽', '學': '学', '聲': '声',
                           '證': '証', '傳': '伝', '變': '変', '戀': '恋', '會': '会', '國': '国',
                           '體': '体', '樂': '楽', '氣': '気', '歸': '帰', '實': '実', '舊': '旧',
                           '獨': '独', '讀': '読', '繪': '絵', '驛': '駅', '黑': '黒', '櫻': '桜',
                           '續': '続', '螢': '蛍', '戰': '戦', '殘': '残', '鬪': '闘', '區': '区'})


def ndl_fix(pattern):
    """예스24 원제에서 깨진 글자(?)를 국립국회도서관(NDL) 검색으로 복원. 실패하면 ''"""
    parts = [x for x in re.split(r'[?\ufffd]+', pattern) if x.strip()]
    if not parts:
        return ''
    key = max(parts, key=len).strip()
    rx = re.compile('^' + ''.join('.' if ch in '?\ufffd' else re.escape(ch) for ch in pattern) + '$')
    try:
        time.sleep(1)   # 국립국회도서관 서버 부담 방지
        q = urllib.parse.urlencode({'title': key, 'cnt': 50, 'mediatype': 'books'})
        req = urllib.request.Request('https://ndlsearch.ndl.go.jp/api/opensearch?' + q, headers=UA)
        with urllib.request.urlopen(req, timeout=30) as r:
            xml = r.read().decode('utf-8', 'replace')
        for t in re.findall(r'<title>(.*?)</title>', xml):
            t = re.sub(r'\s+', ' ', t).strip()
            if rx.match(t):
                return t
    except Exception as e:  # noqa: BLE001
        print('NDL 조회 실패:', pattern, e)
    return ''


def clean_title_ja(raw):
    """예스24 originalTitle -> 홈페이지용 일본어 원서명. 믿을 수 없으면 ''"""
    t = str(raw or '').replace('\u3000', ' ').strip()
    t = re.sub(r'\s+', ' ', t)
    if not t or not re.search(r'[\u3040-\u30ff\u4e00-\u9fffＡ-Ｚａ-ｚA-Za-z]', t):
        return ''
    t = t.translate(OLD_KANJI)
    if re.search(r'[?\ufffd]', t):
        t = ndl_fix(t)
    return t


def yes24_original_title(url):
    """예스24 상품 상세에서 원제를 다시 조회 (예약판매 때는 비어 있다가 나중에 채워지는 경우 대비)"""
    m = re.search(r'yes24\.com/product/goods/(\d+)', url or '')
    if not m or os.environ.get('YES24_FIXTURE'):
        return ''
    q = urllib.parse.urlencode({'searchType': 'ItemId', 'query': m.group(1), 'detail': 'Y'})
    try:
        req = urllib.request.Request('https://apis.yes24.com/v1/goods/itemDetail?' + q,
                                     headers={**UA, 'X-Api-Key': api_key()})
        with urllib.request.urlopen(req, timeout=30) as r:
            d = json.loads(r.read().decode('utf-8'))
        it = d.get('data', {})
        it = it.get('data') or it.get('item') or it
        if isinstance(it, dict) and it.get('items'):
            it = it['items'][0]
        return clean_title_ja(it.get('originalTitle') if isinstance(it, dict) else '')
    except Exception as e:  # noqa: BLE001
        print('예스24 상세 조회 실패:', url, e)
        return ''


def fill_missing_title_ja(books, days=120):
    """자동 등록된 책 중 원서명이 없는 책을 출간 후 days일까지 매일 다시 확인해 채움."""
    filled = []
    for b in books:
        if b.get('title_ja') or '자동 등록' not in str(b.get('source', '')):
            continue
        d = parse_date(b.get('pub_date'))
        if d and (TODAY - d).days > days:
            continue
        t = yes24_original_title(b.get('url'))
        if t:
            b['title_ja'] = t
            filled.append(f"{b['title']} → {t}")
    return filled


# ---------- 표지 / 항목 생성 ----------
def download_cover(url, isbn):
    if not url:
        return ''
    try:
        req = urllib.request.Request(url, headers={**UA, 'Referer': 'https://www.yes24.com/'})
        with urllib.request.urlopen(req, timeout=30) as r:
            data = r.read()
        if len(data) < 3000:   # 표지 미등록 대체 이미지 등
            return ''
        COVERS.mkdir(exist_ok=True)
        path = COVERS / f'isbn-{isbn}.jpg'
        path.write_bytes(data)
        return f'covers/{path.name}'
    except Exception as e:  # noqa: BLE001
        print('표지 다운로드 실패:', url, e)
        return ''


def make_entry(c, books, auto_level):
    d = parse_date(c['pub_date'])
    upcoming = bool(d and d > TODAY) or '예약' in c.get('status', '')
    cover = download_cover(c['cover_url'], c['isbn'])
    cover_note = '예스24 표지 자동 다운로드'
    if not cover and c['cover_url']:
        cover = c['cover_url']   # 다운로드 실패 시 예스24 표지 주소를 직접 연결
        cover_note = '외부 URL 연결 (예스24, 자동 등록)'
    entry = {
        'title': c['title'],
        'author': c['author'],
        'publisher': c['publisher'],
        'year': d.year if d else None,
        'cover': cover,
        'url': c['url'],
        'isbn': c['isbn'],
        'verified': True,
        'id': max((b.get('id') or 0) for b in books) + 1,
        'original_title': c['title'],
        'official_title': c['title'],
        'cover_status': cover_note if cover else '표지 없음 (수동 확인 필요)',
        'status': '서지 확인',
        'source': f"예스24 API 자동 등록 ({TODAY.isoformat()}, {auto_level})",
        'note': '',
        'metadata_status': '자동 등록 — 예스24 서지',
        'link_status': '개별 상품/도서 페이지 주소 등록 (자동)',
        'pub_date': c['pub_date'],
    }
    title_ja = c.get('title_ja') or clean_title_ja(c.get('title_ja_raw'))
    if title_ja:
        entry['title_ja'] = title_ja
    if d:
        entry['publication_month'] = d.month
    if upcoming:
        entry['publication_status'] = 'upcoming'
    return entry


def promote_released(books):
    """출간 예정으로 자동 등록된 책이 출간일을 지나면 예정 표시를 해제."""
    changed = []
    for b in books:
        d = parse_date(b.get('pub_date'))
        if b.get('publication_status') == 'upcoming' and d and d <= TODAY:
            b.pop('publication_status')
            changed.append(b['title'])
    return changed


# ---------- 명령 ----------
KNOWN_HEADER = '# 첫 실행 기준 목록: 여기 있는 ISBN은 새 책으로 보지 않습니다.'


def cmd_scan():
    raw, m, books = load_books()
    isbns, titles = existing_keys(books)
    known, ignored = read_set(KNOWN), read_set(IGNORE)
    found = gather()
    print(f'예스24에서 찾은 이연승 번역서: {len(found)}건 / 홈페이지 등록: {len(books)}건')

    summary, candidates = [], []

    # 첫 실행: 지금 있는 책 전부를 기준 목록으로 저장하고, 목록과 안 맞는 책은 보고서로만 남김
    if not KNOWN.exists():
        unmatched = [c for c in found.values()
                     if c['isbn'] not in isbns and norm(c['title']) not in titles]
        write_set(KNOWN, set(found), KNOWN_HEADER)
        lines = ['# 첫 실행 점검 보고서', '',
                 f'{TODAY.isoformat()} 기준 예스24에서 찾은 이연승 번역서 중 홈페이지 목록과 제목·ISBN이 맞지 않는 책입니다.',
                 '이번에는 자동으로 추가하지 않았습니다. 빠진 책이면 직접 등록하고, 다른 사람 책이면 무시하세요.', '',
                 '| 제목 | 저자 표기 | 출판사 | 출간일 | ISBN | 링크 |', '|---|---|---|---|---|---|']
        for c in sorted(unmatched, key=lambda x: x['pub_date'], reverse=True):
            lines.append(f"| {c['official_title']} | {c['author_raw']} | {c['publisher']} | {c['pub_date']} | {c['isbn']} | {c['url']} |")
        if not unmatched:
            lines.append('| (없음) | | | | | |')
        REPORT.write_text('\n'.join(lines) + '\n', encoding='utf-8')
        summary.append(f'첫 실행: 기준 목록 {len(found)}건 저장, 목록 불일치 {len(unmatched)}건은 BOOK_SYNC_REPORT.md 참고')
        CANDIDATES.write_text('[]', encoding='utf-8')
        SUMMARY.write_text('\n'.join(summary) + '\n', encoding='utf-8')
        print('\n'.join(summary))
        return

    publishers = {b.get('publisher') for b in books if b.get('publisher')}
    added = []
    for c in sorted(found.values(), key=lambda x: x['pub_date']):
        if c['isbn'] in isbns or c['isbn'] in known or c['isbn'] in ignored:
            continue
        if norm(c['title']) in titles:   # 같은 제목(재판·애장판·개정판 등)은 기존 책으로 간주
            known.add(c['isbn'])
            continue
        ok, reasons = judge(c, publishers)
        if ok:
            entry = make_entry(c, books, '확실')
            books.insert(0, entry)
            isbns.add(c['isbn'])
            titles.add(norm(c['title']))
            added.append(entry)
        else:
            c['reasons'] = reasons
            candidates.append(c)

    promoted = promote_released(books)
    titled = fill_missing_title_ja(books)
    if added or promoted or titled:
        save_books(raw, m, books)
    write_set(KNOWN, known, KNOWN_HEADER)

    for e in added:
        summary.append(f"- 추가: {e['title']} ({e['author']}, {e['publisher']}, {e['pub_date']})"
                       + (' [출간 예정]' if e.get('publication_status') else ''))
    for t in promoted:
        summary.append(f'- 출간 예정 → 출간: {t}')
    for t in titled:
        summary.append(f'- 일본어 원서명 추가: {t}')
    for c in candidates:
        summary.append(f"- 확인 필요(PR): {c['official_title']} — {'; '.join(c['reasons'])}")
    CANDIDATES.write_text(json.dumps(candidates, ensure_ascii=False, indent=2), encoding='utf-8')
    SUMMARY.write_text('\n'.join(summary or ['변경 없음']) + '\n', encoding='utf-8')
    print('\n'.join(summary or ['변경 없음']))


def cmd_add(isbn):
    cands = json.loads(CANDIDATES.read_text(encoding='utf-8'))
    c = next((x for x in cands if x['isbn'] == isbn), None)
    if not c:
        raise SystemExit(f'후보 목록에 {isbn}이 없습니다.')
    raw, m, books = load_books()
    if any(str(b.get('isbn')) == isbn for b in books):
        print('이미 등록됨'); return
    books.insert(0, make_entry(c, books, '수동 확인 후 병합'))
    save_books(raw, m, books)
    print('추가:', c['title'])


def cmd_ignore(isbn_list):
    ignored = read_set(IGNORE) | set(isbn_list)
    write_set(IGNORE, ignored, '# PR을 닫아 거절한 책: 다시 제안하지 않습니다. 줄을 지우면 다시 제안됩니다.')
    print('무시 목록에 추가:', ', '.join(isbn_list))


if __name__ == '__main__':
    if len(sys.argv) >= 2 and sys.argv[1] == 'scan':
        cmd_scan()
    elif len(sys.argv) == 3 and sys.argv[1] == 'add':
        cmd_add(sys.argv[2])
    elif len(sys.argv) >= 3 and sys.argv[1] == 'ignore':
        cmd_ignore(sys.argv[2:])
    else:
        print(__doc__)
        sys.exit(2)
