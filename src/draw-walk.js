import { FLOOR, HEIGHT, gait } from './gait'

// Rigid details from Sanika’s suit sheet. The skeleton positions each part
// independently. The canvas draws the fabric between joints in each frame.
const jacket = new Path2D(`M274 124 L320 113 L372 192 L365 257 L354 300
  L375 380 L245 391 L238 376 L251 314 L218 234 L241 170 Z`)
const head = new Path2D(`M236 4 H417 V302 L362 295 L338 181 L303 138
  L274 159 L231 122 Z`)
const hand = new Path2D('M381 389 L412 372 L457 402 L446 449 L414 448 Z')
const shoe = new Path2D('M78 603 L139 610 L186 636 L191 684 H64 V620 Z')
const cloth = ['#141317', '#302c30', '#252327', '#161519', '#393439']
const shade = ['#0d0c0f', '#242126', '#19181c', '#0c0c0e', '#272429']

function sample(ctx, sheet, path, x, y, w, h) {
  ctx.save()
  ctx.clip(path)
  ctx.drawImage(sheet, x, y, w, h, x, y, w, h)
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
  ctx.scale(0.70, 0.70)
  ctx.translate(-162, -632)
  sample(ctx, sheet, shoe, 64, 599, 131, 85)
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
  ctx.rotate(handAngle + 0.57)
  ctx.scale(0.67, 0.67)
  ctx.translate(-398, -380)
  sample(ctx, sheet, hand, 380, 370, 79, 81)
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
  ctx.scale(0.70, 0.70)
  ctx.translate(-300, -301)
  sample(ctx, sheet, jacket, 218, 112, 162, 284)
  ctx.translate(294, 131)
  ctx.rotate(-weight * (0.022 + 0.022 * Math.sin(beat - 0.6)))
  ctx.translate(-294, -131 + weight * Math.cos(2 * beat))
  sample(ctx, sheet, head, 230, 4, 187, 300)
  ctx.restore()
  arm(ctx, sheet, near, true)
}
