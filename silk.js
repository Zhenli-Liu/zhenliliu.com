(()=>{
const hero=document.querySelector('#hero')
const lab=window.silkPreview
const sound=lab ? null : window.homeSound
const works=document.querySelector('#works')
const $=selector=>hero.querySelector(selector)
let zh, stopIntro=()=>{}, disposeIdentity=()=>{}
const t=(en,cn)=>zh?cn:en
const principles = [
  [
    "<svg aria-hidden=\"true\" viewBox=\"0 0 100 100\"><path d=\"M16 50H84\"/></svg>",
    [
      "Restraint",
      "克制"
    ],
    [
      "Clarity through restraint.",
      "克制建立清晰度。"
    ],
    [
      "Keep the page quiet so the work draws attention. Reserve color for decisions the reader can act on.",
      "让作品成为视觉中心。把强调色留给读者可以操作的地方。"
    ]
  ],
  [
    "<svg aria-hidden=\"true\" viewBox=\"0 0 100 100\"><g><path id=\"principle-axis\" d=\"M50 10V90\"/><use href=\"#principle-axis\" transform=\"rotate(60 50 50)\"/><use href=\"#principle-axis\" transform=\"rotate(120 50 50)\"/></g></svg>",
    [
      "Systems",
      "系统"
    ],
    [
      "Think in systems.",
      "系统优先。"
    ],
    [
      "Define a rule once. Let the same spacing, type and motion guide every project page.",
      "定义一次规则，让间距、字体和动效贯穿每个项目页面。"
    ]
  ],
  [
    "<svg aria-hidden=\"true\" viewBox=\"0 0 100 100\"><text x=\"50\" y=\"90\" font-size=\"110\">?</text></svg>",
    [
      "Thinking",
      "思考"
    ],
    [
      "Make thinking visible.",
      "让思考过程可见。"
    ],
    [
      "Show how a research finding changed a design decision. Include the alternatives and explain the trade-offs.",
      "展示一条研究发现如何改变设计决策，说明考虑过哪些方案，又为什么做出取舍。"
    ]
  ],
  [
    "<svg aria-hidden=\"true\" viewBox=\"0 0 100 100\"><text x=\"50\" y=\"87\" font-size=\"100\">&amp;</text></svg>",
    [
      "Empathy",
      "共情"
    ],
    [
      "Start with people.",
      "从人出发。"
    ],
    [
      "Respect people's needs, time, and attention. Understand their context before shaping the experience.",
      "尊重人的需求、时间与注意力。在塑造体验之前，先理解人所处的情境。"
    ]
  ],
  [
    "<svg aria-hidden=\"true\" viewBox=\"0 0 100 100\"><path d=\"M7 50H91M59 17L92 50 59 83\"/></svg>",
    [
      "Intent",
      "意图"
    ],
    [
      "Design with intent.",
      "决策有目的。"
    ],
    [
      "Ask what each choice helps someone do. Use motion, for example, to show what changed after a click.",
      "先想清楚这个设计能帮人做什么。比如，用动效让人看清点击后发生了什么变化。"
    ]
  ]
]
const points=[[18,78],[50,9],[18,26],[82,26],[82,78]]
const palette=['#2500fd','#02feb3','#161618','#fe01f0','#eeeef0']
function symbol(i){
 const [x,y]=points[i], name=t(...principles[i][1])
 return `<button class="sign n${i}" style="--i:${i};--x:${x}%;--y:${y}%;--paint:${palette[i]}" aria-label="${name}" aria-pressed="false" data-index="${i}">${principles[i][0]}<span>${name}</span></button>`
}
const row=()=>principles.map((_,i)=>symbol(i)).join('')
const logo='<div class="mark"><i></i><b></b></div>'
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const circle=(r,attrs='')=>`<circle r="${r}" ${attrs}/>`
 const tilt=(i,body)=>`<g transform="rotate(${i*72})">${body}</g>`
function graphic(){
  return circle(240,'stroke="#d9d9df" stroke-width="1.2"')+
    '<g class="satellites">'+repeat(5,i=>tilt(i,circle(2.65,'cy="-240" fill="#161618" stroke="none"')))+'</g>'
}
function draw(layer){
  const hub=layer.querySelector('.orbit')
  hub.querySelectorAll(':scope > i').forEach(i=>i.remove())
  hub.insertAdjacentHTML('afterbegin',`<svg class="drawing" aria-hidden="true" viewBox="-250 -250 500 500" fill="none" stroke="#161618">${graphic()}</svg>`)
   const ring=document.createElement('div')
   const dots=hub.querySelector('.satellites')
   ring.className='silk-light'
   ring.ariaHidden='true'
   ring.innerHTML='<div class="silk-halo"></div><div class="silk-ribbon"></div><div class="silk-edge"></div><div class="orbit-glint"></div>'
   hub.querySelector('.mark').before(ring)
   const followLight=portfolioOrbit.followLight(ring.querySelector('.orbit-glint'))
   hub.followLight=(x,y,width)=>{
    const bearing=followLight(x,y,width)
    dots.style.rotate=(bearing*.32)+'rad'
   }
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    ring.animate([{opacity:0,transform:'scale(.36)'},{opacity:1,transform:'none'}],
     {duration:820,delay:130,easing:'cubic-bezier(.22,.74,.19,1)',fill:'backwards'})
   }
  }
function seedFrame(layerBox, x, y, width, height, borderRadius){
 return {
  left:x-layerBox.left-width/2+'px',
  top:y-layerBox.top-height/2+'px',
  width:width+'px',
  height:height+'px',
  borderRadius
 }
}
function alignSilkSymbol(seed, card, animate, fromOrbit){
 if(document.body.dataset.variant!=='silk')return
 const target=card.querySelector('svg').getBoundingClientRect()
 const box=card.getBoundingClientRect()
 const size=seed.offsetWidth*.55
 const orbit={width:size+'px',transform:'translateX(0px)'}
 const landed={width:target.width+'px',transform:`translateX(${target.left+target.width/2-box.left-box.width/2}px)`}
 const frames=fromOrbit?[orbit,{...orbit,offset:.52},{...landed,offset:.94},landed]:[landed,{...landed,offset:.11},orbit]
 animate(seed.querySelector('svg'),frames)
}
function createOrbit(){
 const layer=document.createElement('div')
 layer.className='origin'
 layer.innerHTML='<div class="orbit">'+Array.from({length:8},(_,j)=>`<i style="--j:${j}"></i>`).join('')+logo+'</div><div class="signature">Zhenli.</div>'
 hero.append(layer)
 draw(layer)
 return layer
}
function animateIdentity(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const layer=createOrbit()
 const actors=[]
 const ease='cubic-bezier(.22,.74,.19,1)'
 const run=(el,frames,duration,delay=0,easing=ease)=>{
  const a=el.animate(frames,{duration,delay,easing,fill:'both'})
  actors.push(a)
  return a
 }
 const hub=layer.querySelector('.orbit')
 const silkIntro=document.body.dataset.variant==='silk'
 const stopSound=silkIntro && sound?.intro()
 const shift=silkIntro?1100:0
 if(silkIntro){
  for(const part of hub.querySelectorAll(':scope > .drawing, :scope > .silk-light')){
   run(part,[{opacity:0},{opacity:1}],480,800)
  }
 }
 const dest=hub.getBoundingClientRect()
 const cx=dest.x+dest.width/2,cy=dest.y+dest.height/2
 const radius=dest.width*(hub.orbitRadius ?? .48)
 const signature=layer.querySelector('.signature')
 const layerBox=layer.getBoundingClientRect()
 signature.style.top=cy-layerBox.top+'px'
 run(signature,[{opacity:1,transform:'translateY(8px)'},{opacity:1,offset:.6},{opacity:0}],1000,0,'linear')
 run(hub.querySelector('.mark'),[{opacity:0,transform:'scale(.15) rotate(-90deg)'},{opacity:1,transform:'scale(1.15) rotate(0deg)'}],560,silkIntro?650:0)
 actors.push(hub.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.2) rotate(80deg)'}],{duration:540,delay:1190+shift,fill:'forwards'}))
 const buttons=[...hero.querySelectorAll('.sign')]
 buttons.forEach((b,i)=>{
  const rect=b.getBoundingClientRect()
  const angle=(i*72-234)*Math.PI/180
  const ghost=document.createElement('div')
  ghost.className='seed n'+i
  ghost.style.cssText=`background:var(--principle-dark-fill,${palette[i]})`
  ghost.innerHTML=b.querySelector('svg').outerHTML.replaceAll('principle-axis','seed-axis')
  layer.append(ghost)
  const width=ghost.offsetWidth,height=ghost.offsetHeight
  const start=seedFrame(layerBox,cx,cy,width,height,'50%')
  const orbit=seedFrame(layerBox,cx+radius*Math.cos(angle),cy+radius*Math.sin(angle),width,height,'50%')
  const end=seedFrame(layerBox,rect.left+rect.width/2,rect.top+rect.height/2,rect.width,rect.height,'0px')
  alignSilkSymbol(ghost,b,(el,frames)=>run(el,frames,1450,shift+440+48*i,'linear'),true)
  run(ghost,[
   {...start,opacity:0,transform:'scale(.1)',easing:ease},
   {...orbit,opacity:1,transform:'scale(1)',offset:.35},
   {...orbit,opacity:1,transform:'scale(1)',offset:.52,easing:'cubic-bezier(.64,0,.24,1)'},
   {...end,opacity:1,transform:'scale(1)',offset:.94},
   {...end,opacity:0,transform:'scale(1)'}
  ],1450,shift+440+48*i,'linear')
  run(b,[{opacity:0},{opacity:1}],87,shift+1803+48*i)
 })
 const reveal=[$('.byline'),...hero.querySelectorAll('.statement span')]
 reveal.forEach((el,i)=>run(el,[{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],460,shift+1330+i*125))
 const events=['pointerdown','wheel','keydown','resize','touchstart']
 const deadline=Math.max(...actors.map(actor=>actor.effect.getComputedTiming().endTime))
 const fallback=lab ? null : setTimeout(finish,deadline+250)
 function finish(){
  if(stopSound)stopSound()
  clearTimeout(fallback)
  events.forEach(e=>window.removeEventListener(e,finish,true))
  actors.forEach(a=>a.cancel())
  layer.remove()
  stopIntro=()=>{}
 }
 stopIntro=finish
 if(lab){lab.capture(actors,layer);return}
 events.forEach(e=>window.addEventListener(e,finish,{capture:true,passive:true}))
 Promise.all(actors.map(actor=>actor.finished)).then(finish,()=>{})
}

// The wordmark and the orbit share a pointer corridor so the journey is reversible.
const depth = {
  front: { response: 65, maxLag: 0 },
  middle: { response: 112, maxLag: 0.048 },
  back: { response: 240, maxLag: 0.085 },
}

const depthOrder = ['front', 'middle', 'back']

const auraLayers = [
  { name: 'core', depth: 'front', x: 0, y: 0.045, radius: 16, bloom: 2, glow: '#0afeb25e 0%, #0afeb23d 56%, #0afeb200 100%', ink: '#00805fad 0%, #00805f00 100%' },
  { name: 'blue', depth: 'front', x: 0, y: 0, radius: 14, bloom: 4, glow: '#2500fd95 0%, #2500fd4d 51%, #2500fd00 100%', ink: '#285b986b 0%, #285b9800 100%' },
  { name: 'magenta', depth: 'middle', x: 0.035, y: -0.13, radius: 10, bloom: 5, glow: '#fe01ef6b 0%, #fe01ef38 51%, #fe01ef00 100%', ink: '#59458e45 0%, #59458e00 100%' },
  { name: 'rim', depth: 'back', x: 0, y: 0, radius: 36, bloom: 7, glow: '#fe01ef69 0%, #fe01ef54 40%, #fe01ef18 74%, #fe01ef00 100%', ink: '#59458e00 28%, #59458e30 64%, #59458e00 100%' },
]

function mountHalo(trigger,role,listen,signal,moving){
  const halo=document.createElement('div')
  halo.className='pointer-halo'
  halo.setAttribute('aria-hidden','true')
  const image='assets/halo.svg'
  // Keep the artwork continuous. Only the diffuse trail lags behind the core.
  const art=document.createElement('img')
  art.src=image
  art.alt=''
  art.style.filter='blur(10px)'
  art.style.maskImage='radial-gradient(circle closest-side,black 45%,transparent 94%)'
  art.style.transform='var(--aura-shape)'
  halo.append(art)
  function gradient(palette,left,top){
    return auraLayers.map(layer=>{
      const prefix='var(--'+layer.name+'-'
      return 'radial-gradient(circle '+prefix+'radius) at calc('+prefix+'x) - '+left+') calc('+prefix+'y) - '+top+'), '+layer[palette]+')'
    }).join(',')
  }
  const bloom=document.createElement('div')
  // Overscan the gradient canvas so even the longest trail fades inside its bounds.
  bloom.style.cssText='inset:-25%;width:150%;height:150%'
  bloom.style.backgroundImage=gradient('glow','calc(var(--light-x) - 300px)','calc(var(--light-y) - 300px)')
  bloom.style.opacity='var(--aura-opacity)'
  halo.append(bloom)
  hero.append(halo)
  const header=document.querySelector(".home-header")
  for(const el of [trigger,role]){
    el.dataset.copy=el.textContent
    el.style.setProperty('--ink',gradient('ink','var(--ink-left)','var(--ink-top)'))
  }
  const headline=hero.querySelector('.statement')
  const lines=[...headline.querySelectorAll(':scope > span')]
  const range=document.createRange()
  const target={current:null,scale:.14}
  const positions={current:{}}
  const frame={current:null},previousTime={current:0},strength={current:0}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let pointer=null
  function measure(){
    target.current={x:pointer.x/400,y:pointer.y/400,strength:1}
  }
  function paint() {
    const { front, middle, back } = positions.current
    const { x, y } = front
    const size=400
    const identityBounds=trigger.closest('.identity-copy').getBoundingClientRect()
    const dx=Math.max(identityBounds.left-x*size,0,x*size-identityBounds.right)
    const dy=Math.max(identityBounds.top-y*size,0,y*size-identityBounds.bottom)
    const reach=Math.max(180,Math.min(300,identityBounds.width+100))
    const near=trigger.matches('[aria-expanded=true]')?0:Math.max(0,1-Math.hypot(dx,dy)/reach)
    const amount=near*near*(3-2*near)
    const headerBounds=header?.getBoundingClientRect()
    const headerDistance=headerBounds ? Math.max(0,y*size-headerBounds.bottom,headerBounds.top-y*size) : Infinity
    const headerProximity=Math.max(0,1-headerDistance/220)
    const headerScale=.14+.55*headerProximity**2
    const textScale=.14+.86*amount
    // Measure only the characters already revealed by the typewriter.
    let proximity=0
    if(!headline.hasAttribute('data-slogan') && !trigger.matches('[aria-expanded=true]')){
      for(const line of lines){
        const last=line.querySelector('i.typed:not(:has(+ i.typed))')
        if(!last)continue
        range.setStart(line,0)
        range.setEndAfter(last)
        const box=range.getBoundingClientRect()
        const distance=Math.hypot(Math.max(box.left-x*size,0,x*size-box.right),
                                  Math.max(box.top-y*size,0,y*size-box.bottom))
        proximity=Math.max(proximity,1-distance/145)
      }
    }
    const glow=proximity**2*(3-2*proximity)
    target.scale=Math.max(textScale,headerScale,.14+1.16*glow)
    headline.style.setProperty('--headline-light',glow*strength.current)
    if(glow)for(const line of lines){
      const box=line.getBoundingClientRect()
      line.style.setProperty('--beam', 'ellipse '+130*target.scale+'px '+108*target.scale+'px at '+(x*size-box.left)+'px '+(y*size-box.top)+'px')
    }
    const style = halo.style
    const lagX = back.x - x
    const lagY = back.y - y
    const lag = Math.hypot(lagX, lagY)
    const spread = Math.min(1, lag / 0.105) * strength.current
    const unitX = lag ? lagX / lag : 0
    const unitY = lag ? lagY / lag : 0
    const elongation = spread * 0.13
    const cross = elongation * unitX * unitY

    style?.setProperty('--light-x', `${x * size}px`)
    style?.setProperty('--light-y', `${y * size}px`)
    style?.setProperty('--light-strength', `${strength.current}`)
    style?.setProperty('--aura-shape', `matrix(${1 + elongation * unitX ** 2}, ${cross}, ${cross}, ${1 + elongation * unitY ** 2}, 0, 0)`)
    style?.setProperty('--aura-opacity', `${spread * 0.46}`)
    style?.setProperty('--aura-ink', `${spread * 0.42}`)
    const centers = { front, middle, back }
    for (const key of depthOrder) {
      style?.setProperty(`--${key}-x`, `${centers[key].x * size}px`)
      style?.setProperty(`--${key}-y`, `${centers[key].y * size}px`)
    }
    for (const layer of auraLayers) {
      const center = centers[layer.depth]
      style?.setProperty(`--${layer.name}-x`, `${(center.x + layer.x) * size}px`)
      style?.setProperty(`--${layer.name}-y`, `${(center.y + layer.y) * size}px`)
      style?.setProperty(`--${layer.name}-radius`, `${(layer.radius + spread * layer.bloom)*size/100}px`)
    }
    const left=x*size-size/2
    const top=y*size-size/2
    halo.style.transform='translate3d('+left+'px,'+top+'px,0) scale('+target.scale+')'
    for(const el of [trigger,role]){
      const rect=el.getBoundingClientRect()
      el.style.setProperty('--spot-x',x*size-rect.left+'px')
      el.style.setProperty('--spot-y',y*size-rect.top+'px')
      el.style.setProperty('--spot-size',size*target.scale+'px')
      el.style.setProperty('--light-strength',strength.current*amount)
      el.style.setProperty('--aura-ink',spread*.42*amount)
      el.style.setProperty('--ink-left',rect.left+'px')
      el.style.setProperty('--ink-top',rect.top+'px')
      for(const {name} of auraLayers){
        for(const prop of ['x','y','radius']){
          const key='--'+name+'-'+prop
          el.style.setProperty(key,style.getPropertyValue(key))
        }
      }
    }
  }

  function animate(time) {
    measure()
    const destination = target.current
    const elapsed = previousTime.current ? Math.min(time - previousTime.current, 50) : 16
    previousTime.current = time
    const { front } = positions.current
    let remaining = 0
    for (const key of depthOrder) {
      const point = positions.current[key]
      const { response, maxLag } = depth[key]
      const ease = 1 - Math.exp(-elapsed / (response * (lab?.lag ?? 1)))
      point.x += (destination.x - point.x) * ease
      point.y += (destination.y - point.y) * ease
      const dx = point.x - front.x
      const dy = point.y - front.y
      const distance = Math.hypot(dx, dy)
      if (key !== 'front' && distance > maxLag) {
        point.x = front.x + dx * (maxLag / distance)
        point.y = front.y + dy * (maxLag / distance)
      }
      remaining = Math.max(remaining, Math.hypot(destination.x - point.x, destination.y - point.y))
    }
    strength.current += (destination.strength - strength.current) * (1 - Math.exp(-elapsed / 90))

    if (!moving() && Math.max(remaining, Math.abs(destination.strength - strength.current)) < 0.001) {
      for (const key of depthOrder) positions.current[key] = { ...destination }
      strength.current = destination.strength
      frame.current = null
      previousTime.current = 0
    } else {
      frame.current = requestAnimationFrame(animate)
    }
    paint()
  }


  function refresh(){
    if(pointer && frame.current===null)frame.current=requestAnimationFrame(animate)
  }
  function follow(e){
    if(!e.isPrimary||reduced.matches||e.pointerType==='touch')return
    pointer={x:e.clientX,y:e.clientY}
    if(!halo.classList.contains('tracking')){
      measure()
      for(const key of depthOrder)positions.current[key]={...target.current}
      halo.classList.add('tracking')
    }
    refresh()
  }
  function reset(){
    pointer=null
    cancelAnimationFrame(frame.current)
    frame.current=null
    previousTime.current=0
    strength.current=0
    halo.classList.remove('tracking')
    headline.style.removeProperty('--headline-light')
    for(const el of [trigger,role]){
      el.style.setProperty('--light-strength',0)
      el.style.setProperty('--aura-ink',0)
    }
  }
  listen(window,'pointermove',follow)
  listen(window,'resize',refresh)
  listen(window,'scroll',refresh)
  listen(window,'blur',reset)
  listen(document.documentElement,'pointerleave',reset)
  listen(window,'pointercancel',reset)
  listen(reduced,'change',reset)
  signal.addEventListener('abort',()=>{reset();halo.remove()})
  return refresh
}

function wireDialEntry(button,listen,enter){
 const hint=document.createElement('div')
 hint.className='dial-hint'
 hint.hidden=true
 hint.ariaHidden='true'
 hint.textContent=t('Click to explore the dial','点击进入圆盘交互')
 hero.append(hint)
 const title=[...button.children].map(line=>line.textContent).join(' ')
 button.setAttribute('aria-label',title+' · '+t('Explore the dial','进入圆盘交互'))
 const hide=()=>{hint.hidden=true}
 function position(x,y){
  if(button.inert || hero.querySelector('.origin'))return
  hint.hidden=false
  const gap=12,edge=8
  const w=hint.offsetWidth,h=hint.offsetHeight
  const left=Math.max(edge,x+gap+w<=innerWidth-edge ? x+gap : x-gap-w)
  const top=Math.max(edge,y+gap+h<=innerHeight-edge ? y+gap : y-gap-h)
  hint.style.transform=`translate3d(${left}px,${top}px,0)`
 }
 function hover(e){
  if(e.pointerType==='mouse')position(e.clientX,e.clientY)
 }
 listen(button,'pointerenter',hover)
 listen(button,'pointermove',hover)
 listen(button,'pointerleave',hide)
 listen(button,'pointercancel',hide)
 listen(button,'focus',()=>{
  if(!button.matches(':focus-visible'))return
  const box=button.getBoundingClientRect()
  position(box.left-12,box.bottom-12)
 })
 listen(button,'blur',hide)
 listen(window,'scroll',hide)
 listen(window,'blur',hide)
 listen(window,'resize',hide)
 listen(document,'keydown',e=>{if(e.key==='Escape')hide()})
 listen(button,'click',e=>{hide();enter(e)})
 return hide
}

function wireIdentity(reset){
 const ctl=new AbortController()
 const listen=(target,event,fn)=>target.addEventListener(event,fn,{signal:ctl.signal})
 const silk=document.body.dataset.variant==='silk'
 const title=hero.querySelector('h1')
 const trigger=document.createElement('button')
 trigger.textContent=title.textContent
 trigger.className='identity-trigger'
 trigger.setAttribute('aria-label',t('Zhenli. Explore the identity','Zhenli. 探索品牌图形'))
 trigger.setAttribute('aria-expanded','false')
 title.replaceChildren(trigger)

 const strip=$('.strip'), statement=$('.statement'), detail=$('.detail')
 let fromHeadline=false,restoreFocus=false
 const hideHint=silk && !lab ? wireDialEntry(statement,listen,open) : ()=>{}
 let refreshHalo=()=>{}
 let layer,hub,mark,leaveTimer,opening=false,animations=[],angle=0
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 if(silk && !reduced.matches){
  const letters=[]
  for(const line of statement.querySelectorAll('span')){
   const characters=Array.from(line.textContent)
   line.replaceChildren(...characters.map(character=>{
    const glyph=document.createElement('i')
    glyph.textContent=character
    letters.push(glyph)
    return glyph
   }))
  }
  let count=0, deleting=false, timer
  function tick(){
   if(layer || statement.hasAttribute('data-slogan') || document.hidden){
    timer=setTimeout(tick,150)
    return
   }
   if(deleting)count--
   else count++
   letters.forEach((glyph,index)=>{
    glyph.classList.toggle('typed',index<count)
    glyph.classList.toggle('cursor',index===count)
   })
   if(!lab){
    for(const line of statement.children){
     line.dataset.lit=line.textContent.slice(0,line.querySelectorAll('i.typed').length)
    }
    refreshHalo?.()
   }
   let pause=deleting?65:(lab?.typing ?? 1660)/letters.length
   if(count===letters.length){deleting=true;pause=1400}
   else if(!count){deleting=false;pause=950}
   else if(letters[count-1].parentNode!==letters[count].parentNode)pause=deleting?240:170
   timer=setTimeout(tick,pause)
  }
  letters[0].classList.add('cursor')
  if(lab?.scrubbing)lab.letters=letters
  else if(lab){
   count=letters.length
   deleting=true
   letters[0].classList.remove('cursor')
   letters.forEach(el=>el.classList.add('typed'))
   if(!lab.stacked)timer=setTimeout(tick,1400)
  }else timer=setTimeout(tick,hero.querySelector(".origin")?3400:450)
  ctl.signal.addEventListener('abort',()=>clearTimeout(timer))
 }
 function clean(){
  clearTimeout(leaveTimer);leaveTimer=null
  for(const a of animations){a.onfinish=null;a.cancel()}
  animations=[]
  layer?.remove()
  layer=null
  opening=false
  strip.inert=false
  statement.inert=false
  if(restoreFocus)statement.focus({preventScroll:true})
  restoreFocus=false
  fromHeadline=false
  trigger.setAttribute('aria-expanded','false')
 }
 function close(){
  clearTimeout(leaveTimer);leaveTimer=null
  if(!opening)return
  sound?.close()
  opening=false
  layer.style.setProperty('--identity-turn','0deg')
  layer.resetSelection()
  trigger.setAttribute('aria-expanded','false')
  if(reduced.matches){clean();return}
  animations.forEach(a=>{
   a.reverse()
   if(silk)a.playbackRate=-.64
  })
  refreshHalo()
  animations[0].onfinish=clean
 }
 function track(e){
  if(!opening||reduced.matches)return
  const r=hub.getBoundingClientRect()
  const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
  hub.followLight?.(x,y,r.width)
  if(Math.hypot(x,y)<10)return
  const delta=Math.atan2(y,x)-angle
  angle+=Math.atan2(Math.sin(delta),Math.cos(delta))
  mark.style.rotate=angle+'rad'
  hub.style.setProperty('--drift',angle*0.045+'rad')
 }
 function open(e){
  clearTimeout(leaveTimer);leaveTimer=null
  if(opening)return
  stopIntro()
  hideHint()
  restoreFocus=false
  fromHeadline=e?.currentTarget===statement
  statement.inert=true
  sound?.open()
  refreshHalo()
  opening=true
  trigger.setAttribute('aria-expanded','true')
  if(layer){
   animations[0].onfinish=null
   animations.forEach(a=>{a.playbackRate=1;a.play()})
   return
  }
  reset()
  strip.inert=true
  angle=0
  layer=createOrbit()
  layer.classList.add('interactive')
  if(silk && !lab)layer.classList.add('dial-view')
  hub=layer.querySelector('.orbit')
  mark=hub.querySelector('.mark')
  const label=layer.querySelector('.signature')
  label.textContent=''
  label.setAttribute('aria-live','polite')
  const r=hub.getBoundingClientRect()
  const cx=r.left+r.width/2,cy=r.top+r.height/2
  const layerBox=layer.getBoundingClientRect()
  const radius=r.width*(hub.orbitRadius ?? .48)
  const orbitButtons=[]
  let selected=-1
  let rotation=0
  layer.style.setProperty('--seed-radius',radius+'px')
  function showPrinciple(index){
   label.textContent=index<0?'':t(...principles[index][2]).replace(/。$/,'')
  }
  function resetSelection(){
   selected=-1
   rotation=0
   orbitButtons.forEach(node=>node.setAttribute('aria-pressed','false'))
   showPrinciple(-1)
  }
  layer.resetSelection=resetSelection
  layer.addEventListener('transitionend',event=>{
   if(event.target===layer && event.propertyName==='--identity-turn' && opening && selected>=0){
    sound?.note(selected,true)
   }
  })
  const duration=reduced.matches?1:(lab?.duration ?? 960)
  function tween(el,keys){
   animations.push(el.animate(keys,{duration,fill:'both',easing:'cubic-bezier(.45,0,.18,1)'}))
  }
  tween(hub,[{opacity:0,scale:'.28',rotate:'-60deg'},{opacity:1,scale:'1',rotate:'0deg'}])
  if(silk && !lab){
   // Match the film's 696px dial, 64px wordmark, 50px principle and 64px gutters.
   const word=trigger.getBoundingClientRect()
   const type=getComputedStyle(label)
   const stacked=type.textAlign==='center'
   const gap=Math.max(18,r.width*64/696)
   layer.style.setProperty('--dial-gap',gap+'px')
   const size=parseFloat(type.fontSize)*64/50
   const scale=size/parseFloat(getComputedStyle(trigger).fontSize)
   const x=stacked?cx:cx-radius-gap
   const y=stacked?2*cy-label.getBoundingClientRect().top-size/2:cy
   // Animate the live byline without changing the height of the resting header.
   tween(title,[
    {transformOrigin:'left center',transform:'translate(0,0) scale(1) translateX(0%)'},
    {transformOrigin:'left center',fontWeight:510,letterSpacing:'-.046em',
     transform:`translate(${x-word.left}px,${y-word.top-word.height/2}px) scale(${scale}) translateX(${stacked?-50:-100}%)`}
   ])
  }else if(silk){
   const word=trigger.getBoundingClientRect()
   const mobile=lab?.stacked || matchMedia('(max-width:820px)').matches
   const left=2*cx-label.getBoundingClientRect().left-word.width
   const x=mobile?cx-word.width/2:left
   const y=lab?.stacked?Math.max(layerBox.top+4,r.top-word.height-12):mobile?r.top-word.height-36:cy-word.height/2
   tween(title,[{transform:'translate(0,0)'},{transform:`translate(${x-word.left}px,${y-word.top}px)`}])

  }
  for(const el of [statement,detail,$('.role')])tween(el,[{opacity:1},{opacity:0,offset:.36},{opacity:0}])
  strip.querySelectorAll('.sign').forEach((button,i)=>{
   const box=button.getBoundingClientRect(),a=(i*72-234)*Math.PI/180
   const node=document.createElement('button')
   node.type='button'
   node.className='seed n'+i
   node.style.cssText=`background:var(--principle-dark-fill,${palette[i]})`
   node.innerHTML=principles[i][0].replaceAll('principle-axis','orbit-axis')
   node.ariaLabel=t(...principles[i][1])
   layer.append(node)
   orbitButtons.push(node)
   const degrees=i*72-234
   node.style.setProperty('--seed-angle',degrees+'deg')
   node.setAttribute('aria-pressed','false')
   function preview(){
    if(selected>=0 || !opening)return
    showPrinciple(i)
    if(animations[0]?.playState!=='running')sound?.note(i)
   }
   node.onpointerenter=e=>{if(e.pointerType==='mouse')preview()}
   node.onfocus=()=>{if(node.matches(':focus-visible'))preview()}
   node.onpointerleave=node.onblur=()=>showPrinciple(selected)
   node.onclick=()=>{
    if(!opening)return
    if(selected===i || reduced.matches)sound?.note(i,true)
    else sound?.turn()
    selected=i
    rotation=portfolioOrbit.turnToRight(degrees,rotation)
    layer.style.setProperty('--identity-turn',rotation+'deg')
    orbitButtons.forEach((item,index)=>item.setAttribute('aria-pressed',String(index===i)))
    showPrinciple(i)
   }
   const start=seedFrame(layerBox,box.left+box.width/2,box.top+box.height/2,box.width,box.height,'0px')
   const final={...seedFrame(layerBox,cx+radius*Math.cos(a),cy+radius*Math.sin(a),node.offsetWidth,node.offsetHeight,'50%'),opacity:1}
   alignSilkSymbol(node,button,tween,false)
   tween(node,[{...start,opacity:0},{...start,offset:.11,opacity:1},{...final,offset:.86+i*.035},final])
   tween(button,[{opacity:1},{opacity:0,offset:.11},{opacity:0}])
  })
  if(e?.pointerType==='mouse')track(e)
  if(fromHeadline && !e.detail)orbitButtons[0].focus({preventScroll:true})
 }
 // The playground can scrub the same regrouping animation without a pointer.
 if(lab?.demo){
  if(lab.demo==='duration'||lab.demo==='turn'){
   open()
   lab.capture(animations,layer)
  }
  return ()=>{ctl.abort();clean()}
 }
 if(silk){
  const row=trigger.closest('.byline')
  const copy=row.querySelector('.identity-copy')
  const role=copy.querySelector('.role')
  const measureCopy=()=>copy.style.setProperty('--identity-width',copy.offsetWidth+'px')
  const copyObserver=new ResizeObserver(measureCopy)
  copyObserver.observe(copy)
  measureCopy()
  ctl.signal.addEventListener('abort',()=>copyObserver.disconnect())
  let dwell
  if(!lab) refreshHalo=mountHalo(trigger,role,listen,ctl.signal,()=>animations[0]?.playState==='running')
  ctl.signal.addEventListener('abort',()=>clearTimeout(dwell))
  for(const el of [trigger,role]){
   listen(el,'pointerenter',e=>{
    if(e.pointerType!=='mouse'||layer)return
    dwell=setTimeout(()=>{if(!layer&&el.matches(':hover'))open(e)},680)
   })
   listen(el,'pointerleave',()=>clearTimeout(dwell))
  }
  listen(role,'click',()=>{if(!layer)open()})
 }else{
  listen(trigger,'pointerenter',e=>{if(e.pointerType==='mouse'&&!layer)open(e)})
 }
 listen(trigger,'click',e=>{if(e.pointerType==='mouse'&&opening)return;opening?close():open(e)})
 listen(hero,'pointerdown',e=>{if(e.pointerType==='touch')track(e)})
 listen(hero,'pointermove',e=>{
  if(!opening)return
  track(e)
  if((silk && animations[0]?.playState==='running'))return
  if(e.pointerType!=='mouse')return
  const a=trigger.getBoundingClientRect(),b=hub.getBoundingClientRect()
  const x=e.clientX,y=e.clientY
  const u=Math.max(0,Math.min(1,(x-a.right)/(b.left+b.width*.5-a.right)))
  const within=(x>=b.left-44&&x<=b.right+44&&y>=b.top-44&&y<=b.bottom+44)||x>=a.left-16 && x<=b.right+42 && y>=Math.min(a.top,b.top)-22 && y<=a.bottom+28+u*(b.bottom+50-a.bottom)
  if(fromHeadline||within||layer.contains(e.target)||(silk&&x>=a.left-20&&x<=b.right+44&&y>=b.top-40&&y<=b.bottom+80)){clearTimeout(leaveTimer);leaveTimer=null}
  else if(!leaveTimer)leaveTimer=setTimeout(close,160)
 })
 listen(hero,'pointerleave',e=>{if(e.pointerType==='mouse')close()})
 listen(document,'pointerdown',e=>{if(opening&&!trigger.contains(e.target)&&!layer.contains(e.target))close()})
 listen(document,'keydown',e=>{
  if(opening&&e.key==='Escape'){
   const headline=fromHeadline
   restoreFocus=headline
   close()
   if(!headline)trigger.focus({preventScroll:true})
  }
 })
 listen(document,'focusin',e=>{if(opening&&e.target!==trigger&&!layer.contains(e.target))close()})
 listen(window,'resize',clean)
 listen(window,'scroll',close)
 return ()=>{ctl.abort();restoreFocus=false;clean()}
}
function updateHeroLinks(){
 const links=$('.foot')
 const viewport=window.visualViewport
 const bottom=viewport ? viewport.offsetTop+viewport.height : window.innerHeight
 const contentVisible=Math.max(0,bottom-works.getBoundingClientRect().top)
 const progress=Math.min(1,contentVisible/96)
 const hidden=progress===1 || (reduceMotion.matches && progress>0)
 links.style.opacity=hidden ? 0 : 1-progress
 links.inert=hidden
}

const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
let heroLinksFrame=0
function scheduleHeroLinks(){
 if(heroLinksFrame)return
 heroLinksFrame=requestAnimationFrame(()=>{
  heroLinksFrame=0
  updateHeroLinks()
 })
}

function render(first=false){
 disposeIdentity()
 stopIntro()
 zh=document.documentElement.lang.startsWith('zh')
 hero.ariaLabel=t('Introduction','个人介绍')
 const intro=`<h1>Zhenli.</h1><p class="role">${t('Designerly Researcher','设计研究者')}</p>`
 const headline=t('Thinking in systems,','以系统思考')
 const second=t('Speaking through Design.','以设计表达')
 const lines=`<span>${headline}</span><span>${second}</span>`
 const statement=!lab && document.body.dataset.variant==='silk'
  ? `<button type="button" class="statement">${lines}</button>` : `<div class="statement">${lines}</div>`
 const detail='<div class="detail" aria-live="polite"></div>'
 hero.innerHTML=`<div class="editor"><div class="byline"><div class="identity-copy">${intro}</div></div>${statement}<div class="strip">${row()}</div>${detail}</div><div class="foot"><a href="#works">${t('Selected Works','精选作品')} ↓</a><a href="design-system.html?lang=${zh?'zh':'en'}#principles">${t('Design Principles','设计原则')} ↗</a></div>`

 updateHeroLinks()
 if(first && !location.hash && scrollY<5)animateIdentity()
 const buttons=[...hero.querySelectorAll('.sign')]
 let pinned=-1
 function show(i){
  buttons.forEach((button,index)=>{
   button.classList.toggle('lit',index===i)
   button.setAttribute('aria-pressed',String(index===pinned))
  })
  if(document.body.dataset.variant==='silk'){
   const heading=hero.querySelector('.statement')
   const next=i>=0?t(...principles[i][2]).replace(/。$/,''):''
   if((heading.dataset.slogan||'')!==next){
    if(next)heading.dataset.slogan=next
    else delete heading.dataset.slogan
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
     heading.fade?.cancel()
     heading.fade=heading.animate([{opacity:0},{opacity:1}],{duration:850,easing:'cubic-bezier(.3,0,.2,1)'})
    }
   }
  }
 }
 buttons.forEach((b,i)=>{
  b.onpointerenter=e=>{
   if(e.pointerType==='mouse'&&(pinned<0||document.body.dataset.variant==='silk')){
    show(i)
    sound?.note(i)
   }
  }
  b.onpointerleave=()=>show(pinned)
  b.onfocus=()=>{if(b.matches(':focus-visible')){show(i);sound?.note(i)}}
  b.onblur=()=>show(pinned)
  b.onclick=()=>{pinned=pinned===i?-1:i;show(pinned);sound?.note(i,true)}
 })
 hero.onclick=e=>{if(!e.target.closest('button')){pinned=-1;show(-1)}}
 hero.onkeydown=e=>{if(e.key==='Escape'){pinned=-1;show(-1)}}
 show(-1)

 disposeIdentity=wireIdentity(()=>{pinned=-1;show(-1)})
}
if(lab)lab.start(render)
else render(true)
window.addEventListener('scroll',scheduleHeroLinks,{passive:true})
window.addEventListener('resize',scheduleHeroLinks)
window.visualViewport?.addEventListener('resize',scheduleHeroLinks)
window.visualViewport?.addEventListener('scroll',scheduleHeroLinks,{passive:true})
reduceMotion.addEventListener('change',scheduleHeroLinks)
new ResizeObserver(scheduleHeroLinks).observe(hero)
new MutationObserver(()=>render()).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
})()
