(()=>{
 const en=new URLSearchParams(location.search).get('lang')!=='zh'
 document.documentElement.lang=en?'en':'zh-CN'
 const $=q=>document.querySelector(q)
 const play=$('#play'),seek=$('#seek'),form=$('form')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const lab=window.silkPreview={stacked:true}
 const scenes={
   flow:['字标','Flow','观察亮色扫过字标的速度。周期越短，扫过越快。','A shorter cycle moves the highlight across the wordmark faster.'],
   grow:['色块','Strip','对比绿色色块与相邻色块的宽度。比例为 1 时，五块等宽。','Compare the green tile with its neighbours. At 1, all five have equal width.'],
   turn:['旋转','Turn','观察中心标识转向的速度。设为 0 时，标识会立即转向。','Watch the centre mark turn. At 0 ms it turns instantly.'],
   duration:['聚合','Regroup','观察五个色块从横排聚成圆环的过程。','Watch the five tiles move from a row into a ring.'],
   typing:['输入','Type','两行文字共用这段输入时间，换行另停顿 170 毫秒。','Both lines share this typing time. The line break adds a 170 ms pause.']
 }
 const options=[
 ['expansion','扩张倍率','Halo scale',1,1.3,.01,1.13,''],
 ['period','呼吸周期','Breathing',2,10,.5,5.5,'s'],
 ['soft','柔光半径','Blur',0,20,1,1,'px'],
 ['intensity','柔光强度','Glow',0,1,.01,.18,''],
 ['spin','旋转周期','Color rotation',3,24,.5,12.5,'s'],
 ['flow','字标渐变周期','Wordmark flow',2,24,1,10,'s'],
 ['grow','色块展开比例','Strip growth',1,2.5,.05,1.65,''],
 ['turn','标识旋转时长','Rotation time',0,900,10,340,'ms'],
 ['duration','重新聚合时长','Regroup time',400,1800,20,960,'ms'],
 ['typing','文字输入时长','Typing time',500,3500,10,1660,'ms']
 ]
 const sync=options.map(([key,zh,name,min,max,step,value,unit])=>{
   const slider=document.createElement('ds-slider')
   const id='motion-'+key
   slider.dataset.suffix=unit
   slider.innerHTML='<label for="'+id+'">'+(en?name:zh)+'</label><output for="'+id+'"></output>'+
     '<input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'">'
   const halo=!scenes[key]
   const group=halo?$('#halo-controls'):$('fieldset')
   group.append(slider)
   const input=slider.querySelector('input')
   if(!halo){
     const tab=document.createElement('button')
     tab.type='button'
     tab.dataset.key=slider.dataset.key=key
     tab.textContent=scenes[key][en?1:0]
     tab.setAttribute('aria-controls',id)
     tab.onclick=()=>replay(key)
     $('#scene-tabs').append(tab)
     input.setAttribute('aria-controls','hero')
     input.setAttribute('aria-describedby','scene-hint')
     input.onchange=()=>replay(key)
     input.onpointerdown=()=>{if(scene!==key)restart(key)}
   }
   function update(event){
     lab[key]=input.valueAsNumber
     document.body.style.setProperty(key==='turn'?'--turn-time':'--'+key,input.value+unit)
     if(halo)updateHalo()
     else if(event)previewParameter(key)
   }
   input.addEventListener('input',update)
   return update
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
 text('#restore','Reset defaults','恢复默认参数')
 text('#halo-reset','Reset halo','恢复光环默认参数')
 $('#scene-tabs').setAttribute('aria-label',en?'Motion parameter':'动效参数')
 $('#halo-reset').onclick=()=>{
   for(const input of document.querySelectorAll('#halo-controls input')){
     input.value=input.defaultValue
     input.dispatchEvent(new Event('input'))
   }
 }
 form.onreset=()=>requestAnimationFrame(()=>{
   sync.forEach(fn=>fn())
   replay(scene)
 })

 const hero=$('#hero'),ticks=$('.ticks'),time=$('#time')
 const marks=Array.from({length:101},()=>ticks.appendChild(document.createElement('i')))
 const typeStart=3400,linePause=170
 let render,scene='intro',selected='flow',duration=0,position=0,lastMark=-1,frame,playing=false
 let animations=[],regroup=[],effect,breakAt
 seek.setAttribute('aria-label',en?'Animation timeline':'动画时间轴')
 function showPosition(ms){
   position=ms
   seek.value=ms
   const seconds=(ms/1000).toFixed(2)
   time.textContent=seconds+' / '+(duration/1000).toFixed(2)+'s'
   seek.setAttribute('aria-valuetext',seconds+(en?' seconds':' 秒'))
   const percent=duration?ms/duration*100:100
   ticks.style.setProperty('--position',percent+'%')
   const current=Math.min(100,Math.floor(percent))
   while(lastMark<current)marks[++lastMark].classList.add('past')
   while(lastMark>current)marks[lastMark--].classList.remove('past')
 }
 lab.capture=(actors,layer)=>{
   if(scene==='duration')regroup=actors
   animations=[...new Set([...actors,...layer.getAnimations({subtree:true})])]
   animations.forEach(a=>a.pause())
 }
 function state(active){
   playing=active
   cancelAnimationFrame(frame)
   play.dataset.state=active?'pause':position>=duration?'replay':'play'
   play.title=active?(en?'Pause':'暂停'):position>=duration?(en?'Replay':'重播'):(en?'Play':'播放')
   play.setAttribute('aria-label',play.title)
 }
 function setLength(){
   duration={
     intro:typeStart+lab.typing+linePause+70,flow:lab.flow*1000,grow:780,
     turn:lab.turn,duration:lab.duration,typing:lab.typing+linePause
   }[scene]
   seek.max=duration
   seek.disabled=play.disabled=!duration
   if(scene==='grow')effect.setKeyframes([{flexGrow:1},{flexGrow:lab.grow}])
   if(scene==='turn')effect.updateTiming({duration})
   if(scene==='duration')regroup.forEach(a=>a.effect.updateTiming({duration}))
 }
 function prepare(key){
   state(false)
   scene=key
   const intro=key==='intro'
   if(!intro)selected=key
   for(const node of form.querySelectorAll('[data-key]')){
     const chosen=node.dataset.key===selected
     if(node.tagName==='BUTTON')node.setAttribute('aria-pressed',chosen)
     else{
       node.toggleAttribute('data-selected',chosen)
       node.toggleAttribute('data-active',chosen&&!intro)
     }
   }
   $('#scene-title').textContent=intro?(en?'Opening preview':'开场预览'):$('#motion-'+key).labels[0].textContent
   $('#scene-hint').textContent=intro?
     (en?'Adjust a slider to preview one effect. Release to replay.':'拖动滑杆预览，松手后重播。'):scenes[key][en?3:2]
   if(reduced.matches)text('#scene-hint','Reduced motion is on. The preview shows the final frame.','已开启减少动态效果，预览仅显示最后一帧。')
   hero.dataset.scene=key
   hero.inert=true
   lab.demo=intro?null:key
   lab.scrubbing=true
   lab.letters=[]
   animations=[]
   regroup=[]
   effect=null
   render(intro&&!reduced.matches)
   const letters=lab.letters
   breakAt=letters.findIndex(el=>el.parentNode!==letters[0].parentNode)
   if(key==='grow'||key==='turn'){
     const grow=key==='grow'
     const target=grow?$('#hero .strip .n1'):$('#hero .interactive .mark')
     if(grow)target.classList.add('lit')
     const clip=target.animate(grow?[]:[{rotate:'0deg'},{rotate:'135deg'}],{
       duration:grow?780:lab.turn,fill:'both',
       easing:grow?'cubic-bezier(.24,.68,.16,1)':'cubic-bezier(.2,.72,.21,1)'
     })
     clip.pause()
     effect=clip.effect
     animations.forEach(a=>a.currentTime=Math.max(lab.duration,1000))
     animations=[clip]
   }
   const flow=$('#hero .identity-trigger').getAnimations().find(a=>a.animationName==='wordmark-flow')
   if(flow){
     flow.pause()
     if(key==='flow'||intro)animations.push(flow)
   }
   setLength()
 }
 function draw(ms){
   showPosition(ms)
   animations.forEach(a=>a.currentTime=ms)
   const letters=lab.letters
   let count=letters.length
   if((scene==='intro'||scene==='typing')&&letters.length){
     const elapsed=Math.max(0,ms-(scene==='intro'?typeStart:0))
     const pause=Math.min(linePause,Math.max(0,elapsed-lab.typing*breakAt/letters.length))
     count=Math.min(letters.length,Math.floor((elapsed-pause)*letters.length/lab.typing))
   }
   letters.forEach((el,i)=>{
     el.classList.toggle('typed',i<count)
     el.classList.toggle('cursor',i===count)
   })
   if(ms>=duration){
     state(false)
     if(scene==='intro'){
       lab.scrubbing=false
       animations=[]
       hero.inert=false
       render(false)
     }
   }
 }
 function start(offset){
   if(reduced.matches||!duration){draw(duration);return}
   const from=performance.now()-offset
   state(true)
   function tick(){
     draw(Math.min(duration,performance.now()-from))
     if(playing)frame=requestAnimationFrame(tick)
   }
   tick()
 }
 function restart(key){
   prepare(key)
   start(0)
 }
 // Keep the preview in view without moving the slider under a dragging finger.
 function reveal(){
   parent.postMessage({type:'portfolio-motion-reveal',bottom:form.querySelector('fieldset').getBoundingClientRect().bottom+scrollY},'*')
 }
 function replay(key){
   restart(key)
   reveal()
 }
 function previewParameter(key){
   state(false)
   if(scene!==key)prepare(key)
   else setLength()
   // Compare at a fixed elapsed time during a drag, then replay on release.
   const sample={flow:1700,grow:duration,turn:140,duration:340,typing:920}
   draw(reduced.matches?duration:Math.min(duration,sample[key]))
   state(false)
 }
 seek.oninput=()=>{
   const ms=seek.valueAsNumber
   if(!lab.scrubbing)prepare(scene)
   draw(ms)
   state(false)
 }
 play.onclick=()=>{
   if(playing)state(false)
   else if(position>=duration)replay(scene)
   else {start(position);reveal()}
 }
 function init(){
   play.parentNode.style.display=reduced.matches?'none':'flex'
   restart('intro')
 }
 lab.start=fn=>{render=fn;init()}
 reduced.onchange=init
 let previousWidth=innerWidth
 function reportHeight(){
   const box=$('#halo-lab').getBoundingClientRect()
   const height=Math.ceil(box.bottom+window.scrollY+16)
   parent.postMessage({type:'portfolio-motion-height',height,haloTop:box.top+scrollY},'*')
 }
 window.addEventListener('resize',()=>{
   if(previousWidth!==innerWidth){
     previousWidth=innerWidth
     if(lab.scrubbing){
       const resume=playing
       prepare(scene)
       if(resume)start(position)
       else {draw(position);state(false)}
     }
   }
   reportHeight()
 })
 const layoutObserver=new ResizeObserver(reportHeight)
 for(const node of [form,hero,$('#halo-lab')])layoutObserver.observe(node)
 document.fonts.ready.then(reportHeight)
 requestAnimationFrame(reportHeight)
})()
