const header=document.querySelector('.home-header');
const menu=document.querySelector('.menu-button');
const nav=document.querySelector('#site-nav');
const chapters=[...document.querySelectorAll('.chapter')];
const links=[...document.querySelectorAll('.toc a[href]')];
const toc=document.querySelector('.toc');
// Chapter links identify a reading position within this case.
toc.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
      event.ctrlKey || event.shiftKey || event.altKey) return;

  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  const chapter = document.getElementById(link.hash.slice(1));
  if (!chapter) return;

  event.preventDefault();
  history.replaceState(history.state, '', link.href);
  chapter.setAttribute('tabindex', '-1');
  chapter.focus({preventScroll: true});
  chapter.scrollIntoView({block: 'start'});
});
let scheduled=false;

function update(){header.classList.toggle('scrolled',scrollY>0);let active=chapters[0];for(const chapter of chapters){if(chapter.getBoundingClientRect().top<=innerHeight*.35)active=chapter}for(const link of links){const selected=link.hash===`#${active.id}`;link.classList.toggle('active',selected);if(selected)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')}scheduled=false}
addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update)}},{passive:true});addEventListener('resize',()=>{if(innerWidth>640)closeMenu();update()});
const headerRight = header.querySelector('.header-right');
function toggleMenu(open) {
  nav.classList.toggle('open', open);
  headerRight.classList.toggle('menu-open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
function closeMenu() { toggleMenu(false); }
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!headerRight.contains(event.target)) closeMenu();
});
addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    closeMenu();
    menu.focus();
  }
});
update();

const languageSwitch = header.querySelector('.language-toggle');
const caseTitle=document.body.dataset.caseTitle||'Segway-Ninebot | Zhenli Liu';
const titles={en:caseTitle,zh:caseTitle};
function setLanguage(language,persist=true){
 const lang=language==='zh'?'zh':'en';
 const localCase = document.querySelector('.case-page');
 const readingChapter = localCase && persist && window.scrollY > 0
   ? chapters.filter(chapter => chapter.getBoundingClientRect().top <= innerHeight * .35).pop()
   : null;
 const anchor = readingChapter || (location.hash && document.getElementById(location.hash.slice(1)));
 const url = new URL(location.href);
 url.searchParams.set('lang', lang);
 if (readingChapter) url.hash = readingChapter.id;
 history.replaceState(null, '', url);
 document.documentElement.lang=lang==='zh'?'zh-CN':'en';
 for(const panel of document.querySelectorAll('[data-language]'))panel.hidden=panel.dataset.language!==lang;
 document.title=titles[lang];
 const description=document.querySelector('meta[name="description"]');
 const overview=document.querySelector(".case-summary");
 if(description)description.content=overview?.dataset[lang]?.slice(0,180)||caseTitle;
 for(const element of document.querySelectorAll('[data-en][data-zh]'))element.innerHTML=element.dataset[lang];
 const switchLabel = lang === 'zh' ? 'Switch to English' : '切换到中文';
 languageSwitch.textContent = lang === 'zh' ? 'EN' : '中';
 languageSwitch.lang = lang === 'zh' ? 'en' : 'zh';
 languageSwitch.setAttribute('aria-label', switchLabel);
 languageSwitch.title = switchLabel;
 header.querySelector('#open-search').setAttribute('aria-label', lang === 'zh' ? '搜索设计系统' : 'Search Design System');
 syncPortfolioLinks(lang);
 closeMenu();
 if(persist){try{localStorage.setItem('segway-language',lang)}catch{}}
 if(anchor)requestAnimationFrame(()=>anchor.scrollIntoView({behavior:'instant',block:'start'}));
 requestAnimationFrame(update);
}
languageSwitch.addEventListener('click', () => setLanguage(document.documentElement.lang === 'zh-CN' ? 'en' : 'zh'));
let preferredLanguage='en';try{preferredLanguage=new URLSearchParams(location.search).get('lang')||localStorage.getItem('segway-language')||'en'}catch{}
setLanguage(preferredLanguage,false);

// Preserve the proportions of the Figma collaboration diagram on narrow screens.
for(const figure of document.querySelectorAll('.scaled-figure')){new ResizeObserver(()=>{figure.style.setProperty('--figure-scale',Math.min(1,figure.clientWidth/432));}).observe(figure);}
