// Run with Node, Playwright + Chrome and FFmpeg (set FFMPEG for a custom binary).
// Deterministic offline frames, in seconds. No screen recording or external fonts.
const fs = require('node:fs')
const path = require('node:path')
const {spawn} = require('node:child_process')
const {once} = require('node:events')
const {chromium} = require('playwright')
const root = path.resolve(__dirname, '..')
const out = path.join(root, 'assets/video')
const fps = 60, duration = 20

// Use the same capture hook as the design system's motion timeline. Only
// non-film UI is hidden. The original SVGs, layout and easing stay in the DOM.
async function homeScene(browser){
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1.5,
    colorScheme:'light',reducedMotion:'no-preference'})
  await page.route('**/*',route=>{
    const url=new URL(route.request().url())
    const file=path.resolve(root,'.'+decodeURIComponent(url.pathname))
    if(url.origin!=='https://motion.test'||!file.startsWith(root+'/')||
       !fs.existsSync(file)||!fs.statSync(file).isFile())return route.abort()
    return route.fulfill({path:file})
  })
  await page.addInitScript(()=>{
    window.silkPreview={scrubbing:true,
      start(render){this.render=render},
      capture(actors){this.actors=actors}
    }
  })
  await page.goto('https://motion.test/index.html?lang=zh')
  await page.addStyleTag({content:'.home-header,#hero .foot,.skip,#works,.back-to-top{visibility:hidden!important}'})
  await page.addStyleTag({content:'.orbit-glint,.satellites{transition:none!important}'})
  await page.evaluate(async()=>{
    const lab=window.silkPreview,hero=document.querySelector('#hero')
    const pause=()=>{
      // Scroll timelines use percentages and cannot be sought in milliseconds.
      const timed=hero.getAnimations({subtree:true}).filter(a=>a.timeline===document.timeline)
      const animations=[...new Set([...lab.actors,...timed])]
      for(const a of animations){a.pause();a.currentTime=0}
      return animations
    }
    lab.render(true)
    await document.fonts.ready
    lab.render(true)
    await document.fonts.ready
    const opening=pause()
    const end=Math.max(...lab.actors.map(a=>a.effect.getComputedTiming().endTime))
    if(!Number.isFinite(end)||end>3350)throw Error('Homepage timings changed. Check the transition.')
    const hub=hero.querySelector('.orbit').getBoundingClientRect()
    const bounds=hero.getBoundingClientRect()
    const cy=hub.y+hub.height/2
    const zoomTo=335/(hub.width*.48*1.5)
    const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
    // Stop the homepage choreography once all five symbols are in orbit.
    // Ambient light keeps moving while the camera glides into the close-up.
    const layer=hero.querySelector('.origin'), seeds=layer.querySelectorAll('.seed')
    const mark=layer.querySelector('.mark'),light=layer.querySelector('.silk-light')
    const drawing=layer.querySelector('.drawing')
    const radius=hub.width*.48
    const clocks=opening.map(a=>[a,a.effect.getComputedTiming().endTime===Infinity])
    const turns=[]
    for(let i=0;i<5;i++)turns.push(portfolioOrbit.turnToRight(i*72-234,turns.at(-1)??0))
    layer.style.transformOrigin='50% '+(cy-bounds.y)+'px'
    window.seekHero=({time,stops,returning})=>{
      const ms=time*1000
      for(const [a,ambient] of clocks)a.currentTime=ambient?ms:Math.min(ms,2260)
      const k=ease((ms-2260)/960)
      layer.style.transform='translateY('+(380-cy)*k+'px) scale('+(1+(zoomTo-1)*k)+')'
      let turn=0
      for(let i=0;i<5;i++)turn+=stops[i].move*(turns[i]-(turns[i-1]??0))
      turn+=returning*(-360-turns[4])
      const theta=turn*Math.PI/180
      const diameter=78+60*returning
      for(const [i,s] of seeds.entries()){
        const a=(i*72-234)*Math.PI/180
        const dx=radius*(Math.cos(a+theta)-Math.cos(a))
        const dy=radius*(Math.sin(a+theta)-Math.sin(a))
        s.style.translate=dx+'px '+dy+'px'
        s.style.scale=(1+k*(diameter/(s.offsetWidth*1.5*zoomTo)-1))*(1+.16*stops[i].show)
        s.style.visibility=time>=12.5?'hidden':''
      }
      mark.style.scale=1+k*(146/(hub.width*.16*1.15*1.5*zoomTo)-1)
      mark.style.rotate=(90*k)+'deg'
      mark.style.visibility=time>=12.5?'hidden':''
      // The specular reflection chases the dial and passes the selected symbol.
      const bearing=theta*1.25+.45*k*Math.sin(3*(time-2.26))
      const glint=light.querySelector('.orbit-glint')
      glint.style.setProperty('--bearing',bearing+'rad')
      glint.style.setProperty('--power',.5+.46*k)
      drawing.querySelector('.satellites').style.rotate=(22+turn*.32)+'deg'
      const close=ease((time-12.52)/.91)
      light.style.transform=close?'scale('+(1-close)+')':''
      light.style.filter=close?'opacity('+(1-close)+')':''
      drawing.style.filter=light.style.filter
    }
  })
  return async state=>{
    await page.evaluate(state=>window.seekHero(state),state)
    return page.screenshot({clip:{x:0,y:60,width:1280,height:640}})
  }
}

// The five arrivals are three beats apart at 96 BPM. Both the dial and
// typography use this clock, including when exporting individual frames.
function motion(time){
  const ease=(start,end)=>{
    const k=Math.max(0,Math.min(1,(time-start)/(end-start)))
    return k*k*k*(10-15*k+6*k*k)
  }
  const stops=Array.from({length:5},(_,i)=>{
    const at=3.125+1.875*i
    const enter=ease(at-.14,at+.13),leave=ease(at+.97,at+1.22)
    return {move:ease(at-(i ? .72 : .865),at),show:enter-leave,enter,leave}
  })
  return {time,stops,returning:ease(11.83,12.5)}
}

async function setup(){
  for (const [name,file,weight] of [['Albert','albert-sans','100 900'],['Mi','misans','150 700'],['Inter','inter-variable','100 900']]){
    const face=new FontFace(name,'url(/assets/'+file+'.ttf)',{weight})
    document.fonts.add(await face.load())
  }
  const W=1920,H=960, X=W/2,Y=H/2, pi=Math.PI, tau=2*pi
  const canvas=document.createElement('canvas')
  canvas.width=W; canvas.height=H
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  const ink='#101014', blue='#2500fd', mint='#02feb3', pink='#fe01f0'
  const colors=[blue,mint,'#161618',pink,'#eeeef0'], inks=['white','#161618',mint,'#161618',blue]
  const mix=(a,b,p)=>a+(b-a)*p
  const clamp=v=>Math.min(1,Math.max(0,v))
  const phase=(t,a,b)=>clamp((t-a)/(b-a))
  function smooth(t,a,b){
    const p=phase(t,a,b)
    return p*p*p*(10+p*(6*p-15))
  }
  function disk(x,y,r,fill){
    if(r<=0)return
    ctx.fillStyle=fill
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()
  }
  function light(p,span){
    if(p<=0||p>=1)return ink
    const offset=mix(-span/2-520,span/2+520,p)
    const g=ctx.createLinearGradient(offset-430,130,offset+430,-130)
    for(const [v,c] of [[0,ink],[.18,'#18105b'],[.32,blue],[.48,pink],[.60,'#5441ff'],[.72,mint],[.9,'#111745'],[1,ink]])g.addColorStop(v,c)
    return g
  }
  function textStyle(size,weight,family,tracking){
    ctx.font=weight+' '+size+'px '+family
    ctx.letterSpacing=tracking+'px';ctx.textAlign='left';ctx.textBaseline='alphabetic'
  }
  function centered(s,x,y){
    const m=ctx.measureText(s)
    ctx.fillText(s,x+(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,
                     y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)
  }
  function symbol(id,x,y,size,weight){
    const c=inks[id]
    ctx.save();ctx.translate(x,y);ctx.scale(size/100,size/100)
    ctx.strokeStyle=ctx.fillStyle=c;ctx.lineWidth=weight
    if(id===0)ctx.fillRect(-34,-weight/2,68,weight)
    if(id===1)for(let i=0;i<3;i++){ctx.fillRect(-weight/2,-40,weight,80);ctx.rotate(pi/3)}
    if(id===2||id===3){textStyle(id===2?110:100,300,'Inter',0);centered(id===2?'?':'&',0,0)}
    if(id===4){
      ctx.beginPath();ctx.moveTo(-43,0);ctx.lineTo(41,0);ctx.moveTo(9,-33);ctx.lineTo(42,0);ctx.lineTo(9,33);ctx.stroke()
    }
    ctx.restore()
  }
  function mark(x,y,r,turn,p){
    if(r<.1)return
    ctx.save();ctx.translate(x,y)
    disk(0,0,r,blue)
    disk(0,0,r*.76*smooth(p,0,.78),pink)
    ctx.rotate(turn)
    const s=r*1.08*smooth(p,.18,1)
    ctx.fillStyle=mint;ctx.fillRect(-s/2,-s/2,s,s)
    ctx.restore()
  }
  // Reuse the exact first frame at the loop boundary. Locate the period in
  // the wordmark so all five tiles converge on it as the film closes.
  const load=async data=>{
    const img=new Image()
    img.src='data:image/png;base64,'+data
    await img.decode()
    if(img.width!==W||img.height!==H)throw Error('Unexpected hero capture size')
    return img
  }
  let first,landing
  window.setOpening=async data=>{
    first=await load(data)
    ctx.drawImage(first,0,0)
    const pixels=ctx.getImageData(0,0,W,H).data
    let right=0,bottom=0
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      if(pixels[(y*W+x)*4]<100){right=Math.max(right,x);bottom=Math.max(bottom,y)}
    }
    if(right<X||right>X+250||bottom>Y+100)throw Error('Unexpected opening wordmark')
    landing=[right-7,bottom-7]
  }
  function dial({time,stops},en){
    const p=smooth(time,2.4,3.16)-smooth(time,11.55,12.08)
    if(p<=0)return
    ctx.save()
    ctx.globalAlpha=p
    const end=X-405-(1-p)*32
    const gradient=ctx.createLinearGradient(end-264,0,end,0)
    gradient.addColorStop(0,'#191c20')
    gradient.addColorStop(.56,'#434957')
    gradient.addColorStop(1,'#8791a3')
    ctx.fillStyle=gradient
    textStyle(102,500,'Albert',-6.6)
    const word='Zhenli.',m=ctx.measureText(word)
    centered(word,end-(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)/2,Y)
    const labels=en?['Clarity through restraint.','Think in systems.','Make thinking visible.','Start with people.','Design with intent.']:
      ['克制建立清晰度','系统优先','让思考过程可见','从人出发','决策有目的']
    textStyle(en?43:46,en?660:600,en?'Albert':'Mi',en?-1.5:0)
    ctx.fillStyle=ink
    for(const [i,{show,enter,leave}] of stops.entries()){
      if(!show)continue
      ctx.globalAlpha=show
      const metrics=ctx.measureText(labels[i])
      ctx.fillText(labels[i],X+405+(1-enter)*19,Y+(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2-12*leave)
    }
    ctx.restore()
  }
  function headline(t,en){
    const leave=smooth(t,9.21,9.88)
    if(t<6.04||leave===1)return
    const lines=en?['Thinking in systems.','Speaking through design.']:['以系统思考','以设计表达']
    const step=en?141:185
    textStyle(en?132:164,en?580:450,en?'Albert':'Mi',en?-8.3:0)
    for(let i=0;i<2;i++){
      const p=smooth(t,6.04+i*.17,6.99+i*.17)
      if(!p)continue
      ctx.save()
      ctx.translate(X,329+step*(i-.5)-leave*56)

      ctx.globalAlpha=p*(1-leave)
      ctx.fillStyle=light(phase(t,7.04+i*.19,9.11+i*.19),en?1550:900)
      centered(lines[i],0,(1-p)*step*.5)
      ctx.restore()
    }
  }
  function tiles(t,dx,dy){
    if(t>=11.96)return
    for(let i=0;i<5;i++){
      const a=(-234+i*72)*pi/180+.075*Math.sin(pi*phase(t,5,5.85))
      const open=smooth(t,5.06+Math.abs(i-2)*.07,6.46+Math.abs(i-2)*.07)
      const square=smooth(t,5.76+i*.046,6.64+i*.046)
      // Expand all column edges on a shared grid while their heights ripple.
      const spread=smooth(t,9.36,10.14)
      const big=smooth(t,9.44+.077*i,10.20+.077*i)
      const shut=smooth(t,10.66+i*.055,11.35+i*.055)
      const fold=smooth(t,11.02+.071*i,11.67+.071*i)
      const shrink=smooth(t,11.35+.063*i,11.73+.054*i)
      let x=mix(X+Math.cos(a)*335,X+(i-2)*340,open)
      let y=mix(Y+Math.sin(a)*335,731,open)
      x=mix(x,(i+.5)*384,spread);y=mix(y,Y,big)
      x=mix(x,dx,fold);y=mix(y,dy,fold)-Math.sin(pi*fold)*(65+32*i)
      const w=mix(mix(mix(mix(138,328,square),384,spread),105,shut),14,fold)
      const h=mix(mix(mix(mix(138,174,square),964,big),105,shut),14,fold)
      const round=Math.min(w,h)*.5*(1-square+shut)
      const size=mix(mix(mix(76,122,square),212,big),62,shut)
      ctx.save()
      ctx.globalAlpha=1-shrink
      if(open<1)disk(x,y,w/2+12*(1-open),"white")
      ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,Math.min(round,Math.min(w,h)/2));ctx.fillStyle=colors[i];ctx.fill()
      if(size>.1){ctx.globalAlpha*=1-fold;symbol(i,x,y+((i===3?2:i===2?-1:0)*(1-open)),size,5+open)}
      ctx.restore()
    }
  }
  window.draw=async(state,lang,home)=>{
    const t=state.time-7.5
    ctx.fillStyle='white';ctx.fillRect(0,0,W,H)
    if(home)ctx.drawImage(await load(home),0,0)
    if(t<5){
      dial(state,lang==='en')
      return canvas.toDataURL().split(',')[1]
    }
    if(t>11.5){
      ctx.globalAlpha=smooth(t,11.5,12.35)
      ctx.drawImage(first,0,0)
      ctx.globalAlpha=1
    }
    if(t<5.94)mark(X,Y,73*(1-smooth(t,5.01,5.84)),pi/4+pi/2*smooth(t,4.94,5.81),1)
    headline(t,lang==='en')
    tiles(t,...landing)
    return canvas.toDataURL().split(',')[1]
  }
}

async function main(){
  const browser=await chromium.launch({channel:'chrome',args:['--disable-background-timer-throttling']})
  try {
    const page=await browser.newPage()
    await page.route('**/*',route=>{
      const url=new URL(route.request().url())
      if(url.origin!=='https://motion.test')return route.abort()
      if(url.pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Brand film</title>'})
      if(!/^\/assets\/[a-z-]+\.ttf$/.test(url.pathname))return route.abort()
      return route.fulfill({path:path.join(root,url.pathname),contentType:'font/ttf'})
    })
    await page.goto('https://motion.test/')
    await page.evaluate(setup)
    const capture=await homeScene(browser)
    const first=await capture(motion(0))
    await page.evaluate(data=>window.setOpening(data),first.toString('base64'))
    const source=async time=>{
      const state=motion(time)
      const home=time===0?first:time<13.44?await capture(state):null
      return {state,home:home?.toString('base64')}
    }
    const frame=async({state,home},lang)=>{
      const data=await page.evaluate(args=>window.draw(...args),[state,lang,home])
      return Buffer.from(data,'base64')
    }
    if(process.argv.includes('--proof')){
      for(const t of [0,1.88,2.23,2.74,3.25,4.68,5.3,7.12,9,11,12.13,12.48,12.5,12.89,13.73,15.48,19.99]){
        const input=await source(t)
        fs.writeFileSync('proof-'+t+'.png',await frame(input,'zh'))
        if(t===3.25||t===7.12)fs.writeFileSync('proof-en-'+t+'.png',await frame(input,'en'))
      }
      return
    }
    fs.mkdirSync(out,{recursive:true})
    fs.writeFileSync(path.join(out,'brand-opening.png'),first)
    fs.writeFileSync(path.join(out,'brand-orbit.png'),await frame(await source(12.48),'zh'))
    const movies=['zh','en'].map(lang=>{
      const encoder=spawn(process.env.FFMPEG||'ffmpeg',['-loglevel','error','-y','-f','image2pipe','-c:v','png','-framerate',String(fps),'-i','pipe:0',
        '-an','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-threads','3','-preset','fast','-crf','16',
        '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-g',String(fps*2),'-movflags','+faststart',
        path.join(out,'brand-personality-'+lang+'.mp4')],{stdio:['pipe','ignore','inherit']})
      const done=once(encoder,'close')
      return {encoder,done}
    })
    try{
      for(let i=0;i<duration*fps;i++){
        const t=i/fps
        const input=await source(t)
        const zh=await frame(input,'zh')
        // Reuse frames outside the principle labels and the statement.
        const localize=input.state.stops.some(stop=>stop.show>0)||(t>13.5&&t<17.5)
        const en=localize?await frame(input,'en'):zh
        for(const [j,img] of [zh,en].entries()){
          const input=movies[j].encoder.stdin
          if(!input.write(img))await once(input,'drain')
        }
        if(i%fps===0)console.log(i,'/',duration*fps)
      }
    }finally{ for(const m of movies)m.encoder.stdin.end() }
    for(const m of movies)if((await m.done)[0]!==0)throw Error('Encoding failed')
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
