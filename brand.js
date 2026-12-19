(()=>{
 const $=s=>document.querySelector(s)
 const lang=document.documentElement.lang.startsWith('zh')?'zh':'en'
 if(lang==='en')$('.b-sequence img').src='assets/brand-sequence-en.gif'
 const strip=$('.b-symbols')
 const demo=strip.closest('.vl-demo')
 const layouts=document.querySelectorAll('.vl-controls button')
 const symbols=[...strip.querySelectorAll('button')]
 const readings=document.querySelectorAll('.vl-reading>div')
 const orbitSurface=strip.querySelector('.vl-orbit')
 const glint=orbitSurface.querySelector('.orbit-glint')
 const followLight=portfolioOrbit.followLight(glint)
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 let selected=0, rotation=0, detailTimer
 strip.addEventListener('pointermove',event=>{
   if(!strip.classList.contains('orbit')||still.matches||event.pointerType!=='mouse')return
   const box=orbitSurface.getBoundingClientRect()
   followLight(event.clientX-box.left-box.width/2,event.clientY-box.top-box.height/2,box.width)
 })
 strip.addEventListener('pointerleave',()=>glint.style.removeProperty('--power'))
 function showDetail(){
   readings.forEach((item,index)=>item.hidden=index!==selected)
   demo.classList.remove('vl-pending')
 }
 function rotateToSelection(){
   const angle=parseFloat(symbols[selected].style.getPropertyValue('--angle'))
   const next=portfolioOrbit.turnToRight(angle,rotation)
   const change=next-rotation
   rotation=next
   strip.style.setProperty('--vl-turn',rotation+'deg')
   return change
 }
 layouts.forEach((btn,index)=>btn.onclick=()=>{
   clearTimeout(detailTimer)
   const orbit=index===1
   strip.classList.add('vl-ready')
   strip.classList.remove('vl-spinning')
   strip.classList.toggle('orbit',orbit)
   demo.classList.toggle('vl-round',orbit)
   if(orbit)rotateToSelection()
   showDetail()
   layouts.forEach(item=>item.setAttribute('aria-pressed',String(item===btn)))
 })
 symbols.forEach((btn,index)=>{
   function select(){
     if(selected===index)return
     clearTimeout(detailTimer)
     selected=index
     symbols.forEach((item,i)=>item.setAttribute('aria-pressed',String(i===index)))
     if(strip.classList.contains('orbit')){
       strip.classList.add('vl-spinning')
       if(rotateToSelection()&&!still.matches){
         demo.classList.add('vl-pending')
         detailTimer=setTimeout(showDetail,820)
         return
       }
     }
     showDetail()
   }
   btn.onpointerenter=e=>{if(e.pointerType==='mouse'&&!strip.classList.contains('orbit'))select()}
   btn.onfocus=()=>{if(!strip.classList.contains('orbit'))select()}
   btn.onclick=select
 })
 const surface=$('.b-surface')
 let angle=0
 function rotate(delta){
   angle+=delta
   surface.querySelector('output').value=((Math.round(angle+45)%360+360)%360)+'°'
   surface.style.setProperty('--turn',angle+45+'deg')
 }
 surface.onpointerdown=surface.onpointermove=e=>{
   if(surface.dataset.mode==='1')return
   const marks=surface.querySelectorAll('.b-logo')
   const right=surface.dataset.mode==='2' && e.clientX>surface.getBoundingClientRect().left+surface.clientWidth/2
   const r=marks[right?1:0].getBoundingClientRect()
   if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<5)return
   const d=Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)-angle*Math.PI/180
   rotate(Math.atan2(Math.sin(d),Math.cos(d))*180/Math.PI)
 }
 surface.onkeydown=e=>{
   if(surface.dataset.mode!=='1'&&['ArrowLeft','ArrowRight'].includes(e.key))rotate(e.key==='ArrowLeft'?-15:15)
 }
 const home=$('[data-home]'),lab=$('[data-lab]')
 let haloTop
 function jumpToHalo(){
   if(location.hash!=='#halo-playground'||!lab.hasAttribute('data-jump-to-halo')||!Number.isFinite(haloTop))return
   delete lab.dataset.jumpToHalo
   window.scrollBy({top:lab.getBoundingClientRect().top+haloTop-80,behavior:'instant'})
 }
 lab.addEventListener('showhalo',jumpToHalo)
 window.addEventListener('message',event=>{
   if(event.source!==lab.contentWindow||event.data?.type!=='portfolio-motion-height')return
   const height=event.data.height
   if(Number.isFinite(height)&&height>=300&&height<=3000){
     lab.style.height=Math.ceil(height)+'px'
     haloTop=event.data.haloTop
     jumpToHalo()
   }
 })
 function size(){
   const w=Number($('#brand-applications [aria-pressed=true]').dataset.width)
   const h=w===1280?850:w===768?1024:844
   const scale=Math.min(1,$('#brand-applications').clientWidth/w)
   home.style.cssText='width:'+w+'px;height:'+h+'px;transform:scale('+scale+')'
   home.parentElement.style.cssText='width:'+w*scale+'px;height:'+h*scale+'px'
 }
 new ResizeObserver(size).observe($('#brand-applications'))
 for(const group of document.querySelectorAll('.b-tools')){
   group.onclick=e=>{
     const btn=e.target.closest('button')
     if(!btn)return
     for(const item of group.children)item.setAttribute('aria-pressed',String(item===btn))
     if(btn.dataset.width)size()
     else{
       surface.dataset.mode=btn.dataset.mode
       surface.tabIndex=btn.dataset.mode==='1'?-1:0
       document.querySelectorAll('.bm-note p').forEach((p,i)=>p.hidden=i!==Number(btn.dataset.mode))
       rotate(-angle)
     }
   }
 }
 function load(){
   if(lab.closest('section').hidden)haloTop=undefined
   for(const frame of [home,lab]){
     if(frame.closest('section').hidden)frame.removeAttribute('src')
     else if(!frame.hasAttribute('src'))frame.src=(frame===home?'index.html':'brand-motion.html')+'?lang='+lang+(frame===lab?'&v=halo-lab':'')
   }
 }
 window.addEventListener('hashchange',load)
 load()
})()

