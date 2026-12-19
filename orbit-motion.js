window.portfolioOrbit = {
  turnToRight(angle, rotation) {
    return rotation + ((-angle - rotation + 180) % 360 + 360) % 360 - 180
  },

  followLight(glint) {
    let bearing = 0
    return (x, y, width) => {
      if (width <= 0) return bearing
      const delta = Math.atan2(y, x) - bearing
      bearing += Math.atan2(Math.sin(delta), Math.cos(delta))
      glint.style.setProperty('--bearing', bearing + 'rad')
      glint.style.setProperty('--power', Math.min(.96, Math.hypot(x, y) * 2 / width))
      return bearing
    }
  }
}
