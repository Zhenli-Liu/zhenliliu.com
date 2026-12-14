const header=document.querySelector('.header');
const menu=document.querySelector('.menu-button');
const nav=document.querySelector('#main-nav');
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
function positionBookmark(){const selected=links.find(link=>link.classList.contains('active'));if(!selected)return;toc.style.setProperty('--bookmark-y',`${selected.offsetTop+22}px`);toc.classList.add('has-current');}

function update(){header.classList.toggle('scrolled',scrollY>0);let active=chapters[0];for(const chapter of chapters){if(chapter.getBoundingClientRect().top<=innerHeight*.35)active=chapter}for(const link of links){const selected=link.hash===`#${active.id}`;link.classList.toggle('active',selected);if(selected)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')}positionBookmark();scheduled=false}
addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update)}},{passive:true});addEventListener('resize',()=>{if(innerWidth>699){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}update()});
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)});
addEventListener('keydown',event=>{if(event.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.focus()}});update();

// Content comes exclusively from the reviewed, local bilingual document.
const languageSwitch=document.querySelector('.language-switch');
const languageOptions=document.querySelector('.language-options');
function closeLanguageMenu(){if(!languageOptions)return;languageOptions.hidden=true;languageSwitch.setAttribute('aria-expanded','false');}
const caseTitle=document.body.dataset.caseTitle||'Segway-Ninebot | Zhenli Liu';
const titles={en:caseTitle,zh:caseTitle};
function setLanguage(language,persist=true){
 const lang=language==='zh'?'zh':'en';
 const localCase = document.querySelector('.case-page.l2');
 const readingChapter = localCase && persist && window.scrollY > 0
   ? chapters.filter(chapter => chapter.getBoundingClientRect().top <= innerHeight * .35).pop()
   : null;
 const anchor = readingChapter || (location.hash && document.getElementById(location.hash.slice(1)));
 if (localCase) {
   const url = new URL(location.href);
   url.searchParams.set('lang', lang);
   if (readingChapter) url.hash = readingChapter.id;
   history.replaceState(null, '', url);
 }
 document.documentElement.lang=lang==='zh'?'zh-CN':'en';
 for(const panel of document.querySelectorAll('[data-language]'))panel.hidden=panel.dataset.language!==lang;
 document.title=titles[lang];
 const description=document.querySelector('meta[name="description"]');
 const overview=document.querySelector(`.case-hero-content[data-language="${lang}"]`);
 if(description)description.content=overview?overview.textContent.trim().replace(/\s+/g,' ').slice(0,180):caseTitle;
 for(const element of document.querySelectorAll('[data-en][data-zh]'))element.innerHTML=element.dataset[lang];
 languageSwitch.classList.toggle('zh',lang==='zh');
 if(languageOptions){
  languageSwitch.querySelector('.current-language').textContent=lang==='zh'?'中':'EN';
  languageSwitch.setAttribute('aria-label',lang==='zh'?'选择语言，当前为中文':'Choose language, currently English');
  for(const option of languageOptions.querySelectorAll('[data-locale]'))option.setAttribute('aria-pressed',String(option.dataset.locale===lang));
 }else{
  languageSwitch.setAttribute('aria-checked',String(lang==='zh'));
  languageSwitch.setAttribute('aria-label',lang==='zh'?'当前为中文，切换为英文':'Current language: English. Switch to Chinese');
 }
 if(persist){try{localStorage.setItem('segway-language',lang)}catch{}}
 if(anchor)requestAnimationFrame(()=>anchor.scrollIntoView({behavior:'instant',block:'start'}));
 requestAnimationFrame(update);
}
if(languageOptions){
 languageSwitch.addEventListener('click',()=>{const open=languageOptions.hidden;languageOptions.hidden=!open;languageSwitch.setAttribute('aria-expanded',String(open));});
 languageOptions.addEventListener('click',event=>{const option=event.target.closest('[data-locale]');if(!option)return;setLanguage(option.dataset.locale);closeLanguageMenu();languageSwitch.focus();});
 document.addEventListener('click',event=>{if(!event.target.closest('.language-dropdown'))closeLanguageMenu();});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!languageOptions.hidden){closeLanguageMenu();languageSwitch.focus();}});
}else languageSwitch.addEventListener('click',()=>setLanguage(document.documentElement.lang==='zh-CN'?'en':'zh'));
let preferredLanguage='en';try{preferredLanguage=new URLSearchParams(location.search).get('lang')||localStorage.getItem('segway-language')||'en'}catch{}
setLanguage(preferredLanguage,false);

// Reposition after font metrics or bilingual line wrapping changes.
if('ResizeObserver' in window)new ResizeObserver(positionBookmark).observe(toc);
document.fonts.ready.then(()=>{positionBookmark();requestAnimationFrame(()=>toc.classList.add('motion-ready'))});

// Preserve the proportions of the Figma collaboration diagram on narrow screens.
for(const figure of document.querySelectorAll('.scaled-figure')){new ResizeObserver(()=>{figure.style.setProperty('--figure-scale',Math.min(1,figure.clientWidth/432));}).observe(figure);}
