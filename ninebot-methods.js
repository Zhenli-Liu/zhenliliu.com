// Entries follow the order of the seven case studies in the journal.
(() => {
  const en = document.documentElement.lang.startsWith('en')
  const methods = {
    interview: en ? {
      title: 'Interviewing with images',
      question: 'When someone says a bike looks “clean”, which part are they looking at?',
      materials: ['Research question', 'Numbered images', 'Interview transcript'],
      steps: [
        'Group the responses by participant and image. Record likes, dislikes and cases where nothing felt right.',
        'Pair each comment with the detail the person pointed to and any comparison they made with everyday life.',
        'For a broad description, write a neutral follow-up that asks the person to point out a specific detail.'
      ],
      output: 'Make one row per choice. Keep the person’s words, the researcher’s interpretation and the follow-up in separate columns.',
      example: ["The rider likes the hidden cables.", "The rider said “clean”. Ask which detail caught their eye."],
      caution: 'Quote only words in the transcript. If you cannot tell which detail someone meant, mark it for follow-up.'
    } : {
      title: '看图访谈',
      question: '一个人说这辆车看起来很「简洁」，他指的是哪里？',
      materials: ['研究问题', '带编号的图片', '访谈逐字稿'],
      steps: [
        '按受访者和图片编号整理选择，记下喜欢、排斥或没有一张合适。',
        '把原话放到对应的细节旁，记下受访者联想到的日常物件或经历。',
        '遇到「简洁」这样宽泛的描述，拟一句中性的追问，请对方指给你看。'
      ],
      output: '每次选择占一行，分栏记录原话、研究者的解释和下一句追问。',
      example: ["他喜欢隐藏式走线。", "他只说了「干净」。下次请他指给我看。"],
      caution: '原话只摘自逐字稿。看不出对方指的是哪里，就留待追问。'
    },
    objects: en ? {
      title: 'An everyday object board',
      question: 'Which things at home tell us what their owner likes?',
      materials: ['Home visit notes', 'Reasons for choosing each item', 'Numbered photos cleared for use'],
      steps: [
        'Pick objects the participant explained choosing, from clothes and furniture to personal treats and electronics.',
        'For each object, record who chose it, how they use it and the detail that caught their eye. Note constraints such as cost or function.',
        'Group the photos by reason for choosing. Caption each one in the owner’s words and keep one object that challenges the pattern.'
      ],
      output: 'Make a collage, or a layout plan with photo numbers, groups and captions if you cannot arrange the images.',
      example: ["She prefers dark colours.", "The bag is black. Who chose it?"],
      caution: 'Check who made the purchase. A shared object may tell us more about another member of the household.'
    } : {
      title: '生活方式物件图版',
      question: '家里的哪些东西，最能看出一个人喜欢什么？',
      materials: ['入户观察记录', '物主的选择理由', '获准使用的编号照片'],
      steps: [
        '从穿着、家居、电子产品和买给自己的小物件里，挑出受访者讲过选择理由的几件。',
        '逐件写下谁选的、平时怎么用、喜欢哪个细节。另记预算和功能上的限制。',
        '按选择理由给照片分组，用物主的原话做图注。留一件与主要倾向不同的物品。'
      ],
      output: '拼成一张物件图版。若无法排图，列出照片编号、分组和图注，交付排版草稿。',
      example: ["她偏爱深色。", "这只包是黑色的。还得问问是谁选的。"],
      caution: '先核对是谁做的选择。家里共用的东西，也可能体现了另一个人的偏好。'
    },
    affinity: en ? {
      title: 'Image affinity analysis',
      question: 'Do people pick these images together because they share a taste, or because both images are popular?',
      materials: ['Selection rules', 'Image IDs', 'Likes and dislikes by participant'],
      steps: [
        'Check who saw each image and how many each person could choose.',
        'Calculate like and rejection rates for each image among the people who saw it.',
        'Among people shown both images, divide the number who liked both by the number who liked either or both. Use this Jaccard score to shortlist pairs.',
        'Check each pair against individual popularity and selection limits. Look for people who rejected both or liked one and rejected the other.'
      ],
      output: 'For each pair, report both counts, the score, supporting and conflicting evidence, and any limits on how stable the result is.',
      example: ["Six liked A and six liked B, so six liked both.", "Six liked each image. We need individual records to count the overlap."],
      caution: 'Totals alone cannot tell you who picked both images. Leave the score blank if individual records are missing or nobody liked either image.'
    } : {
      title: '图片亲和分析',
      question: '两张图常被一起选中，是因为审美相近，还是因为它们各自都很热门？',
      materials: ['选图规则', '图片编号', '逐人喜欢与排斥记录'],
      steps: [
        '核对每个人看过哪些图，最多能选几张。',
        '以看过这张图的人为基数，分别计算每张图的喜欢率和排斥率。',
        '在看过两张图的人中，用两张都喜欢的人数，除以至少喜欢一张的人数。用这个比例（Jaccard 系数）筛出候选图对。',
        '回看单图热度和可选张数，再检查有多少人两张都排斥，或喜欢一张却排斥另一张。'
      ],
      output: '逐对列出共选人数、至少选一张的人数、系数、支持与冲突的证据，以及结果可能不稳定的原因。',
      example: ["两张图各有 6 人喜欢，共选人数是 6。", "两张图各有 6 人喜欢。多少人两张都选了，还得看逐人记录。"],
      caution: '单图汇总数据无法还原共同选择。缺少逐人记录，或两张图都无人喜欢时，系数留空。'
    },
    validation: en ? {
      title: 'Testing a design detail',
      question: 'If just one line changed, would people still describe the bike the same way?',
      materials: ['Design ideas', 'Image choices', 'Interview excerpts', 'Concepts we can adapt'],
      steps: [
        'Match each idea with a pattern in the choices and an explanation from an interview.',
        'Find a counterexample and describe when the explanation might hold.',
        'Propose a pair of images that differ in one detail. Write a neutral question and say what answer would change the design.'
      ],
      output: 'Make one card per idea with the evidence, exception, comparison and next question.',
      example: ["They picked B because it looks lighter.", "They picked B. Ask what made them choose it."],
      caution: 'Mark any unsupported explanation as a hypothesis. Do not attribute a motive to someone based on their choice alone.'
    } : {
      title: '设计验证卡',
      question: '只改一根线条，人们还会用同一个词形容这辆车吗？',
      materials: ['候选设计表达', '选图数据', '访谈摘录', '可调整的概念方案'],
      steps: [
        '为每个设计想法找到一条选图规律，再找一句能解释它的访谈原话。',
        '找一个反例，写清楚这个解释在什么情况下可能成立。',
        '设计一组只改一个细节的对比图，拟一句中性追问，说明哪种回答会改变设计。'
      ],
      output: '每个想法整理成一张卡，放在一起看证据、反例、对比图和下一轮要问的问题。',
      example: ["选 B 是因为它看起来更轻。", "他选了 B。下一步问他，哪处细节影响了选择。"],
      caution: '选图只记录了选择。找不到理由时，把解释标为假设。'
    },
    workshop: en ? {
      title: 'Mapping opportunities together',
      question: 'Just after a rider steps off, what does each team think needs attention?',
      materials: ['Riders and scenarios', 'Evidence of difficulties', 'Workshop notes by role'],
      steps: [
        'Anchor each difficulty to a specific moment in the journey. Note who experienced it and where it was observed.',
        'Compare the assumptions of product, design, engineering and sales teams about that moment.',
        'Combine proposals that support one another. Record the trade-offs people agreed on and where they still disagree.'
      ],
      output: 'Make a table of moments, difficulties, proposed experiences, rider benefits, delivery constraints and questions to test.',
      example: ["Commuters need a one-handed fold.", "The team proposed a one-handed fold. Watch how commuters carry the scooter."],
      caution: 'Keep team assumptions about a market separate from what riders have confirmed.'
    } : {
      title: '机会点共创记录',
      question: '刚下车的那一刻，几个团队各自看到了什么？',
      materials: ['目标用户与场景', '痛点证据', '各角色的共创记录'],
      steps: [
        '把每个困难放回具体时刻，记录谁遇到了它、在哪里观察到的。',
        '把产品、设计、研发和渠道同事对同一时刻的判断并排放好。',
        '合并有证据互相支持的提议，留下大家同意的取舍和仍有分歧的地方。'
      ],
      output: '用一张表列出使用时刻、困难、候选体验、用户价值、实现条件和待验证问题。',
      example: ["通勤的人都需要单手折叠。", "团队提出单手折叠。先看看大家换乘时怎么拎车。"],
      caution: '把团队对市场的推测与已向用户核实的情况分开记录。'
    },
    brief: en ? {
      title: 'Concept test brief',
      question: 'Which answer could change a decision at the next review?',
      materials: ['Project stage', 'Decisions to make', 'Research schedule'],
      steps: [
        'List the decisions due at the review and work backwards to the latest useful date for feedback.',
        'Turn each decision into a research question. Describe how different answers could change the design.',
        'Check participant criteria, regions, interview format and time. Set aside questions that can wait.'
      ],
      output: 'Write a one-page brief linking each decision to a question, the people to ask and a feedback deadline.',
      example: ["We will interview riders on Friday.", "The review is on Friday. The interview date is still open."],
      caution: 'Flag missing dates and recruitment constraints. Leave unconfirmed arrangements open.'
    } : {
      title: '概念测试简报',
      question: '下一次评审，哪条反馈会让我们改主意？',
      materials: ['项目阶段', '待定的设计决策', '已有调研安排'],
      steps: [
        '列出评审当天要做的决定，倒推出最晚拿到反馈的时间。',
        '把每个决定写成一道研究问题，说明不同的回答会怎么改变设计。',
        '核对受访者条件、地区、访谈形式和时长，把能等到下一轮的问题移出去。'
      ],
      output: '整理一页简报。每个决定都对应一个问题、要问的人和反馈期限。',
      example: ["周五进行访谈。", "周五评审，访谈时间待确认。"],
      caution: '标出缺少的日期和招募限制，未经确认的安排留空。'
    },
    guide: en ? {
      title: 'Concept test guide',
      question: 'What should we show first to hear someone’s unprompted reaction?',
      materials: ['Test goals', 'Concepts and features', 'Session length'],
      steps: [
        'Choose the relevant topics from appearance, usefulness in context, price and taste.',
        'Record the first impression before explaining a feature. Ask what drew the person in and what put them off.',
        'Order the images, mark what should stay constant in each comparison and allocate time for follow-ups.'
      ],
      output: 'Write a run sheet with the research question, material, order, moderator wording, follow-up and minutes for each part.',
      example: ["The headlight stood out immediately.", "The rider mentioned the headlight after the moderator explained it."],
      caution: 'Mark when the price or feature is revealed so later comments can be distinguished from first impressions.'
    } : {
      title: '概念测试流程与物料',
      question: '想听到第一印象，应该先给对方看什么？',
      materials: ['测试目标', '概念方案与卖点', '可用时长'],
      steps: [
        '按目标从外观、场景卖点、价格和审美偏好中选择测试内容。',
        '先听第一印象，再请对方指出吸引他、让他犹豫的细节。',
        '排好图片顺序，标明每组对比图要保持不变的条件，给追问留出时间。'
      ],
      output: '逐段列出研究问题、展示物料、出示顺序、主持词、追问和时长。',
      example: ["用户第一眼就注意到了车灯。", "主持人介绍自动车灯后，用户才提到它。"],
      caution: '记下哪一刻透露了价格或卖点，方便把之后的回答与第一印象分开。'
    },
    checklist: en ? {
      title: 'Test material checklist',
      question: 'When the moderator reaches this question, which image should be ready?',
      materials: ['Test guide', 'Files and versions', 'Owners and deadlines'],
      steps: [
        'Match every question to the images, copy and notes the moderator will need.',
        'Check quantity, format, version and approval status against the available files.',
        'Identify who hands over each file, who receives it and when. Flag gaps and conflicting versions.'
      ],
      output: 'Produce a checklist in interview order, with an owner and a deadline for each unresolved item.',
      example: ["Use the latest image as the final version.", "This is the latest image. Check approval before showing it."],
      caution: 'A newer file may still be a draft. Mark the final version only when approval is documented.'
    } : {
      title: '测试物料交付清单',
      question: '主持人问到这一题时，手里该有哪张图？',
      materials: ['测试流程', '物料与版本', '协作角色与时间'],
      steps: [
        '逐题列出主持人要用的图片、文案和提纲。',
        '对照现有文件，核对数量、格式、版本与定稿状态。',
        '写清谁交给谁、什么时候交，标出缺项和版本冲突。'
      ],
      output: '按访谈顺序整理交付清单，为每个未解决的问题列出负责人和期限。',
      example: ["最后上传的图就是定稿。", "这张图上传得最晚，展示前还要核对确认记录。"],
      caution: '最新文件也可能是草稿。只有找到确认记录，才标为定稿。'
    },
    lifestyle: en ? {
      title: 'From objects to a lifestyle vision',
      question: 'A school bag, a basketball and a helmet. How much of the evening can we picture from those three things?',
      materials: ['Numbered photos', 'Interview notes', 'Reasons for choosing each object'],
      steps: [
        'Choose a moment. List the people, places and objects with source IDs and the reasons behind each choice.',
        'Describe an ideal day in two sentences. Mark the details drawn from research and the ones the team imagined.',
        'Choose one design detail, describe what it might change and write a question that leaves room for a different answer.'
      ],
      output: 'Create one User Matrix page with the scene, source references, design idea and next interview question.',
      example: ["The student said they go straight to the court.", "The bag and ball are in the photos. The trip to the court is a hypothesis."],
      caution: 'Leave gaps where evidence is missing. Never turn an imagined scene into a participant quote.'
    } : {
      title: '从素材到生活方式愿景',
      question: '书包、篮球和头盔，能让我们想象出怎样一个放学后的傍晚？',
      materials: ['带编号的照片', '访谈记录', '物件的选择理由'],
      steps: [
        '选一个生活片段，列出人物、地点和物件，逐项标明出处，保留当事人的选择理由。',
        '用两句话描绘这个人向往的一天，标出哪些细节来自研究，哪些是团队的想象。',
        '选一个设计细节，写下它可能改变的体验，再拟一个不预设答案的访谈问题。'
      ],
      output: '整理成一页 User Matrix，放入场景、来源索引、设计设想和下一次访谈要问的问题。',
      example: ["学生说自己放学就去球场。", "照片里有书包和篮球。放学直奔球场，是我的想象。"],
      caution: '缺少依据的地方留空。想象出来的场景不能写成用户原话。'
    },
    matrix: en ? {
      title: 'Walking through a product matrix',
      question: 'If a designer can find a decision, can the team behind it update the source?',
      materials: ['One model and its records', 'Contributing teams', 'Access rights'],
      steps: [
        'Compare product lines in the overview, then open one model. Identify the images and notes a designer needs side by side.',
        'Follow a contributor adding a document. Identify the model, section, source reviewer and person who can publish it.',
        'Return to the overview and detail page. Check where the update appears and whether its source is visible.'
      ],
      output: 'Describe both prototype walkthroughs step by step and list decisions the teams still need to make.',
      example: ["Every designer can publish updates.", "Designers can submit changes. Check who can publish them."],
      caution: 'Where ownership or permissions are unclear, identify who can confirm them before assigning access.'
    } : {
      title: '型谱查阅与更新走查',
      question: '设计师找到了这条设计依据，提供它的人能自己更新吗？',
      materials: ['一款车的现有资料', '参与团队', '操作权限'],
      steps: [
        '从总览对照不同产品线，再点进一款车。列出设计师要并排看的图片和说明。',
        '跟着内容负责人上传一份资料，写清车型、栏目、核对出处的人和发布人。',
        '回到总览和详情页，检查读者在哪里看见更新，能否找到出处。'
      ],
      output: '分别写出查阅和更新的原型操作步骤，单列需要团队确认的决定。',
      example: ["设计师都可以直接发布。", "设计师能提交修改，发布权限待核实。"],
      caution: '职责和权限不清楚时，先标出该找谁核实，保留待定项。'
    },
    handoffs: en ? {
      title: 'Workflow interview canvas',
      question: 'When a designer hands over a file, what does the next team do with it?',
      materials: ['Design roles', 'Team interview notes', 'Sample deliverables'],
      steps: [
        'Trace each typical deliverable from the source material to its maker, recipient and next use. Cite each interview or file.',
        'Match accounts of the same handoff across teams. Record tools, waiting, rework and current AI use at each step.',
        'Separate what teams want to try from steps that might be automated. For each candidate identify who would check the result.'
      ],
      output: 'Draw a cross-team handoff map and list potential AI tasks with the people responsible for review.',
      example: ["Brand sent the file to Marketing.", "Both teams mentioned the same file name. Confirm which version changed hands."],
      caution: 'Similar file names alone cannot establish a handoff. Mark uncertain links for follow-up with both teams.'
    } : {
      title: '工作流访谈画布',
      question: '设计师交出一份文件，下一支团队拿它来做什么？',
      materials: ['设计角色', '各团队访谈记录', '典型交付物样例'],
      steps: [
        '从每份交付物往前找素材，往后找接收方和用途，记下谁制作、依据哪份记录。',
        '把交接双方讲的同一份物料连起来，逐步标注使用的工具、等待、返工和已有的 AI 用法。',
        '分开记录团队想试的做法与可能自动化的步骤。逐项写下谁来核对结果。'
      ],
      output: '画一张跨团队的物料流转图，另列可尝试用 AI 处理的任务和对应的审核人。',
      example: ["品牌团队把文件交给了营销团队。", "两边提到的文件同名。还要核对交接的是哪一版。"],
      caution: '文件名相近还不足以确认交接关系。把存疑的连线留给上下游双方核实。'
    },
    themes: en ? {
      title: 'Finding themes in interviews',
      question: 'Four edits and four rounds of checking. How many people are describing the same problem?',
      materials: ['Research question', 'Numbered excerpts', 'Anonymous speaker IDs'],
      steps: [
        'Give each excerpt a short label describing the action or difficulty. Keep its context and reference number.',
        'Group related labels into themes and look for an example that challenges each theme.',
        'Count speakers and mentions separately. Flag repeated mentions by the same person.'
      ],
      output: 'For each theme, list the work context, source IDs, counting unit, counterexample and follow-up question.',
      example: ["Four designers mentioned revisions.", "Revisions came up four times. The number of speakers is unknown."],
      caution: 'Without speaker IDs, report mentions only. Leave the number of people unknown.'
    } : {
      title: '访谈主题分析',
      question: '改了四遍，又核对了四遍。这样的困扰，有几个人提到过？',
      materials: ['研究问题', '编号摘录', '匿名受访者编号'],
      steps: [
        '给每段原话标一个简短的动作或困难，保留发生场景和原话编号。',
        '把含义接近的标记合成主题，再为每个主题找一条不符合它的记录。',
        '分别统计提及人数和次数，单独标记同一个人的重复提及。'
      ],
      output: '按主题列出工作场景、原话编号、计数单位、反例和待追问的问题。',
      example: ["有 4 位设计师提到返工。", "返工被提到 4 次。没有受访者编号，人数未知。"],
      caution: '没有受访者编号时，只报告提及次数，人数留空。'
    },
    priority: en ? {
      title: 'Prioritising requests',
      question: 'Should we start by syncing the time across four posters or by adapting every layout?',
      materials: ['Candidate requests', 'Interview evidence', 'Engineering estimates'],
      steps: [
        'Define strength of need using frequency and impact. Assess feasibility using technical constraints and dependencies.',
        'For each request, identify the people affected and cite evidence for its position on both axes.',
        'Place supported items in the four quadrants and specify the smallest test for each priority.'
      ],
      output: 'Deliver a matrix with the reasoning, dependencies and next test for each request, plus a list of open assessments.',
      example: ["Automatic layout changes are too hard to build.", "Engineering has yet to assess automatic layout changes."],
      caution: 'If engineering has not assessed a request, leave feasibility open. Missing estimates do not imply high difficulty.'
    } : {
      title: '需求优先级矩阵',
      question: '先让四张海报同步时间，还是让每张的版式也跟着调整？',
      materials: ['候选需求', '访谈证据', '技术评估'],
      steps: [
        '用出现频率和影响程度判断需求强度，用技术限制与依赖条件判断可行性。',
        '逐项写明受影响的人，以及支持两个判断的证据。',
        '把证据充分的需求放入四象限，给优先项写下最小的验证任务。'
      ],
      output: '交付一张矩阵，附上每项判断的依据、依赖和下一步。另列待评估项。',
      example: ["自动调版的实现难度很高。", "自动调版还在等技术评估。"],
      caution: '没有工程评估的需求先留空。缺少估算不代表实现难度高。'
    },
    poster: en ? {
      title: 'Automating poster layouts',
      question: 'If the event moves back an hour, which parts of all four posters should change?',
      materials: ['Confirmed event details', 'Brand template and rules', 'Target sizes and assets'],
      steps: [
        'Separate organiser-confirmed facts, AI drafts and template rules. Identify fields shared across formats.',
        'Walk through copy approval, image selection and layout previews. Specify who checks each step and what they see.',
        'Change one field and check every format for overflow, fonts, logo placement and safe areas. Define export conditions.'
      ],
      output: 'List fields and owners, then map the workflow through approval and export. Mark which edits need a designer.',
      example: ["The event starts at 7 pm.", "The draft says 7 pm. Confirm the time with the organiser before export."],
      caution: 'Ask the organiser for missing dates, prices or event rules. Never fill them in from a generated draft.'
    } : {
      title: '海报自动排版工作流',
      question: '活动推迟一小时，四张海报里哪些地方应该跟着变？',
      materials: ['已确认的活动信息', '品牌模板与规范', '目标尺寸与素材'],
      steps: [
        '把组织者确认的事实、AI 草稿和模板规则分开，找出各个尺寸共用的字段。',
        '按顺序走一遍文案确认、选图和排版预览，写明每一步由谁核对、看什么。',
        '改动一个字段，逐张检查文字溢出、字体、标志位置和安全区，写明导出条件。'
      ],
      output: '列出字段和负责人，画出从填写到审核、导出的流程，标出需要设计师接手的修改。',
      example: ["活动晚上七点开始。", "草稿上写着晚上七点。导出前，请组织者确认。"],
      caution: '缺少日期、价格或活动规则时，向组织者追问，不能用生成的草稿补全。'
    }
  }
  const keys = Object.keys(methods)
  for (const card of document.querySelectorAll('ds-method-card[data-method]')) {
    const key = card.dataset.method
    card.method = {number: String(keys.indexOf(key) + 1).padStart(2, '0'), ...methods[key]}
  }
})()
