;(() => {
  const $ = (id) => document.getElementById(id)
  const canvas = $('yearPlot'),
    ctx = canvas.getContext('2d')
  const rad = Math.PI / 180,
    { sin, cos, asin, max, min, PI } = Math
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let w = 0,
    h = 0,
    start = 0,
    t = 0,
    anim = 0,
    visible = false,
    paused = reduced.matches
  let angle = -0.64,
    tilt = 0.355,
    lat = +$('city').value,
    target = lat,
    day = 172,
    direction = -1,
    drag = null
  let displayed = ''
  const format = new Intl.DateTimeFormat('en-CA', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
  const toronto = new Intl.DateTimeFormat('en-CA', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'America/Toronto',
  })
  function clock() {
    $('clock').textContent = toronto.format(new Date())
  }
  clock()
  setInterval(clock, 15000)
  // Approximate declination and hour angle, evaluated in local solar time.
  function elevation(latitude, n, hour) {
    const dec = 23.45 * rad * sin((2 * PI * (284 + n)) / 365),
      L = latitude * rad
    return max(
      0,
      asin(min(1, max(-1, sin(L) * sin(dec) + cos(L) * cos(dec) * cos((hour - 12) * 15 * rad)))) /
        rad,
    )
  }
  function draw() {
    if (!w) return
    ctx.clearRect(0, 0, w, h)
    const n = Math.round(day)
    const display = n + '-' + lat.toFixed(1)
    if (display !== displayed) {
      displayed = display
      $('day').value = n
      const date = format.format(new Date(Date.UTC(2025, 0, n)))
      $('day').setAttribute('aria-valuetext', date)
      $('sunDate').textContent = date
      $('angle').textContent = elevation(lat, n, 12).toFixed(1) + '°'
      $('day').style.setProperty('--fill', ((n - 1) / 364) * 100 + '%')
    }
    const yaw = angle + 0.115 * sin(t * 0.55),
      c = cos(yaw),
      s = sin(yaw)
    const ratio = 0.357,
      cx = w * 0.5,
      cy = h * 0.666
    // Fit the solar-noon marker, including at lower latitudes and oblique views.
    let verticalScale = h * 0.0066
    for (let n = 1; n <= 365; n += 4) {
      const top = cy + ((n - 183) / 220) * c * w * ratio * tilt
      verticalScale = min(verticalScale, (top - max(51, h * 0.135)) / elevation(lat, n, 12))
    }
    const project = (hour, d, z) => {
      const x = (hour - 12) / 8.6,
        y = (d - 183) / 220
      return [
        cx + (x * c - y * s) * w * ratio,
        cy + (x * s + y * c) * w * ratio * tilt - z * verticalScale,
      ]
    }
    // An offset solar disc is a visual reference. The small marker is the actual computed noon angle.
    const sunX = w * (0.74 + 0.018 * cos(t * 0.34)),
      sunY = h * (0.286 + 0.018 * sin(t * 0.7)),
      sr = w * 0.137
    ctx.save()
    ctx.beginPath()
    ctx.arc(sunX, sunY, sr, 0, PI * 2)
    ctx.clip()
    const disc = ctx.createLinearGradient(sunX, sunY - sr, sunX, sunY + sr)
    disc.addColorStop(0, '#ff7444')
    disc.addColorStop(0.54, '#ff462e')
    disc.addColorStop(1, '#f42f35')
    ctx.fillStyle = disc
    ctx.fillRect(sunX - sr, sunY - sr, sr * 2, sr * 2)
    for (let i = 0; i < 12; i++)
      ctx.clearRect(sunX - sr, sunY + sr * (0.17 + i * 0.073), sr * 2, sr * (0.007 + i * 0.0039))
    ctx.restore()
    const ycount = 58,
      xcount = 76
    const dates = Array.from({ length: ycount + 1 }, (_, i) => 1 + (364 * i) / ycount)
    dates.push(day)
    dates.sort((a, b) => (a - b) * (c < 0 ? -1 : 1))
    const path = (points) => {
      ctx.beginPath()
      for (const [x, y] of points) ctx.lineTo(x, y)
    }
    const grad = ctx.createLinearGradient(0, 0, 0, h)
    grad.addColorStop(0, '#eaffcc')
    grad.addColorStop(0.25, '#9df9d7')
    grad.addColorStop(0.47, '#2ee2c0')
    grad.addColorStop(0.68, '#00b5a7')
    grad.addColorStop(1, '#007886')
    let previous = null,
      highlight = null
    ctx.lineJoin = 'round'
    for (const d of dates) {
      const row = []
      for (let i = 0; i <= xcount; i++) {
        const hour = 3.4 + (17.2 * i) / xcount
        row.push(project(hour, d, elevation(lat, d, hour)))
      }
      if (previous) {
        path(previous)
        for (let i = row.length - 1; i >= 0; i--) ctx.lineTo(...row[i])
        ctx.closePath()
        ctx.fillStyle = grad
        ctx.fill()
        ctx.strokeStyle = 'rgba(0,65,74,.8)'
        ctx.lineWidth = max(0.65, w / 785)
        ctx.stroke()
        ctx.strokeStyle = 'rgba(0,68,79,.56)'
        ctx.lineWidth = max(0.45, w / 1020)
        ctx.beginPath()
        for (let i = 0; i <= xcount; i += 2) {
          ctx.moveTo(...previous[i])
          ctx.lineTo(...row[i])
        }
        ctx.stroke()
      }
      if (d === day) highlight = row
      previous = row
    }
    if (highlight) {
      path(highlight)
      ctx.lineWidth = max(4, w / 125)
      ctx.strokeStyle = '#002b36'
      ctx.stroke()
      ctx.lineWidth = max(2.4, w / 225)
      ctx.strokeStyle = '#faffaf'
      ctx.stroke()
      const [x, y] = highlight[xcount / 2]
      ctx.fillStyle = '#ff5035'
      ctx.beginPath()
      ctx.arc(x, y, max(5, w / 93), 0, 2 * PI)
      ctx.fill()
      ctx.strokeStyle = '#fff7cd'
      ctx.lineWidth = 2.4
      ctx.stroke()
      const offset = 25
      ctx.beginPath()
      ctx.moveTo(x, y - 9)
      ctx.lineTo(x, y - offset)
      ctx.strokeStyle = '#033641'
      ctx.lineWidth = 1.2
      ctx.stroke()
      ctx.font = '600 ' + max(12, w / 46) + 'px Plex, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillStyle = '#033641'
      ctx.fillText(elevation(lat, day, 12).toFixed(1) + '°', x, y - offset - 6)
    }
  }
  function size() {
    let scale = min(2, devicePixelRatio || 1)
    w = canvas.clientWidth
    h = canvas.clientHeight
    canvas.width = w * scale
    canvas.height = h * scale
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    draw()
  }
  function frame(now) {
    if (!visible || document.hidden || drag) return
    if (now - start >= 32) {
      const delta = min(0.075, (now - start) / 1000)
      start = now
      if (!paused) {
        t += delta
        day += direction * delta * 21
        if (day >= 365 || day <= 1) {
          direction *= -1
          day = min(365, max(1, day))
        }
      }
      if (Math.abs(target - lat) > 0.01) lat += (target - lat) * min(1, delta * 5)
      else lat = target
      draw()
    }
    if (!paused || target !== lat) anim = requestAnimationFrame(frame)
  }
  function sync() {
    cancelAnimationFrame(anim)
    start = performance.now()
    $('motion').setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation')
    $('motion').textContent = paused ? '▶' : 'Ⅱ'
    if (!drag && visible && !document.hidden && (!paused || target !== lat))
      anim = requestAnimationFrame(frame)
  }
  $('city').onchange = () => {
    target = Number($('city').value)
    if (reduced.matches) lat = target
    draw()
    sync()
  }
  $('day').oninput = () => {
    day = +$('day').value
    paused = true
    draw()
    sync()
  }
  $('motion').onclick = () => {
    paused = !paused
    sync()
  }
  $('explain').onclick = () => {
    let el = $('reading')
    el.hidden = !el.hidden
    $('explain').setAttribute('aria-expanded', String(!el.hidden))
  }
  canvas.onpointerdown = (e) => {
    drag = { x: e.clientX, y: e.clientY, angle, tilt }
    canvas.setPointerCapture(e.pointerId)
    sync()
  }
  canvas.onpointermove = (e) => {
    if (drag) {
      angle = drag.angle + ((e.clientX - drag.x) / w) * 3
      tilt = max(0.14, min(0.44, drag.tilt + (e.clientY - drag.y) / h))
      draw()
    }
  }
  canvas.onpointerup =
    canvas.onlostpointercapture =
    canvas.onpointercancel =
      () => {
        drag = null
        sync()
      }
  canvas.onkeydown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      angle += e.key === 'ArrowRight' ? 0.14 : -0.14
      draw()
    }
  }
  document.addEventListener('visibilitychange', sync)
  reduced.onchange = () => {
    paused = reduced.matches
    sync()
  }
  new ResizeObserver(size).observe(canvas)
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting
    sync()
  }).observe(canvas)
  size()
  sync()
})()
