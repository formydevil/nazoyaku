#!/usr/bin/env python3
"""GitHub Actions: propose (not auto-publish) Korean translation bibliography edits.
Only standard library. Search from Google Books is advisory, never a blind edition match.
"""
import datetime
import json
import os
from pathlib import Path
import re
import urllib.parse
import urllib.request

ROOT=Path(__file__).resolve().parent.parent
DB=ROOT/'books.js'
REVIEW=ROOT/'BOOK_UPDATE_REVIEW.md'

def normalized(v):
    return re.sub(r'[^\w가-힣]','',str(v or '')).casefold()

def request_json(url):
    req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0 (BookRegistryEditor/1.0)'})
    with urllib.request.urlopen(req,timeout=15) as r:
        return json.load(r)

def google_candidates(title):
    q=urllib.parse.urlencode({'q':'intitle:'+title,'printType':'books','maxResults':25})
    result=[]
    for item in request_json('https://www.googleapis.com/books/v1/volumes?'+q).get('items',[]):
        v=item.get('volumeInfo',{})
        if normalized(v.get('title')) != normalized(title):continue
        if v.get('language')!='ko':continue
        ids=v.get('industryIdentifiers') or []
        isbn=next((i.get('identifier','') for i in ids if i.get('type')=='ISBN_13'),'')
        image=(v.get('imageLinks') or {}).get('thumbnail','').replace('http://','https://')
        result.append({'title':v.get('title',''),'author':', '.join(v.get('authors') or []),
                       'publisher':v.get('publisher',''),'year':str(v.get('publishedDate',''))[:4],
                       'url':v.get('infoLink',''),'cover_url':image,'isbn':isbn})
    return result

def safe_url(value):
    value=(value or '').strip()
    if not value:return ''
    u=urllib.parse.urlparse(value)
    if u.scheme!='https' or not u.netloc or u.username or u.password:
        raise ValueError('외부 링크는 https:// 로 시작하는 공개 웹 주소만 가능합니다.')
    return value

def download_image(url,target):
    safe_url(url)
    req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0','Accept':'image/jpeg,image/png,image/webp,image/*'})
    with urllib.request.urlopen(req,timeout=20) as r:
        if int(r.headers.get('Content-Length','0') or 0)>8_000_000:raise ValueError('Image too large')
        data=r.read(8_000_001)
    if not 1800<=len(data)<=8_000_000:raise ValueError('Unexpected image length')
    if data.startswith(b'\xff\xd8\xff'):ext='jpg'
    elif data.startswith(b'\x89PNG\r\n\x1a\n'):ext='png'
    elif data.startswith(b'RIFF') and data[8:12]==b'WEBP':ext='webp'
    else:raise ValueError('Not a supported image')
    p=target.with_suffix('.'+ext)
    if p.exists():return 'covers/'+p.name
    p.parent.mkdir(exist_ok=True)
    p.write_bytes(data)
    return 'covers/'+p.name

def main():
    title=os.environ.get('BOOK_TITLE','').strip()
    if not title or len(title)>150:raise ValueError('제목은 1~150자로 입력하세요.')
    full=DB.read_text('utf-8')
    m=re.search(r'const\s+books\s*=\s*(\[.*?\])\s*;',full,re.S)
    if not m:raise ValueError('books.js 형식 오류')
    books=json.loads(m.group(1))
    old=next((b for b in books if normalized(b.get('title'))==normalized(title)),None)
    overrides={'title':title,'url':os.environ.get('BOOK_DETAIL_URL','').strip(),
               'author':os.environ.get('BOOK_AUTHOR','').strip(),
               'publisher':os.environ.get('BOOK_PUBLISHER','').strip(),
               'year':os.environ.get('BOOK_YEAR','').strip(),
               'cover_url':os.environ.get('BOOK_COVER_URL','').strip()}
    # Preserve known previous values for existing records. Published information is not inferred from an original Japanese edition.
    proposal={'title':title,'author':old.get('author','') if old else '',
              'publisher':old.get('publisher','') if old else '',
              'year':old.get('year','') if old else '',
              'url':old.get('url','') if old else '',
              'cover_url':'','isbn':old.get('isbn','') if old else ''}
    errors=[]
    candidates=[]
    try:candidates=google_candidates(title)
    except Exception as exc:errors.append('Google 도서 검색 실패: '+str(exc))
    # If exactly one Korean-language exact-title candidate exists, use it only as draft metadata.
    if len(candidates)==1:
        for key in ('author','publisher','year','url','cover_url','isbn'):
            if not proposal.get(key):proposal[key]=candidates[0].get(key,'')
    elif len(candidates)>1:
        errors.append('동명 도서가 여러 건 검색되어 자동 선택하지 않았습니다.')
    else:
        errors.append('제목과 일치하는 한국어 도서 검색 결과가 없습니다.')
    for key,val in overrides.items():
        if val:proposal[key]=val
    if proposal['url']:proposal['url']=safe_url(proposal['url'])
    if proposal['cover_url']:proposal['cover_url']=safe_url(proposal['cover_url'])
    year=str(proposal.get('year') or '').strip()
    if year and (not re.fullmatch(r'\d{4}',year) or not 1850<=int(year)<=2100):
        errors.append('출간연도가 4자리 숫자가 아닙니다.');year=''
    complete=bool(proposal['author'] and proposal['publisher'] and year and proposal['url'])
    # No data mutation if metadata incomplete. Review file still creates a PR.
    notes=[f'# 신규/기존 책 등록 검토: {title}', '',
           '**이 문서는 자동 검색 제안입니다. 정확한 한국어판인지 직접 확인한 뒤 병합하세요.**','',
           f'- 기존 목록: {"있음 (출간 예정 포함)" if old else "없음 (새 항목)"}',
           f'- 후보 검색 결과: {len(candidates)}건',
           f'- 제목: {proposal["title"]}',f'- 저자: {proposal["author"] or "미확인"}',
           f'- 한국어판 출판사: {proposal["publisher"] or "미확인"}',
           f'- 한국어판 출간연도: {year or "미확인"}',
           f'- 상세 페이지: {proposal["url"] or "미확인"}',
           f'- 표지 URL: {proposal["cover_url"] or "미확인"}', '',
           '검토 항목: 제목, 저자, 번역자 이연승, 한국어판 출판사, 한국어판 출간연도, 판본, 표지 이미지.',
           '정보가 부족하면 이 PR을 병합하지 말고 다시 실행하거나 PR을 수정하세요.', '']
    if errors:notes+=['## 추가 확인 필요']+[f'- {e}' for e in errors]+['']
    if candidates:notes+=['## 검색 후보 (자동 일치 여부 미확정)']+[f'- {c["title"]} / {c["author"]} / {c["publisher"]} / {c["year"]} / {c["url"]}' for c in candidates[:10]]+['']
    if complete:
        index=books.index(old) if old else None
        rec=old.copy() if old else {'id':max(int(b['id']) for b in books)+1,'original_title':title}
        rec.update({'title':title,'author':proposal['author'],'publisher':proposal['publisher'],
                    'year':int(year),'url':proposal['url'],'isbn':proposal.get('isbn') or rec.get('isbn',''),
                    'publication_status':'published','status':'검토 후 출간 처리','verified':False})
        if proposal['cover_url']:
            try:
                path=download_image(proposal['cover_url'],ROOT/'covers'/f'{int(rec["id"]):03}')
                rec['cover']=path;rec['cover_status']='등록 후보 이미지 (검토 필요)'
            except Exception as exc:notes+=['표지 다운로드 실패: '+str(exc),'']
        if index is None:books.append(rec)
        else:books[index]=rec
        DB.write_text(full[:m.start(1)]+json.dumps(books,ensure_ascii=False,indent=2)+full[m.end(1):],'utf-8')
        notes+=['**등록 제안으로 books.js를 변경했습니다. 이 PR을 병합하기 전 서지와 표지 이미지를 반드시 확인하세요.**','']
    else:
        notes+=['**필수 서지가 부족해 books.js를 수정하지 않았습니다.**','저자, 한국어판 출판사, 출간연도, 상세 페이지를 입력해 다시 실행하세요.','']
    REVIEW.write_text('\n'.join(notes),'utf-8')
    print('proposal',title,'metadata complete',complete,'google matches',len(candidates))

if __name__=='__main__':main()
