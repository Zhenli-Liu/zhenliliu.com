(()=>{
const hero=document.querySelector('#hero')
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
      "让每个设计决定都有目的。"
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
   ring.innerHTML='<div class="silk-halo"></div><div class="silk-ribbon"></div><div class="silk-edge"></div><div class="silk-glint"></div>'
   hub.querySelector('.mark').before(ring)
   let bearing=0
   hub.followLight=(x,y,width)=>{
    const delta=Math.atan2(y,x)-bearing
    bearing+=Math.atan2(Math.sin(delta),Math.cos(delta))
    dots.style.rotate=(bearing*.32)+'rad'
    ring.style.setProperty('--bearing',bearing+'rad')
    ring.style.setProperty('--power',Math.min(.96,Math.hypot(x,y)*2/width))
   }
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    ring.animate([{opacity:0,transform:'scale(.36)'},{opacity:1,transform:'none'}],
     {duration:820,delay:130,easing:'cubic-bezier(.22,.74,.19,1)',fill:'backwards'})
   }
  }
function alignSilkSymbol(seed, card, animate, fromOrbit){
 if(document.body.dataset.variant!=='silk')return
 const target=card.querySelector('svg').getBoundingClientRect()
 const box=card.getBoundingClientRect()
 const size=seed.offsetWidth*.55
 const orbit={width:size+'px',translate:'0px'}
 const landed={width:target.width+'px',translate:(target.left+target.width/2-box.left-box.width/2)+'px'}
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
 const dark=false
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
 const shift=silkIntro?1100:0
 if(silkIntro){
  for(const part of hub.children){
   if(!part.matches('.mark'))run(part,[{opacity:0},{opacity:1}],480,1260)
  }
 }
 const dest=hub.getBoundingClientRect()
 const cx=dest.x+dest.width/2,cy=dest.y+dest.height/2
 const radius=dest.width*(hub.orbitRadius ?? .48)
 const from=dark?'#101014':'#fff'
 run(hero,[{background:from},{background:from,offset:.49},{background:'#fff',offset:.86},{background:'#fff'}],2200,0,'linear')
 layer.style.color=dark?'white':'black'
 run(layer.querySelector('.signature'),[{opacity:0,transform:'translateY(8px)'},{opacity:1,offset:.24},{opacity:1,offset:.65},{opacity:0}],850,40,'linear')
 run(hub.querySelector('.mark'),[{opacity:0,transform:'scale(.15) rotate(-90deg)'},{opacity:1,transform:'scale(1.15) rotate(0deg)'}],560,silkIntro?940:0)
 for(const [j,r] of hub.querySelectorAll(':scope > i').entries()){
  run(r,[{opacity:0,transform:'rotate(-30deg) scale(.18)'},{opacity:1,transform:`rotate(${j*22.5}deg) scaleX(.56)`}],780,230+j*38)
 }
 actors.push(hub.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.2) rotate(80deg)'}],{duration:540,delay:1190+shift,fill:'forwards'}))
 const buttons=[...hero.querySelectorAll('.sign')]
 buttons.forEach((b,i)=>{
  const rect=b.getBoundingClientRect()
  const angle=(i*72-234)*Math.PI/180
  const x=cx-rect.x-rect.width/2,y=cy-rect.y-rect.height/2
  const shape={width:rect.width+'px',height:rect.height+'px'}
  const ghost=document.createElement('div')
  ghost.className='seed n'+i
  ghost.style.cssText=`left:50%;top:43%;background:${palette[i]}`
  ghost.innerHTML=b.querySelector('svg').outerHTML.replaceAll('principle-axis','seed-axis')
  layer.append(ghost)
  const start={width:ghost.offsetWidth+'px',height:ghost.offsetHeight+'px',borderRadius:'50%'}
  const pos=`translate(${radius*Math.cos(angle)}px,${radius*Math.sin(angle)}px)`
  const end=`translate(${-x}px,${-y}px)`
  alignSilkSymbol(ghost,b,(el,frames)=>run(el,frames,1450,shift+440+48*i,'linear'),true)
  run(ghost,[
   {opacity:0,transform:'scale(.1)',easing:ease},
   {opacity:1,transform:pos,offset:.35},
   {...start,opacity:1,transform:pos,offset:.52,easing:'cubic-bezier(.64,0,.24,1)'},
   {opacity:1,transform:end,...shape,borderRadius:'0px',offset:.94},
   {opacity:0,transform:end,...shape,borderRadius:'0px'}
  ],1450,shift+440+48*i,'linear')
  run(b,[{opacity:0},{opacity:1}],160,shift+1770+48*i)
 })
 const reveal=[$('.byline'),...hero.querySelectorAll('.statement span'),$('.foot')]
 reveal.forEach((el,i)=>run(el,[{opacity:0,transform:el.matches('.foot')?'none':'translateY(22px)'},{opacity:1,transform:'none'}],460,shift+1330+i*125))
 const events=['pointerdown','wheel','keydown','resize','touchstart']
 function finish(){
  events.forEach(e=>window.removeEventListener(e,finish,true))
  actors.forEach(a=>a.cancel())
  layer.remove()
  stopIntro=()=>{}
 }
 stopIntro=finish
 events.forEach(e=>window.addEventListener(e,finish,{capture:true,passive:true}))
 actors.at(-1).onfinish=finish
}

// The wordmark and the orbit share a pointer corridor so the journey is reversible.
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
   let pause=deleting?65:1660/letters.length
   if(count===letters.length){deleting=true;pause=1400}
   else if(!count){deleting=false;pause=950}
   else if(letters[count-1].parentNode!==letters[count].parentNode)pause=deleting?240:170
   timer=setTimeout(tick,pause)
  }
  letters[0].classList.add('cursor')
  timer=setTimeout(tick,hero.querySelector(".origin")?3400:450)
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
  trigger.setAttribute('aria-expanded','false')
 }
 function close(){
  clearTimeout(leaveTimer);leaveTimer=null
  if(!opening)return
  opening=false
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
  hub=layer.querySelector('.orbit')
  mark=hub.querySelector('.mark')
  const label=layer.querySelector('.signature')
  label.textContent=''
  label.setAttribute('aria-live','polite')
  const r=hub.getBoundingClientRect()
  const cx=r.left+r.width/2,cy=r.top+r.height/2
  const duration=reduced.matches?1:960
  function tween(el,keys){
   animations.push(el.animate(keys,{duration,fill:'both',easing:'cubic-bezier(.45,0,.18,1)'}))
  }
  tween(hub,[{opacity:0,scale:'.28',rotate:'-60deg'},{opacity:1,scale:'1',rotate:'0deg'}])
  if(silk){
   const word=trigger.getBoundingClientRect()
   const mobile=matchMedia('(max-width:820px)').matches
   const left=2*cx-label.getBoundingClientRect().left-word.width
   const x=mobile?cx-word.width/2:left
   const y=mobile?r.top-word.height-36:cy-word.height/2
   tween(title,[{transform:'translate(0,0)'},{transform:`translate(${x-word.left}px,${y-word.top}px)`}])

  }
  for(const el of [statement,detail,$('.role')])tween(el,[{opacity:1},{opacity:0,offset:.36},{opacity:0}])
  strip.querySelectorAll('.sign').forEach((button,i)=>{
   const box=button.getBoundingClientRect(),a=(i*72-234)*Math.PI/180
   const node=document.createElement('button')
   node.className='seed n'+i
   node.style.cssText=`left:50%;top:43%;background:${palette[i]}`
   node.innerHTML=principles[i][0].replaceAll('principle-axis','orbit-axis')
   node.ariaLabel=t(...principles[i][1])
   layer.append(node)
   const select=()=>{
    label.textContent=t(...principles[i][2]).replace(/。$/,'')

   }
   node.onpointerenter=node.onfocus=node.onclick=select
   node.onpointerleave=node.onblur=()=>{label.textContent=''}
   const dx=box.left+box.width/2-cx,dy=box.top+box.height/2-cy
   const end=`translate(${r.width*(hub.orbitRadius ?? .48)*Math.cos(a)}px,${r.width*(hub.orbitRadius ?? .48)*Math.sin(a)}px)`
   const start={transform:`translate(${dx}px,${dy}px)`,width:box.width+'px',height:box.height+'px',borderRadius:'0px'}
   const final={transform:end,opacity:1,width:node.offsetWidth+'px',height:node.offsetHeight+'px',borderRadius:'50%'}
   alignSilkSymbol(node,button,tween,false)
   tween(node,[{...start,opacity:0},{...start,offset:.11,opacity:1},{...final,offset:.86+i*.035},final])
   tween(button,[{opacity:1},{opacity:0,offset:.11},{opacity:0}])
  })
  if(e?.pointerType==='mouse')track(e)
 }
 if(silk){
  const row=trigger.closest('.byline')
  const role=row.querySelector('.role')
  const halo=document.createElement('div')
  halo.className='silk-light pointer-halo'
  halo.setAttribute('aria-hidden','true')
  halo.innerHTML='<div class="silk-halo"></div><div class="silk-ribbon"></div><div class="silk-edge"></div><div class="silk-glint"></div>'
  refreshHalo=scheduleAim
  document.body.append(halo)
  let frame=0, x=0, y=0, pull=0, dwell
  let pointerX=0, pointerY=0, lastFrame=0
  function aim(now){
   frame=0
   const elapsed=Math.max(0,now-lastFrame)
   lastFrame=now
   const follow=reduced.matches?1:1-Math.exp(-elapsed/65)
   x+=(pointerX-x)*follow
   y+=(pointerY-y)*follow
   const moving=Math.hypot(pointerX-x,pointerY-y)>.1
   if(!moving){
    x=pointerX
    y=pointerY
   }
   const word=trigger.getBoundingClientRect()
   const dx=word.left+word.width/2-x
   const dy=word.top+word.height/2-y
   const distance=Math.hypot(dx,dy)
   const proximity=layer?0:Math.max(0,1-distance/245)
   const target=proximity*proximity*(3-2*proximity)
   pull+=(target-pull)*(reduced.matches?1:.16)
   const lightX=x+dx*pull*.46
   const lightY=y+dy*pull*.46
   const bounds=row.getBoundingClientRect()
   row.style.setProperty('--glow-x',lightX-bounds.left+'px')
   row.style.setProperty('--glow-y',lightY-bounds.top+'px')
   row.style.setProperty('--pull',pull)
   for(const el of [trigger,role]){
    const rect=el.getBoundingClientRect()
    el.style.setProperty('--light-x',lightX-rect.left+'px')
    el.style.setProperty('--light-y',lightY-rect.top+'px')
   }
   halo.style.left=lightX+'px'
   halo.style.top=lightY+'px'
   halo.style.setProperty('--pull',pull)
   halo.style.setProperty('--bearing',Math.atan2(dy,dx)+'rad')
   halo.style.transform='scale('+(1+pull*2.6)+')'
   if(moving||Math.abs(target-pull)>.001)scheduleAim()
   if(animations[0]?.playState==='running'||row.getAnimations().some(a=>a.playState==='running'))scheduleAim()
  }
  function scheduleAim(){
   if(!frame && halo.classList.contains('tracking'))frame=requestAnimationFrame(aim)
  }
  function hideHalo(){
   clearTimeout(dwell)
   pull=0
   row.style.setProperty('--pull',0)
   halo.classList.remove('tracking')
   cancelAnimationFrame(frame)
   frame=0
  }
  listen(window,'pointermove',e=>{
   if(e.pointerType!=='mouse')return hideHalo()
   pointerX=e.clientX
   pointerY=e.clientY
   if(!halo.classList.contains('tracking')){
    x=pointerX
    y=pointerY
    halo.classList.add('tracking')
   }
   if(!frame)lastFrame=performance.now()
   scheduleAim()
  })
  listen(window,'scroll',scheduleAim)
  listen(window,'resize',scheduleAim)
  listen(window,'blur',hideHalo)
  listen(document.documentElement,'pointerleave',hideHalo)
  ctl.signal.addEventListener('abort',()=>{hideHalo();halo.remove()})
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
  if(within||layer.contains(e.target)||(silk&&x>=a.left-20&&x<=b.right+44&&y>=b.top-40&&y<=b.bottom+80)){clearTimeout(leaveTimer);leaveTimer=null}
  else if(!leaveTimer)leaveTimer=setTimeout(close,160)
 })
 listen(hero,'pointerleave',e=>{if(e.pointerType==='mouse')close()})
 listen(document,'pointerdown',e=>{if(opening&&!trigger.contains(e.target)&&!layer.contains(e.target))close()})
 listen(document,'keydown',e=>{if(opening&&e.key==='Escape'){close();trigger.focus({preventScroll:true})}})
 listen(document,'focusin',e=>{if(opening&&e.target!==trigger&&!layer.contains(e.target))close()})
 listen(window,'resize',clean)
 listen(window,'scroll',close)
 return ()=>{ctl.abort();clean()}
}
function render(first=false){
 disposeIdentity()
 stopIntro()
 zh=document.documentElement.lang.startsWith('zh')
 hero.ariaLabel=t('Introduction','个人介绍')
 const intro=`<h1>Zhenli.</h1><p class="role">${t('Designerly Researcher','设计研究者')}</p>`
 const statement=`<div class="statement"><span>${t('Thinking in systems.','以系统思考')}</span><span>${t('Speaking through design.','以设计表达')}</span></div>`
 const detail='<div class="detail" aria-live="polite"></div>'
 hero.innerHTML=`<div class="editor"><div class="byline">${intro}</div>${statement}<div class="strip">${row()}</div>${detail}</div><div class="foot"><a href="#works">${t('Selected Works','精选作品')} ↓</a><a href="design-system.html?lang=${zh?'zh':'en'}#principles">${t('Design Principles','设计原则')} ↗</a></div>`

 if(first && !location.hash && scrollY<5)animateIdentity()
 const buttons=[...hero.querySelectorAll('.sign')]
 let pinned=-1
 function show(i){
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
  b.onpointerenter=e=>{if(e.pointerType==='mouse'&&pinned<0)show(i)}
  b.onpointerleave=()=>show(pinned)
  b.onfocus=()=>{if(b.matches(':focus-visible'))show(i)}
  b.onblur=()=>show(pinned)
  b.onclick=()=>{pinned=pinned===i?-1:i;show(pinned)}
 })
 hero.onclick=e=>{if(!e.target.closest('button')){pinned=-1;show(-1)}}
 hero.onkeydown=e=>{if(e.key==='Escape'){pinned=-1;show(-1)}}
 show(-1)

 disposeIdentity=wireIdentity(()=>{pinned=-1;show(-1)})
}
render(true)
new MutationObserver(()=>render()).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
})()
