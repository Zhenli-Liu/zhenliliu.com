(()=>{
 const $=s=>document.querySelector(s)
 const lang=document.documentElement.lang.startsWith('zh')?'zh':'en'
 const strip=$('.b-symbols')
 const demo=strip.closest('.vl-demo')
 const layouts=document.querySelectorAll('.vl-controls button')
 const symbols=[...strip.querySelectorAll('button')]
 const readings=document.querySelectorAll('.vl-reading>div')
 const orbitSurface=strip.querySelector('.vl-orbit')
 const glint=orbitSurface.querySelector('.orbit-glint')
 const followLight=portfolioOrbit.followLight(glint)
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 for(const film of document.querySelectorAll('.b-sequence video')){
   if(lang==='en')film.src='assets/video/brand-personality-en.mp4'
   if(!still.matches && !navigator.connection?.saveData)film.dataset.poster='assets/video/brand-opening.png'
 }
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
   const angle=parseFloat(getComputedStyle(symbols[selected]).getPropertyValue('--angle'))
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
   if(event.source!==lab.contentWindow)return
   if(event.data?.type==='portfolio-motion-reveal'){
     const box=lab.getBoundingClientRect()
     const top=$('.home-header').getBoundingClientRect().bottom+12
     const bottom=event.data.bottom
     if(box.height && Number.isFinite(bottom) && bottom>0 && bottom<=box.height){
       const target=Math.min(top,innerHeight-bottom-12)
       if(box.top<target-8 || box.top+bottom>innerHeight){
         window.scrollBy({top:box.top-target,behavior:'instant'})
       }
     }
     return
   }
   if(event.data?.type!=='portfolio-motion-height')return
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
     else if(!frame.hasAttribute('src'))frame.src=(frame===home?'index.html':'brand-motion.html')+'?lang='+lang+(frame===lab?'&v=motion-controls':'')
   }
 }
 window.addEventListener('hashchange',load)
 load()
})()


// Use the homepage score for both the samples and their amplitude plots.
;(() => {
  const page = document.getElementById('brand-sound')
  const status = page.querySelector('#cue-status')
  const en = document.documentElement.lang === 'en'
  const rows = page.querySelectorAll('[data-cue]')
  const notes = page.querySelectorAll('[data-note]')
  const modes = page.querySelectorAll('[data-accent]')
  const sounds = window.homeSound
  const samples = new Map()
  let context, current, accent = false

  function symbolFor(card, id) {
    const symbol = card.querySelector('svg').cloneNode(true)
    const axis = symbol.querySelector('[id]')
    if (axis) {
      axis.id = id
      symbol.querySelectorAll('use').forEach(use => use.setAttribute('href', '#' + id))
    }
    return symbol
  }
  const strip = document.querySelector('.start-notes')
  notes.forEach((button, i) => {
    const card = document.getElementById('principle-' + i).parentElement
    const tile = document.createElement('span')
    tile.append(symbolFor(card, 'start-axis'))
    strip.append(tile)
    button.prepend(symbolFor(card, 'sound-axis'))
    button.querySelector('.note-name').textContent = card.querySelector('strong').textContent
  })

  function plot(svg, {buffer, duration}) {
    const samples = buffer.getChannelData(0)
    const stride = duration * buffer.sampleRate / 100
    const peaks = Array.from({length: 100}, (_, i) => {
      let peak = 0
      for (let j = Math.floor(i * stride); j < (i + 1) * stride; j++) {
        peak = Math.max(peak, Math.abs(samples[j]))
      }
      return peak
    })
    const max = Math.max(...peaks)
    const path = document.createElementNS(svg.namespaceURI, 'path')
    path.setAttribute('d', peaks.map((peak, i) => {
      const h = 1 + 21 * Math.sqrt(peak / max)
      return 'M' + (i * 4 + 2) + ' ' + (24 - h) + 'v' + (h * 2)
    }).join(' '))
    svg.replaceChildren(path, path.cloneNode())
  }

  function sample(button) {
    const {cue, note} = button.dataset
    const key = cue || note + ':' + accent
    if (!samples.has(key)) {
      samples.set(key, cue ? sounds[cue]() : sounds.note(Number(note), accent))
    }
    return samples.get(key)
  }

  function stop() {
    if (!current) return
    const {source, button, animation} = current
    current = null
    if (source) {
      source.onended = null
      source.stop()
      source.disconnect()
    }
    animation?.cancel()
    button.setAttribute('aria-pressed', 'false')
    status.textContent = ''
  }

  function unavailable() {
    status.textContent = en ? 'Audio unavailable. Check your browser’s audio settings.' : '暂时无法播放，请检查浏览器的声音设置。'
  }

  async function listen(button) {
    const repeat = current?.button === button
    stop()
    if (repeat) return
    const request = {button}
    current = request
    try {
      context ||= new AudioContext({latencyHint:'interactive'})
      const [{buffer, duration}] = await Promise.all([sample(button), context.resume()])
      if (current !== request) return
      const source = context.createBufferSource()
      source.buffer = buffer
      source.connect(context.destination)
      source.onended = stop
      source.start(0, 0, duration)
      request.source = source
      button.setAttribute('aria-pressed', 'true')
      const name = button.querySelector('.cue-label > span, .note-name').textContent
      status.textContent = (en ? 'Playing · ' : '正在播放 · ') + name
      const progress = button.querySelector('.cue-wave path:last-child')
      if (progress && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        request.animation = progress.animate({clipPath:['inset(0 100% 0 0)', 'inset(0)']}, duration * 1000)
      }
    } catch {
      if (request !== current) return
      stop()
      unavailable()
    }
  }

  if (!sounds || !window.OfflineAudioContext) {
    page.querySelectorAll('button').forEach(button => button.disabled = true)
    unavailable()
    return
  }
  for (const button of [...rows, ...notes]) button.onclick = () => listen(button)
  for (const mode of modes) mode.onclick = () => {
    stop()
    accent = mode.dataset.accent === 'strong'
    modes.forEach(item => item.setAttribute('aria-pressed', item === mode))
  }
  function update() {
    if (page.hidden) return stop()
    for (const button of rows) {
      const svg = button.querySelector('svg')
      if (svg.firstChild) continue
      sample(button).then(clip => {
        plot(svg, clip)
        button.querySelector('.cue-length').textContent = clip.duration.toFixed(2) + ' s'
      }).catch(unavailable)
    }
  }
  update()
  new MutationObserver(update).observe(page, {attributeFilter:['hidden']})
  window.addEventListener('pagehide', stop)
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop() })
  document.addEventListener('keydown', e => { if (e.key === 'Escape') stop() })
})()
