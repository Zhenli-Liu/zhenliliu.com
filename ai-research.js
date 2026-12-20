// Both the project reader and the journal use these fictional research examples.
(() => {
  const methods = document.querySelector('.j-research')
  const state = {asset:2, step:3, code:1, placements:[], stage:0}
  const english = () => document.documentElement.lang.startsWith('en')
  const t = (zh,en) => english() ? en : zh
  function render() {
    document.getElementById('ai-handoffs').innerHTML = `
  <div class="ai-canvas">
    <div class="ai-head"><strong>${t("物料流转地图", "How design assets travel")}</strong><span>${t("虚构示例 · 局部", "Fictional example · Detail")}</span></div>
    <div class="ai-instruction">${t("点选一份物料，看看它从哪里来、交给谁，哪一步可以尝试用 AI。", "Select an asset to trace its handoffs and see where AI could help.")}</div>
    <div class="handoff-map" role="group" aria-label="${t("电动滑板车的设计交付物", "Electric scooter design deliverables")}">
      <div class="handoff-pair">
        <button type="button"><i class="asset-model" aria-hidden="true"></i><span>${t("工业设计", "Industrial design")}</span>${t("车身模型", "3D model")}</button>
        <button type="button"><i class="asset-finish" aria-hidden="true"></i><span>${t("色彩与材料设计", "CMF design")}</span>${t("色彩材质板", "Finish board")}</button>
      </div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path vector-effect="non-scaling-stroke" d="M0 24 C60 24 40 50 88 50 M0 76 C60 76 40 50 88 50 H100"/>
      </svg>
      <button type="button" aria-pressed="true"><i class="asset-render" aria-hidden="true"></i><span>${t("视觉设计", "Visual design")}</span>${t("产品渲染图", "Product render")}</button>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path vector-effect="non-scaling-stroke" d="M0 50 H12 C60 50 40 24 100 24 M12 50 C60 50 40 76 100 76"/>
      </svg>
      <div class="handoff-pair">
        <button type="button"><i class="asset-poster" aria-hidden="true"></i><span>${t("品牌设计", "Brand design")}</span>${t("新品发布海报", "Launch poster")}</button>
        <button type="button"><i class="asset-shop" aria-hidden="true"></i><span>${t("电商设计", "E-commerce design")}</span>${t("商品详情页", "Product page")}</button>
      </div>
    </div>
    <dl class="handoff-detail" aria-live="polite" aria-atomic="true">
      <dt>${t("上下游", "Handoff")}</dt><dd></dd>
      <dt>${t("AI 可以尝试", "AI could help")}</dt><dd></dd>
      <dt>${t("由谁确认", "Who checks")}</dt><dd></dd>
    </dl>
  </div>`
    document.getElementById('ai-interview').innerHTML = `
  <div class="ai-canvas">
    <div class="ai-head"><strong></strong><span></span></div>
    <div class="ai-map">
      <div class="ai-roles"><span></span><span></span></div>
      <div class="ai-flow">
        <svg viewBox="0 0 600 160" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <g stroke="currentColor" stroke-width="1.5">
            <path vector-effect="non-scaling-stroke" d="M75 40H135Q150 40 150 55V105Q150 120 165 120H225M225 120H285Q300 120 300 105V55Q300 40 315 40H375M375 40H435Q450 40 450 55V105Q450 120 465 120H525"/>
          </g>
        </svg>
        <i></i><i></i><i></i>
      </div>
    </div>
    <dl class="ai-notes" aria-live="polite" aria-atomic="true">
      <div><dt><span aria-hidden="true">🚧</span>${t("工作难点", "Difficulty")}</dt><dd></dd></div>
      <div><dt><span aria-hidden="true">🤖</span>${t("AI 的现有用法", "AI in use")}</dt><dd></dd></div>
      <div><dt><span aria-hidden="true">💡</span>${t("想尝试的做法", "What to try")}</dt><dd></dd></div>
    </dl>
  </div>`
    document.getElementById('ai-coding').innerHTML = `
  <div class="ai-canvas">
    <div class="ai-head"><strong>${t("从访谈到编码", "From interview notes to codes")}</strong><span>${t("虚构示例", "Fictional example")}</span></div>
    <div class="ai-coding-grid">
      <div class="ai-excerpts" role="group" aria-label="${t("访谈摘录", "Interview excerpts")}"></div>
      <div class="ai-reading" aria-live="polite" aria-atomic="true">
        <span class="ai-source"></span>
        <div class="ai-record"></div>
        <div class="ai-category"></div>
        <strong></strong>
        <div class="ai-reason"></div>
      </div>
    </div>
  </div>`
    document.getElementById('ai-themes').innerHTML = `
  <div class="ai-canvas">
    <div class="ai-head"><strong>${t("从编码到主题", "From codes to themes")}</strong><span>${t("虚构示例", "Fictional example")}</span></div>
    <div class="ai-instruction">${t("点选一个编码，看它归入哪个主题。也可以从主题回看访谈摘录。", "Select a code to follow its path, or a theme to see the interview excerpts behind it.")}</div>
    <div class="ai-tree" role="group" aria-label="${t("工作难点的归类", "Grouping difficulties at work")}">
      <div class="ai-tree-labels"><span>${t("编码", "Code")}</span><span>${t("归类", "Category")}</span><span>${t("主题", "Theme")}</span></div>
    </div>
    <div class="ai-evidence" aria-live="polite" aria-atomic="true"></div>
  </div>`
    document.getElementById('ai-priority').innerHTML = `
  <div class="ai-canvas">
    <div class="ai-head"><strong>${t("需求优先级矩阵", "Requirements priority matrix")}</strong><span>${t("虚构示例", "Fictional example")}</span></div>
    <div class="ai-instruction" id="priority-help">${t("把便签拖进四象限，或先选便签，再点选位置。同一格可以放多张。", "Drag a note into a quadrant, or select a note and then its destination. A quadrant can hold several notes.")}</div>
    <div class="priority-tray" role="group" aria-label="${t("待安排的需求", "Unplaced ideas")}"></div>
    <div class="priority-grid" role="group" aria-label="${t("需求强度与实施可行性", "Strength of need and feasibility")}">
      <span class="priority-y">${t("需求强", "High need")}</span>
      <div class="priority-zone"><button type="button" disabled>${t("先验证技术", "Test feasibility")}</button></div>
      <div class="priority-zone"><button type="button" disabled>${t("优先排期", "Build first")}</button></div>
      <span class="priority-y">${t("需求弱", "Low need")}</span>
      <div class="priority-zone"><button type="button" disabled>${t("暂缓投入", "Defer")}</button></div>
      <div class="priority-zone"><button type="button" disabled>${t("择机安排", "When time allows")}</button></div>
      <div class="priority-x"><span>${t("可行性低", "Low feasibility")}</span><span>${t("可行性高", "High feasibility")}</span></div>
    </div>
    <div class="priority-actions">
      <span role="status"></span>
      <button type="button" class="priority-reset">${t("重置", "Reset")}</button>
      <button type="button" class="priority-toggle" aria-expanded="false" aria-controls="priority-reasons">${t("查看示例判断", "Compare with example")}</button>
    </div>
    <div id="priority-reasons" hidden></div>
  </div>`
    document.getElementById('ai-roadmap').innerHTML = `
  <div class="ai-canvas">
    <div class="ai-head"><strong>${t("产品路线图", "Product roadmap")}</strong><span>${t("虚构示例", "Fictional example")}</span></div>
    <div class="ai-instruction">${t("点选阶段，查看每项需求要验证什么。通过验证后，再进入下一步。", "Select a stage to see what each idea needs to prove before moving on.")}</div>
    <div class="roadmap-chart">
      <div class="roadmap-header">
        <span>${t("需求", "Idea")}</span>
        <div class="roadmap-stages layout-tabs" role="tablist" aria-label="${t("路线图阶段", "Roadmap stages")}">
          <button type="button" role="tab"><span>01</span>${t("价值验证", "Pilot")}</button>
          <button type="button" role="tab"><span>02</span>${t("推广应用", "Scale")}</button>
          <button type="button" role="tab"><span>03</span>${t("深度嵌入", "Embed")}</button>
        </div>
      </div>
      <div class="roadmap-rows"></div>
    </div>
    <div class="roadmap-source"><span></span><button type="button">${t("调整优先级 ↑", "Edit priorities ↑")}</button></div>
    <div id="roadmap-goals" role="tabpanel" tabindex="0">
      <strong></strong>
      <div hidden>${t("这个阶段暂时没有安排需求。可以回到矩阵调整优先级。", "No ideas are scheduled for this stage. You can adjust priorities in the matrix.")}</div>
      <dl></dl>
    </div>
  </div>`
    handoffs()
    interview()
    priorities()
  }
  render()
  if (methods) new MutationObserver(render).observe(document.documentElement, {attributes:true,attributeFilter:['lang']})

  // An illustrative slice of the map. All files and roles in this example are fictional.
  function handoffs() {
    const map=document.getElementById('ai-handoffs')
    const assets=map.querySelectorAll('button')
    const fields=map.querySelectorAll('dd')
    const records=english() ? [
      ['Industrial designers give the visual team a model to set up the render.',
       'Compare two revisions and flag changes around the stem and deck.',
       'The industrial designer confirms which revision to use.'],
      ['CMF designers supply the colour and finish references for the render.',
       'Match sample photos to the parts listed on the finish board.',
       'The CMF designer checks the colour and sheen against physical samples.'],
      ['The visual team combines the model and finish board. Brand and e-commerce designers share the render.',
       'Mask the scooter and generate background options for the poster.',
       'The visual designer checks the silhouette, logos and finishes against the source files.'],
      ['Brand designers combine the render with launch details and send the poster to the event team.',
       'Suggest crops for each format and flag text that obscures the scooter.',
       'The brand designer approves the layout. The organiser checks the time and venue.'],
      ['E-commerce designers pair the render with specifications for the listing team.',
       'Flag discrepancies between the variant shown and the listed specifications.',
       'The product owner confirms that the image and specifications match the model on sale.']
    ] : [
      ['工业设计师把车身模型交给视觉设计师，作为渲染的底稿。',
       '比对两版模型，标出立杆和踏板改动的位置。',
       '工业设计师确认哪一版可以交付。'],
      ['色彩与材料设计师提供样板，视觉设计师据此还原车身的颜色和质感。',
       '按部件整理样板照片，匹配材质板上的标注。',
       '色彩与材料设计师对照实物，确认色差和光泽。'],
      ['视觉设计师拿到模型和材质板，做出一张渲染图。品牌和电商团队都要用它。',
       '分离车身和背景，给发布海报试几种场景。',
       '视觉设计师对照原稿，检查车身轮廓、标识和材质有没有被改动。'],
      ['品牌设计师把渲染图和发布信息排成海报，交给活动团队。',
       '为不同尺寸推荐裁切方式，标出文字挡住车身的位置。',
       '品牌设计师看版式，活动负责人核对时间和地点。'],
      ['电商设计师把渲染图和参数放在一起，交给运营同事上架。',
       '对照配置表，标出图片和文字里可能不一致的地方。',
       '产品负责人确认图片和参数对应的是同一款在售车型。']
    ]
    function select(index) {
      state.asset=index
      assets.forEach((asset,i)=>asset.setAttribute('aria-pressed',String(i===index)))
      fields.forEach((field,i)=>field.textContent=records[index][i])
    }
    assets.forEach((asset,i)=>asset.onclick=()=>select(i))
    select(state.asset)
  }

  // Fictional interview notes for each handoff in the poster workflow.
  function interview() {
    const root=document.getElementById('ai-interview')
    const steps=t([
      ['提交信息','时间、地点和标题分散在几条消息里，整理好才能发给设计师。','用 AI 把活动通知提炼成一句标题。','提交前，先检查有没有漏掉日期或地点。'],
      ['制作初稿','同一场活动要出四种尺寸，先做一张确认方向。','用 AI 试几种配图，挑一张放进初稿。','想先看看同一张图裁成横版和竖版，各会丢掉什么。'],
      ['更改时间','海报初稿刚确认，活动推迟了一小时。我发了新时间，得等设计师再出一版。','直接在群里发消息，这一步没用 AI。','能不能自己改一次时间，马上看到四张预览？'],
      ['更新四版','只改一个时间，我也得逐张打开四份文件。发出去之前，还要逐版核对时间。','AI 用在前面的配图上。这里仍靠人工逐张修改。','四版共用一个时间字段。改完后，自动提示哪一版的文字挤出了边界。']
    ],[
      ['Send brief','I have to collect the time, venue and title from several messages before sending the brief.','I use AI to turn the event announcement into a short title.','Flag missing details, like the date or venue, before I send it.'],
      ['Draft poster','The organiser needs four sizes. I make one first so we can agree on a direction.','I use AI to explore images and choose one for the draft.','Preview what the landscape and portrait crops would cut off.'],
      ['Change time','Just after we agree on the draft, the event moves back an hour. I send the new time and wait for the designer.','I send a chat message. No AI here.','Could I edit the time myself and preview all four sizes?'],
      ['Revise all four','One time change means opening four files. Before I send them back, I check the time on each version.','AI helped with imagery earlier. I still make every change by hand.','Use one time field for all four sizes and flag any text that no longer fits.']
    ])
    root.querySelector('.ai-head strong').textContent=t('一张活动海报的工作流','How an event poster gets made')
    root.querySelector('.ai-head span').textContent=t('虚构示例','Fictional example')
    const roles=t(['活动组织者','品牌设计师'],['Organiser','Designer'])
    root.querySelectorAll('.ai-roles span').forEach((node,i)=>node.textContent=roles[i])
    const notes=root.querySelectorAll('.ai-notes dd')
    const flow=root.querySelector('.ai-flow')
    flow.setAttribute('role','group')
    flow.setAttribute('aria-label',root.querySelector('.ai-head strong').textContent)
    const controls=steps.map(([label],i)=>{
      const button=document.createElement('button')
      button.type='button'
      button.textContent=label
      button.setAttribute('aria-label', roles[i%2]+' · '+label)
      button.onclick=()=>select(i)
      flow.append(button)
      return button
    })
    function select(i) {
      state.step=i
      controls.forEach((button,n)=>button.setAttribute('aria-pressed', String(n===i)))
      notes.forEach((detail,n)=>{ detail.textContent=steps[i][n+1] })
    }
    select(state.step)

    // Each highlight is an excerpt from the fictional workflow above.
    const examples=[
      [2,1,'level1',...t(
        ['等设计师再出一版','一级痛点','等待交接','组织者已经发了新时间，拿到新版才能继续核对。'],
        ['wait for the designer','Level 1 pain point','Waiting for a handoff','The organiser has sent the new time but needs the revised poster to check it.'])],
      [3,1,'level2',...t(
        ['逐张打开四份文件','二级痛点','重复修改','时间只改了一次，同一个动作却要做四遍。'],
        ['opening four files','Level 2 pain point','Repeated edits','The time changes once, but the designer has to make the edit four times.'])],
      [3,1,'level2',...t(
        ['逐版核对时间','二级痛点','逐版核对','哪怕只漏改了一张，读者也可能看到两个不同的时间。'],
        ['check the time on each version','Level 2 pain point','Repeated checks','One missed edit could leave readers with two different start times.'])],
      [0,1,'level3',...t(
        ['分散在几条消息里','三级痛点','信息分散','动手写需求前，还得先把消息拼起来。'],
        ['from several messages','Level 3 pain point','Scattered information','The organiser has to piece together the details before writing the brief.'])],
      [1,2,'current',...t(
        ['用 AI 试几种配图','AI 的现有用法','用 AI 探索配图','AI 提供了几种选择，设计师决定哪张放进初稿。'],
        ['use AI to explore images','Current AI use','Exploring images with AI','AI offers options. The designer picks one for the draft.'])],
      [2,3,'idea',...t(
        ['改一次时间，马上看到四张预览','想尝试的做法','多尺寸同步预览','组织者想自己确认四版的效果。这还是一个设想。'],
        ['edit the time myself and preview all four sizes','Wish list','Preview all sizes at once','The organiser would like to check all four versions independently. This is a proposed feature.'])]
    ]
    const list=document.querySelector('#ai-coding .ai-excerpts')
    const reading=document.querySelector('#ai-coding .ai-reading')
    const excerpts=examples.map(([, ,tone,phrase],i)=>{
      const button=document.createElement('button')
      button.type='button'
      button.dataset.tone=tone
      button.textContent=phrase
      button.onclick=()=>showCode(i)
      list.append(button)
      return button
    })
    function showCode(i) {
      state.code=i
      const [step,field,tone,phrase,category,code,reason]=examples[i]
      excerpts.forEach((button,n)=>button.setAttribute('aria-pressed',String(i===n)))
      reading.dataset.tone=tone
      reading.querySelector('.ai-source').textContent=roles[step%2]+' · '+steps[step][0]
      highlight(reading.querySelector('.ai-record'),steps[step][field],phrase)
      reading.querySelector('.ai-category').textContent=category
      reading.querySelector('strong').textContent=code
      reading.querySelector('.ai-reason').textContent=reason
    }
    function highlight(container,text,phrase) {
      const [before,after]=text.split(phrase)
      const mark=document.createElement('mark')
      mark.textContent=phrase
      container.replaceChildren(before,mark,after)
    }
    showCode(state.code)

    // Reuse the coded observations, keeping current AI use and wishes separate.
    const [waiting,edits,checks,scattered]=examples
    const themes=[
      {title:t('重复性劳动','Repetitive work'),paths:[
        [edits,t('多尺寸适配','Resizing')],
        [checks,t('版本检查','Version checks')]
      ]},
      {title:t('协作成本','Coordination costs'),paths:[
        [waiting,t('跨角色协作','Handoffs')],
        [scattered,t('信息传递','Briefing')]
      ]}
    ]
    const tree=document.querySelector('#ai-themes .ai-tree')
    const evidence=document.querySelector('#ai-themes .ai-evidence')
    const nodes=[]
    function addNode(parent,label,paths,title) {
      const button=document.createElement('button')
      button.type='button'
      button.textContent=label
      button.onclick=()=>trace(button,paths,title)
      parent.append(button)
      nodes.push({button,paths})
      return button
    }
    function trace(selected,paths,title) {
      state.theme=nodes.findIndex(node=>node.button===selected)
      for(const node of nodes) {
        node.button.setAttribute('aria-pressed',String(node.button===selected))
        node.button.classList.toggle('on-path',node.paths.some(path=>paths.includes(path)))
      }
      evidence.replaceChildren()
      for(const [[step,field,tone,phrase,,code],category] of paths) {
        const line=document.createElement('div')
        line.dataset.tone=tone
        const source=document.createElement('span')
        source.textContent=roles[step%2]+' · '+steps[step][0]
        const note=document.createElement('div')
        const sentence=steps[step][field].match(/[^。.!?]+[。.!?]?/g).find(part=>part.includes(phrase)).trim()
        highlight(note,sentence,phrase)
        const route=document.createElement('span')
        route.textContent=[code,category,title].join(' → ')
        line.append(source,note,route)
        evidence.append(line)
      }
    }
    for(const {title,paths} of themes) {
      const branch=document.createElement('div')
      branch.className='ai-branch'
      for(const path of paths) {
        const [[,,tone,,,code],category]=path
        const row=document.createElement('div')
        row.className='ai-path'
        addNode(row,code,[path],title).dataset.tone=tone
        addNode(row,category,[path],title)
        branch.append(row)
      }
      addNode(branch,title,paths,title)
      tree.append(branch)
    }
    const selectedNode=nodes[state.theme] || nodes.find(node=>node.paths===themes[0].paths)
    selectedNode.button.click()
  }

  // Fictional trade-offs for the poster exercise. Keep the reader's choices when comparing.
  function priorities() {
    const root=document.getElementById('ai-priority')
    const tray=root.querySelector('.priority-tray')
    const zones=[...root.querySelectorAll('.priority-zone')]
    const targets=zones.map(zone=>zone.querySelector('button'))
    const decisions=targets.map(button=>button.textContent)
    const status=root.querySelector('[role=status]')
    const reset=root.querySelector('.priority-reset')
    const toggle=root.querySelector('.priority-toggle')
    const reasons=root.querySelector('#priority-reasons')
    const showLabel=toggle.textContent
    const ideas=[
      {zone:1,tone:'current',label:t('多尺寸信息同步','Sync event details'),
       goals:t([
         '把活动推迟一小时，记下改完四张海报花了多久，有没有漏改。',
         '换一组活动模板，请另一位组织者独立更新四张海报，看看哪一步还得找设计师。',
         '下一场活动临时改期时，组织者会自己更新，还是把新时间发给设计师？'
       ],[
         'Move the event back an hour. Time the four updates and check for missed edits.',
         'Give another organiser different templates. Where do they still need a designer to update all four?',
         'At the next schedule change, does the organiser update the posters or message a designer?'
       ]),
       why:t('时间一改，四版都得改。让四张模板共用一个时间字段，就能少改三次。','Every time change affects all four posters. Sharing one time field across templates saves three edits.')},
      {zone:3,tone:'level3',label:t('智能推荐配色','Suggest colours'),
       goals:t([
         '让设计师分别用色板和推荐方案选色，比较耗时，再看文字是否清晰。',
         '换一套品牌色板，看看另一个团队能否独立选出符合规范的配色。',
         '翻看下一批海报，推荐的配色有多少保留到了发布时？'
       ],[
         'Compare the time it takes to pick colours manually and from suggestions. Check legibility in both.',
         'Switch palettes. Can a second team pick an on-brand combination without help?',
         'Review the next batch of posters. How many suggested colours made it to publication?'
       ]),
       why:t('从品牌色板里推荐几组搭配并不难。可这次配色早已定好，换颜色帮不上忙。','Suggesting combinations from a brand palette is straightforward. The colours were already agreed, so it would save little time here.')},
      {zone:0,tone:'idea',label:t('自动适配不同版式','Adapt layouts'),
       goals:t([
         '把最长的标题从横版换到竖版，检查时间有没有被挤出画面，记下手动调整的次数。',
         '请另一组设计师带来自己的版式，看看哪些尺寸还需要逐张调整。',
         '连续几次活动后，设计师还会为每个尺寸单独留一份源文件吗？'
       ],[
         'Try the longest headline in portrait and landscape. Check that the time stays visible and count manual fixes.',
         'Ask another design team to bring their own layouts. Which sizes still need manual fixes?',
         'After several events, do designers still keep a separate source file for each size?'
       ]),
       why:t('横版换成竖版，标题和配图都要重排。先拿最长的标题试一试，看看会不会挡住时间。','Switching from landscape to portrait means moving both text and imagery. Test the longest headline first to see if it obscures the time.')},
      {zone:2,tone:'level2',label:t('自动生成整套视觉风格','Generate a visual identity'),
       goals:t([
         '用同一份活动简介做两版初稿，比较从起稿到通过品牌审核的时间。',
         '让另一个团队只看活动简介和品牌规范，试着独立做出一套能通过审核的海报。',
         '下一场系列活动沿用这套视觉时，哪些元素还得由设计师重新制作？'
       ],[
         'Use the same brief for a manual and a generated draft. Compare time to brand approval.',
         'Can another team get a set of posters approved with only the brief and brand guidelines?',
         'When the next event reuses the identity, which elements do designers have to recreate?'
       ]),
       why:t('这次活动沿用现有视觉。重新生成一套，还得逐张检查是否符合品牌规范。','The event already has a visual identity. Generating a new one would add a brand review for every format.')}
    ]
    let selected=null
    let drag=null
    const notes=ideas.map(({label,tone,zone,why})=>{
      const slot=document.createElement('div')
      const note=document.createElement('button')
      note.type='button'
      note.className='priority-note'
      note.dataset.tone=tone
      note.textContent=label
      note.setAttribute('aria-describedby','priority-help')
      slot.append(note)
      tray.append(slot)
      const row=document.createElement('div')
      row.dataset.tone=tone
      const title=document.createElement('strong')
      title.textContent=label
      const comparison=document.createElement('div')
      comparison.className='priority-comparison'
      const example=document.createElement('span')
      example.textContent=t('示例 · ','Example · ')+decisions[zone]
      const mine=document.createElement('span')
      comparison.append(example,mine)
      row.append(title,comparison,why)
      reasons.append(row)
      return {slot,note,mine,label}
    })

    const roadmap=document.getElementById('ai-roadmap')
    const rows=roadmap.querySelector('.roadmap-rows')
    const tabs=[...roadmap.querySelectorAll('[role=tab]')]
    const panel=roadmap.querySelector('[role=tabpanel]')
    const goals=panel.querySelector('dl')
    const questions=t([
      '能省下多少重复工作？','其他团队能独立使用吗？','能成为日常习惯吗？'
    ],[
      'How much repeat work can we avoid?','Can another team use it independently?','Will it become part of everyday work?'
    ])
    // Same quadrant order as the matrix. Later steps presume a successful trial.
    const routes=[
      t(['技术验证','小范围试用','扩大试用'],['Test','Trial','Expand']),
      t(['试点','团队推广','日常使用'],['Pilot','Roll out','Routine']),
      [],
      t(['小试'],['Try'])
    ]
    let stage=0
    function renderRoadmap() {
      const placements=notes.map(({note})=>zones.indexOf(note.parentElement))
      state.placements=placements
      const count=placements.filter(zone=>zone>=0).length
      roadmap.querySelector('.roadmap-source span').textContent=count
        ? t('按你的选择排期 · 已放置 ','Your priorities · ')+count+' / '+ideas.length
        : t('示例排期 · 调整优先级可更新路线图','Sample plan · Change priorities to update it')
      panel.querySelector('strong').textContent=questions[stage]
      rows.replaceChildren()
      goals.replaceChildren()
      ideas.forEach(({label,tone,zone,goals:tests},i)=>{
        const choice=count ? placements[i] : zone
        const route=routes[choice]
        const row=document.createElement('div')
        row.dataset.tone=tone
        const name=document.createElement('span')
        name.textContent=label
        row.append(name)
        if(!route?.length) {
          const idle=document.createElement('span')
          idle.className='roadmap-idle'
          idle.textContent=choice<0 ? t('尚未放置','Not placed') : decisions[choice]
          row.append(idle)
        } else {
          tabs.forEach((_,n)=>{
            const cell=document.createElement('span')
            cell.textContent=route[n] || '—'
            cell.classList.toggle('scheduled',!!route[n])
            cell.classList.toggle('current-stage',stage===n)
            row.append(cell)
          })
        }
        rows.append(row)
        if(route?.[stage]) {
          const term=document.createElement('dt')
          term.dataset.tone=tone
          term.textContent=label
          const test=document.createElement('dd')
          test.textContent=tests[stage]
          goals.append(term,test)
        }
      })
      panel.querySelector('div').hidden=goals.childElementCount>0
    }
    function selectStage(index) {
      state.stage=stage=index
      tabs.forEach((tab,n)=>{
        tab.setAttribute('aria-selected',String(n===stage))
        tab.tabIndex=n===stage ? 0 : -1
      })
      panel.setAttribute('aria-labelledby',tabs[stage].id)
      renderRoadmap()
    }
    tabs.forEach((tab,n)=>{
      tab.id='roadmap-stage-'+n
      tab.setAttribute('aria-controls',panel.id)
      tab.onclick=()=>selectStage(n)
      tab.onkeydown=e=>{
        const next={ArrowLeft:(n+tabs.length-1)%tabs.length,ArrowRight:(n+1)%tabs.length,Home:0,End:tabs.length-1}[e.key]
        if(next===undefined) return
        e.preventDefault()
        tabs[next].focus()
        selectStage(next)
      }
    })
    roadmap.querySelector('.roadmap-source button').onclick=()=>{
      methods?.querySelector('[aria-controls=ai-priority]').click()
      const destination=methods || root
      destination.scrollIntoView({block:'start'})
      const first=notes.find(({note,slot})=>note.parentElement===slot) || notes[0]
      first.note.focus({preventScroll:true})
    }
    state.placements.forEach((zone,i)=>{if(zone>=0) zones[zone].append(notes[i].note)})
    selectStage(state.stage)

    function update(active) {
      selected=active
      let count=0
      for(const {note,label,mine} of notes) {
        const zone=zones.indexOf(note.parentElement)
        if(zone>=0) count++
        note.tabIndex=active && zone>=0 && note!==active ? -1 : 0
        note.setAttribute('aria-pressed',String(note===active))
        note.setAttribute('aria-label',zone<0 ? label : label+' · '+decisions[zone])
        mine.textContent=zone<0 ? t('尚未放置','Not placed') : t('你的选择 · ','Your choice · ')+decisions[zone]
      }
      targets.forEach(button=>button.disabled=!active)
      root.classList.toggle('is-placing',!!active)
      status.textContent=active ? t('请选择位置','Pick a quadrant') : t('已放置 ','Placed ')+count+' / '+notes.length
      reset.disabled=!count && !active && reasons.hidden
    }
    function place(note,zone,keyboard=false) {
      zone.append(note)
      update(null)
      renderRoadmap()
      if(keyboard) note.focus({preventScroll:true})
    }
    const axes=[...root.querySelectorAll('.priority-y,.priority-x span')]
    targets.forEach((button,i)=>{
      button.setAttribute('aria-label',[decisions[i],axes[Math.floor(i/2)].textContent,axes[2+i%2].textContent].join(' · '))
      button.onclick=e=>place(selected,zones[i],e.detail===0)
    })
    function compare(open) {
      reasons.hidden=!open
      toggle.setAttribute('aria-expanded',String(open))
      toggle.textContent=open ? t('收起示例判断','Hide example') : showLabel
      update(null)
    }
    toggle.onclick=()=>compare(reasons.hidden)
    reset.onclick=()=>{
      for(const {note,slot} of notes) slot.append(note)
      compare(false)
      selectStage(0)
      notes[0].note.focus({preventScroll:true})
    }
    function zoneAt(e) {
      const zone=document.elementFromPoint(e.clientX,e.clientY)?.closest('.priority-zone')
      return zones.includes(zone) ? zone : null
    }
    function endDrag() {
      const {note}=drag
      note.classList.remove('is-dragging')
      note.style.removeProperty('translate')
      zones.forEach(zone=>zone.classList.remove('is-over'))
      drag=null
    }
    for(const {note} of notes) {
      let moved=false
      note.onpointerdown=e=>{
        if(!e.isPrimary || e.button!==0 || drag) return
        moved=false
        drag={note,id:e.pointerId,x:e.clientX,y:e.clientY}
        note.setPointerCapture(e.pointerId)
      }
      note.onpointermove=e=>{
        if(drag?.id!==e.pointerId || drag.note!==note) return
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y
        if(!moved && Math.hypot(dx,dy)<5) return
        moved=true
        note.classList.add('is-dragging')
        note.style.translate=dx+'px '+dy+'px'
        const over=zoneAt(e)
        zones.forEach(zone=>zone.classList.toggle('is-over',zone===over))
      }
      note.onpointerup=e=>{
        if(drag?.id!==e.pointerId || drag.note!==note) return
        const over=moved && zoneAt(e)
        endDrag()
        if(over) place(note,over)
      }
      note.onlostpointercapture=()=>{if(drag?.note===note) endDrag()}
      note.onclick=e=>{
        if(moved && e.detail) return
        update(selected===note ? null : note)
        if(selected && !e.detail) targets[0].focus()
      }
    }
    root.onkeydown=e=>{
      if(e.key!=='Escape' || (!selected && !drag)) return
      e.preventDefault()
      e.stopPropagation()
      const note=drag?.note || selected
      if(drag) endDrag()
      update(null)
      note.focus()
    }
    update(null)
  }
})()
