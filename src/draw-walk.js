import { FLOOR, HEIGHT, gait } from './gait'

// Rigid details from Sanika’s suit sheet. The skeleton positions each part
// independently. The canvas draws the fabric between joints in each frame.
const jacket = new Path2D(`M218 87 L267 82 L281 112 Q282 129 269 157
  Q255 179 277 207 L294 242 Q259 247 235 241 L207 244 L213 174
  Q211 158 198 143 L199 108 Z`)
const head = new Path2D(`M194 11 H322 V176 L297 176 Q284 166 284 146
  Q285 116 258 101 L253 92 L230 100 L210 118 L192 104 Z`)
const hand = new Path2D('M298 244 L318 234 L341 260 L337 284 L315 282 L303 256 Z')
const shoe = new Path2D('M920 448 L958 447 L971 492 H878 V461 L914 457 Z')
const cloth = ['#141317', '#302c30', '#252327', '#161519', '#393439']
const shade = ['#0d0c0f', '#242126', '#19181c', '#0c0c0e', '#272429']

function sample(ctx, sheet, path, x, y, w, h, row = 0) {
  ctx.save()
  ctx.clip(path)
  ctx.drawImage(sheet, x, y + row, w, h, x, y, w, h)
  ctx.restore()
}

function link(ctx, from, to, width, colors, draw) {
  ctx.save()
  const dx = to.x - from.x, dy = to.y - from.y
  ctx.translate(from.x, from.y)
  ctx.rotate(-Math.atan2(dx, dy))
  const gradient = ctx.createLinearGradient(-width, 0, width, 0)
  const stops = [0, 0.22, 0.56, 0.92, 1]
  colors.forEach((color, i) => gradient.addColorStop(stops[i], color))
  ctx.fillStyle = gradient
  draw(Math.hypot(dx, dy))
  ctx.restore()
}

function leg(ctx, sheet, { hip, knee, ankle }, near) {
  const colors = near ? cloth : shade
  ctx.save()
  ctx.translate(ankle.x, ankle.y)
  ctx.rotate(ankle.angle)
  ctx.translate(-940, -453)
  sample(ctx, sheet, shoe, 878, 444, 94, 48)
  ctx.restore()

  link(ctx, knee, ankle, 19, colors, length => {
    ctx.beginPath()
    ctx.moveTo(-17, 0)
    ctx.quadraticCurveTo(0, -27, 17, -2)
    ctx.bezierCurveTo(21, 35, 15, 58, 19, length)
    ctx.quadraticCurveTo(0, length + 5, -19, length)
    ctx.bezierCurveTo(-16, 72, -19, 36, -17, 0)
    ctx.fill()
    ctx.fillStyle = '#03020830'
    ctx.beginPath()
    ctx.moveTo(4, 11)
    ctx.lineTo(8, length - 3)
    ctx.lineTo(5, 58)
    ctx.fill()
  })
  link(ctx, hip, knee, 30, colors, length => {
    ctx.beginPath()
    ctx.moveTo(-31, 15)
    ctx.bezierCurveTo(-32, -29, 31, -29, 31, 9)
    ctx.bezierCurveTo(36, 46, 17, length - 19, 17, length + 3)
    ctx.quadraticCurveTo(3, length + 17, -16, length + 7)
    ctx.quadraticCurveTo(-21, length - 4, -24, 53)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#ffffff09'
    ctx.beginPath()
    ctx.moveTo(-19, 28)
    ctx.lineTo(-14, 51)
    ctx.lineTo(-12, length - 8)
    ctx.fill()
    ctx.fillStyle = '#08070a66'
    ctx.beginPath()
    ctx.moveTo(17, length - 6)
    ctx.lineTo(-13, length)
    ctx.lineTo(16, length - 2)
    ctx.fill()
  })
}

function arm(ctx, sheet, { shoulder, elbow, wrist, handAngle }, near) {
  const colors = near ? cloth : shade
  ctx.save()
  ctx.translate(wrist.x, wrist.y)
  ctx.rotate(handAngle + 0.435)
  ctx.translate(-309, -241)
  sample(ctx, sheet, hand, 294, 231, 48, 54, 512)
  ctx.restore()
  link(ctx, elbow, wrist, 13, colors, length => {
    ctx.fillStyle = '#f6e6dc'
    ctx.fillRect(-9, length - 5, 18, 7)
    ctx.fillStyle = ctx.createLinearGradient(-13, 0, 13, 0)
    colors.forEach((c, i) => ctx.fillStyle.addColorStop(i / 4, c))
    ctx.beginPath()
    ctx.moveTo(-12, 0)
    ctx.quadraticCurveTo(0, -23, 13, -2)
    ctx.quadraticCurveTo(14, 23, 11, length)
    ctx.lineTo(-11, length)
    ctx.quadraticCurveTo(-14, 33, -12, 0)
    ctx.fill()
  })
  link(ctx, shoulder, elbow, 16, colors, length => {
    ctx.beginPath()
    ctx.moveTo(-16, 2)
    ctx.bezierCurveTo(-16, -20, 14, -23, 16, 1)
    ctx.lineTo(13, length)
    ctx.quadraticCurveTo(11, length + 17, -12, length + 6)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#0003'
    ctx.beginPath()
    ctx.moveTo(-12, length - 8)
    ctx.lineTo(11, length)
    ctx.lineTo(-12, length - 3)
    ctx.fill()
  })
}

export function drawWalk(canvas, sheet, cycles, step, weight, facing) {
  const ctx = canvas.getContext('2d')
  const { near, far, hipY, beat } = gait(cycles, step, weight)
  const scale = canvas.height / (HEIGHT + 42)
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.setTransform(-facing * scale, 0, 0, scale, canvas.width / 2, 2 * scale)

  for (const { ankle } of [far, near]) {
    ctx.save()
    ctx.translate(ankle.x - 16, FLOOR)
    ctx.scale(1, 0.091)
    const contact = ctx.createRadialGradient(0, 0, 0, 0, 0, 84)
    contact.addColorStop(0, ankle.swing ? '#35202622' : '#35202652')
    contact.addColorStop(1, '#35202600')
    ctx.fillStyle = contact
    ctx.fillRect(-84, -84, 168, 168)
    ctx.restore()
  }
  arm(ctx, sheet, far, false)
  leg(ctx, sheet, far, false)
  leg(ctx, sheet, near, true)
  ctx.save()
  ctx.translate(0, hipY)
  ctx.rotate(weight * (0.026 + 0.012 * Math.sin(beat)))
  ctx.translate(-246, -212)
  sample(ctx, sheet, jacket, 192, 80, 112, 174, 512)
  ctx.translate(244, 95)
  ctx.rotate(-weight * (0.022 + 0.022 * Math.sin(beat - 0.6)))
  ctx.translate(-244, -95 + weight * Math.cos(2 * beat))
  sample(ctx, sheet, head, 190, 8, 134, 170, 512)
  ctx.restore()
  arm(ctx, sheet, near, true)
}

