(() => {
function initPoster(poster){
const depth = {
  front: { response: 32, maxLag: 0 },
  middle: { response: 112, maxLag: 0.045 },
  back: { response: 240, maxLag: 0.075 },
}

const depthOrder = ['front', 'middle', 'back']

const auraLayers = [
  { name: 'core', depth: 'front', x: 0, y: 0.045, radius: 16, bloom: 2, glow: '#0afeb25e 0%, #0afeb23d 56%, #0afeb200 100%', ink: '#00805fad 0%, #00805f00 100%' },
  { name: 'blue', depth: 'front', x: 0, y: 0, radius: 14, bloom: 4, glow: '#2500fd95 0%, #2500fd4d 51%, #2500fd00 100%', ink: '#285b986b 0%, #285b9800 100%' },
  { name: 'magenta', depth: 'middle', x: 0.035, y: -0.13, radius: 10, bloom: 5, glow: '#fe01ef6b 0%, #fe01ef38 51%, #fe01ef00 100%', ink: '#59458e45 0%, #59458e00 100%' },
  { name: 'rim', depth: 'back', x: 0, y: 0, radius: 36, bloom: 7, glow: '#fe01ef42 0%, #fe01ef32 51%, #fe01ef1a 73%, #fe01ef00 100%', ink: '#59458e00 28%, #59458e30 64%, #59458e00 100%' },
]

function auraGradient(left, top, palette) {
  return auraLayers.map(({ name, radius, x, y, [palette]: stops }) =>
    `radial-gradient(circle var(--${name}-radius, ${radius}cqw) at calc(var(--${name}-x, ${(0.5 + x) * 100}cqw) - ${left}) calc(var(--${name}-y, ${(0.5 + y) * 100}cqh) - ${top}), ${stops})`,
  ).join(', ')
}

const home = { x: 0.5, y: 0.5, strength: 0 }
const restingDepths = () => ({ front: { ...home }, middle: { ...home }, back: { ...home } })


const toggle=poster.querySelector('.b-poster button')
if(toggle)toggle.onclick=()=>toggle.setAttribute('aria-pressed',String(poster.classList.toggle('dark')))
poster.querySelector('.bp-bloom').style.backgroundImage=auraGradient('0cqw','0cqw','glow')
poster.querySelectorAll('[data-line]').forEach(el=>{
  el.style.setProperty('--bp-ink',auraGradient('var(--copy-left)','var(--line-y)','ink'))
})
const footerText=poster.querySelectorAll('.footer-intro :is(h2,p)')
let target=home,positions=restingDepths(),strength=0,frame=null,previousTime=0
const preference=matchMedia('(prefers-reduced-motion: reduce)')
  function paint() {
    const { front, middle, back } = positions
    const { x, y } = front
    const style = poster.style
    if(footerText.length){
      const bounds=poster.getBoundingClientRect()
      footerText.forEach(text=>{
        const rect=text.getBoundingClientRect()
        text.style.setProperty('--spot-x',bounds.left+x*bounds.width-rect.left+'px')
        text.style.setProperty('--spot-y',bounds.top+y*bounds.height-rect.top+'px')
      })
    }
    const lagX = back.x - x
    const lagY = back.y - y
    const lag = Math.hypot(lagX, lagY)
    const spread = Math.min(1, lag / depth.back.maxLag) * strength
    const unitX = lag ? lagX / lag : 0
    const unitY = lag ? lagY / lag : 0
    const elongation = spread * 0.14
    const cross = elongation * unitX * unitY

    style.setProperty('--light-x', `${x * 100}cqw`)
    style.setProperty('--light-y', `${y * 100}cqh`)
    style.setProperty('--light-strength', `${strength}`)
    style.setProperty('--aura-shape', `matrix(${1 + elongation * unitX ** 2}, ${cross}, ${cross}, ${1 + elongation * unitY ** 2}, 0, 0)`)
    style.setProperty('--aura-opacity', `${spread * 0.46}`)
    style.setProperty('--aura-ink', `${spread * 0.42}`)
    const centers = { front, middle, back }
    for (const key of depthOrder) {
      style.setProperty(`--${key}-x`, `${centers[key].x * 100}cqw`)
      style.setProperty(`--${key}-y`, `${centers[key].y * 100}cqh`)
    }
    for (const layer of auraLayers) {
      const center = centers[layer.depth]
      style.setProperty(`--${layer.name}-x`, `${(center.x + layer.x) * 100}cqw`)
      style.setProperty(`--${layer.name}-y`, `${(center.y + layer.y) * 100}cqh`)
      const radius = layer.radius + spread * layer.bloom
      style.setProperty(`--${layer.name}-radius`, `min(${radius}cqw, ${radius * 1.4}cqh)`)
    }
  }

  function animate(time) {
    const destination = target
    const elapsed = previousTime ? Math.min(time - previousTime, 50) : 16
    previousTime = time
    const { front } = positions
    let remaining = 0
    for (const key of depthOrder) {
      const point = positions[key]
      const { response, maxLag } = depth[key]
      const ease = 1 - Math.exp(-elapsed / response)
      point.x += (destination.x - point.x) * ease
      point.y += (destination.y - point.y) * ease
      const dx = point.x - front.x
      const dy = point.y - front.y
      const distance = Math.hypot(dx, dy)
      if (key !== 'front' && distance > maxLag) {
        point.x = front.x + dx * (maxLag / distance)
        point.y = front.y + dy * (maxLag / distance)
      }
      remaining = Math.max(remaining, Math.hypot(destination.x - point.x, destination.y - point.y))
    }
    strength += (destination.strength - strength) * (1 - Math.exp(-elapsed / 90))

    if (Math.max(remaining, Math.abs(destination.strength - strength)) < 0.001) {
      for (const key of depthOrder) positions[key] = { ...destination }
      strength = destination.strength
      frame = null
      previousTime = 0
    } else {
      frame = requestAnimationFrame(animate)
    }
    paint()
  }

  function aim(next) {
    if (preference.matches) return
    target = next
    if (frame === null) frame = requestAnimationFrame(animate)
  }

  function follow(event) {
    if (preference.matches || !event.isPrimary || (event.pointerType === 'touch' && event.buttons === 0)) return
    const bounds = poster.getBoundingClientRect()
    if (!bounds?.width) return
    const clamp = (value) => Math.max(0, Math.min(1, value))
    aim({
      x: clamp((event.clientX - bounds.left) / bounds.width),
      y: clamp((event.clientY - bounds.top) / bounds.height),
      strength: 1,
    })
  }


preference.addEventListener('change',()=>{
  if(!preference.matches)return
  cancelAnimationFrame(frame)
  frame=null
  previousTime=strength=0
  positions=restingDepths()
  target=home
  paint()
})
poster.onpointermove=poster.onpointerdown=follow
poster.onpointerleave=poster.onpointercancel=()=>aim(home)
poster.onpointerup=e=>{if(e.pointerType==='touch')aim(home)}
}

document.querySelectorAll('.b-poster, .footer-aura').forEach(initPoster)
})()
