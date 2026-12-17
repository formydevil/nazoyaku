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
      'books.title':'翻訳した本','books.note':'書名は日本語の原題で表示しています。出版社と書籍情報のリンク先は韓国語版のものです。',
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
      'contact.title':'次の一冊の物語を、<br>ともに紡ぎませんか。','contact.text':'翻訳・監修・出版に関するお問い合わせ',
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

  // 일본어 원서명 (books.js의 id 기준). 없는 책은 한국어 제목 그대로 표시
  const TITLE_JA={"1": "寝台特急「はやぶさ」1/60秒の壁", "2": "マスターグレード ガンプラのイズム", "3": "ヴァンパイア・プリンセス", "4": "ガールズ&パンツァー 1", "5": "シスターサキュバスは懺悔しない", "6": "剣神の継承者", "7": "彼女が死んだ夜", "8": "終着駅殺人事件", "9": "剣神の継承者 II", "10": "シスターサキュバスは懺悔しない II", "11": "ガールズ&パンツァー 2", "12": "剣神の継承者 III", "13": "名探偵なんか怖くない", "14": "剣神の継承者 IV", "15": "赫眼", "16": "麦酒の家の冒険", "17": "仔羊たちの聖夜", "18": "体育館の殺人", "19": "死相学探偵1 十三の呪", "20": "ガールズ&パンツァー 3", "21": "犯人に告ぐ", "22": "水族館の殺人", "23": "死相学探偵2 四隅の魔", "24": "冷たい密室と博士たち", "25": "頭がよくなる 青ペン書きなぐり勉強法", "26": "理由あって冬に出る", "27": "詩的私的ジャック", "28": "花とアリス殺人事件", "29": "眠りの牢獄", "30": "封印再度", "31": "図書館の殺人", "32": "しないことリスト", "33": "今はもうない", "34": "有限と微小のパン", "35": "ヒポクラテスの誓い", "36": "風ヶ丘五十円玉祭りの謎", "37": "ヒポクラテスの憂鬱", "38": "聖母", "39": "セイレーンの懺悔", "40": "テミスの剣", "41": "ディレクターズ・カット", "42": "恩讐の鎮魂曲", "43": "ネメシスの使者", "44": "その可能性はすでに考えた", "45": "Dの殺人事件、まことに恐ろしきは", "46": "望み", "47": "聖女の毒杯", "48": "悪徳の輪舞曲", "49": "崖の上で踊る", "50": "道徳の時間", "51": "猫探偵はタマネギをかじる", "52": "殺しの双曲線", "53": "能面検事", "54": "いつまでもショパン", "55": "どこかでベートーヴェン", "56": "むかしむかしあるところに、死体がありました。", "57": "スワン", "58": "愚者の毒", "59": "白い衝動", "60": "奇譚ルーム", "61": "偽りの春", "62": "もういちどベートーヴェン", "63": "雛口依子の最低な落下と\nやけくそキャノンボール", "64": "赤ずきん、旅の途中で死体と出会う。", "65": "欺瞞の殺意", "66": "彼女はもどらない", "67": "華麗なる誘拐", "68": "ワトソン力", "69": "合唱 岬洋介の帰還", "70": "展望塔のラプンツェル", "71": "あと十五秒で死ぬ", "72": "むかしむかしあるところに、やっぱり死体がありました。", "73": "ライオン・ブルー", "74": "夜の声を聴く", "75": "爆弾", "76": "赤ずきん、ピノキオ拾って死体と出会う。", "77": "復讐の協奏曲", "78": "黙示録殺人事件", "79": "ワンダフル・ライフ", "80": "ロスト", "81": "僕が答える君の謎解き", "82": "子供は怖い夢を見る", "83": "アリアドネの声", "84": "おれたちの歌をうたえ", "85": "キョウカンカク 美しき夜に", "86": "月の光の届く距離", "87": "龍神池の小さな死体", "88": "夢伝い", "89": "毒入り火刑法廷", "90": "僕が答える君の謎解き 2", "91": "Q", "92": "永劫館超連続殺人事件", "93": "七人の証人", "94": "しないことリスト"};
  // 출판사 일본어(가타카나) 표기
  const PUBLISHER_JA={"블루홀6": "ブルーホール6", "한스미디어": "ハンスメディア", "레드박스": "レッドボックス", "소미미디어": "ソミメディア", "길찾기": "キルチャッキ", "모모": "モモ", "스핑크스": "スフィンクス", "박하": "パッカ", "쌤앤파커스": "サムアンドパーカーズ", "해문출판사": "ヘムン出版社", "앨리스노블": "アリスノベル", "새벽세시": "セビョクセシ"};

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
  function title(b){
    if(!b) return '';
    return (lang==='ja' && (b.title_ja || TITLE_JA[String(b.id)])) || b.title;
  }
  function publisher(name){
    if(lang!=='ja'||!name) return name;
    return PUBLISHER_JA[name]||PUBLISHER_JA[String(name).replace(/\(.*?\)/g,'').trim()]||name;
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
  window.I18N={t,author,title,publisher,setLang,get lang(){return lang},authorJa:AUTHOR_JA};
  document.addEventListener('click',e=>{
    const b=e.target.closest('.lang-switch button'); if(b) setLang(b.dataset.lang);
  });
  apply(); // body 끝에서 불러오므로 문서가 이미 준비됨
})();
