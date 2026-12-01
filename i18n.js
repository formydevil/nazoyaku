// 한국어 / 日本語 전환. 정적 문구는 data-i18n 속성으로, 동적 문구는 I18N.t()로 바꿉니다.
(function(){
  const DICT={
    ko:{
      'meta.title':'이연승 | 일본 문학 번역가',
      'meta.desc':'일본 문학 번역가 이연승의 번역 작업과 출간 도서를 소개합니다.',
      'name':'이연승',
      'nav.label':'주 메뉴','nav.about':'소개','nav.books':'출간작','nav.contact':'연락 ↗',
      'lang.label':'언어 선택',
      'hero.title':'하나의 언어에서<br>또 다른 언어로,<br><em>미스터리의 실마리를 잇다.</em>',
      'hero.intro':'일본어로 쓰인 이야기를 한국어로 옮기는 번역가 이연승의 작업 기록입니다.',
      'hero.link':'번역한 책 살펴보기 ↘',
      'slide.label':'대표 이미지 슬라이드','slide.prev':'이전 슬라이드','slide.next':'다음 슬라이드',
      'slide.stop':'자동 넘김 정지','slide.start':'자동 넘김 시작','slide.coverAlt':'{title} 표지',
      'about.title':'번역을 대하는<br>세 가지 시선',
      'about.lead':'원작의 목소리를 존중하면서도 한국어 독자가 자연스럽게 읽을 수 있는 문장을 고민합니다.',
      'p1.title':'충실함','p1.text':'원문이 담고 있는 의미와 뉘앙스를 세심하게 살핍니다.',
      'p2.title':'문장','p2.text':'한국어 문장의 리듬과 읽는 흐름을 중요하게 생각합니다.',
      'p3.title':'맥락','p3.text':'작품의 시대와 문화, 인물의 목소리를 함께 고려합니다.',
      'books.title':'번역한 책들','books.note':'',
      'books.summary':'총 {total}권 · 출간 {out}권 · 출간 예정 {up}권 · 출간 예정 우선 / 출간연도 최신순',
      'search.label':'도서 검색','search.ph':'책 제목 · 저자 · 출판사',
      'filter.label':'기록 상태','filter.all':'전체 보기','filter.verified':'기존 확인 표기','filter.covers':'표지 파일 있음','filter.pending':'추가 확인 필요',
      'sort.label':'정렬','sort.newest':'출간 예정 우선 · 출간 연도 최신순 (기본)','sort.input':'제공된 목록 순서','sort.oldest':'출간 연도 오래된순',
      'books.count':'{n}개 항목 · {shown}개 표시','books.empty':'검색 결과가 없습니다.','books.more':'더 보기 ↓',
      'card.noAuthor':'저자 확인 필요','card.noPublisher':'출판사 확인 필요','card.noYear':'출간연도 확인 필요',
      'card.upcoming':'출간 예정','card.upcomingTag':' (출간 예정)','card.link':'출처 · 도서 정보 ↗',
      'card.noLink':'도서 상세 페이지 확인 필요','card.coverAlt':'{title} 서점 제공 표지',
      'tr.text':'일본에서 유학하고 게임 기획과 취재·기자 업무를 경험했으며, 한국어로 일본 문학과 미스터리 소설을 번역하고 있습니다.',
      'tr.link':'예스24 번역가 페이지 ↗',
      'contact.title':'다음 책의 이야기를<br>함께 나눠요.','contact.text':'번역 · 감수 · 출판 관련 문의',
      'footer.name':'이연승 · JAPANESE LITERARY TRANSLATION','footer.top':'맨 위로 ↑'
    },
    ja:{
      'meta.title':'イ・ヨンスン | 日本文学翻訳家',
      'meta.desc':'日本文学を韓国語に翻訳する翻訳家イ・ヨンスンの仕事と翻訳書を紹介します。',
      'name':'イ・ヨンスン',
      'nav.label':'メインメニュー','nav.about':'紹介','nav.books':'翻訳書','nav.contact':'お問い合わせ ↗',
      'lang.label':'言語を選択',
      'hero.title':'ひとつの言葉から<br>もうひとつの言葉へ、<br><em>ミステリーの糸をつなぐ。</em>',
      'hero.intro':'日本語で書かれた物語を韓国語に訳す、翻訳家イ・ヨンスンの仕事の記録です。',
      'hero.link':'翻訳した本を見る ↘',
      'slide.label':'代表作スライド','slide.prev':'前のスライド','slide.next':'次のスライド',
      'slide.stop':'自動再生を停止','slide.start':'自動再生を開始','slide.coverAlt':'『{title}』表紙',
      'about.title':'翻訳と向き合う<br>三つのまなざし',
      'about.lead':'原作の声を大切にしながら、韓国の読者が自然に読める文章を探り続けています。',
      'p1.title':'忠実さ','p1.text':'原文に込められた意味やニュアンスを丁寧にすくい取ります。',
      'p2.title':'文章','p2.text':'韓国語としてのリズムと、読み心地のよさを大切にしています。',
      'p3.title':'文脈','p3.text':'作品の時代や文化、登場人物の声まで含めて考えます。',
      'books.title':'翻訳した本','books.note':'掲載している書名・出版社は韓国語版のものです。',
      'books.summary':'全{total}冊 · 刊行済み{out}冊 · 刊行予定{up}冊 · 刊行予定を優先／刊行年の新しい順',
      'search.label':'書籍検索','search.ph':'書名・著者名・出版社',
      'filter.label':'記録の状態','filter.all':'すべて表示','filter.verified':'確認済み','filter.covers':'表紙画像あり','filter.pending':'要確認',
      'sort.label':'並び順','sort.newest':'刊行予定を優先・刊行年の新しい順（標準）','sort.input':'登録順','sort.oldest':'刊行年の古い順',
      'books.count':'{n}件中 {shown}件を表示','books.empty':'該当する本が見つかりませんでした。','books.more':'もっと見る ↓',
      'card.noAuthor':'著者未確認','card.noPublisher':'出版社未確認','card.noYear':'刊行年未確認',
      'card.upcoming':'刊行予定','card.upcomingTag':'（刊行予定）','card.link':'書籍情報（韓国語） ↗',
      'card.noLink':'書籍ページ未確認','card.coverAlt':'『{title}』表紙',
      'tr.text':'日本への留学、ゲーム企画、取材記者の仕事を経て、日本文学やミステリー小説を韓国語に翻訳しています。',
      'tr.link':'YES24 翻訳者ページ（韓国語） ↗',
      'contact.title':'次の一冊の物語を<br>ご一緒しませんか。','contact.text':'翻訳・監修・出版に関するお問い合わせ',
      'footer.name':'イ・ヨンスン · JAPANESE LITERARY TRANSLATION','footer.top':'ページの先頭へ ↑'
    }
  };

  // 원작자 이름 일본어 표기 (없는 이름은 한국어 그대로 표시)
  const AUTHOR_JA={
    '가미시로 교스케':'紙城境介','가지 다쓰오':'梶龍雄','나카야마 시치리':'中山七里',
    '니시무라 교타로':'西村京太郎','니시자와 야스히코':'西澤保彦','니타도리 게이':'似鳥鶏',
    '마루야마 마사키':'丸山正樹','모리 히로시':'森博嗣','미쓰다 신조':'三津田信三',
    '사카키바야시 메이':'榊林銘','시마다 소지':'島田荘司','시즈쿠이 슈스케':'雫井脩介',
    '아마네 료':'天祢涼','아오사키 유고':'青崎有吾','아오야기 아이토':'青柳碧人',
    '아키요시 리카코':'秋吉理香子','오승호':'呉勝浩','오야마 세이이치로':'大山誠一郎',
    '오츠이치':'乙一','우라가 가즈히로':'浦賀和宏','우사미 마코토':'宇佐美まこと',
    '우타노 쇼고':'歌野晶午','이노우에 마기':'井上真偽','이시모치 아사미':'石持浅海',
    '하야미네 카오루':'はやみねかおる','PHA':'pha','파(pha)':'pha',
    '미나미 아소부':'南海遊','미키 아키코':'深木章子','미토 이즈미':'水戸泉','아이카와 히데키':'相川秀希',
    '오리구치 요시노':'折口良乃','이시이 마코토':'石井誠','카가미 유':'鏡遊','후루타 덴':'降田天',
    '히로모토':'ヒロモト','히비키 유':'ひびき遊'
  };

  const KEY='nazoyaku-lang';
  function initial(){
    const q=new URLSearchParams(location.search).get('lang');
    if(q==='ja'||q==='ko') return q;
    try{const s=localStorage.getItem(KEY); if(s==='ja'||s==='ko') return s;}catch(e){}
    return /^ja\b/i.test(navigator.language||'')?'ja':'ko';
  }
  let lang=initial();

  function t(key,vars){
    let s=(DICT[lang]&&DICT[lang][key]); if(s==null) s=DICT.ko[key]??key;
    if(vars) s=s.replace(/\{(\w+)\}/g,(m,k)=>vars[k]??m);
    return s;
  }
  function author(name){
    if(lang!=='ja'||!name) return name;
    return String(name).split(/\s*,\s*/).map(n=>AUTHOR_JA[n]||n).join('、');
  }
  function apply(){
    document.documentElement.lang=lang;
    document.title=t('meta.title');
    const md=document.querySelector('meta[name="description"]'); if(md) md.content=t('meta.desc');
    document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=t(el.dataset.i18n)});
    document.querySelectorAll('[data-i18n-html]').forEach(el=>{el.innerHTML=t(el.dataset.i18nHtml)});
    document.querySelectorAll('[data-i18n-attr]').forEach(el=>{
      el.dataset.i18nAttr.split(';').forEach(pair=>{const [a,k]=pair.split(':');if(a&&k) el.setAttribute(a.trim(),t(k.trim()))});
    });
    document.querySelectorAll('[data-i18n-hide-empty]').forEach(el=>{el.hidden=!t(el.dataset.i18nHideEmpty)});
    document.querySelectorAll('.lang-switch button').forEach(b=>{
      const on=b.dataset.lang===lang; b.setAttribute('aria-pressed',on?'true':'false'); b.classList.toggle('active',on);
    });
  }
  function setLang(next){
    if(next===lang) return;
    lang=next;
    try{localStorage.setItem(KEY,lang)}catch(e){}
    apply();
    document.dispatchEvent(new CustomEvent('langchange',{detail:lang}));
  }
  window.I18N={t,author,setLang,get lang(){return lang},authorJa:AUTHOR_JA};
  document.addEventListener('click',e=>{
    const b=e.target.closest('.lang-switch button'); if(b) setLang(b.dataset.lang);
  });
  apply(); // body 끝에서 불러오므로 문서가 이미 준비됨
})();
