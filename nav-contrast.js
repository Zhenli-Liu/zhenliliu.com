// 12×12 luminance samples of the homepage covers. Used during local file previews as well.
const coverLuminance = {
  "a31c5.png": "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc9a97cccccccc9aa9cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
  "volvo-journey.webp": "bbbbbbbaaa99bbbbbba66aaacccbb622abaaccccc824bbbaccccc6039bbbccccc931abbbccccb3144bbb8ccccb7b37cb0158ccccb99200008cccb40000004ccc800000003cccb000",
  "dac51.webp": "22222222222222222332222222222222222211321221231113b82aa27c3115ba5bc5ac51116314413611111111111111113444445311001111111100000000000000000000000000",
  "6d4cf.webp": "23222551222223232451222225443452222233223472222233233551222223235951222223234b82222233233a932222332338a52222332335a82222332434732222342433222222",
  "e3462.webp": "a9ed8777bedd89d98457bddd89e9755734ed9a51556744ed795037667add69906bb77bddcc807eeb9bdddea4aedc56ddddcdc9cdbbddddbacd9bbbddddbacedcbbddddb8cdddbbdd",
  "3c823.png": "dddddddddddddeeeeeeeeeedefeceeefeccdeeba9defdbbdee989bbedcadeecaac8bb9bdeecaaeacbacdeda78eed8bcddba98ded8ccddbba9deeaccddcdbceeeecdddddedddddddd",
  "faa9a.webp": "b79986555656b87666664696da786879bba696756997ec6685447767fc5573357457986673367454456783468445665794669966ec55a566bc97fc65a56596542564a56796562554",
  "21f75.webp": "18dd31ad611611b61119211511213b2111473a219da214abe7612ab9216d424712bc211912bc21341615114614116e7611114a613c8d112139b614bb119614dc314c6acd87cb877c"
}

;(() => {
  const header = document.querySelector('.home-header')
  const navigation = header?.querySelector('.site-nav')
  if (!navigation) return

  const links = [...navigation.querySelectorAll('a')]
  const page = document.body
  let frame = 0
  const sampledImages = new WeakMap()

  function srgb(channel) {
    const value = channel / 255
    return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4
  }

  function colorLayer(color) {
    const channels = /^#[\da-f]{6}$/i.test(color)
      ? color.slice(1).match(/../g).map(hex => parseInt(hex, 16))
      : color.match(/[\d.]+/g)?.map(Number)
    if (!channels || channels.length < 3) return [0, 0]
    const [red, green, blue, alpha = 1] = channels
    return [.2126 * srgb(red) + .7152 * srgb(green) + .0722 * srgb(blue), alpha]
  }

  function sampleImage(image) {
    const source = image.currentSrc || image.src
    const cached = sampledImages.get(image)
    if (cached?.source === source) return cached.pixels

    let pixels = null
    try {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 12
      const context = canvas.getContext('2d')
      context.drawImage(image, 0, 0, 12, 12)
      pixels = context.getImageData(0, 0, 12, 12).data
    } catch {
      // File previews and cross-origin assets may prevent pixel reads.
    }
    sampledImages.set(image, { source, pixels })
    return pixels
  }

  function photoLayer(image, x, y) {
    if (!image.naturalWidth || !image.naturalHeight) return null
    const name = new URL(image.src).pathname.split('/').pop()
    const map = coverLuminance[name]
    const pixels = map ? null : sampleImage(image)
    if (!map && !pixels) return null

    const box = image.getBoundingClientRect()
    const fit = getComputedStyle(image).objectFit
    const scaleX = box.width / image.naturalWidth
    const scaleY = box.height / image.naturalHeight
    const scale = fit === 'cover' ? Math.max(scaleX, scaleY) : Math.min(scaleX, scaleY)
    const width = fit === 'fill' ? box.width : image.naturalWidth * scale
    const height = fit === 'fill' ? box.height : image.naturalHeight * scale
    const column = Math.floor(12 * ((x - box.left - box.width / 2) / width + .5))
    const row = Math.floor(12 * ((y - box.top - box.height / 2) / height + .5))
    if (column < 0 || column >= 12 || row < 0 || row >= 12) return null

    const index = row * 12 + column
    if (map) return [parseInt(map[index], 16) / 15, 1]
    const [red, green, blue, alpha] = pixels.subarray(index * 4, index * 4 + 4)
    return [.2126 * srgb(red) + .7152 * srgb(green) + .0722 * srgb(blue), alpha / 255]
  }

  // Read the visible stack beneath the glass, including the project caption scrims.
  function sample(x, y) {
    let light = 0
    let remaining = 1
    for (const element of document.elementsFromPoint(x, y)) {
      if (header.contains(element)) continue
      const photo = element instanceof HTMLImageElement ? photoLayer(element, x, y) : null
      let [value, alpha] = photo || colorLayer(getComputedStyle(element).backgroundColor)
      if (photo && element.closest('#featured-gallery, #additional-gallery') && !element.closest('[data-cover="light"]')) {
        const box = element.getBoundingClientRect()
        const progress = (y - box.top) / box.height
        value *= progress < .26 ? .09 + progress * 1.2 : progress < .61 ? .4 + (progress - .26) / .35 * .6 : 1 - (progress - .61) / .39 * .53
      }
      light += value * alpha * remaining
      remaining *= 1 - alpha
      if (remaining < .01) break
    }
    return light + remaining * colorLayer(getComputedStyle(page).backgroundColor)[0]
  }

  function update() {
    frame = 0
    if (navigation.classList.contains('open')) {
      delete navigation.dataset.adaptiveInk
      return
    }

    let darkest = Infinity
    const samples = new Map()
    for (const link of links) {
      const box = link.getBoundingClientRect()
      if (!box.width) continue
      const y = box.top + box.height / 2
      const values = [.24, .5, .76].map(offset => sample(box.left + box.width * offset, y))
      samples.set(link, values)
      const light = values.reduce((sum, value) => sum + value, 0) / values.length
      darkest = Math.min(darkest, light)
    }

    if (!Number.isFinite(darkest)) {
      delete navigation.dataset.adaptiveInk
      return
    }

    const threshold = navigation.dataset.adaptiveInk === 'light' ? .185 : .175
    const onDark = darkest < threshold
    const mode = onDark ? 'light' : 'dark'
    if (mode !== navigation.dataset.adaptiveInk) navigation.dataset.adaptiveInk = mode
    // Compare each link against all three samples before painting the hover state.
    const plates = new Map()
    for (const [link, values] of samples) {
      const colour = getComputedStyle(link).getPropertyValue('--nav-highlight').trim()
      const [ink, alpha] = colorLayer(colour)
      plates.set(link, !alpha || values.some(bg => onDark
        ? (ink + .05) / (bg + .05) < 4.5
        : (bg + .05) / (ink + .05) < 4.5))
    }
    for (const [link, required] of plates) link.toggleAttribute('data-needs-plate', required)
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update)
  }

  window.addEventListener('scroll', schedule, { passive: true, capture: true })
  window.addEventListener('resize', schedule)
  window.addEventListener('load', schedule, { once: true })
  document.addEventListener('load', schedule, true)
  new MutationObserver(schedule).observe(document.documentElement, { attributeFilter: ['data-home-theme', 'lang'] })
  new MutationObserver(schedule).observe(navigation, { attributeFilter: ['class'] })
  const poster = document.querySelector('.entry-cover.b-poster')
  if (poster) new MutationObserver(schedule).observe(poster, { attributeFilter: ['class'] })
  schedule()
})()
