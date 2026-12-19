(()=>{
 const en=new URLSearchParams(location.search).get('lang')==='en'
 document.documentElement.lang=en?'en':'zh-CN'
 const $=q=>document.querySelector(q)
 const play=$('#play'),seek=$('#seek'),form=$('form')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const lab=window.silkPreview={}
 const options=[
 ['expansion','扩张倍率','Halo scale',1,1.3,.01,1.13,''],
 ['period','呼吸周期','Breathing',2,10,.5,5.5,'s'],
 ['soft','柔光半径','Blur',0,20,1,1,'px'],
 ['intensity','柔光强度','Glow',0,1,.01,.18,''],
 ['spin','旋转周期','Color rotation',3,24,.5,12.5,'s'],
 ['flow','字标渐变周期','Wordmark flow',2,24,1,10,'s'],
 ['grow','色块展开比例','Strip growth',1,2.5,.05,1.65,''],
 ['turn','标识旋转','Logo rotation',0,900,10,340,'ms'],
 ['duration','重新聚合','Regroup',400,1800,20,960,'ms'],
 ['typing','输入时长（不含换行）','Typing budget',500,3500,10,1660,'ms']
 ]
 const sync=options.map(([key,zh,name,min,max,step,value,unit])=>{
   const label=document.createElement('label')
   label.innerHTML='<span>'+(en?name:zh)+'</span><output></output><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'">'
   const halo=['expansion','period','soft','intensity','spin'].includes(key)
   const group=halo?$('#halo-controls'):$('fieldset')
   group.append(label)
   const input=label.querySelector('input')
   input.setAttribute('aria-label',en?name:zh)
   const title=label.querySelector('span')
   const output=label.querySelector('output')
   let width=0, titleEnd=0, valueStart=0, drag=null, frame=0
   function paint(){
     const fraction=drag ? drag.fraction : (input.valueAsNumber-min)/(max-min)
     const travel=width*fraction
     label.style.setProperty('--travel',travel+'px')
     const x=14+travel
     label.classList.toggle('near-text', (x>=17 && x<=titleEnd) || (x>=valueStart && x<=width+11))
   }
   const observer=new ResizeObserver(()=>{
     width=Math.max(0,label.clientWidth-28)
     titleEnd=title.offsetLeft+title.offsetWidth+4
     valueStart=output.offsetLeft-4
     paint()
   })
   for(const part of [label,title,output]) observer.observe(part)

   input.oninput=()=>{
     lab[key]=input.valueAsNumber
     output.textContent=input.value+unit
     input.setAttribute('aria-valuetext',output.textContent)
     document.body.style.setProperty('--'+key,output.textContent)
     paint()
     if(halo)updateHalo()
   }
   // Follow the pointer continuously, but keep the original parameter increments.
   function commit(){
     frame=0
     const previous=input.value
     input.valueAsNumber=min+drag.fraction*(max-min)
     if(input.value!==previous) input.oninput()
     else paint()
   }
   function move(event){
     if(drag?.id!==event.pointerId)return
     drag.fraction=Math.max(0,Math.min(1,(event.clientX-drag.start)/width))
     if(!frame)frame=requestAnimationFrame(commit)
   }
   input.onpointerdown=event=>{
     if(event.button!==0 || !event.isPrimary || !width)return
     event.preventDefault()
     drag={id:event.pointerId,start:input.getBoundingClientRect().left+14}
     input.setPointerCapture(event.pointerId)
     input.focus({preventScroll:true})
     label.classList.add('dragging')
     move(event)
   }
   input.onpointermove=move
   input.onpointerup=move
   input.onlostpointercapture=event=>{
     if(drag?.id!==event.pointerId)return
     cancelAnimationFrame(frame)
     commit()
     drag=null
     label.classList.remove('dragging')
     paint()
   }
   return input.oninput
 })
 const preview=$('#halo-lab article'), code=$('#halo-lab pre')
 const feedback=$('#halo-feedback')
 const text=(selector,english,chinese)=>$(selector).textContent=en?english:chinese
 text('#halo-lab h2','Halo playground','光环实验区')
 text('#halo-lab p','Move the pointer across the preview to steer the highlight. Scale and timing control its breathing rhythm. Blur and glow shape the light behind the rotating bands.','在预览区移动鼠标，高光会沿光环跟随指针。扩张倍率和周期控制呼吸节奏，柔光半径和强度调节旋转色带背后的光晕。')
 text('#preview-halo','Preview','预览')
 text('#code-halo','Code','代码')
 const copyIcon=$('#copy-halo')
 const ring=preview.querySelector('.silk-light')
 const markup=ring.outerHTML
 function trackHighlight(surface){
   const halo=surface.querySelector('.playground-halo')
   const light=halo.querySelector('.orbit-glint')
   let bearing=0
   surface.addEventListener('pointermove',event=>{
     if(event.pointerType==='touch') return
     const box=halo.getBoundingClientRect()
     const x=event.clientX-box.left-box.width/2
     const y=event.clientY-box.top-box.height/2
     const delta=Math.atan2(y,x)-bearing
     bearing+=Math.atan2(Math.sin(delta),Math.cos(delta))
     light.style.setProperty('--bearing',bearing+'rad')
     light.style.setProperty('--power',Math.min(.98,Math.hypot(x,y)*2/box.width))
   })
   surface.addEventListener('pointerleave',()=>light.style.removeProperty('--power'))
 }
 trackHighlight(preview)

 const palette=getComputedStyle(ring)
 const colors=['mint','blue','pink','ease-out'].map(key=>'  --'+key+': '+palette.getPropertyValue('--'+key).trim()+';').join('\n')
 // Export only the opening ring's layers, never the wordmark or central mark.
 const layers=[]
 for(const sheet of document.styleSheets){
   if(!sheet.href || !/\/(silk|orbit-motion)\.css/.test(sheet.href)) continue
   try{
     for(const rule of sheet.cssRules){
       if(/^\.(silk-(light|halo|edge|ribbon)|orbit-glint)\b/.test(rule.selectorText) ||
          ['silk-flow','silk-breathe'].includes(rule.name)) layers.push(rule.cssText)
     }
   }catch{ /* Some file:// previews restrict access to linked stylesheets. */ }
 }
 const base=layers.length ? layers.join('\n') : '@import "silk.css";\n@import "orbit-motion.css";'
 function haloCSS(settings){
   return `.silk-light.playground-halo {
${colors}
  --expansion: ${settings.expansion};
  position: relative;
  inset: auto;
  width: 190px;
  aspect-ratio: 1;
  animation: silk-breathe ${settings.period}s ease-in-out infinite;
}
.playground-halo .silk-halo {
  filter: blur(${settings.soft}px);
  opacity: ${settings.intensity};
}
.silk-light.playground-halo > div::before {
  animation-duration: ${settings.spin}s !important;
}
.silk-light.playground-halo > .silk-edge::before {
  animation-duration: ${settings.spin*1.375}s !important;
}
@media (prefers-reduced-motion: reduce) {
  .silk-light.playground-halo,
  .silk-light.playground-halo > div::before { animation: none !important; }
}`
 }
 const defaults=Object.fromEntries(options.map(([key,,,,,,value])=>[key,value]))
 const baseline=haloCSS(defaults).split('\n')
 let mode='preview', fullCode=''
 text('#changes-halo','Changes','变化')
 function showChanges(css){
   const groups=[]
   let selector,group
   css.split('\n').forEach((line,i)=>{
     if(line.endsWith('{')){
       selector=line.slice(0,-2)
       group=null
     }else if(line!==baseline[i]){
       if(!group){
         group=[selector,[],[]]
         groups.push(group)
       }
       group[1].push(baseline[i].trim())
       group[2].push(line.trim())
     }
   })
   copyIcon.hidden=!groups.length
   if(groups.length)renderCodeDiff(code,groups)
   else code.textContent=en?'All settings are at their defaults. Move a slider to compare values.':'当前为默认值。拖动下方滑杆，查看调整前后的差异。'
 }
 function updateHalo(){
   const css=haloCSS(lab)
   $('#halo-style').textContent=css
   fullCode='<style>\n'+base+'\n'+css+'\n</style>\n'+'<div style="display:grid;place-items:center;min-height:240px">'+markup+'</div>\n<script>('+trackHighlight.toString()+')(document.currentScript.previousElementSibling)</script>'
   if(mode==='changes')showChanges(css)
   else code.textContent=fullCode
   feedback.textContent=''
   delete copyIcon.dataset.copied
 }
 function setView(next){
   mode=next
   preview.hidden=mode!=='preview'
   code.parentElement.hidden=mode==='preview'
   copyIcon.hidden=false
   for(const button of views)button.setAttribute('aria-pressed',String(button.id===mode+'-halo'))
   updateHalo()
   code.scrollTop=0
 }
 const views=[...document.querySelectorAll('#halo-lab nav button')]
 for(const button of views)button.onclick=()=>setView(button.id.split('-')[0])
 copyIcon.title=en?'Copy full code':'复制完整代码'
 copyIcon.setAttribute('aria-label',copyIcon.title)
 $('#copy-halo').onclick=async()=>{
   try{
     await navigator.clipboard.writeText(fullCode)
     copyIcon.dataset.copied=''
     setTimeout(()=>delete copyIcon.dataset.copied,1600)
     feedback.textContent=en?'Copied':'已复制'
   }catch{
     setView('code')
     getSelection().selectAllChildren(code)
     feedback.textContent=en?'Code selected. Copy manually.':'已选中代码，请手动复制'
   }
 }
 sync.forEach(fn=>fn())
 setView('preview')
 $('#restore').textContent=en?'Reset defaults':'恢复默认参数'
 form.onreset=()=>requestAnimationFrame(()=>{
   sync.forEach(fn=>fn())
   seek.value=position
 })
 const ticks=$('.ticks')
 const time=$('#time')
 const duration=Number(seek.max)
 const tickInterval=50
 const marks=Array.from({length:duration/tickInterval+1},()=>ticks.appendChild(document.createElement('i')))
 let position=0, lastMark=-1
 seek.setAttribute('aria-label',en?'Animation timeline':'动画时间轴')
 function showPosition(ms){
   position=ms
   seek.value=ms
   const seconds=(ms/1000).toFixed(2)
   time.textContent=seconds+'s'
   seek.setAttribute('aria-valuetext',seconds+(en?' seconds':' 秒'))
   ticks.style.setProperty('--position',ms/duration*100+'%')
   const current=Math.floor(ms/tickInterval)
   while(lastMark<current)marks[++lastMark].classList.add('past')
   while(lastMark>current)marks[lastMark--].classList.remove('past')
 }
 let render,animations=[],frame,playing=false
 lab.capture=(actors,layer)=>{
   animations=[...new Set([...actors,...layer.getAnimations({subtree:true})])]
   animations.forEach(a=>a.pause())
 }
 function state(active){
   playing=active
   cancelAnimationFrame(frame)
   play.dataset.state=active?'pause':lab.scrubbing?'play':'replay'
   play.title=active?(en?'Pause':'暂停'):(lab.scrubbing?(en?'Play':'播放'):(en?'Replay':'重播'))
   play.setAttribute('aria-label',play.title)
 }
 function draw(ms){
   if(!lab.scrubbing){
     lab.scrubbing=true
     render(true)
   }
   showPosition(ms)
   animations.forEach(a=>a.currentTime=ms)
   const letters=lab.letters||[]
   const count=Math.floor(letters.length*Math.max(0,ms-3400)/1800)
   letters.forEach((el,i)=>{
     el.classList.toggle('typed',i<count)
     el.classList.toggle('cursor',i===count)
   })
   if(ms>=duration){
     lab.scrubbing=false
     state(false)
     animations=[]
     render(false)
   }
 }
 function start(){
   const from=performance.now()-(lab.scrubbing?seek.valueAsNumber:0)
   state(true)
   function tick(){
     draw(Math.min(duration,performance.now()-from))
     if(playing)frame=requestAnimationFrame(tick)
   }
   tick()
 }
 seek.oninput=()=>{draw(seek.valueAsNumber);state(false)}
 play.onclick=()=>playing?state(false):start()
 function init(){
   state(false)
   play.parentNode.hidden=reduced.matches
   play.parentNode.style.display=reduced.matches?'none':'flex'
   lab.scrubbing=false
   if(reduced.matches)render(false)
   else start()
 }
 lab.start=fn=>{render=fn;init()}
 reduced.onchange=init
 let previousWidth=innerWidth
 function reportHeight(){
   const height=Math.ceil(form.getBoundingClientRect().bottom+window.scrollY+16)
   const haloTop=$('#halo-lab').getBoundingClientRect().top+scrollY
   parent.postMessage({type:'portfolio-motion-height',height,haloTop},'*')
 }
 window.addEventListener('resize',()=>{
   if(previousWidth!==innerWidth){
     previousWidth=innerWidth
     if(lab.scrubbing){lab.scrubbing=false;draw(seek.valueAsNumber)}
   }
   reportHeight()
 })
 const layoutObserver=new ResizeObserver(reportHeight)
 layoutObserver.observe(form)
 layoutObserver.observe($('#hero'))
 document.fonts.ready.then(reportHeight)
 requestAnimationFrame(reportHeight)
})()
