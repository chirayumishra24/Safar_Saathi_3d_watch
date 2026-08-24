import * as THREE from 'three'

/**
 * Procedurally generated textures.
 *
 * Every map here is drawn into a canvas at runtime rather than shipped as an
 * image, which keeps the simulator free of binary assets and lets it run with
 * the network switched off — while still giving the metal, the silicone and
 * the Jaipur backdrop the surface detail that makes them read as real.
 */

/** Deterministic PRNG so the scene looks identical on every machine. */
const mulberry32 = (seed: number) => {
  let state = seed
  return () => {
    state |= 0
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const makeCanvas = (w: number, h: number) => {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return { canvas, ctx: canvas.getContext('2d') as CanvasRenderingContext2D }
}

const finish = (canvas: HTMLCanvasElement, repeat: [number, number] = [1, 1]) => {
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(repeat[0], repeat[1])
  texture.anisotropy = 4
  return texture
}

/* ------------------------------------------------------------------ */
/* Brushed metal — fine satin grain for the black anodised case        */
/* ------------------------------------------------------------------ */

export const brushedMetalRoughness = (): THREE.CanvasTexture => {
  const { canvas, ctx } = makeCanvas(512, 512)
  const rand = mulberry32(2026)

  ctx.fillStyle = '#8a8a8a'
  ctx.fillRect(0, 0, 512, 512)

  // Fine vertical streaks of varying brightness read as a satin brush.
  for (let i = 0; i < 2600; i += 1) {
    const x = rand() * 512
    const width = 0.5 + rand() * 1.8
    const shade = 110 + Math.floor(rand() * 96)
    const alpha = 0.05 + rand() * 0.15
    ctx.strokeStyle = `rgba(${shade},${shade},${shade},${alpha})`
    ctx.lineWidth = width
    ctx.beginPath()
    const yStart = rand() * 512
    ctx.moveTo(x, yStart - 180 - rand() * 260)
    ctx.lineTo(x + (rand() - 0.5) * 3, yStart + 180 + rand() * 260)
    ctx.stroke()
  }

  // Broad tonal drift so the grain is not perfectly uniform.
  for (let i = 0; i < 22; i += 1) {
    const gradient = ctx.createLinearGradient(rand() * 512, 0, rand() * 512, 512)
    gradient.addColorStop(0, 'rgba(255,255,255,0.03)')
    gradient.addColorStop(1, 'rgba(0,0,0,0.04)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 512, 512)
  }

  return finish(canvas, [2, 2])
}

/* ------------------------------------------------------------------ */
/* Silicone — matte speckle for the strap                              */
/* ------------------------------------------------------------------ */

export const siliconeRoughness = (): THREE.CanvasTexture => {
  const { canvas, ctx } = makeCanvas(256, 256)
  const rand = mulberry32(77)

  ctx.fillStyle = '#cfcfcf'
  ctx.fillRect(0, 0, 256, 256)

  for (let i = 0; i < 14000; i += 1) {
    const shade = 172 + Math.floor(rand() * 78)
    ctx.fillStyle = `rgba(${shade},${shade},${shade},0.5)`
    ctx.fillRect(rand() * 256, rand() * 256, 1.4, 1.4)
  }

  return finish(canvas, [3, 3])
}

/* ------------------------------------------------------------------ */
/* Daylight sky                                                        */
/* ------------------------------------------------------------------ */

export const daylightSky = (): THREE.CanvasTexture => {
  const W = 1024
  const H = 1024
  const { canvas, ctx } = makeCanvas(W, H)

  // Zenith to horizon: deep Rajasthan blue washing out into dusty haze.
  const sky = ctx.createLinearGradient(0, 0, 0, H)
  sky.addColorStop(0, '#3E7DBE')
  sky.addColorStop(0.34, '#79AEDA')
  sky.addColorStop(0.62, '#BBD5E6')
  sky.addColorStop(0.8, '#E4D8C6')
  sky.addColorStop(1, '#D9C4A8')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, W, H)

  // High sun, upper left, with a wide warm bloom.
  const sun = ctx.createRadialGradient(250, 190, 10, 250, 190, 420)
  sun.addColorStop(0, 'rgba(255,250,232,0.95)')
  sun.addColorStop(0.12, 'rgba(255,238,196,0.55)')
  sun.addColorStop(0.45, 'rgba(255,229,186,0.16)')
  sun.addColorStop(1, 'rgba(255,229,186,0)')
  ctx.fillStyle = sun
  ctx.fillRect(0, 0, W, H)

  // Thin cloud banding, kept very soft so it never pulls focus.
  const rand = mulberry32(414)
  ctx.save()
  ctx.filter = 'blur(18px)'
  for (let i = 0; i < 14; i += 1) {
    const y = 120 + rand() * 420
    const w = 180 + rand() * 420
    const h = 22 + rand() * 34
    ctx.fillStyle = `rgba(255,255,255,${0.1 + rand() * 0.16})`
    ctx.beginPath()
    ctx.ellipse(rand() * W, y, w / 2, h / 2, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/* ------------------------------------------------------------------ */
/* Hawa Mahal facade                                                   */
/* ------------------------------------------------------------------ */

/**
 * The Palace of Winds, drawn as a five-storey honeycomb of jharokha windows.
 * Deliberately soft: it is the setting, not the subject, so it gets blurred
 * back and hazed before it ever reaches the screen.
 */
export const hawaMahalFacade = (): THREE.CanvasTexture => {
  const W = 2048
  const H = 1152
  const { canvas, ctx } = makeCanvas(W, H)
  const rand = mulberry32(1799)

  const SANDSTONE = '#C25A42'
  const SANDSTONE_LIT = '#DC7C5C'
  const SANDSTONE_DARK = '#8E3A28'
  const LIME = '#F0DFCF'
  const OPENING = '#5A2318'

  const groundY = 1080
  const centreX = W / 2

  /** A cusped arch window with a lime surround and a small dome. */
  const jharokha = (x: number, y: number, w: number, h: number) => {
    // lime surround
    ctx.fillStyle = LIME
    ctx.fillRect(x - w * 0.09, y - h * 0.08, w * 1.18, h * 1.1)

    // recessed opening
    ctx.fillStyle = OPENING
    ctx.beginPath()
    ctx.moveTo(x, y + h)
    ctx.lineTo(x, y + w * 0.45)
    ctx.quadraticCurveTo(x, y, x + w / 2, y)
    ctx.quadraticCurveTo(x + w, y, x + w, y + w * 0.45)
    ctx.lineTo(x + w, y + h)
    ctx.closePath()
    ctx.fill()

    // lattice suggestion: two mullions
    ctx.strokeStyle = 'rgba(240,223,207,0.55)'
    ctx.lineWidth = Math.max(1, w * 0.05)
    ctx.beginPath()
    ctx.moveTo(x + w / 3, y + w * 0.3)
    ctx.lineTo(x + w / 3, y + h)
    ctx.moveTo(x + (2 * w) / 3, y + w * 0.3)
    ctx.lineTo(x + (2 * w) / 3, y + h)
    ctx.stroke()

    // little dome cap
    ctx.fillStyle = SANDSTONE_LIT
    ctx.beginPath()
    ctx.arc(x + w / 2, y - h * 0.08, w * 0.46, Math.PI, 0)
    ctx.fill()
    ctx.fillStyle = LIME
    ctx.fillRect(x - w * 0.09, y - h * 0.13, w * 1.18, h * 0.055)
  }

  /** One storey: a sandstone band filled with a row of jharokhas. */
  const tier = (yTop: number, height: number, halfWidth: number, bays: number) => {
    const x0 = centreX - halfWidth
    const x1 = centreX + halfWidth

    // wall, lit from the left
    const wall = ctx.createLinearGradient(x0, 0, x1, 0)
    wall.addColorStop(0, SANDSTONE_LIT)
    wall.addColorStop(0.45, SANDSTONE)
    wall.addColorStop(1, SANDSTONE_DARK)
    ctx.fillStyle = wall
    ctx.fillRect(x0, yTop, x1 - x0, height)

    // string course top and bottom
    ctx.fillStyle = LIME
    ctx.fillRect(x0 - 8, yTop, x1 - x0 + 16, 9)
    ctx.fillRect(x0 - 8, yTop + height - 11, x1 - x0 + 16, 11)

    // windows
    const bayW = (x1 - x0) / bays
    const winW = bayW * 0.58
    const winH = height * 0.56
    const winY = yTop + height * 0.26
    for (let i = 0; i < bays; i += 1) {
      jharokha(x0 + i * bayW + (bayW - winW) / 2, winY, winW, winH)
    }
  }

  /** Rooftop kiosk. */
  const chhatri = (x: number, y: number, r: number) => {
    ctx.fillStyle = SANDSTONE_LIT
    // four slim columns
    for (const dx of [-r * 0.8, -r * 0.28, r * 0.28, r * 0.8]) {
      ctx.fillRect(x + dx - r * 0.07, y - r * 0.95, r * 0.14, r * 0.95)
    }
    ctx.fillStyle = LIME
    ctx.fillRect(x - r * 1.05, y - r * 1.12, r * 2.1, r * 0.2)
    // dome
    ctx.fillStyle = SANDSTONE
    ctx.beginPath()
    ctx.arc(x, y - r * 1.12, r * 0.82, Math.PI, 0)
    ctx.fill()
    // finial
    ctx.fillStyle = SANDSTONE_LIT
    ctx.beginPath()
    ctx.moveTo(x, y - r * 2.35)
    ctx.lineTo(x - r * 0.12, y - r * 1.94)
    ctx.lineTo(x + r * 0.12, y - r * 1.94)
    ctx.closePath()
    ctx.fill()
  }

  /* --- plinth and ground-floor arcade --- */
  const plinthTop = groundY - 250
  const plinthGrad = ctx.createLinearGradient(0, plinthTop, 0, groundY)
  plinthGrad.addColorStop(0, SANDSTONE)
  plinthGrad.addColorStop(1, SANDSTONE_DARK)
  ctx.fillStyle = plinthGrad
  ctx.fillRect(centreX - 780, plinthTop, 1560, 250)

  for (let i = 0; i < 9; i += 1) {
    const bw = 1560 / 9
    const ax = centreX - 780 + i * bw + bw * 0.2
    const aw = bw * 0.6
    const ah = 165
    const ay = groundY - ah
    ctx.fillStyle = OPENING
    ctx.beginPath()
    ctx.moveTo(ax, groundY)
    ctx.lineTo(ax, ay + aw * 0.5)
    ctx.quadraticCurveTo(ax, ay, ax + aw / 2, ay)
    ctx.quadraticCurveTo(ax + aw, ay, ax + aw, ay + aw * 0.5)
    ctx.lineTo(ax + aw, groundY)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = LIME
    ctx.lineWidth = 5
    ctx.stroke()
  }

  /* --- the five receding storeys --- */
  const tiers = [
    { h: 168, half: 740, bays: 13 },
    { h: 156, half: 690, bays: 12 },
    { h: 146, half: 610, bays: 11 },
    { h: 134, half: 505, bays: 9 },
    { h: 122, half: 380, bays: 7 },
  ]

  let y = plinthTop
  for (const t of tiers) {
    y -= t.h
    tier(y, t.h, t.half, t.bays)
  }

  /* --- crowning chhatris, tallest at the centre --- */
  const crownY = y
  chhatri(centreX, crownY, 46)
  for (const dx of [-190, 190]) chhatri(centreX + dx, crownY + 16, 36)
  for (const dx of [-330, 330]) chhatri(centreX + dx, crownY + 34, 30)

  // chhatris along the lower tier shoulders
  for (const dx of [-560, -450, 450, 560]) {
    chhatri(centreX + dx, plinthTop - tiers[0].h - tiers[1].h - tiers[2].h + 10, 26)
  }

  /* --- weathering: subtle vertical staining down the facade --- */
  ctx.save()
  ctx.globalAlpha = 0.08
  ctx.fillStyle = SANDSTONE_DARK
  for (let i = 0; i < 90; i += 1) {
    const x = centreX - 780 + rand() * 1560
    ctx.fillRect(x, groundY - 900 + rand() * 300, 2 + rand() * 7, 300 + rand() * 500)
  }
  ctx.restore()

  ctx.fillStyle = OPENING
  ctx.fillRect(centreX - 790, groundY, 1580, H - groundY)

  /* --- soften: it is scenery, and a crisp facade would fight the watch --- */
  const soft = makeCanvas(W, H)
  soft.ctx.filter = 'blur(3.5px)'
  soft.ctx.drawImage(canvas, 0, 0)
  // aerial haze, heavier towards the base
  const haze = soft.ctx.createLinearGradient(0, 0, 0, H)
  haze.addColorStop(0, 'rgba(214,198,176,0.20)')
  haze.addColorStop(1, 'rgba(214,198,176,0.42)')
  soft.ctx.globalCompositeOperation = 'source-atop'
  soft.ctx.fillStyle = haze
  soft.ctx.fillRect(0, 0, W, H)

  const texture = new THREE.CanvasTexture(soft.canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/* ------------------------------------------------------------------ */
/* Sunlit plaza underfoot                                              */
/* ------------------------------------------------------------------ */

export const plazaTexture = (): THREE.CanvasTexture => {
  const S = 1024
  const { canvas, ctx } = makeCanvas(S, S)
  const rand = mulberry32(505)

  ctx.fillStyle = '#B9A288'
  ctx.fillRect(0, 0, S, S)

  // paving slabs
  const cell = 128
  for (let y = 0; y < S; y += cell) {
    const offset = (y / cell) % 2 === 0 ? 0 : cell / 2
    for (let x = -cell; x < S; x += cell) {
      const shade = 168 + Math.floor(rand() * 34)
      ctx.fillStyle = `rgb(${shade},${shade - 16},${shade - 38})`
      ctx.fillRect(x + offset + 2, y + 2, cell - 4, cell - 4)
    }
  }

  // dust and grit
  ctx.globalAlpha = 0.16
  for (let i = 0; i < 9000; i += 1) {
    const shade = 120 + Math.floor(rand() * 110)
    ctx.fillStyle = `rgb(${shade},${shade - 12},${shade - 28})`
    ctx.fillRect(rand() * S, rand() * S, 2, 2)
  }
  ctx.globalAlpha = 1

  return finish(canvas, [7, 7])
}
