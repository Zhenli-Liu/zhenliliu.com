(() => {
  const root = new URL('.', document.currentScript.src)
  const illustrations = [
    'images/reviewed/concept-curves.webp',
    'images/reviewed/concept-lamp.webp',
    'studies/concept-scooter.svg',
    'images/reviewed/concept-lifestyles.webp'
  ]
  const copy = {
    zh: {
      title: '概念测试提纲', note: '虚构示例', price: '假设售价',
      headings: ['测试模块', '展示物料', '访谈提问'],
      topics: [
        ['外观偏好', '同一处连接的两版设计', '你更喜欢哪一版？能指给我看你喜欢的地方吗？',
          '两种弧度，保留哪一种？', 'A 版转角较紧，B 版弧度较缓。蓝线标出两处转角。'],
        ['卖点感知', '车灯在明暗环境下的变化', '上次骑车时，有用得上自动车灯的时候吗？',
          '骑进隧道，车灯自动亮起。', '日光下车灯关闭，进入隧道后自动亮起'],
        ['价格接受度', '选中的方案和对应价格', '知道价格后，你还会考虑这款车吗？为什么？',
          '知道价格后，还会选它吗？', '站立式电动滑板车剪影'],
        ['审美偏好', '五组生活方式拼贴', '哪一组最像你？你第一眼注意到了什么？',
          '哪一组最像你？', '从左到右依次是城市、山林、咖啡馆、球场和海边的生活方式拼贴']
      ]
    },
    en: {
      title: 'Concept test guide', note: 'Illustrative examples', price: 'Hypothetical price',
      headings: ['Topic', 'What to show', 'What to ask'],
      topics: [
        ['Form', 'Two versions of the same joint', 'Which do you prefer at first glance? What caught your eye?',
          'Which curve should we keep?', 'A has a tighter bend than B. The blue lines trace each curve.'],
        ['Features', 'The light in daylight and shade', 'Would an automatic light have helped on your last ride?',
          'The light comes on in the tunnel.', 'Headlight off in daylight and on in the tunnel'],
        ['Price', 'Your preferred design and its price', 'At this price, would you still consider this scooter? Why?',
          'Would the price change your mind?', 'Silhouette of a stand-up electric scooter'],
        ['Style', 'Five lifestyle collages', 'Which feels most like you? What did you notice first?',
          'Which of these feels most like you?', 'From left to right, a city, mountains, a café, a basketball court and a beach']
      ]
    }
  }
  customElements.define('concept-guide', class extends HTMLElement {
    index = 0
    language = new MutationObserver(() => this.render())

    connectedCallback() {
      if (!this.shadowRoot) {
        const shadow = this.attachShadow({mode: 'open'})
        const style = document.createElement('link')
        style.rel = 'stylesheet'
        style.href = new URL('concept-guide.css?v=lab', root)
        this.guide = document.createElement('section')
        shadow.append(style, this.guide)
        this.guide.addEventListener('click', event => {
          const button = event.target.closest('button')
          if (button) this.select(Number(button.dataset.index))
        })
      }
      this.render()
      this.language.observe(document.documentElement, {attributes:true, attributeFilter:['lang']})
    }

    disconnectedCallback() {
      this.language.disconnect()
    }

    render() {
      this.text = document.documentElement.lang.startsWith('zh') ? copy.zh : copy.en
      const {title, note, headings, topics} = this.text
      this.guide.setAttribute('aria-label', title)
      const inJournal = this.classList.contains('j-lab')
      const header = inJournal ? '<slot></slot>' : `
        <header>
          <strong><svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3"><path d="M2 28C2 12 12 2 28 2M12 28C12 18 18 12 28 12M22 28Q22 22 28 22"/></svg>${title}</strong>
          <span>${note}</span><b class="count"></b>
        </header>`
      this.guide.innerHTML = `
        ${header}
        <div id="example" aria-live="polite" aria-atomic="true">
          ${inJournal ? '<div class="caption"><strong></strong><span class="count"></span></div>' : '<h3></h3>'}
          <div class="plate"></div>
        </div>
        <div class="head">${headings.map(label => `<span>${label}</span>`).join('')}</div>
        ${topics.map(([topic, material, prompt], index) => `
          <button type="button" data-index="${index}" aria-controls="example">
            <strong><span>0${index + 1}</span>${topic}</strong>
            <span>${material}</span><span>${prompt}</span>
          </button>`).join('')}`
      this.select(this.index)
    }

    select(index) {
      this.index = index
      const [,,,heading, alt] = this.text.topics[index]
      this.guide.querySelector('.count').textContent = '0' + (index + 1) + ' / 04'
      this.guide.querySelector('h3, .caption strong').textContent = heading
      const plate = this.guide.querySelector('.plate')
      plate.className = 'plate ' + ['curves','lamp','price','styles'][index]
      const image = new Image()
      image.alt = alt
      image.src = new URL('assets/ninebot/' + illustrations[index], root)
      plate.replaceChildren(image)
      if (index === 2) {
        plate.insertAdjacentHTML('beforeend', `<div class="value"><span>${this.text.price}</span><b>¥3,999</b></div>`)
      } else if (index === 3) {
        plate.insertAdjacentHTML('beforeend', '<div class="keys"><span>A</span><span>B</span><span>C</span><span>D</span><span>E</span></div>')
      }
      this.guide.querySelectorAll('button').forEach((button,i) => button.setAttribute('aria-pressed', i === index))
    }
  })
})()
