// Native ranges handle dragging, keyboard input, bounds and step snapping.
customElements.define('ds-slider', class extends HTMLElement {
  connectedCallback() {
    this.input = this.querySelector('input[type="range"]')
    this.label = this.querySelector('label')
    this.output = this.querySelector('output')
    this.output.setAttribute('aria-hidden', 'true')
    this.input.addEventListener('input', this.refresh)
    this.input.form?.addEventListener('reset', this.afterReset)
    this.size = new ResizeObserver(this.paint)
    for (const part of [this, this.label, this.output]) this.size.observe(part)
    this.language = new MutationObserver(this.refresh)
    this.language.observe(document.documentElement, { attributeFilter: ['lang'] })
    this.refresh()
    this.setAttribute('ready', '')
  }

  disconnectedCallback() {
    this.input.removeEventListener('input', this.refresh)
    this.input.form?.removeEventListener('reset', this.afterReset)
    this.size.disconnect()
    this.language.disconnect()
  }

  afterReset = () => requestAnimationFrame(this.refresh)

  refresh = () => {
    const { value, valueAsNumber, step } = this.input
    const { unit, suffix = '' } = this.dataset
    const number = step === 'any' ? Number(valueAsNumber.toFixed(2)) : value
    const text = unit
      ? new Intl.NumberFormat(document.documentElement.lang || undefined, {
          style: 'unit', unit, unitDisplay: 'long'
        }).format(number)
      : number + suffix
    this.output.value = text
    this.input.setAttribute('aria-valuetext', text)
    this.paint()
  }

  paint = () => {
    const { min, max, valueAsNumber } = this.input
    const span = Number(max || 100) - Number(min)
    const fraction = span > 0 ? (valueAsNumber - Number(min)) / span : 0
    const thumb = parseFloat(getComputedStyle(this).getPropertyValue('--slider-thumb'))
    const travel = Math.max(0, this.clientWidth - thumb) * fraction
    const x = thumb / 2 + travel
    // Shorten the marker whenever it would cross the label or current value.
    const overlaps = [this.label, this.output].some(part =>
      x >= part.offsetLeft - 4 && x <= part.offsetLeft + part.offsetWidth + 4)
    this.toggleAttribute('near-text', overlaps)
    this.style.setProperty('--slider-travel', travel + 'px')
  }
})
