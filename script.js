// 도서 데이터: books.js. 확인 상태는 서지와 표지 URL 상태를 엄격히 구분합니다.
const grid=document.querySelector('#bookGrid');
const search=document.querySelector('#search');
const more=document.querySelector('#more');
const empty=document.querySelector('#noResults');
const filter=document.querySelector('#statusFilter');
const sortBy=document.querySelector('#sortBy');
const resultCount=document.querySelector('#resultCount');
const PAGE_SIZE=15; // Desktop: five books per row, three complete rows
let limit=PAGE_SIZE;
const isUpcoming=b=>b.publication_status==='upcoming'||b.status==='미출간';
const upcomingOrder=['작은 이방인','멋진 압박','살육의 광시곡'];
const upcomingRank=b=>{const n=upcomingOrder.indexOf(b.title);return n<0?99:n};
const summary=document.querySelector('#archiveSummary');
const t=(k,v)=>window.I18N?I18N.t(k,v):k;
const authorName=a=>window.I18N?I18N.author(a):a;
const titleOf=b=>window.I18N?I18N.title(b):b.title;
const publisherName=p=>window.I18N?I18N.publisher(p):p;
function updateSummary(){if(summary){const upcoming=books.filter(isUpcoming).length;summary.textContent=t('books.summary',{total:books.length,out:books.length-upcoming,up:upcoming});}}
updateSummary();

const validText=(x)=>String(x??'').toLocaleLowerCase('ko');
function filteredBooks(){
  const q=validText(search.value.trim());
  const list=books.filter(b=>{
    const found=[b.title,b.original_title,titleOf(b).replace(/\n/g,''),b.author,authorName(b.author),b.publisher,publisherName(b.publisher),b.year,b.isbn].map(validText).join(' ').includes(q);
    const ok=filter.value==='all' || (filter.value==='verified'&&b.verified) ||
      (filter.value==='covers'&&!!b.cover) || (filter.value==='pending'&&!b.verified);
    return found&&ok;
  });
  if(sortBy.value==='newest') list.sort((a,b)=>(Number(isUpcoming(b))-Number(isUpcoming(a))) || (isUpcoming(a)&&isUpcoming(b)?upcomingRank(a)-upcomingRank(b):0) || ((b.year||0)-(a.year||0)) || b.id-a.id);
  if(sortBy.value==='oldest') list.sort((a,b)=>(Number(isUpcoming(b))-Number(isUpcoming(a))) || (isUpcoming(a)&&isUpcoming(b)?upcomingRank(a)-upcomingRank(b):0) || ((a.year||9999)-(b.year||9999)) || a.id-b.id);
  return list;
}
function render(){
  const results=filteredBooks(); grid.replaceChildren();
  resultCount.textContent=t('books.count',{n:results.length,shown:Math.min(limit,results.length)});
  for(const b of results.slice(0,limit)){
    const card=document.createElement('article'); card.className='book-card';
    const cover=document.createElement('div');cover.className='book-cover';
    const placeholder=document.createElement('div');placeholder.className='cover-placeholder';placeholder.textContent=titleOf(b);
    cover.append(placeholder);
    if(b.cover){
      const img=document.createElement('img');img.src=b.cover;img.alt=t('card.coverAlt',{title:titleOf(b)});
      img.loading='eager';img.referrerPolicy='no-referrer';
      img.addEventListener('load',()=>{if(img.naturalWidth>40){cover.classList.add('has-image');}});
      img.addEventListener('error',()=>{cover.classList.remove('has-image');img.remove();});
      cover.append(img);
    }
    const info=document.createElement('div'); info.className='book-info';
    const h=document.createElement('h3');h.textContent=titleOf(b)+(isUpcoming(b)?t('card.upcomingTag'):'');
    const p=document.createElement('p');p.textContent=[authorName(b.author)||t('card.noAuthor'),publisherName(b.publisher)||t('card.noPublisher'),isUpcoming(b)?t('card.upcoming'):(b.year||t('card.noYear'))].join(' · ');
    info.append(h,p);
    
    if(b.url){const a=document.createElement('a');a.href=b.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=t('card.link');info.append(a)}else if(!isUpcoming(b)){const note=document.createElement('p');note.className='missing-link';note.textContent=t('card.noLink');info.append(note)}
    card.append(cover,info); grid.append(card);
  }
  empty.hidden=results.length>0; more.hidden=results.length<=limit; more.disabled=results.length<=limit;
}
function reset(){limit=PAGE_SIZE;render()}
for(const el of [search,filter,sortBy]) el.addEventListener(el===search?'input':'change',reset);
more.addEventListener('click',()=>{limit+=PAGE_SIZE;render()});render();
const featuredTitles=[
  '폭탄',
  '영겁관 초연속 살인 사건',
  '용신 연못의 작은 시체',
  '어리석은 자의 독',
  '살인의 쌍곡선',
  '그 가능성은 이미 떠올렸다',
  '체육관의 살인',
  '히포크라테스 우울'
];
const slideColors=['#e7e5de','#e9e8e2','#e6e6df','#e5e4df','#e6e8e4','#e8e3df','#e4e5e3','#e7e5df'];
const slides=featuredTitles.map((title,i)=>({title,bg:slideColors[i]}));
let slide=0,playing=true;
const art=document.querySelector('#slideArt');
const caption=document.querySelector('#slideCaption');
const count=document.querySelector('#slideCount');
const slideCover=document.querySelector('#slideCover');
const mark=document.querySelector('#slideMark');
const toggle=document.querySelector('#toggle');
function show(){
  const s=slides[slide]; const b=books.find(x=>x.title===s.title);
  art.style.background=s.bg;caption.textContent=b ? [titleOf(b),authorName(b.author)].filter(Boolean).join(" · ") : s.title;
  mark.hidden=true;
  slideCover.style.display='block'; slideCover.src=(b && b.cover) || ''; slideCover.alt=t('slide.coverAlt',{title:b?titleOf(b):s.title});
  slideCover.onerror=()=>{slideCover.style.display='none';mark.hidden=false};
  count.textContent=String(slide+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
}
document.querySelector('#prev').addEventListener('click',()=>{slide=(slide+slides.length-1)%slides.length;show()});
document.querySelector('#next').addEventListener('click',()=>{slide=(slide+1)%slides.length;show()});
const toggleText=()=>{toggle.textContent=playing?t('slide.stop'):t('slide.start')};
toggle.addEventListener('click',()=>{playing=!playing;toggleText()});
document.addEventListener('langchange',()=>{updateSummary();render();show();toggleText()});
setInterval(()=>{if(playing&&!document.hidden){slide=(slide+1)%slides.length;show()}},5000);show();toggleText();
