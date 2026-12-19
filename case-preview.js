function setupCasePreview(en) {
  const live = document.querySelector('#case-live');
  const rows = [...document.querySelectorAll('#layout .case-options button')];
  const modes = live.querySelectorAll('[data-mode]');
  const labels = Object.fromEntries(rows.map(row => [row.dataset.part, row.querySelector('strong').textContent]));
  const notes = {
    cover: ['58svh · 360–620px', en ? 'Original ratio below header' : '页眉下方 · 原图比例'],
    introduction: [en ? 'Image 3 · Text 9' : '配图 3 栏 · 文字 9 栏', en ? 'Text → Image' : '文字 → 配图'],
    reading: [en ? 'Chapters 3 · Article 9' : '目录 3 栏 · 正文 9 栏', en ? 'Chapters → Article' : '目录 → 正文'],
    'next-case': [en ? 'Aligned to article · 9 columns' : '与正文对齐 · 9 栏', en ? 'One column' : '单栏'],
    contact: [en ? 'Full width · 1280px container' : '通栏背景 · 1280px 容器', '100vw'],
    featured: [en ? '3 of 4 columns' : '4 栏中占 3 栏', '82%'],
    projects: [en ? '4 cards per row' : '每行 4 张', '76% · ≤ 520px'],
    about: [en ? 'Date → Role → Control' : '日期 → 职位 → 展开按钮', en ? 'Role on the left · Date on the right' : '职位靠左 · 日期靠右'],
    docs: [en ? 'Navigation · Article · Preview' : '导航 · 正文 · 预览', en ? 'Preview at the bottom' : '预览停靠底部'],
    'next-case-interaction': [en ? 'Hover or focus →' : '悬停或聚焦 →', en ? 'Always visible on touch' : '触屏常显']
  };
  // Each group contains [x, y, width, height] in the schematic viewport.
  const plans = {
    desktop: {
      cover: [[0,0,180,45]], introduction: [[10,52,36,32],[51,52,119,32]],
      reading: [[10,92,36,7],[10,103,29,5],[10,112,33,5],[51,92,119,53]],
      'next-case': [[51,152,119,18]], contact: [[0,178,180,23]]
    },
    narrow: {
      header: [[0,0,92,9]], cover: [[0,12,92,34]], introduction: [[6,51,80,22],[6,77,80,28]],
      reading: [[6,110,80,10],[6,124,80,39]], 'next-case': [[6,168,80,13]], contact: [[0,186,92,15]]
    }
  };
  const galleries = {
    desktop: {
      hero: [[0,0,180,42]], featured: [[8,50,122,66],[136,50,44,66]],
      projects: [[8,124,38,45],[50,124,38,45],[92,124,38,45],[134,124,38,45]],
      footer: [[0,177,180,24]]
    },
    narrow: {
      hero: [[0,0,92,54]], featured: [[6,61,66,49],[76,61,16,49]],
      projects: [[6,117,61,59],[71,117,21,59]], footer: [[0,183,92,18]]
    }
  };
  const experience = {
    desktop: {
      bio: [[10,0,160,60]], title: [[10,72,62,8]],
      about: [90,113,136,159].flatMap(y => [[10,y,40,14],[56,y,104,14],[166,y+4,6,6]]),
      footer: [[0,184,180,17]]
    },
    narrow: {
      bio: [[6,0,80,62]], title: [[6,72,48,8]],
      about: [90,113,136,159].flatMap(y => [[6,y,51,16],[62,y,24,6],[80,y+10,6,6]]),
      footer: [[0,184,92,17]]
    }
  };
  const docs = {
    desktop: {header:[[0,0,180,12]], docs:[[6,20,30,152],[42,20,84,164],[132,20,42,78]]},
    narrow: {header:[[0,0,92,10]], docs:[[6,16,80,12],[6,34,80,114],[6,154,80,44]]}
  };
  const pages = {featured:galleries, projects:galleries, about:experience, docs};
  function draw(mode, part, token) {
    const mobile = mode === 'narrow';
    const interaction = part === 'next-case-interaction';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 ' + (mobile ? 92 : 180) + ' 201');
    const plan = (pages[part] || plans)[mode];
    for (const [key, boxes] of Object.entries(plan)) {
      const active = key === part || (interaction && key === 'next-case') ||
        (plans[part] && ['introduction','reading','next-case'].includes(key));
      boxes.forEach(([x,y,w,h], index) => {
        const rect = document.createElementNS(svg.namespaceURI, 'rect');
        let highlight = active;
        if (token === 'case-sidebar-span' || token === 'case-content-span') {
          const side = token === 'case-sidebar-span';
          const sidebar = mobile ? (key === 'introduction' ? index === 1 : index === 0) : x === 10;
          highlight = (key === 'introduction' || key === 'reading') && sidebar === side;
        }
        if (token === 'docs-nav' || token === 'docs-preview') {
          highlight = key === 'docs' && index === (token === 'docs-nav' ? 0 : 2);
        }
        const fill = highlight ? (plans[part] && !mobile && x === 10 ? '#afa7ff' : 'var(--color-accent)') : '#dadadd';
        Object.entries({x,y,width:w,height:h,rx:2,fill}).forEach(([k,v]) => rect.setAttribute(k,v));
        svg.append(rect);
      });
    }
    if (interaction) {
      const arrow = document.createElementNS(svg.namespaceURI, 'path');
      arrow.setAttribute('d', mobile ? 'M74 175h9m-4-4 4 4-4 4' : 'M154 161h11m-5-5 5 5-5 5');
      arrow.setAttribute('stroke','white');
      arrow.setAttribute('stroke-width','1.6');
      arrow.setAttribute('fill','none');
      svg.append(arrow);
    }
    return svg;
  }
  let mode = matchMedia('(max-width:699px)').matches ? 'narrow' : 'desktop';
  let part = 'cover';
  let selectedToken;
  function show(id, token) {
    part = id;
    selectedToken = token;
    if (plans[id]) mode = id;
    modes.forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
    rows.forEach(b => b.setAttribute('aria-pressed', !token && b.dataset.part === id));
    live.querySelector('.case-drawing').replaceChildren(draw(mode,id,token?.id));
    live.querySelector('strong').textContent = token?.firstElementChild.textContent || labels[id];
    live.querySelector('.case-note').textContent = token
      ? getComputedStyle(token).getPropertyValue(token.dataset.copy).trim()
      : notes[id]?.[Number(mode === 'narrow')] ||
        (mode === 'desktop' ? (en ? '12 columns · 3 + 9' : '12 栏 · 3 + 9') : (en ? 'One column' : '单栏'));
  }
  rows.forEach(row => {
    const id = row.dataset.part;
    row.querySelector('.case-mini').append(draw(id === 'narrow' ? id : 'desktop',id));
    row.addEventListener('click', () => show(id));
    row.addEventListener('focus', () => show(id));
    row.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(id); });
  });
  modes.forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    show(plans[part] ? mode : part, selectedToken);
  }));
  const tokenParts = {
    'case-cover-height':'cover', 'layout-reading':'introduction', 'layout-gap':'reading',
    'project-max':'featured', 'project-gap':'projects'
  };
  function token(button) {
    const id = button.id;
    show(tokenParts[id] || (id.startsWith('docs-') ? 'docs' : mode), button);
  }
  window.addEventListener('resize', () => {
    if (!live.hidden && selectedToken) token(selectedToken);
  });
  return {
    token,
    compare(page, width) {
      const breakpoint = {case:699, home:800, docs:920, about:699}[page];
      mode = width <= breakpoint ? 'narrow' : 'desktop';
      show(page === 'case' ? 'cover' : page === 'home' ? 'featured' : page);
    },
    open(target) {
      if (target?.matches('[data-copy]')) return token(target);
      const start = {'layout-grid':mode, 'page-layouts':'featured', 'docs-grid':'docs',
        'case-variants':mode, 'layout-responsive':mode, 'case-guidance':'reading'};
      show(start[target?.id] || 'cover');
    }
  };
}
