// IASDR — the static cover remains visible if animation is unavailable.
;(() => {
  const card = document.querySelector('[data-iasdr]')
  const box = card?.querySelector('.iasdr-print')
  if (!box || !window.Path2D || !window.ResizeObserver || !window.IntersectionObserver) return
  const canvas = document.createElement('canvas')
  const c = canvas.getContext('2d')
  if (!c) return
  let dark, blue, black
  const {sin,cos,PI,abs,min,max,floor,round,exp}=Math;
  const tau=2*PI;
  const clamp=x=>max(0,min(1,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const gauss=x=>exp(-x*x);
  function random(j){let a=Math.imul(5203+j,0x45d9f3b);a=Math.imul(a^(a>>>16),0x45d9f3b);return ((a^(a>>>16))>>>0)/4294967296}
  // Each cell of the large 53 × 11 wordmark is a small bitmap glyph.
  const lettering=[
   "###......###.......#######...########.....#########..",
   "###.....#####.....#########..##########...##########.",
   "###.....#####....####...####.###....####..###....####",
   "###....###.###...###.....###.###.....###..###.....###",
   "###....###.###....#####......###.....###..###....####",
   "###....###.###......######...###.....###..##########.",
   "###...###...###.......#####..###.....###..########...",
   "###...#########..###.....###.###.....###..###..####..",
   "###...#########..####...####.###....####..###...####.",
   "###..####...####..#########..##########...###....####",
   "###..###.....###...#######...########.....###.....###"
  ];
  // Seven-row matrix used for both the letter texture and its lighter echoes.
  const alphabet={
   '#':[10,10,31,10,31,10,10], '8':[14,17,17,14,17,17,14], '0':[14,17,19,21,25,17,14],
   'I':[31,4,4,4,4,4,31], 'A':[14,17,17,31,17,17,17], 'S':[15,16,16,14,1,1,30],
   'D':[30,17,17,17,17,17,30], 'R':[30,17,17,30,20,18,17], '1':[4,12,4,4,4,4,14],
   '+':[0,4,4,31,4,4,0],'.':[0,0,0,0,0,6,6],':':[0,6,6,0,6,6,0],
   '/':[1,1,2,4,8,16,16],'-':[0,0,0,31,0,0,0],'*':[0,21,14,31,14,21,0],
   '=':[0,0,31,0,31,0,0], '%':[25,25,2,4,8,19,19], 'X':[17,17,10,4,10,17,17],
   '|':[4,4,4,4,4,4,4],'[':[14,8,8,8,8,8,14],']':[14,2,2,2,2,2,14],
   '@':[14,17,23,21,23,16,14], '▮':[31,31,31,31,31,31,31], '◼':[0,31,31,31,31,31,0]
  };
  const glyphs={};
  for(let [key,rows] of Object.entries(alphabet)){
   let path=new Path2D();
   rows.forEach((row,j)=>{for(let k=0;k<5;k++){
     if(row&(16>>k)){let l=k;while(k<4&&(row&(16>>(k+1))))k++;
      path.rect(l-2.5,j-3.5,k-l+1.2,1.18)
     }
   }});
   glyphs[key]=path
  }
  // The three diamonds share vertices on the same grid.
  const half=9,factor=20/half;
  const cells=[],centers=[368,800,1232];
  c.setTransform(1,0,0,1,0,0);
  const pick=(s,r)=>s[floor(r*s.length)];
  for(let j=-half-2;j<=half+2;j++)for(let i=-half*3-2;i<=half*3+2;i++){
   let k=(j+23)*129+i+64,x=800+i*216/half,y=j*270/half;
   let zone=min(2,max(0,floor((i+3*half)/(2*half)))),dx=(x-centers[zone])/216;
   let d=abs(dx)+abs(y)/270;
   let ink=lettering[j+5]?.[i+26]==='#';
   let v=random(k),u=random(k+7000),w=random(k+15000);
   if(!ink&&d>1.27+v*.28)continue;
   const letter=x<280?"I":x<560?"A":x<855?"S":x<1150?"D":"R";
   cells.push({letter,x,y,d,dx,zone,ink,v,u,w,mark:pick(letter.repeat(3)+'#▮▮◼▮▮+0',v),lite:pick(':+./*-=',u)})
  }
  function draw(t,focus=800,power=0){
   let s=canvas.width/1600,a=t*tau;
   c.setTransform(s,0,0,s,0,0);c.clearRect(0,0,1600,680);
   const waves=centers.map((x,i)=>smooth((.5-.5*cos(a-(i-1)*.64)-.31)/.47));
   for(let p of cells){
    const {x,y,dx,d,ink,v,u,w,zone}=p;
    let pulse=waves[zone]*(1-power)+power*gauss((x-focus)/183);
    let edge=gauss((d-1)*18),field=gauss((d-.895)*5.5), soft=gauss((d-.99)*7);
    let strength=pulse**1.35;
    let lift=max(0,1-abs(dx));
    let size=1.63,alpha=1,mark=p.mark,color=black;
    let yy=y*(1+pulse*.036*lift**2);
    let xx=x;
    // Exchange ink between the wordmark and each diamond in sequence.
    let density=(ink?1-.19*edge-.1*soft:0)*(1-strength)+strength*(.017*ink+.85*field+.36*edge+.20*gauss((d-.69)*4));
    if(d>1.02)density*=ink?1-.68*strength:.28;
    if(edge>.9)density=max(density,.48+.52*strength);
    alpha=clamp((density-w*.48)*4);
    if(alpha<=0)continue;
    if(density<.26) {mark=v<.45?'.':v<.65?':':'+';size=1.4}
    else if(density<.56+u*.24)mark=p.lite;
    if(edge>.9&&(!ink||pulse>.46)){mark='+';color=blue;size=1.82;alpha=(dark ? .34 : .19)*(1-pulse)+pulse}
    else if(w<.02+.11*strength*field)color=blue;
    if(ink&&w>.84&&mark===p.mark&&sin(a*3-x*.01+y*.02)>0.3)mark=pick("/=0#*",u);
    if(ink&&v<.29&&sin(a*2-x*.0075)>.934)color=blue;
    let flow=sin(a*2+dx*5)*.48+.52;
    let shift=(pulse-strength)*5.8;
    yy+=(y*.28*lift+16*flow)*shift;
    xx+=shift*7*sin(y/81+a);
    yy+=sin(a*2+dx*3.15)*4.8*(1-pulse)*lift;
    c.setTransform(s*size*factor,0,0,s*size*factor,s*xx,s*(340+yy));
    c.fillStyle=color;c.globalAlpha=alpha;c.fill(glyphs[mark])
   }
   c.globalAlpha=1;
  }

  const surface = card.querySelector('.project-card') || card
  const toggle = document.createElement('button')
  toggle.className = 'iasdr-play'
  toggle.type = 'button'
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let playing = !reduced.matches, visible = false, last = null, frame
  let phase = 0, focus = 800, pointer = null, strength = 0

  function label() {
    const zh = document.documentElement.lang.startsWith('zh')
    toggle.title = playing ? (zh ? '暂停动画' : 'Pause animation') : (zh ? '播放动画' : 'Play animation')
    toggle.setAttribute('aria-label', toggle.title)
    toggle.innerHTML = '<svg aria-hidden="true" viewBox="0 0 16 16"><path d="' +
      (playing ? 'M3 2h3v12H3zM10 2h3v12H10z' : 'M3 1L15 8L3 15z') + '"/></svg>'
  }

  function palette() {
    // The case hero stays dark. The homepage card contrasts with the selected theme.
    dark = surface === card || document.documentElement.dataset.homeTheme !== 'dark'
    const style = getComputedStyle(card)
    blue = style.getPropertyValue('--matrix-accent').trim()
    black = style.getPropertyValue('--print-text').trim()
  }

  function resize() {
    const width = min(2560, max(800, round(min(box.clientWidth, box.clientHeight * 1600/680)
      * max(1.5, window.devicePixelRatio) / 40) * 40))
    if (canvas.width !== width) {
      canvas.width = width
      canvas.height = width * 680 / 1600
    }
    draw(phase, focus, strength)
  }

  function tick(now) {
    if (last === null || now - last >= 1000/30 - 1) {
      const dt = last === null ? 0 : min(100, now - last)
      last = now
      phase = (phase + dt / 9000) % 1
      if (pointer !== null) focus += (pointer - focus) * (1 - exp(-dt / 94))
      strength += ((pointer === null ? 0 : 1) - strength) * (1 - exp(-dt / 156))
      draw(phase, focus, strength)
    }
    frame = requestAnimationFrame(tick)
  }

  function schedule() {
    cancelAnimationFrame(frame)
    last = null
    if (playing && visible && !document.hidden) frame = requestAnimationFrame(tick)
  }

  function setPlaying(value) {
    playing = value
    pointer = null
    if (reduced.matches && !playing) {
      phase = strength = 0
      draw(phase)
    }
    label()
    schedule()
  }

  surface.addEventListener('pointermove', event => {
    if (!playing || event.pointerType === 'touch' || reduced.matches) return
    const bounds = box.getBoundingClientRect()
    const unit = min(bounds.width / 1600, bounds.height / 680)
    if (!unit) return
    const x = 800 + (event.clientX - bounds.left - bounds.width / 2) / unit
    if (x < 0 || x > 1600) {
      pointer = null
      return
    }
    pointer = x
    if (strength < .04) focus = pointer
  })
  surface.addEventListener('pointerleave', () => { pointer = null })
  toggle.addEventListener('click', () => setPlaying(!playing))
  reduced.addEventListener('change', () => setPlaying(!reduced.matches))
  document.addEventListener('visibilitychange', schedule)
  new MutationObserver(label).observe(document.documentElement, {attributeFilter:['lang']})
  new MutationObserver(() => {
    palette()
    draw(phase, focus, strength)
  }).observe(document.documentElement, {attributeFilter:['data-home-theme']})
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= .12
    schedule()
  }, {threshold:[0, .12]}).observe(card)
  new ResizeObserver(resize).observe(box)
  palette()
  label()
  resize()
  box.append(canvas)
  card.append(toggle)
})()
