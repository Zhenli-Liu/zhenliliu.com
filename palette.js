function setupPalette(panel, en, renderToken) {
  const page = document.getElementById('colors')
  const frame = page.querySelector('.palette-header iframe')
  const minus = page.querySelector('.palette-strip svg')
  page.querySelector('.inverse-sign').prepend(minus.cloneNode(true))
  const lists = [...page.querySelectorAll('.color-list')]
  const [brand, neutral, navigation, inverse, career] = lists
  const groups = [
    ['brand-palette',brand], ['neutral-palette',neutral], ['color-roles',navigation],
    ['contrast',inverse], ['career',career], ['gradient-light',null]
  ].map(([id,list]) => [document.getElementById(id), list])
  let active = false
  let current
  function show(list) {
    current = list
    panel.classList.toggle('palette-quiet',!list || list === navigation)
  }
  function update() {
    if (!active) return
    const line = Math.min(260,innerHeight * .34)
    let next = brand
    for (const [heading,list] of groups) {
      if (heading.getBoundingClientRect().top <= line) next = list
    }
    if (next === current) return
    show(next)
    if (next && next !== navigation) renderToken(next.querySelector('.color-select'))
  }
  window.addEventListener('scroll',update,{passive:true})
  window.addEventListener('resize',update)
  for (const [heading,list] of groups) {
    heading.addEventListener('pointerenter', () => {
      if (!list || list === navigation) show(list)
      else renderToken(list.querySelector('.color-select'))
    })
  }
  for (const el of page.querySelectorAll('.palette-light,.palette-modes,.case-source')) {
    el.addEventListener('pointerenter',()=>show(null))
  }
  frame.addEventListener('pointerenter',()=>show(navigation))
  new ResizeObserver(() => {
    const width = frame.parentElement.clientWidth
    if (!width) return
    const viewport = Math.max(820,width)
    frame.style.width = viewport+'px'
    frame.style.transform = 'scale('+width/viewport+')'
    frame.parentElement.style.height = frame.offsetHeight*width/viewport+'px'
  }).observe(frame.parentElement)

  function draw(role,stage) {
    const box = document.createElement('div')
    box.className = 'palette-example'
    if (role === 'experience' || role === 'education') {
      const work = role === 'experience'
      const title = work ? (en?'Design Researcher':'设计研究员/用户体验研究员') : (en?'Central Saint Martins':'中央圣马丁艺术与设计学院')
      const detail = work ? 'Segway-Ninebot Design Lab' : (en?'MA Innovation Management':'创新管理文学硕士')
      box.classList.add('career-example')
      box.innerHTML = '<img alt="" src="assets/footer-'+(work?'segway':'csm')+'.png"><small>'+(work?(en?'2025 – Now':'2025 — 至今'):'2023–2025')+'</small><strong>'+title+'</strong><span>'+detail+'</span>'
      box.querySelector('strong').style.color = 'var(--color-'+role+')'
    } else if (['inverse','on-inverse','on-accent'].includes(role)) {
      box.append(page.querySelector(role === 'on-accent'?'.inverse-sign':'.inverse-contact').cloneNode(true))
    } else if (role === 'subtle') {
      box.classList.add('logo-example')
      for (const logo of ['segway','volvo','csm','tate']) {
        const img = new Image()
        img.src = 'assets/footer-'+logo+'.png'
        img.alt = logo
        box.append(img)
      }
    } else if (['canvas','surface','ink','secondary','muted','line'].includes(role)) {
      box.classList.add('case-example')
      box.innerHTML = '<img src="assets/figma/1ff85-640w.webp" alt=""><div><small>Tate Date · 2024</small><strong></strong><span></span></div>'
      box.querySelector('strong').textContent = document.querySelector('.type-intro h3').textContent
      box.querySelector('span').textContent = document.querySelector('.type-summary').textContent.split(/(?<=[。.!])/)[0]
      box.dataset.part = role
    } else return false
    stage.replaceChildren(box)
    return true
  }
  return {
    activate(on) {
      active = on
      current = undefined
      panel.classList.remove('palette-quiet')
      if (on) requestAnimationFrame(() => {
        if (!active) return
        if (!frame.hasAttribute('src')) frame.src = 'palette-header.html?lang=' + (en ? 'en' : 'zh')
        update()
      })
    },
    select(button) {
      const list = button.closest('.color-list')
      show(list)
      return list !== navigation
    },
    draw
  }
}
