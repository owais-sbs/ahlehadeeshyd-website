// Draws the membership ID card on a canvas and returns it as a PNG.
// Size is a standard ID card (85.6 × 54 mm) at ~300 dpi. No extra packages needed.

import { DEMO_MODE, type Membership } from '@/data/membership'
import { formatDate } from '@/lib/format'
import { SITE } from '@/data/seo'
import { HIJAB_AVATAR_SHAPES } from './HijabAvatar'

export const CARD_WIDTH = 1012
export const CARD_HEIGHT = 638

const FONT = 'Arial, "Noto Nastaliq Urdu", "Noto Sans Arabic", sans-serif'
const GREEN_DARK = '#004d40'
const GREEN = '#00695c'

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Could not load ${src}`))
    img.src = src
  })
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/** Shortens text with "…" so it fits in maxWidth. */
function fit(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  if (ctx.measureText(text).width <= maxWidth) return text
  let t = text
  while (t.length > 1 && ctx.measureText(t + '…').width > maxWidth) t = t.slice(0, -1)
  return t + '…'
}

/** Draws an image to fill the box, cropping the overflow (like CSS object-fit: cover). */
function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / img.width, h / img.height)
  const sw = w / scale
  const sh = h / scale
  const sx = (img.width - sw) / 2
  const sy = (img.height - sh) / 4 // keep faces near the top in view
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h)
}

function field(ctx: CanvasRenderingContext2D, label: string, value: string, x: number, y: number, maxWidth: number) {
  ctx.textAlign = 'left'
  ctx.fillStyle = '#6b7280'
  ctx.font = `20px ${FONT}`
  ctx.fillText(label.toUpperCase(), x, y)
  ctx.fillStyle = '#111827'
  ctx.font = `bold 30px ${FONT}`
  ctx.fillText(fit(ctx, value, maxWidth), x, y + 36)
}

export async function renderIdCard(membership: Membership): Promise<string> {
  const { application: app } = membership
  const canvas = document.createElement('canvas')
  canvas.width = CARD_WIDTH
  canvas.height = CARD_HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not supported in this browser')

  const [logo, photo] = await Promise.all([
    loadImage(SITE.logo).catch(() => null),
    app.gender === 'Male' && app.photo ? loadImage(app.photo).catch(() => null) : Promise.resolve(null),
  ])

  // Card background
  roundRect(ctx, 0, 0, CARD_WIDTH, CARD_HEIGHT, 32)
  ctx.save()
  ctx.clip()
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

  // Header band
  const header = ctx.createLinearGradient(0, 0, CARD_WIDTH, 0)
  header.addColorStop(0, GREEN_DARK)
  header.addColorStop(1, GREEN)
  ctx.fillStyle = header
  ctx.fillRect(0, 0, CARD_WIDTH, 150)

  if (logo) {
    ctx.fillStyle = '#ffffff'
    roundRect(ctx, 24, 18, 114, 114, 16)
    ctx.fill()
    const s = Math.min(100 / logo.width, 100 / logo.height)
    ctx.drawImage(logo, 81 - (logo.width * s) / 2, 75 - (logo.height * s) / 2, logo.width * s, logo.height * s)
  }

  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'left'
  ctx.font = `bold 40px ${FONT}`
  ctx.fillText('JAMIAT AHLE HADEES', 160, 70)
  ctx.font = `26px ${FONT}`
  ctx.fillText('Hyderabad & Secunderabad', 160, 110)
  ctx.textAlign = 'right'
  ctx.font = `bold 24px ${FONT}`
  ctx.fillText('MEMBERSHIP CARD', CARD_WIDTH - 32, 70)

  // Photo or hijab icon
  const px = 40, py = 182, pw = 230, ph = 296
  ctx.save()
  roundRect(ctx, px, py, pw, ph, 16)
  ctx.clip()
  if (photo) {
    drawCover(ctx, photo, px, py, pw, ph)
  } else {
    ctx.fillStyle = '#E8F5E9'
    ctx.fillRect(px, py, pw, ph)
    // Draw the 100×100 avatar centred in the box
    const size = pw
    ctx.translate(px, py + (ph - size) / 2)
    ctx.scale(size / 100, size / 100)
    for (const shape of HIJAB_AVATAR_SHAPES) {
      ctx.fillStyle = shape.fill
      ctx.fill(new Path2D(shape.d))
    }
  }
  ctx.restore()
  ctx.strokeStyle = '#c8e6c9'
  ctx.lineWidth = 4
  roundRect(ctx, px, py, pw, ph, 16)
  ctx.stroke()

  // Details
  const fx = 310
  const fw = CARD_WIDTH - fx - 40
  const relation = app.gender === 'Female' ? 'D/o' : 'S/o'
  field(ctx, 'Name', app.name, fx, 200, fw)
  field(ctx, relation, app.fatherName, fx, 280, fw)
  field(ctx, 'Musalli of Masjid', app.masjid, fx, 360, fw)
  field(ctx, 'Membership ID', membership.id, fx, 440, fw / 2 - 10)
  field(ctx, 'Valid Till', formatDate(membership.validUntil), fx + fw / 2 + 10, 440, fw / 2 - 10)

  // Footer band
  ctx.fillStyle = '#E8F5E9'
  ctx.fillRect(0, 548, CARD_WIDTH, CARD_HEIGHT - 548)
  ctx.fillStyle = GREEN_DARK
  ctx.textAlign = 'left'
  ctx.font = `22px ${FONT}`
  ctx.fillText(
    `${membership.plan.label} member  ·  Paid on ${formatDate(membership.paidOn)}`,
    40,
    600
  )
  ctx.textAlign = 'right'
  ctx.fillText('ahlehadeeshyd.com', CARD_WIDTH - 40, 600)

  // Demo watermark
  if (DEMO_MODE) {
    ctx.save()
    ctx.translate(CARD_WIDTH / 2, CARD_HEIGHT / 2)
    ctx.rotate(-0.35)
    ctx.textAlign = 'center'
    ctx.fillStyle = 'rgba(220, 38, 38, 0.16)'
    ctx.font = `bold 150px ${FONT}`
    ctx.fillText('DEMO', 0, 50)
    ctx.restore()
  }

  ctx.restore()
  return canvas.toDataURL('image/png')
}

export function downloadPng(dataUrl: string, fileName: string) {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
}

/** Opens the card at real size in a print window; "Save as PDF" gives a PDF. */
export function printCard(dataUrl: string, title: string) {
  const win = window.open('', '_blank')
  if (!win) return false
  win.document.write(`<!DOCTYPE html><html><head><title>${title}</title>
<style>@page{size:auto;margin:15mm}body{margin:0;display:flex;justify-content:center}
img{width:85.6mm;height:54mm;border:0.2mm solid #ccc;border-radius:3mm}</style></head>
<body><img src="${dataUrl}" alt="${title}" onload="setTimeout(function(){window.print()},200)"></body></html>`)
  win.document.close()
  return true
}
