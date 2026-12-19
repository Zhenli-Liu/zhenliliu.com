// Each row pairs a real token with bilingual usage notes and a compact sample.
function buildFoundations(english, renderToken) {
  const pages = {
    spacing: {
      anatomy: [
        ['space-1','细节间距','Fine spacing','用于紧密相关的标记与文字。','Keep small markers close to their labels.'],
        ['space-4','组内间距','Within a group','分开同一模块中的相邻控件。','Separate neighboring controls in a group.'],
        ['space-8','组间间距','Between groups','用更大的留白标记内容分组。','Use a larger gap to distinguish groups.']
      ],
      variants: [
        ['space-2','紧凑排列','Compact','适合连续的参数行。','Keep consecutive parameter rows close together.'],
        ['space-12','宽松排列','Spacious','分隔两个独立的内容区块。','Separate independent sections of content.']
      ],
      do: ['让组内间距小于组间间距，帮助读者识别层级。','Keep items closer to their own group than to the next group.'],
      avoid: ['用空行或重复的换行标签控制段落距离。','Avoid empty lines or repeated line breaks for paragraph spacing.']
    },
    layout: {
      anatomy: [
        ['layout-max','内容容器','Container','限制宽屏下内容向两侧延伸的范围。','Limit how far content extends on wide screens.'],
        ['layout-gutter','页面边距','Page gutter','在内容与视口边缘之间留白。','Leave room between content and the viewport edge.'],
        ['layout-gap','栏距','Column gap','分开同一行中的图像与文字。','Separate images and text in a shared row.']
      ],
      variants: [
        ['layout-reading','阅读栏','Reading column','长段文字按字符宽度限制行长。','Limit the line length of prose in character units.'],
        ['docs-preview','文档预览栏','Documentation preview','宽屏将示例放在正文旁，窄屏将预览移至下方。','Show examples alongside the text on wide screens and below it on narrow screens.']
      ],
      do: ['让介绍、正文和下一个案例入口共用对齐线。','Align the introduction, reading column and next-case link.'],
      avoid: ['在窄屏上强行保留桌面端的多栏宽度。','Avoid fixed desktop column widths on small screens.']
    },
    effects: {
      anatomy: [
        ['radius-media','媒体边界','Media edges','直角保留原图的完整边缘。','Square corners preserve the complete image.'],
        ['radius-control','控件圆角','Control corners','用轻微圆角勾勒交互区域。','Use a small radius to shape interactive areas.'],
        ['blur-layer-4','背景模糊','Backdrop blur','弱化背景细节，让前景文字更清楚。','Soften details behind foreground text.']
      ],
      variants: [
        ['blur-layer-1','页头上沿','Top edge','最强的模糊层位于导航区域上方。','The strongest blur sits along the top of the header.'],
        ['blur-layer-8','页头下沿','Bottom edge','最轻的一层让图片细节逐渐显现。','The lightest layer brings image details back into focus.']
      ],
      do: ['在浅色与深色封面上分别检查导航对比度。','Check navigation contrast over both light and dark covers.'],
      avoid: ['仅靠模糊保证文字清晰，忽略不支持滤镜的环境。','Avoid relying on blur alone when filters are unavailable.']
    },
    motion: {
      anatomy: [
        ['duration-normal','时长','Duration','决定从起始状态到结束状态所用的时间。','Set the time between the initial and final states.'],
        ['ease-out','缓动曲线','Easing','让运动在接近目标时减速。','Slow the movement as it approaches its destination.'],
        ['focus-width','焦点反馈','Focus indicator','让键盘用户看清当前操作位置。','Show keyboard users which control has focus.']
      ],
      variants: [
        ['duration-fast','快速反馈','Quick feedback','适合短距离移动和轻量控件反馈。','Use for short movements and immediate feedback.'],
        ['motion-header','导航过渡','Header transition','预览导航图标的过渡节奏。','Preview how the navigation icon moves.']
      ],
      do: ['响应系统的减少动态效果偏好，保留最终状态。','Respect reduced motion and keep the final state visible.'],
      avoid: ['让用户必须等待装饰动画结束才能操作。','Avoid blocking interaction until decorative motion finishes.']
    }
  }

  const t = (zh,en) => english ? en : zh
  const reference = document.getElementById('case-page-layout')
  const examples = {
    spacing: ['.card', ['padding: 18px;', 'gap: 15px;'], ['padding: var(--space-4);', 'gap: var(--space-2);']],
    layout: ['.reading-column', ['width: 720px;'], ['width: 100%;', 'max-width: var(--layout-reading);']],
    effects: ['.glass-header', ['background: transparent;'], ['background: var(--color-canvas);']],
    motion: ['.nav-link', ['transition: all 400ms ease;'], ['transition: color var(--motion-header);']],
    'case-page-layout': ['.case-grid', ['grid-template-columns: 300px 900px;'],
      ['display: grid;', 'grid-template-columns: minmax(0, 1fr);', 'gap: var(--case-column-gap);']]
  }
  function addDiff(section, before) {
    const groups = [examples[section.id]]
    if (section.id === 'effects') {
      groups.push(['@supports (backdrop-filter: blur(1px))', [], [
        '.glass-header {','  background: rgb(255 255 255 / 72%);','  backdrop-filter: blur(var(--blur-layer-4));','}']])
    }
    if (section === reference) {
      groups.push(['@media (min-width: 700px)', [], [
        '.case-grid {','  grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);','}']])
    }
    const block = document.createElement('pre')
    block.tabIndex = 0
    block.setAttribute('aria-label', t('CSS 修改示例','CSS change example'))
    renderCodeDiff(block,groups)
    before.before(block)
  }
  addDiff(reference,reference.querySelector('.case-source'))
  const heading = (name,id) => {
    const node = document.createElement('h2')
    node.id = id
    node.textContent = reference.querySelector('#case-'+name).textContent
    return node
  }
  document.querySelector('.token-preview').id = 'foundation-live'
  for (const [id,page] of Object.entries(pages)) {
    const section = document.getElementById(id)
    const tokens = [...section.querySelectorAll('[data-copy]')]
    const styles = getComputedStyle(document.documentElement)
    const values = Object.fromEntries(tokens.map(({dataset:{copy}}) =>
      [copy,styles.getPropertyValue(copy).trim()]))
    const title = section.querySelector('h1')
    const original = [...section.children].slice(1)
    let usage = original.shift()
    usage.classList.remove('section-note')
    section.replaceChildren(title, heading('usage',id+'-usage'), usage)
    const lead = document.createElement('p')
    lead.textContent = t('选择条目，在实时预览中查看对应变量的效果。','Select a row to see its token in the live preview.')
    section.append(heading('anatomy',id+'-anatomy'),lead)
    for (const group of ['anatomy','variants']) {
      if (group === 'variants') section.append(heading(group,id+'-variants'))
      const list = document.createElement('ul')
      list.className = 'case-options'
      for (const [key,zh,en,detail,description] of page[group]) {
        const token = tokens.find(button => button.id === key)
        if (!section.dataset.initialToken) section.dataset.initialToken = key
        const row = document.createElement('li')
        row.innerHTML = '<button type="button" aria-controls="foundation-live"><span class="foundation-mini" aria-hidden="true"></span><span><strong></strong></span></button>'
        const button = row.firstElementChild
        button.dataset.example = key
        button.querySelector('strong').textContent = t(zh,en)
        button.lastElementChild.append(t(detail,description))
        const mini = button.firstElementChild
        mini.style.setProperty('--example','var(--'+key+')')
        if (id === 'spacing') mini.style.gap = 'min(55%,var(--example))'
        else if (id === 'motion') mini.textContent = '→'
        const select = () => renderToken(token)
        button.onclick = button.onfocus = select
        button.onpointerenter = event => { if(event.pointerType === 'mouse') select() }
        list.append(row)
      }
      section.append(list)
    }
    const links = document.createElement('div')
    links.className = 'token-links'
    for (const [key] of [...page.anatomy,...page.variants]) {
      const link = document.createElement('a')
      link.href = '#'+key
      link.append(document.createElement('code'))
      link.firstChild.textContent = '--'+key
      links.append(link)
    }
    section.append(heading('tokens',id+'-tokens'),links)
    for (const node of original) {
      if (node.matches('h2')) {
        const sub = document.createElement('h3')
        if (node.id) sub.id = node.id
        sub.append(...node.childNodes)
        section.append(sub)
      } else section.append(node)
    }
    section.append(heading('guidance',id+'-guidance'))
    reference.querySelectorAll('.case-rule-title').forEach((rule,index) => {
      const list = document.createElement('ul')
      list.className = 'case-spec-list'
      list.innerHTML = '<li><span aria-hidden="true">↳</span><span></span></li>'
      list.querySelector('span:last-child').textContent = t(...(index ? page.avoid : page.do))
      section.append(rule.cloneNode(true),list)
    })

    const prompt = [
      t('请为我的作品集实现以下'+title.textContent+'规范。','Apply these '+title.textContent.toLowerCase()+' rules to my portfolio.'),
      ...[...page.anatomy,...page.variants].map(([key,zh,en,detail,description]) =>
        t(detail,description)+' '+('--'+key)+' ('+values['--'+key]+')'),
      t(...page.do),t(...page.avoid)
    ].join('\n')
    const source = addSource(section,tokens,values,prompt)
    addDiff(section,source)
  }

  // Typography follows the portfolio examples in the HTML, with the same exports as other foundations.
  const type = document.getElementById('type')
  const typeTokens = [...type.querySelectorAll('[data-copy]')]
  const keys = [...typeTokens.map(button => button.dataset.copy),
    ...[...type.querySelectorAll('[data-role-font]')].map(row => row.dataset.roleFont)]
  const styles = getComputedStyle(type)
  const typeValues = Object.fromEntries(keys.map(key => [key, styles.getPropertyValue(key).trim()]))
  addSource(type,typeTokens,typeValues)

  const colors = document.getElementById('colors')
  const swatches = [...colors.querySelectorAll('[data-copy]')]
  const palette = node => {
    const style = getComputedStyle(node)
    return Object.fromEntries(swatches.map(({dataset:{copy}}) => [copy,style.getPropertyValue(copy).trim()]))
  }
  const light = palette(colors)
  const dark = palette(colors.querySelector('.palette-dark'))
  const overrides = Object.fromEntries(Object.entries(dark).filter(([key,value]) => light[key] !== value))
  addSource(colors,swatches,light,null,overrides)

  function addSource(section,tokens,values,prompt,overrides) {
    const id = section.id
    const source = document.createElement('div')
    source.className = 'case-source'
    const controls = reference.querySelector('.case-source-controls').cloneNode(true)
    if (id === 'type' || id === 'colors') {
      controls.querySelectorAll('[aria-controls="source-preview"], [aria-controls="source-prompt"]').forEach(tab => tab.remove())
    }
    source.append(controls)
    const rules = (selector,map) => selector+' {\n'+Object.entries(map).map(([key,value])=>'  '+key+': '+value+';').join('\n')+'\n}'
    let css = rules(':root',values)
    if (overrides) css += '\n'+rules('html[data-home-theme="dark"]',overrides)
    const formats = {prompt,css,json:JSON.stringify(overrides ? {...values,dark:overrides} : values,null,2)}
    for (const button of controls.children) {
      const format = button.getAttribute('aria-controls').slice(7)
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
          const link = reference.querySelector('#source-'+format+' [download]').cloneNode(true)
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
        if (format === 'preview') renderToken(section.querySelector('[data-preview]') || tokens[0])
      }
    }
    section.append(source)
    return source
  }
}
