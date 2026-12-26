// Compact excerpts use the same gaps as their full-size counterparts.
function setupSpacing(panel, english) {
  const section = document.getElementById('spacing')
  const live = document.getElementById('spacing-live')
  const uses = [...section.querySelectorAll('[data-spacing]')]
  const scale = [...section.querySelectorAll('.space-scale button')]
  const t = (zh,en) => english ? en : zh
  const text = selector => document.querySelector(selector).textContent
  // The typography examples have already been localised using the embedded samples.
  const field = selector => document.querySelector('.type-practice ' + selector).innerHTML
  const cardTitle = field('[data-project="tate"] h3')
  const year = field('[data-project="tate"] time')
  const role = field('[data-project-role="tate"]')
  const brand = text('.type-role')
  const title = text('.type-intro h3')
  const summary = text('.type-summary').split(/(?<=[。.!])/)[0]
  const work = t('精选作品','Selected Works')
  const gap = key => '<i data-gap="'+key+'" style="height:var(--'+key+')"></i>'
  const job = id => {
    const row = document.querySelector('#accordion-demo [data-experience="' + id + '"] .role')
    return '<b>'+row.querySelector('span').innerHTML+'</b>'+gap('space-1')+
      '<small>'+row.querySelector('small').innerHTML+'</small>'
  }
  const current = job('segway')
  const prior = job('volvo')
  const logos = names => '<div class="space-logos">'+names.map(name =>
    '<img src="assets/footer-'+name+'.png" alt="">').join('')+'</div>'
  const projects = '<div class="space-projects"><img src="assets/segway-ascii.webp" alt=""><img src="assets/volvo-journey.webp" alt=""></div>'
  const footer = '<div class="space-footer">'+t('联系','Contact')+'</div>'
  const examples = {
    header: gap('header-height')+'<b>'+title+'</b>',
    reading: '<small>'+role+'</small><hr>'+gap('space-case-reading')+'<b>'+t('章节','Chapters')+'</b>',
    brand: '<div class="type-wordmark">Zhenli.</div>'+gap('space-1')+'<div class="type-role">'+brand+'</div>',
    card: '<b>'+cardTitle+'</b>'+gap('space-2')+'<small>'+year+'</small>',
    intro: '<img src="assets/figma/1ff85-640w.webp" alt=""><b>'+title+'</b>'+gap('space-4')+
      '<span>'+summary+'</span>'+gap('space-6')+'<small>'+role+'</small>',
    career: current+gap('space-8')+prior,
    heading: '<small>'+t('字体选择','Typefaces')+'</small>'+gap('docs-section-gap')+
      '<b>'+t('品牌排版','Brand typography')+'</b>'+gap('docs-title-gap')+
      '<span>'+t('首页字标、身份说明与两行宣言左对齐。','The wordmark, role and statement share a left edge.')+'</span>',
    works: gap('space-works-inset')+'<b>'+work+'</b>'+projects+gap('space-works-inset')+
      '<hr>'+gap('space-6')+logos(['segway','volvo'])+gap('space-6'),
    table: '<small>'+t('文字角色','Text role')+'</small>'+gap('space-3')+'<span>'+t('作品分组','Project group')+'</span>'+gap('space-3'),
    logos: logos(['segway','volvo'])+gap('space-5')+logos(['csm','tate']),
    top: gap('docs-top')+'<b>'+t('字体','Typography')+'</b><small>'+t('字体选择','Typefaces')+'</small>',
    bottom: '<b>'+t('间距资源','Spacing resources')+'</b><small>CSS　 JSON</small>'+gap('docs-bottom')+footer,
    list: prior+gap('space-16')+footer,
    reserve: '<b>'+work+'</b>'+projects+gap('space-24')+'<b>'+t('更多项目','More Projects')+'</b>'
  }
  const tokenExample = {
    'header-height':'header', 'space-case-reading':'reading',
    'space-1':'brand', 'space-2':'card', 'space-3':'table', 'space-4':'intro', 'space-5':'logos',
    'space-6':'intro', 'space-8':'career', 'space-10':'heading', 'space-12':'top', 'space-16':'list',
    'space-18':'bottom', 'space-24':'reserve', 'docs-top':'top', 'docs-section-gap':'heading',
    'docs-title-gap':'heading', 'docs-bottom':'bottom'
  }
  function picture(name, key) {
    const box = document.createElement('div')
    box.className = 'space-example sp-'+name
    box.innerHTML = examples[name]
    if (key === 'space-12') box.querySelector('i').style.height = 'var(--space-12)'
    if (key) {
      const role = {'space-10':'docs-section-gap','space-12':'docs-top','space-18':'docs-bottom'}[key] || key
      for (const band of box.querySelectorAll('i')) band.classList.toggle('muted',band.dataset.gap !== role)
    }
    return box
  }
  let active, selected
  const comparisonTitle = document.getElementById('spacing-variants')
  function syncPanel() {
    // A docked token preview would cover the sample on phones and tablets.
    const readingComparison = comparisonTitle.getBoundingClientRect().top < innerHeight * .3
    const inspectingToken = scale.includes(selected) && selected.getBoundingClientRect().bottom > 68
    const quiet = active && readingComparison && !inspectingToken
    panel.classList.toggle('spacing-quiet',quiet)
  }
  function select(button) {
    if (!button || !active) return
    selected = button
    for (const row of uses) row.setAttribute('aria-pressed',row === button)
    for (const row of scale) row.toggleAttribute('data-preview',row === button)
    const key = button.id
    const name = button.dataset.spacing || tokenExample[key]
    const box = picture(name,key)
    live.querySelector('.space-picture').replaceChildren(box)
    const caption = live.querySelector('.space-key')
    const label = document.createElement('strong')
    label.textContent = button.querySelector(key ? 'span' : 'strong').textContent
    caption.replaceChildren(label)
    const bands = new Set([...box.querySelectorAll('i:not(.muted)')].map(band => band.dataset.gap))
    for (const band of bands) {
      const line = document.createElement('div')
      const code = document.createElement('code')
      code.textContent = '--'+(key || band)
      const pixels = document.createElement('span')
      // Read the original token so miniature zoom never changes a fixed measurement.
      const value = getComputedStyle(section).getPropertyValue(code.textContent).trim()
      pixels.textContent = value.endsWith('px') ? value :
        Number(parseFloat(getComputedStyle(box.querySelector('[data-gap="'+band+'"]')).height).toFixed(1))+'px'
      line.append(code,pixels)
      caption.append(line)
    }
    syncPanel()
  }
  for (const row of uses) {
    row.querySelector('.space-mini').append(picture(row.dataset.spacing))
    row.onclick = row.onfocus = () => select(row)
    row.onpointermove = e => { if (e.pointerType === 'mouse' && selected !== row) select(row) }
  }
  window.addEventListener('scroll',()=>{ if (active) syncPanel() },{passive:true})
  window.addEventListener('resize',()=>{ if (active) select(selected) })
  const compare = setupSpacingComparison(section,english)
  return {
    activate(on,target) {
      active = on
      compare.activate(on,target)
      if (on) select(scale.includes(target) ? target : uses[0])
      else panel.classList.remove('spacing-quiet')
    },
    token(button) {
      if (scale.includes(button)) {
        if (button !== selected) select(button)
      } else compare.selectRule(button)
    }
  }
}

// Keep the viewport local to this document. Opening another file in an iframe
// can give it a separate origin, preventing the guide from measuring it.
function spacingDocument(page, english) {
  const home = page === 'index'
  const fragment = document.getElementById('spacing-sample-'+page).content.cloneNode(true)
  for (const node of fragment.querySelectorAll('[data-en][data-zh]')) {
    node.textContent = english ? node.dataset.en : node.dataset.zh
  }
  for (const image of fragment.querySelectorAll('img')) image.loading = 'eager'
  const main = document.createElement('main')
  if (!home) main.className = 'case-page case-grid-pilot'
  main.append(fragment)
  const sheets = home
    ? ['home.css','site-update.css','design-tokens.css','portfolio-tokens.css','project-gallery.css']
    : ['styles.css','design-tokens.css','portfolio-tokens.css','case-grid.css']
  const links = sheets.map(file => '<link rel="stylesheet" href="'+file+'?v=spacing">').join('')
  const body = home ? 'class="site-page home-page"' : 'data-case="tate"'
  return '<!doctype html><html lang="'+(english?'en':'zh-CN')+'"><head>'+links+
    '<style>html{overflow:hidden} main{display:flow-root}</style></head><body '+body+'>'+
    main.outerHTML+(home ? '<script src="featured-works.js?v=gallery"></script>' : '')+'</body></html>'
}

// Crop the selected section at its native viewport width, measuring before scaling.
function setupSpacingComparison(section,english) {
  const root = section.querySelector('.space-compare')
  const tools = root.querySelector('.layout-tools')
  const tabs = [...tools.querySelectorAll('[role=tab]')]
  const rules = [...root.querySelectorAll('[data-copy]')]
  const detail = root.querySelector('[role=tabpanel]')
  const stage = root.querySelector('.space-window')
  const crop = root.querySelector('.space-crop')
  const shot = root.querySelector('.space-shot')
  const readout = root.querySelector('.space-readout')
  for (const el of document.querySelectorAll('#layout .layout-widths, #layout .layout-width-select')) {
    tools.append(el.cloneNode(true))
  }
  const widths = tools.querySelectorAll('[data-width]')
  const menu = tools.querySelector('select')
  const targets = {card:'.featured-project .project-card', works:'.featured-works', case:'.case-introduction'}
  let width = 1440, index = 0, frame, active, visible
  function measure() {
    if (!active || !visible || !frame?.dataset.ready || !stage.clientWidth) return
    const doc = frame.contentDocument
    const name = tabs[index].dataset.slice
    const node = doc?.querySelector(targets[name])
    if (!node) {
      readout.textContent = english ? 'Page unavailable. Switch examples to retry.' : '实页未载入，请切换示例重试。'
      return
    }
    const win = doc.defaultView
    const rect = node.getBoundingClientRect()
    const card = name === 'card'
    const label = card ? node.querySelector('.project-caption') : node
    const style = win.getComputedStyle(label)
    const space = parseFloat(style.paddingBottom)
    const before = name === 'case' ? parseFloat(style.marginTop) : 0
    const height = rect.height + before
    const scale = Math.min(1,stage.clientWidth / rect.width,440 / height)
    crop.style.width = rect.width*scale+'px'
    crop.style.height = height*scale+'px'
    shot.style.width = rect.width+'px'
    shot.style.height = height+'px'
    shot.style.transform = 'scale('+scale+')'
    frame.style.left = -rect.left+'px'
    frame.style.top = before-rect.top+'px'
    shot.querySelectorAll('i').forEach(el=>el.remove())
    function highlight(y,h,inset) {
      const band = document.createElement('i')
      band.style.top = y+'px'
      band.style.height = h+'px'
      if (inset) {
        band.className = 'space-inset'
        band.style.borderWidth = space+'px'
      }
      shot.append(band)
    }
    if (card) highlight(0,label.getBoundingClientRect().height,true)
    else {
      highlight(0,before || space)
      highlight(height-space-parseFloat(style.borderBottomWidth),space)
    }
    readout.replaceChildren(rules[index].firstElementChild.textContent)
    const value = document.createElement('strong')
    value.textContent = space+'px'
    readout.append(value)
    crop.style.visibility = 'visible'
  }
  function render() {
    tabs.forEach((tab,i)=>{
      tab.tabIndex = i === index ? 0 : -1
      tab.setAttribute('aria-selected',i === index)
      rules[i].hidden = i !== index
    })
    detail.setAttribute('aria-labelledby',tabs[index].id)
    widths.forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.width) === width))
    menu.value = String(width)
    if (!active || !visible) return
    const page = tabs[index].dataset.slice === 'case' ? 'tate' : 'index'
    if (frame?.dataset.page === page) {
      frame.width = width
      if (frame.dataset.ready) measure()
      return
    }
    crop.style.visibility = 'hidden'
    readout.textContent = english ? 'Loading…' : '加载中…'
    frame = document.createElement('iframe')
    frame.inert = true
    frame.dataset.page = page
    frame.width = width
    frame.height = 1200
    frame.title = english ? 'Spacing sample' : '间距示例'
    frame.onload = async event => {
      const sample = event.target
      if (frame !== sample) return
      const doc = sample.contentDocument
      await doc.fonts.ready
      if (frame === sample) {
        frame.dataset.ready = 'true'
        measure()
      }
    }
    frame.srcdoc = spacingDocument(page,english)
    shot.replaceChildren(frame)
  }
  tabs.forEach((tab,i)=>{
    tab.onclick = ()=>{ index=i;render() }
    tab.onkeydown = e=>{
      const next = {Home:0,End:tabs.length-1,ArrowRight:i+1,ArrowLeft:i-1}[e.key]
      if (next === undefined) return
      e.preventDefault()
      const dest = tabs[(next+tabs.length)%tabs.length]
      dest.focus()
      dest.click()
    }
  })
  for (const b of widths) b.onclick = ()=>{width=Number(b.dataset.width);render()}
  menu.onchange = ()=>{width=Number(menu.value);render()}
  new ResizeObserver(measure).observe(stage)
  new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting
    if (visible) render()
  },{rootMargin:'350px'}).observe(stage)
  function selectRule(button) {
    const next = rules.indexOf(button)
    if (next === index && frame) return
    index = next
    render()
  }
  return {
    selectRule,
    activate(on,target) {
      active = on
      if (rules.includes(target)) selectRule(target)
      else if (on) render()
      else { shot.replaceChildren();frame = null }
    }
  }
}
