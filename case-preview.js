(() => {
  const live = document.querySelector('#case-live');
  const rows = [...document.querySelectorAll('#case-page-layout .case-options button')];
  const modes = live.querySelectorAll('[data-mode]');
  const en = document.documentElement.lang === 'en';
  const labels = Object.fromEntries(rows.map(row => [row.dataset.part, row.querySelector('strong').textContent]));
  const notes = {
    cover: ['58svh · 360–620px', en ? 'Original ratio below header' : '页眉下方 · 原图比例'],
    introduction: [en ? 'Image 3 · Text 9' : '配图 3 栏 · 文字 9 栏', en ? 'Text → Image' : '文字 → 配图'],
    reading: [en ? 'Chapters 3 · Article 9' : '目录 3 栏 · 正文 9 栏', en ? 'Chapters → Article' : '目录 → 正文'],
    'next-case': [en ? 'Aligned to article · 9 columns' : '与正文对齐 · 9 栏', en ? 'One column' : '单栏'],
    contact: ['100vw', '100vw'],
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
  function draw(mode, part) {
    const mobile = mode === 'narrow';
    const interaction = part === 'next-case-interaction';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 ' + (mobile ? 92 : 180) + ' 201');
    for (const [key, boxes] of Object.entries(plans[mode])) {
      const active = key === part || (interaction && key === 'next-case') ||
        (plans[part] && ['introduction','reading','next-case'].includes(key));
      boxes.forEach(([x,y,w,h]) => {
        const rect = document.createElementNS(svg.namespaceURI, 'rect');
        const fill = active ? (plans[part] && !mobile && x === 10 ? '#afa7ff' : 'var(--color-accent)') : '#dadadd';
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
  let part = 'reading';
  function show(id) {
    part = id;
    if (plans[id]) mode = id;
    modes.forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
    rows.forEach(b => b.setAttribute('aria-pressed', b.dataset.part === id));
    live.querySelector('.case-drawing').replaceChildren(draw(mode,id));
    live.querySelector('strong').textContent = labels[id];
    live.querySelector('.case-note').textContent = notes[id]?.[Number(mode === 'narrow')] ||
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
    show(plans[part] ? mode : part);
  }));
  show(part);

  const frame = document.querySelector('#source-preview iframe');
  const reference = document.querySelector('#case-page-layout .case-reference');
  reference.href = frame.dataset.page + '?lang=' + (en ? 'en' : 'zh');
  const controls = document.querySelectorAll('#case-page-layout .case-source-controls button');
  controls.forEach(button => button.addEventListener('click', () => {
    if (button.getAttribute('aria-controls') === 'source-preview' && !frame.hasAttribute('src')) {
      frame.src = reference.href;
    }
    controls.forEach(control => {
      const active = control === button;
      control.setAttribute('aria-pressed', active);
      document.getElementById(control.getAttribute('aria-controls')).hidden = !active;
    });
  }));
})();
