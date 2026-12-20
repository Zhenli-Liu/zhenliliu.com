// Illustrative data only. The public walkthrough never loads the internal process board.
(() => {
  const root = document.getElementById('poster-workflow')
  if (!root) return
  const en = document.documentElement.lang.startsWith('en')
  const t = (zh, english) => en ? english : zh
  const steps = [
    [t('选择场景', 'Choose'),
      t('这次要招募夜骑伙伴。我选「活动海报」。', 'I’m inviting people on a night ride, so I pick the event template.'),
      t('模板库', 'Template library'),
      t('按活动类型调出品牌设计师预设的版式、字体和用图规则。', 'Loads the layouts, fonts and image rules the brand designer set for events.')],
    [t('填写信息', 'Details'),
      t('填一次活动名称、日期、时间和集合地点。', 'I enter the name, date, time and meeting point once.'),
      t('信息表单', 'Event form'),
      t('检查必填项。四种尺寸的海报共用这份信息。', 'Checks for missing details and uses the same fields across all four sizes.')],
    [t('确认文案', 'Copy'),
      t('核对时间和地点，再挑一句想发给大家的邀请。', 'I check the time and place, then choose an invitation line.'),
      t('语言模型', 'Language model'),
      t('根据活动信息起草文案，另写一段描述夜骑画面的提示词。', 'Drafts the invitation from the event details and writes a separate prompt for the artwork.')],
    [t('预览海报', 'Preview'),
      t('看看标题好不好读，集合时间有没有压到画面上。', 'I check that the headline and meeting time stand out against the artwork.'),
      t('图像生成模型与模板', 'Image model and template'),
      t('模型按提示词生成主视觉。模板把确认过的文字排在虚线内的安全区。', 'The model generates the artwork. The template keeps approved copy inside the dotted safe area.')],
    [t('局部调整', 'Adjust'),
      t('集合时间临时变了。试着改一次，看四张海报怎么变。', 'The ride has moved. Change the time once and watch all four posters update.'),
      t('排版引擎', 'Layout engine'),
      t('同步时间，重新对齐文字，保留配图。也可以只换图，留下文案。', 'Updates the time and realigns the type, keeping the artwork. An image change can leave the copy intact, too.')],
    [t('下载成品', 'Export'),
      t('最后核对四张海报，下载需要的尺寸，用于群发或打印。', 'I check the four posters and download the sizes I need for chat or print.'),
      t('文件导出', 'File export'),
      t('按模板检查安全区和印刷出血，分别输出高清文件。', 'Checks the safe areas and print bleed, then renders each format at full resolution.')]
  ]
  const title = t('从一份活动信息到四张海报', 'One event, four posters')
  const locationName = t('滨江公园北门', 'Riverside Park · North Gate')
  const lines = [t('天黑了，一起骑吧。', 'Let’s ride after dark.'), t('沿着江边，追一段晚风。', 'Follow the river after sunset.')]
  let line = 0
  let late = false
  const time = () => late ? '20:30' : '19:30'

  // Each format has its own type scale and crop, but shares the event fields.
  function print(w, h, proof = false) {
    const wide = w > h
    const size = wide ? 26 : w * .153
    const x = wide ? 12 : w * .08
    const y = h - x
    const cx = w * (wide ? .85 : .7)
    const cy = h * (wide ? .48 : .51)
    const radius = Math.min(w * .39, h * (wide ? .32 : .29))
    const rings = Array.from({length: 10}, (_, i) => {
      const r = radius * (.37 + i * .07)
      return `<ellipse rx="${r}" ry="${r*.51}"/>`
    }).join('')
    return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" class="pw-print" style="aspect-ratio:${w}/${h}">
      <rect width="100%" height="100%" fill="var(--paper,var(--color-accent))"/>
      <g transform="translate(${cx} ${cy}) rotate(-33)" fill="none" stroke="var(--thread,var(--color-brand-mint))" stroke-width="${radius*.024}">${rings}</g>
      <g fill="var(--letter,white)" font-weight="700">
        <text x="${x}" y="${x+size*.8}" font-size="${size}" letter-spacing="-.065em">Night Ride</text>
        <text x="${x}" y="${x+size*1.35}" font-size="${size*.31}">${lines[line]}</text>
        <text x="${x}" y="${y-size*.74}" font-size="${size*.33}">08 / 16 · ${locationName}</text>
        <text x="${x}" y="${y}" font-size="${size*.71}" letter-spacing="-.04em">${time()}</text>
      </g>
      ${proof ? `<rect x="5" y="5" width="${w-10}" height="${h-10}" fill="none" stroke="white" stroke-dasharray="2 2" stroke-width=".6"/>` : ''}
    </svg>`
  }
  function artwork(i) {
    if (i === 0) return `<div class="pw-stack" aria-hidden="true">${print(150,200).repeat(3)}</div>`
    if (i === 1) return `<div class="pw-form">${[
      [t('活动名称','Event'), 'Night Ride'], [t('日期','Date'), '08 / 16'],
      [t('时间','Time'), time()], [t('集合地点','Meet at'), locationName]
    ].map(([key, value]) => `<div><span>${key}</span><b>${value}</b></div>`).join('')}</div>`
    if (i === 2) return `<div class="pw-copy"><b>Night Ride</b><strong>${lines[line]}</strong><span>08 / 16　${time()}<br>${locationName}</span></div>`
    if (i === 3) return print(150,200,true)
    return `<div class="pw-sheet">${[[150,200,'3:4'],[200,200,'1:1'],[224,126,'16:9'],[135,240,'9:16']].map(([w,h,ratio]) =>
      `<div>${print(w,h)}<span>${i === 5 ? '✓ ' : ''}${ratio} · <b>${time()}</b></span></div>`).join('')}</div>`
  }

  root.innerHTML = `<div class="ai-canvas">
    <div class="ai-head"><strong>${title}</strong><span>${t('虚构示例','Fictional example')}</span></div>
    <div class="pw-steps" role="tablist" aria-label="${title}">${steps.map(([label],i) =>
      `<button type="button" role="tab" id="pw-step-${i}" aria-controls="pw-panel"><span>0${i+1}</span>${label}</button>`).join('')}</div>
    <div id="pw-panel" role="tabpanel" tabindex="0">
      <div class="pw-stage"></div>
      <div class="pw-notes">
        <div><strong>${t('活动组织者','Organiser')}</strong><div class="pw-user"></div></div>
        <div><strong class="pw-system"></strong><div class="pw-logic"></div></div>
        <button type="button" class="pw-change" hidden></button>
        <span class="pw-status" role="status"></span>
      </div>
    </div>
  </div>`
  const tabs = [...root.querySelectorAll('[role=tab]')]
  const panel = root.querySelector('#pw-panel')
  const change = root.querySelector('.pw-change')
  const status = root.querySelector('.pw-status')
  function draw(i) {
    root.querySelector('.pw-stage').innerHTML = artwork(i)
    change.hidden = i !== 2 && i !== 4
    if (i === 2) change.textContent = t('换一句邀请语', 'Try another line')
    if (i === 4) change.textContent = late ? t('恢复到 19:30','Reset to 19:30') : t('推迟到 20:30','Move to 20:30')
    status.textContent = i === 2 ? lines[line] : i >= 4 ? t('四张海报的集合时间均为 ', 'All four posters show ') + time() : ''
  }
  function select(i) {
    tabs.forEach((tab, n) => {
      tab.setAttribute('aria-selected', String(i === n))
      tab.tabIndex = i === n ? 0 : -1
    })
    panel.setAttribute('aria-labelledby', tabs[i].id)
    const [, user, system, logic] = steps[i]
    root.querySelector('.pw-user').textContent = user
    root.querySelector('.pw-system').textContent = system
    root.querySelector('.pw-logic').textContent = logic
    change.onclick = () => {
      if (i === 2) line = 1 - line
      if (i === 4) late = !late
      draw(i)
    }
    draw(i)
  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => select(i)
    tab.onkeydown = event => {
      const next = {ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:tabs.length-1}[event.key]
      if (next === undefined) return
      event.preventDefault()
      const index = (next + tabs.length) % tabs.length
      select(index)
      tabs[index].focus()
    }
  })
  select(0)
})()
