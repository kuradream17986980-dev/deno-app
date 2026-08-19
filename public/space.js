const canvas = document.querySelector("#stars")
const ctx = canvas.getContext("2d")

let width = 0
let height = 0
let dpr = Math.min(window.devicePixelRatio || 1, 2)

const LAYERS = [
  { count: 140, size: [0.4, 1.1], speed: 0.15, parallax: 0.02, twinkle: [1.5, 3.5] },
  { count: 110, size: [0.8, 1.8], speed: 0.3, parallax: 0.05, twinkle: [2, 4.5] },
  { count: 70, size: [1.3, 2.6], speed: 0.55, parallax: 0.09, twinkle: [1.5, 3] },
]

let stars = []
let shootingStars = []
let pointer = { x: 0, y: 0 }
let nextShootAt = 0

function resize() {
  width = window.innerWidth
  height = window.innerHeight
  canvas.width = width * dpr
  canvas.height = height * dpr
  canvas.style.width = width + "px"
  canvas.style.height = height + "px"
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function makeStars() {
  stars = []
  for (const layer of LAYERS) {
    for (let i = 0; i < layer.count; i++) {
      const [minSize, maxSize] = layer.size
      const [minT, maxT] = layer.twinkle
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: minSize + Math.random() * (maxSize - minSize),
        baseAlpha: 0.5 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: (Math.PI * 2) / ((minT + Math.random() * (maxT - minT)) * 1000),
        drift: layer.speed * (0.5 + Math.random() * 0.5),
        parallax: layer.parallax,
        hue: Math.random() < 0.12 ? (Math.random() < 0.5 ? "#bcd7ff" : "#ffe3c2") : null,
      })
    }
  }
}

function spawnShootingStar() {
  const fromLeft = Math.random() < 0.5
  const startX = fromLeft ? -20 : width + 20
  const startY = Math.random() * height * 0.6
  const angle = fromLeft ? (Math.PI / 8 + Math.random() * 0.2) : Math.PI - (Math.PI / 8 + Math.random() * 0.2)
  const speed = 9 + Math.random() * 6
  shootingStars.push({
    x: startX,
    y: startY,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    life: 0,
    maxLife: 60 + Math.random() * 20,
    len: 90 + Math.random() * 60,
  })
}

function drawStars(time) {
  for (const s of stars) {
    const twinkle = 0.5 + 0.5 * Math.sin(time * s.twinkleSpeed + s.phase)
    const alpha = s.baseAlpha * (0.35 + 0.65 * twinkle)

    const px = s.x + (pointer.x - width / 2) * s.parallax
    const py = s.y + (pointer.y - height / 2) * s.parallax + (time * 0.001 * s.drift) % (height + 20)
    const wrappedY = ((py % height) + height) % height

    ctx.beginPath()
    ctx.fillStyle = s.hue || "#f5f7ff"
    ctx.globalAlpha = alpha
    ctx.arc(px, wrappedY, s.r, 0, Math.PI * 2)
    ctx.fill()

    if (s.r > 1.6) {
      ctx.globalAlpha = alpha * 0.35
      ctx.beginPath()
      ctx.arc(px, wrappedY, s.r * 2.4, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1
}

function drawShootingStars() {
  shootingStars = shootingStars.filter((star) => star.life < star.maxLife)
  for (const star of shootingStars) {
    star.x += star.vx
    star.y += star.vy
    star.life += 1

    const progress = star.life / star.maxLife
    const fade = progress < 0.15 ? progress / 0.15 : 1 - (progress - 0.15) / 0.85
    const tailX = star.x - star.vx * (star.len / 12)
    const tailY = star.y - star.vy * (star.len / 12)

    const gradient = ctx.createLinearGradient(star.x, star.y, tailX, tailY)
    gradient.addColorStop(0, `rgba(255,255,255,${0.95 * fade})`)
    gradient.addColorStop(0.4, `rgba(190,215,255,${0.5 * fade})`)
    gradient.addColorStop(1, "rgba(190,215,255,0)")

    ctx.strokeStyle = gradient
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(star.x, star.y)
    ctx.lineTo(tailX, tailY)
    ctx.stroke()

    ctx.beginPath()
    ctx.fillStyle = `rgba(255,255,255,${fade})`
    ctx.arc(star.x, star.y, 1.4, 0, Math.PI * 2)
    ctx.fill()
  }
}

function tick(time) {
  ctx.clearRect(0, 0, width, height)
  drawStars(time)
  drawShootingStars()

  if (time > nextShootAt) {
    spawnShootingStar()
    nextShootAt = time + 2200 + Math.random() * 4000
  }

  requestAnimationFrame(tick)
}

window.addEventListener("resize", () => {
  resize()
  makeStars()
})

window.addEventListener("pointermove", (e) => {
  pointer.x = e.clientX
  pointer.y = e.clientY
})

resize()
makeStars()
requestAnimationFrame(tick)
