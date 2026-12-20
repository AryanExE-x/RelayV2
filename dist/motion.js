// The ribbon is drawn once per viewport. Only the light travelling along it is animated.
;(() => {
  const hero = document.querySelector('.hero'),
    canvas = hero.querySelector('canvas'),
    ctx = canvas.getContext('2d')
  const motion = matchMedia('(prefers-reduced-motion: reduce)'),
    compact = matchMedia('(max-width:720px)')
  const story = document.querySelector('.story'),
    steps = [...document.querySelectorAll('[data-step]')],
    parts = [...document.querySelectorAll('.part div')]
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
  const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
  const sprites = [],
    hotspots = []
  let readied = false,
    storyVisible = false,
    heroVisible = false,
    frameId = 0,
    handStep = 0
  const overlay = document.createElement('canvas'),
    light = overlay.getContext('2d')
  canvas.parentNode.append(overlay)
  Object.assign(overlay.style, { position: 'absolute', inset: 0 })
  let w, h, dpr
  function ribbon() {
    if (!canvas.clientWidth) return
    w = canvas.clientWidth
    h = canvas.clientHeight
    dpr = Math.min(devicePixelRatio || 1, 2)
    for (const c of [canvas, overlay]) {
      c.width = Math.round(w * dpr)
      c.height = Math.round(h * dpr)
      c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    let s = 26
    const rand = () => (s = (s * 16807) % 2147483647) / 2147483647
    hotspots.length = 0
    const mob = compact.matches
    for (let side = 0; side < 2; side++) {
      ctx.save()
      if (side) {
        ctx.translate(w, 0)
        ctx.scale(-1, 1)
      }
      const reach = w * (mob ? 0.5 : 0.51)
      const P = (u, v, group) => {
        const m = mob ? 1 : 0
        const phase = side * 0.29
        let center = 0.26 + 0.5 * u + 0.091 * Math.sin(10.25 * u - 1.0 + phase)
        let spread = 0.115 * Math.cos(9.8 * u + 0.3 + phase) + 0.05 * Math.sin(4 * u - 1)
        if (group === 1) {
          center = 0.45 + 0.31 * u + 0.126 * Math.cos(7.8 * u + 0.08 + phase)
          spread = 0.095 * Math.cos(8.9 * u + phase)
        }
        if (group === 2) {
          center = 0.4 + 0.28 * u + 0.17 * Math.cos(6.75 * u + 1.28 - phase)
          spread = 0.095 * Math.sin(8 * u + phase)
        }
        if (m) {
          center = group === 0 ? 0.21 - 0.13 * Math.sin(4 * u) : 0.61 + 0.29 * u + 0.026 * Math.sin(10 * u)
          spread *= 0.8
        }
        return [u * reach, (center + v * spread + 0.012 * (1 - v * v) * Math.sin(14 * u + phase)) * h]
      }
      let source = ctx.createRadialGradient(0, h * 0.5, 0, 0, h * 0.5, reach)
      source.addColorStop(0, 'rgba(174,160,255,.33)')
      source.addColorStop(0.65, 'rgba(207,198,250,.09)')
      source.addColorStop(1, 'rgba(244,243,255,0)')
      ctx.fillStyle = source
      ctx.fillRect(0, 0, reach, h)
      for (let g = 0; g < 3; g++) {
        const count = g === 0 ? 51 : g === 1 ? 43 : 21
        const fill = ctx.createLinearGradient(0, 0, reach, 0)
        const rgb = g === 0 ? '126,92,248' : g === 1 ? '125,135,255' : '164,109,255'
        fill.addColorStop(0, 'rgba(' + rgb + ',.52)')
        fill.addColorStop(0.36, 'rgba(' + rgb + ',.36)')
        fill.addColorStop(0.86, 'rgba(' + rgb + ',0)')
        for (let k = 0; k < count; k++) {
          const v = (k / (count - 1)) * 2 - 1
          ctx.beginPath()
          for (let i = 0; i <= 200; i++) {
            const u = i / 200,
              [x, y] = P(u, v, g)
            if (i === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
          ctx.strokeStyle = k % 10 === 0 ? '#fff' : fill
          ctx.globalAlpha = (g === 2 ? 0.34 : 0.47) * (mob ? 0.58 : 1) * (0.72 + 0.28 * Math.cos(v * 2))
          ctx.lineWidth = k % 10 === 0 ? 1 : 0.84
          ctx.stroke()
        }
        for (let i = 0; i < (mob ? 320 : 950); i++) {
          const u = rand() * 0.79,
            v = (rand() - 0.5) * 2.6
          let [x, y] = P(u, v, g)
          y += Math.pow(rand(), 3) * (rand() - 0.5) * 145
          ctx.beginPath()
          ctx.arc(x, y, 0.3 + 0.97 * rand(), 0, 2 * Math.PI)
          ctx.fillStyle = rand() > 0.5 ? '#9875ff' : '#fff'
          ctx.globalAlpha = (1 - smooth(u * 1.36)) * (0.18 + 0.64 * rand())
          ctx.fill()
        }
        for (let i = 0; i < 5; i++) {
          const path = []
          for (let j = 0; j < 160; j++) {
            const [x, y] = P((j / 160) * 0.8, i / 2 - 1, g)
            path.push([side ? w - x : x, y])
          }
          hotspots.push({ path, offset: rand(), speed: 0.000055 + rand() * 0.000056 })
        }
      }
      for (let k = 0; k < 52; k++) {
        const x = reach * rand() * 0.59,
          y = h * (0.07 + rand() * 0.61)
        ctx.fillStyle = '#9166fd'
        ctx.globalAlpha = 0.02 + rand() * 0.36
        ctx.beginPath()
        ctx.arc(x, y, 0.5 + rand() * 1.35, 0, 2 * Math.PI)
        ctx.fill()
      }
      const stars = side
        ? [
            [0.11, 0.19, 5],
            [0.24, 0.58, 5],
            [0.051, 0.45, 4],
            [0.164, 0.38, 2.6],
          ]
        : [
            [0.074, 0.23, 4.5],
            [0.157, 0.57, 5],
            [0.241, 0.154, 3.8],
            [0.05, 0.49, 3.4],
          ]
      for (const [X, Y, R] of stars) {
        ctx.save()
        ctx.translate(w * X, h * Y)
        ctx.scale(R, R)
        ctx.fillStyle = '#9875ff'
        ctx.globalAlpha = 0.76
        ctx.fill(new Path2D('M0 -1.25 Q.08 -.12 1 0 Q.08 .12 0 1.25 Q-.08 .12 -1 0 Q-.08 -.12 0 -1.25'))
        ctx.restore()
      }
      ctx.restore()
    }
  }
  function animate(time) {
    frameId = 0
    if (!heroVisible || motion.matches || document.hidden) return
    light.clearRect(0, 0, w, h)
    for (const { path, offset, speed } of hotspots) {
      const progress = (offset + time * speed) % 1,
        i = Math.floor(progress * 159)
      light.globalAlpha = Math.sin(Math.PI * progress) * 0.8
      light.lineWidth = 1.35
      light.beginPath()
      light.moveTo(...path[Math.max(0, i - 2)])
      light.lineTo(...path[i])
      light.strokeStyle = '#a889ff'
      light.stroke()
      light.beginPath()
      light.arc(...path[i], 1.9, 0, Math.PI * 2)
      light.fillStyle = 'white'
      light.fill()
    }
    frameId = requestAnimationFrame(animate)
  }
  function refresh() {
    if (!frameId) frameId = requestAnimationFrame(animate)
  }
  function loadFrames() {
    if (sprites.length) return
    parts.forEach((_, i) => {
      const im = new Image()
      im.src = 'motion/sequence-' + i + '.webp'
      sprites.push(im)
    })
    Promise.all(sprites.map((x) => x.decode()))
      .then(() => {
        readied = true
        positionStory()
      })
      .catch(() => {})
  }
  const streams = document.querySelector('.diagram .stream')
  streams.setAttribute('stroke', '#7246fa')
  function positionStory() {
    const box = story.getBoundingClientRect()
    const p = motion.matches
      ? handStep / 2
      : clamp(-box.top / (box.height - story.firstElementChild.offsetHeight || 1))
    const step = p < 0.255 ? 0 : p < 0.755 ? 1 : 2
    steps.forEach((b, i) => b.setAttribute('aria-pressed', i === step ? 'true' : 'false'))
    parts.forEach((d, i) => {
      if (!readied) return
      const t = smooth((p - 0.05 - i * 0.025) / 0.32) - smooth((p - 0.56 - i * 0.025) / 0.32)
      const f = Math.round(t * 35)
      d.style.backgroundImage = 'url(' + sprites[i].src + ')'
      d.style.backgroundSize = '600% 600%'
      d.style.backgroundPosition = (f % 6) * 20 + '% ' + Math.floor(f / 6) * 20 + '%'
    })
    streams.style.animationDirection = step === 2 ? 'reverse' : 'normal'
  }
  parts.forEach((d, i) => (d.style.backgroundImage = 'url(motion/' + i + '.webp)'))
  steps.forEach((b, i) =>
    b.addEventListener('click', () => {
      handStep = i
      if (motion.matches) {
        positionStory()
        return
      }
      const top = story.getBoundingClientRect().top + scrollY
      window.scrollTo({
        top: top + ((story.offsetHeight - story.firstElementChild.offsetHeight) * i) / 2,
        behavior: 'smooth',
      })
    }),
  )
  new ResizeObserver(ribbon).observe(canvas)
  const observer = new IntersectionObserver(([e]) => {
    heroVisible = e.isIntersecting
    refresh()
  })
  observer.observe(hero)
  new IntersectionObserver(
    ([e]) => {
      storyVisible = e.isIntersecting
      if (storyVisible) {
        loadFrames()
        positionStory()
      }
    },
    { rootMargin: '480px' },
  ).observe(story)
  addEventListener(
    'scroll',
    () => {
      if (storyVisible) positionStory()
    },
    { passive: true },
  )
  addEventListener('resize', positionStory)
  document.addEventListener('visibilitychange', refresh)
  motion.addEventListener('change', () => {
    refresh()
    positionStory()
  })
})()
