function buildFoundations(english) {
  const t = (zh,en) => english ? en : zh
  document.querySelector('.token-preview').id = 'foundation-live'
  const motion = document.getElementById('motion')
  const motionTokens = [...motion.querySelectorAll('[data-copy]')]
  // Keep the base values in the export even if the reader has reduced motion enabled.
  const motionValues = Object.fromEntries(motionTokens.map(button =>
    [button.dataset.copy, button.querySelector('.value').textContent]))
  addSource(motion, motionTokens, motionValues, t(
    '首页卡片随滚动上移，封面从 114% 回到原尺寸。仅在支持悬停的精细指针设备上用 650ms 放大封面至 104%。画廊按最近位置更新圆点。导航文字用 400ms ease 进入强调色，移出立即恢复。搜索弹窗用 250ms 淡入并上移 9px。面板展开 480ms、收起 340ms，内容每隔 40ms 入场，窄屏下按 75% 的时长播放。尊重系统的减少动态效果偏好，保留操作和键盘焦点。',
    'Reveal cards on scroll and settle images from 114% to 100%. For fine pointers with hover, zoom covers to 104% in 650ms. Track the nearest gallery position. Ease into navigation colours over 400ms and restore adaptive text immediately on exit. Fade search in and lift it 9px in 250ms. Open panels in 480ms and close in 340ms. Stagger lines by 40ms. Scale timings to 75% at 699px and below. Respect reduced motion and retain keyboard focus.'
  ), {media:{'(prefers-reduced-motion: reduce)':{
    '--duration-fast':'0ms','--duration-normal':'0ms','--motion-header':'0ms ease'
  }}})

  const effects = document.getElementById('effects')
  const effectTokens = [...effects.querySelectorAll('[data-copy]')]
  const effectStyles = getComputedStyle(document.documentElement)
  const effectValues = Object.fromEntries(effectTokens.map(({dataset: {copy}}) => [copy, effectStyles.getPropertyValue(copy).trim()]))
  addSource(effects, effectTokens, effectValues, t(
    '案例配图使用直角。页头沿用八层蒙版模糊，在没有背景滤镜时使用页面底色。',
    'Keep case images square. Apply the eight masked blur layers in the header and fall back to the page colour.'
  ))

  // Typography follows the portfolio examples in the HTML, with the same exports as other foundations.
  const type = document.getElementById('type')
  const typeTokens = [...type.querySelectorAll('[data-copy]')]
  const keys = ['--type-zh-wrap', '--type-zh-line-break', ...typeTokens.map(button => button.dataset.copy),
    ...[...type.querySelectorAll('[data-role-font]')].map(row => row.dataset.roleFont)]
  const styles = getComputedStyle(type)
  const typeValues = Object.fromEntries(keys.map(key => [key, styles.getPropertyValue(key).trim()]))
  addSource(type,typeTokens,typeValues)
  setupChineseWrapping(type)

  const spacing = document.getElementById('spacing')
  const gaps = [...spacing.querySelectorAll('[data-copy]')]
  const spacingValues = Object.fromEntries(gaps.map(({dataset:{copy}}) =>
    [copy, styles.getPropertyValue(copy).trim()]))
  // Include both article insets, even when the download starts on a phone.
  spacingValues['--docs-top'] = spacingValues['--space-12']
  addSource(spacing,gaps,spacingValues,null,{media:{'(max-width: 680px)':{'--docs-top':'28px'}}})

  const layout = document.getElementById('layout')
  const layoutTokens = [...layout.querySelectorAll('[data-copy]')]
  const layoutValues = Object.fromEntries(layoutTokens.map(({dataset:{copy}}) =>
    [copy, styles.getPropertyValue(copy).trim()]))
  const {base,media} = JSON.parse(document.getElementById('layout-breakpoints').textContent)
  addSource(layout,layoutTokens,{...layoutValues,...base},null,{media})

  const colors = document.getElementById('colors')
  const swatches = [...colors.querySelectorAll('[data-copy]')]
  const palette = node => {
    const style = getComputedStyle(node)
    return Object.fromEntries(swatches.map(({dataset:{copy}}) => [copy,style.getPropertyValue(copy).trim()]))
  }
  const light = palette(colors)
  const dark = palette(colors.querySelector('.palette-dark'))
  const overrides = Object.fromEntries(Object.entries(dark).filter(([key,value]) => light[key] !== value))
  addSource(colors,swatches,light,null,{dark:overrides})

  function addSource(section,tokens,values,prompt,variants = {}) {
    const id = section.id
    const source = document.createElement('div')
    source.className = 'case-source'
    const controls = document.createElement('div')
    controls.className = 'case-source-controls'
    source.append(controls)
    const rules = (selector,map) => selector+' {\n'+Object.entries(map).map(([key,value])=>'  '+key+': '+value+';').join('\n')+'\n}'
    let css = rules(':root',values)
    if (variants.dark) css += '\n'+rules('html[data-home-theme="dark"]',variants.dark)
    for (const [query, changes] of Object.entries(variants.media || {})) {
      css += '\n@media '+query+' {\n  '+rules(':root',changes).replaceAll('\n','\n  ')+'\n}'
    }
    const formats = {prompt,css,json:JSON.stringify({...values,...variants},null,2)}
    const formatsShown = ['css','json']
    if (prompt) formatsShown.unshift('prompt')
    if (id === 'effects') formatsShown.unshift('preview')
    for (const format of formatsShown) {
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = format === 'preview' ? t('预览','Preview') : format === 'prompt' ? 'Prompt' : format.toUpperCase()
      button.setAttribute('aria-pressed',format === 'css')
      controls.append(button)
      const pane = document.createElement('div')
      pane.id = id+'-source-'+format
      pane.hidden = button.getAttribute('aria-pressed') !== 'true'
      button.setAttribute('aria-controls',pane.id)
      if (format === 'preview') {
        pane.innerHTML = '<div class="preview-stage"></div><code class="preview-name"></code><div class="preview-value"></div>'
      } else {
        const block = document.createElement('pre')
        block.tabIndex = 0
        block.setAttribute('aria-label',format.toUpperCase())
        block.textContent = formats[format]
        if (format !== 'prompt') {
          const link = document.createElement('a')
          link.setAttribute('aria-label',t('下载 ','Download ')+format.toUpperCase())
          link.innerHTML = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg>'
          link.download = id+'.'+format
          link.href = 'data:'+(format==='css'?'text/css':'application/json')+';charset=utf-8,'+encodeURIComponent(block.textContent)
          pane.append(link)
        }
        pane.append(block)
      }
      source.append(pane)
      button.onclick = () => {
        for (const tab of controls.children) {
          tab.setAttribute('aria-pressed',tab === button)
          document.getElementById(tab.getAttribute('aria-controls')).hidden = tab !== button
        }
        if (format === 'preview') section.dispatchEvent(new Event('effect-preview'))
      }
    }
    section.append(source)
    return source
  }
}

function setupChineseWrapping(type) {
  const width = type.querySelector('#wrap-width')
  const comparison = type.querySelector('#wrap-comparison')
  const sample = comparison.querySelector('p')
  comparison.querySelector('.wrap-balanced').append(sample.cloneNode(true))

  // Clamp both columns to whole characters, even when the preview rail changes width.
  const min = Number(width.min), max = Number(width.max)
  let preferred
  function resize() {
    const available = sample.parentElement.getBoundingClientRect().width
    if (!available) return
    const step = Number(width.step)
    const limit = Math.floor(available / step) * step
    width.max = Math.min(max, Math.max(step, limit))
    width.min = Math.min(min, Number(width.max))
    // At 17 characters both settings produce almost identical lines for this passage.
    width.value = preferred ?? (limit === 17 * step ? 16 * step : width.defaultValue)
    width.closest('ds-slider').refresh?.()
    comparison.style.setProperty('--wrap-width', width.value + 'px')
  }
  width.addEventListener('input', () => {
    preferred = width.valueAsNumber
    comparison.style.setProperty('--wrap-width', width.value + 'px')
  })
  new ResizeObserver(resize).observe(sample.parentElement)
  // The comparison supplies its own preview where the token panel normally floats.
  new IntersectionObserver(([entry]) => {
    type.toggleAttribute('data-reading-wrap', entry.isIntersecting)
  }).observe(type.querySelector('.wrap-study'))
  resize()
}

// Use the portfolio artwork and components for both the reading rail and the resource preview.
function setupEffectsPreview(english) {
  const page = document.getElementById('effects')
  const rail = document.getElementById('effects-live')
  const groups = [...page.querySelectorAll('[data-effect]')]
  const sceneButtons = [...page.querySelectorAll('[data-scene]')]
  const modeButtons = [...page.querySelectorAll('[data-blur-mode]')]
  const layerSelect = page.querySelector('#blur-layer-select')
  const radius = page.querySelector('#blur-radius')
  const reset = page.querySelector('#blur-reset')
  const copies = [...page.querySelectorAll('.blur-meta [data-copy]')]
  const defaults = copies.map(button => parseFloat(getComputedStyle(page).getPropertyValue(button.dataset.copy)))
  const radii = defaults.slice()
  let scene = 'cover'
  let mode = 'blur'
  const lab = page.querySelector('.blur-window')
  const t = (zh, en) => english ? en : zh
  const samples = {
    'radius-media': [t('Tate Date · 案例配图', 'Tate Date · Case image'), '--radius-media · 0px'],
    layers: [t('案例页 · 渐进模糊', 'Case header · Progressive blur'), t('八层 · 64 → 0.5px', 'Eight layers · 64 → 0.5px')],
    shadow: [t('移动案例页 · 返回顶部', 'Mobile case · Back to top'), '0 2px 10px · 18%'],
    header: [t('案例页 · 透明页头', 'Case study · Transparent header'), t('封面透过八层模糊', 'Cover behind eight blur layers')],
  }
  let active = false
  let current = ''
  let readingGroup = null
  let pending = 0
  function art(selector, root = document) {
    const image = root.querySelector(selector).cloneNode(true)
    image.loading = 'eager'
    return image
  }
  function makeHeader() {
    const bar = document.createElement('div')
    bar.className = 'glass-header fx-header'
    const labels = document.createElement('div')
    labels.className = 'fx-nav'
    labels.append(art('.glass-header .brand img'))
    for (const item of document.querySelectorAll('body > .home-header .site-nav a')) {
      const label = document.createElement('span')
      label.textContent = item.textContent
      labels.append(label)
    }
    bar.append(document.querySelector('body > .glass-header .header-blur').cloneNode(true), labels)
    return bar
  }
  function surface(kind) {
    const box = document.createElement('div')
    box.className = 'fx-surface'
    box.dataset.background = kind
    if (kind === 'cover' || kind === 'photo') {
      const image = new Image()
      image.src = kind === 'cover' ? 'assets/figma/6eb07-1200w.webp' : 'assets/figma/1ff85.webp'
      image.alt = ''
      box.append(image)
    } else if (kind === 'type') {
      for (const line of ['Tate Date', '以艺术连接人与人', 'Connecting people through art', 'Tate Modern', '艺术与设计', 'Tate Date']) {
        const text = document.createElement('span')
        text.textContent = line
        box.append(text)
      }
    }
    return box
  }
  const labHeader = makeHeader()
  lab.prepend(labHeader)
  const labContent = lab.querySelector('.blur-content')
  function applyHeader(bar) {
    bar.dataset.blurMode = mode
    bar.querySelector('.header-blur').hidden = mode !== 'blur'
    copies.forEach((button, i) => bar.style.setProperty(button.dataset.copy, radii[i] + 'px'))
  }
  function updateLab() {
    if (labContent.firstElementChild?.dataset.background !== scene) labContent.replaceChildren(surface(scene))
    applyHeader(labHeader)
    const index = layerSelect.selectedIndex
    radius.value = radii[index]
    radius.disabled = mode !== 'blur'
    layerSelect.disabled = radius.disabled
    radius.closest('ds-slider').refresh?.()
    copies.forEach((button, i) => {
      button.hidden = i !== index
      button.querySelector('.value').textContent = radii[i] + 'px'
    })
    reset.disabled = radius.disabled || radii.every((value, i) => value === defaults[i])
    for (const button of sceneButtons) button.setAttribute('aria-pressed', String(button.dataset.scene === scene))
    for (const button of modeButtons) button.setAttribute('aria-pressed', String(button.dataset.blurMode === mode))
    page.querySelector('.blur-hint').textContent = mode === 'solid'
      ? t('浏览器不支持背景滤镜时，页头使用不透明的页面底色。', 'When backdrop filters are unavailable, the header uses the solid page colour.')
      : t('在画面内滚动，然后切换页头效果，对照同一处背景。', 'Scroll the background beneath the header and compare treatments at the same position.')
    if (current === 'layers' || current.startsWith('blur-layer-')) show(current, true)
  }
  updateLab()
  for (const button of sceneButtons) button.onclick = () => { scene = button.dataset.scene; updateLab() }
  for (const button of modeButtons) button.onclick = () => { mode = button.dataset.blurMode; updateLab() }
  layerSelect.onchange = updateLab
  radius.oninput = () => {
    radii[layerSelect.selectedIndex] = radius.valueAsNumber
    updateLab()
  }
  reset.onclick = () => {
    defaults.forEach((value, i) => radii[i] = value)
    updateLab()
  }
  function draw(key, stage, title, detail) {
    const layer = /^blur-layer-([1-8])$/.exec(key)
    stage.replaceChildren()
    stage.dataset.fx = key
    const [name, note] = layer
      ? [t('案例页 · 页头第 ' + layer[1] + ' 层', 'Case header · Layer ' + layer[1]), '--' + key + ' · ' + radii[Number(layer[1]) - 1] + 'px']
      : samples[key]
    title.textContent = name
    detail.textContent = note
    if (key === 'radius-media' || key === 'shadow') stage.append(art('.case-introduction-art', document.getElementById('spacing-sample-tate').content))
    else if (key === 'layers' || layer) stage.append(surface(scene))
    else {
      const cover = new Image()
      cover.src = 'assets/figma/6eb07-640w.webp'
      cover.alt = 'Tate Date'
      stage.append(cover)
    }
    if (key === 'radius-media') return
    if (key === 'shadow') {
      const up = document.createElement('span')
      up.className = 'fx-top'
      up.setAttribute('aria-hidden','true')
      const arrow = document.querySelector('.back-to-top svg')
      if (arrow) up.append(arrow.cloneNode(true))
      else up.textContent = '↑'
      stage.append(up)
      return
    }
    const bar = makeHeader()
    if (layer) {
      const index = Number(layer[1])
      const top = index === 1 ? 0 : Math.min(index * 12.5, 87.5)
      bar.style.setProperty('--band-top', top + '%')
      bar.style.setProperty('--band-height', index === 1 ? '25%' : '12.5%')
    }
    if (key === 'layers' || layer) {
      applyHeader(bar)
      detail.textContent = mode === 'blur'
        ? t('第 ' + layerSelect.value + ' 层', 'Layer ' + layerSelect.value) + ' · ' + radii[layerSelect.selectedIndex] + 'px'
        : mode === 'solid' ? t('纯色回退', 'Solid fallback') : t('透明原图', 'Transparent')
    }
    stage.append(bar)
  }
  function localPreview() {
    const local = document.getElementById('effects-source-preview')
    if (!local.hidden) draw(current, local.querySelector('.preview-stage'), local.querySelector('.preview-name'), local.querySelector('.preview-value'))
  }
  function show(key, refresh = false) {
    if (key === current && !refresh) return
    current = key
    for (const token of page.querySelectorAll('[data-copy]')) {
      token.toggleAttribute('data-preview', token.id === key)
    }
    draw(key, rail.querySelector('.fx-stage'), rail.querySelector('.fx-title'), rail.querySelector('.fx-detail'))
    localPreview()
  }
  function choose(group, token) {
    if (group !== readingGroup) {
      readingGroup?.removeAttribute('data-reading-effect')
      group?.setAttribute('data-reading-effect', '')
      readingGroup = group
    }
    rail.classList.toggle('fx-idle', group?.dataset.effect === 'resources')
    if (group?.dataset.effect === 'resources') return
    show(token?.id || group?.dataset.effect || 'radius-media')
  }
  function at(element) {
    if (!element) return null
    return element.closest('[data-effect]') || element.querySelector('[data-effect]')
  }
  for (const group of groups) {
    const select = event => {
      const token = event.target.closest('[data-copy]')
      choose(group, token)
    }
    group.addEventListener('pointermove', event => {
      if (event.pointerType === 'mouse') select(event)
    })
    group.addEventListener('focusin', select)
    group.addEventListener('click', select)
  }
  function syncReading() {
    pending = 0
    if (!active) return
    const line = document.querySelector('body > .home-header').getBoundingClientRect().bottom + 44
    let group = groups[0]
    for (const item of groups) {
      if (item.getBoundingClientRect().top <= line) group = item
    }
    if (group !== readingGroup) choose(group)
  }
  function schedule() {
    if (active && !pending) pending = requestAnimationFrame(syncReading)
  }
  window.addEventListener('scroll', schedule, {passive:true})
  window.addEventListener('resize', schedule)
  page.addEventListener('effect-preview', localPreview)
  return {
    select(button) { choose(at(button), button) },
    activate(on, target) {
      active = on
      if (!on) return
      if (target?.id === 'blur-fallback') {
        mode = 'solid'
        updateLab()
      } else if (target?.id.startsWith('blur-layer-') && target.matches('[data-copy]')) {
        mode = 'blur'
        layerSelect.value = target.id.slice('blur-layer-'.length)
        updateLab()
      }
      const group = at(target) || (target?.closest('.case-source') ? groups[groups.length - 1] : groups[0])
      if (!current) show('radius-media')
      choose(group, target?.matches('[data-copy]') ? target : null)
    }
  }
}

// Motion examples share the homepage view timeline, header styles and About disclosure.
function setupMotion(english) {
  const t = (zh,en) => english ? en : zh
  const page = document.getElementById('motion')
  const frame = page.querySelector('iframe')
  const progress = page.querySelector('#motion-progress')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const narrow = matchMedia('(max-width: 699px)')
  const example = page.querySelector('[data-accordion]')
  const details = example.querySelector('details')
  const instant = page.querySelector('#motion-reduce')
  const chart = page.querySelector('.motion-timing')
  const timeline = chart.querySelector('dl')
  const supportsScroll = CSS.supports('animation-timeline: view()') &&
    CSS.supports('animation-range: entry-crossing 0% entry-crossing 100px') &&
    CSS.supports('view-timeline-inset: 0px 20px')

  page.querySelector('.doc-tools button').onclick = () => document.getElementById('open-search').click()

  // Shift only the virtual lower edge of the gallery's view timeline. The actual
  // homepage owns the easing, stagger, image scale and scroll distances.
  function scrub() {
    const grid = frame.contentDocument?.getElementById('featured-gallery')
    if (!grid || !frame.clientWidth || !supportsScroll || reduced.matches) return
    const height = frame.clientHeight
    const length = Math.min(440, height * .56) + (grid.children.length - 1) * Math.min(32, height * .04)
    const edge = grid.getBoundingClientRect().top + length * progress.valueAsNumber / 100
    grid.style.viewTimelineInset = '0px ' + (height - edge) + 'px'
  }
  function fitGallery() {
    const group = frame.contentDocument?.querySelector('[data-sample-gallery]')
    if (!group || !frame.clientWidth) return
    frame.style.height = Math.ceil(group.getBoundingClientRect().bottom + frame.contentWindow.scrollY) + 'px'
    scrub()
  }
  const observer = new ResizeObserver(fitGallery)
  frame.onload = () => {
    const group = frame.contentDocument?.querySelector('[data-sample-gallery]')
    if (!group) return
    frame.contentDocument.body.dataset.cardSample = 'motion'
    observer.observe(group)
    fitGallery()
  }
  progress.oninput = scrub

  let closing = false
  function drawTiming() {
    const style = getComputedStyle(example)
    const pace = parseFloat(style.getPropertyValue('--pace'))
    const ms = name => Math.round(parseFloat(style.getPropertyValue('--' + name)) * pace)
    const full = parseFloat(style.getPropertyValue('--accordion-open'))
    const panel = ms(closing ? 'accordion-close' : 'accordion-open')
    const delay = closing ? 0 : ms('accordion-stagger')
    const line = closing ? Math.round(panel * .4) : ms('duration-normal')
    chart.querySelector('strong').textContent = closing ? t('收起时序','Closing') : t('展开时序','Opening')
    chart.querySelector('.motion-pace').textContent = !pace ? t('即时切换','Instant') :
      pace < 1 ? t('窄屏 · 时长缩短 25%','Small screen · 25% shorter') : t('桌面 · 标准时长','Desktop · Standard timing')
    timeline.replaceChildren()
    for (const [name, duration, start] of [
      [t('面板高度','Panel'),panel,0],
      [t('图标旋转','Icon'),ms('accordion-icon'),0],
      [t('标题变色','Title'),ms('accordion-title'),0],
      [t('第一段','Paragraph 1'),line,0],
      [t('第二段','Paragraph 2'),line,delay],
      [t('项目链接','Project link'),line,delay * 2]
    ]) {
      const row = document.createElement('div')
      row.innerHTML = '<dt></dt><dd><i aria-hidden="true"></i><span></span></dd>'
      row.querySelector('dt').textContent = name
      row.querySelector('i').style.setProperty('--from', start / full * 100 + '%')
      row.querySelector('i').style.setProperty('--length', duration / full * 100 + '%')
      row.querySelector('span').textContent = duration ? start + '–' + (start + duration) + ' ms' : '0 ms'
      timeline.append(row)
    }
  }
  // During a closing transition the native details element is still open.
  new MutationObserver(() => {
    closing = !details.open || !!details.querySelector('.accordion-track[inert]')
    drawTiming()
  }).observe(details, {attributes:true, subtree:true, attributeFilter:['open','inert']})

  function preferences() {
    const available = supportsScroll && !reduced.matches
    progress.closest('ds-slider').hidden = !available
    page.querySelector('.motion-static').hidden = available
    instant.disabled = reduced.matches
    if (reduced.matches) instant.checked = true
    example.classList.toggle('motion-instant', instant.checked)
    drawTiming()
    scrub()
  }
  instant.onchange = preferences
  reduced.onchange = () => {
    instant.checked = reduced.matches
    preferences()
  }
  narrow.onchange = drawTiming
  function loadGallery() {
    if (!page.hidden && !frame.hasAttribute('src')) frame.src = 'index.html?card-sample=segway&lang=' + t('zh','en')
  }
  return () => {
    if (document.readyState === 'complete') loadGallery()
    else window.addEventListener('load', loadGallery, {once:true})
    preferences()
    fitGallery()
  }
}
