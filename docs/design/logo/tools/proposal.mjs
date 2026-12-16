/* eslint-disable */
// Proposal sheet v4: three softened versions of the orange / pink / violet palette ("三板"),
// each from a real page screenshot of a preview server running that palette.
// Usage: node proposal.mjs   (expects SOFT_1.png, SOFT_2.png, SOFT_3.png screenshots copied into the artifacts dir)
import fs from 'node:fs'
import { DEFAULT_VARIANT, lockup, markInner, PALETTES, RATIO, VIEW } from './build.mjs'
import { sharp, warmBlack, white } from './lib.mjs'

const A = 'C:/Users/wl_co/.zcode/cli/artifacts/sess_e9f82225-2df7-429a-b7b7-643e7adb2ed1'
const boards = [
	{ n: 1, title: '板 1　杏橙 · 珊瑚 · 薰衣草', variant: 'legacy-apricot', lead: '整体提亮、降饱和，三版里最轻柔的一版。', trade: '白底上对比最弱，远看偏淡。', shot: `${A}/SOFT_1.png`, mobile: `${A}/SOFT_1_M.png` },
	{ n: 2, title: '板 2　陶土 · 藕粉 · 灰紫', variant: 'legacy-terracotta', lead: '饱和度压得最低，偏沉稳、耐看。', trade: '三版里最"灰"，活泼感最少。', shot: `${A}/SOFT_2.png`, mobile: `${A}/SOFT_2_M.png` },
	{ n: 3, title: '板 3　晚霞：琥珀 · 珊瑚红 · 长春花蓝', variant: 'legacy-dusk', lead: '紫的一端偏蓝，像黄昏的天空；橙色和站点的金色按钮最接近。', trade: '蓝紫色和旧标志的紫差别最大。', shot: `${A}/SOFT_3.png`, mobile: `${A}/SOFT_3_M.png` },
]
for (const b of boards) for (const p of [b.shot, b.mobile]) if (!fs.existsSync(p)) throw new Error(`missing screenshot ${p}`)

const toUri = (buf, mime = 'image/png') => `data:${mime};base64,${buf.toString('base64')}`
const fileUri = (file, mime) => toUri(fs.readFileSync(file), mime)
async function crop(file, left, top, width, height, outWidth = width, mime = 'image/png') {
	const meta = await sharp(file).metadata()
	const box = { left: Math.round(left), top: Math.round(top), width: Math.round(Math.min(width, meta.width - left)), height: Math.round(Math.min(height, meta.height - top)) }
	return toUri(await sharp(file).extract(box).resize({ width: Math.round(outWidth) }).png({ compressionLevel: 6 }).toBuffer(), mime)
}
const ratio = (w, rw, rh) => Math.round(w * rh / rw)
const markAt = (variant, h, { dark = false } = {}) => `<svg x="0" y="0" width="${(h * RATIO).toFixed(1)}" height="${h}" viewBox="${VIEW}">${markInner(variant, { dark })}</svg>`

const W = 1600
const Pd = 64
const CW = W - Pd * 2
const label = (x, y, text, size = 22, color = '#191919') => `<text x="${x}" y="${y}" font-family="Microsoft YaHei, Segoe UI" font-size="${size}" font-weight="600" fill="${color}">${text}</text>`
const note = (x, y, text, size = 17, color = '#57534E') => `<text x="${x}" y="${y}" font-family="Microsoft YaHei, Segoe UI" font-size="${size}" fill="${color}">${text}</text>`
const pic = (x, y, w, h, src) => `<image x="${x}" y="${y}" width="${w}" height="${h}" href="${src}"/>`
const card = (y, h, fill = white) => `<rect x="${Pd}" y="${y}" width="${CW}" height="${h}" rx="14" fill="${fill}"/>`

let b = `<rect width="100%" height="100%" fill="#F4F4F5"/>`
let y = Pd
b += label(Pd, y + 30, 'iswink 标识：橙粉紫色系，三版更柔和的配色', 34)
b += note(Pd, y + 66, '2026-12-16　色系按你的意见定为旧标志的橙、粉、紫。图形不变（手写的线路 w），只把颜色往柔和调，出了三版。每一版上面的截图都是页面的实际效果。')
y += 108

// reference row: the version now on the site
{
	const h = 150
	b += card(y, h)
	b += label(Pd + 30, y + 34, '对照：昨天换上去的那一版（你觉得还要再柔和）', 18)
	b += `<g transform="translate(${Pd + 30} ${y + 56})"><rect width="330" height="72" fill="#F1F1F1"/>${markAt('legacy', 56).replace('<svg x="0" y="0"', '<svg x="24" y="8"')}</g>`
	const p = PALETTES.legacy.light
	p.stops.forEach((s, i) => {
		b += `<rect x="${Pd + 420 + i * 110}" y="${y + 52}" width="92" height="56" rx="8" fill="${s[1]}"/><text x="${Pd + 420 + i * 110}" y="${y + 128}" font-family="Segoe UI" font-size="14" fill="#57534E">${s[1]}</text>`
	})
	b += note(Pd + 800, y + 86, '这一版的紫比较饱和（#6E5BB8），粉也偏艳（#D0617F），是"不够柔和"的主要来源。')
	y += h + 30
}

for (const bd of boards) {
	b += label(Pd, y + 8, bd.title)
	y += 30
	const h = 880
	b += card(y, h)
	const pal = PALETTES[bd.variant].light
	// swatches
	const sw = [...pal.stops, [1, pal.dot]]
	const names = ['橙', '粉', '紫', '终点圆点']
	sw.forEach((s, i) => {
		b += `<rect x="${Pd + 30 + i * 118}" y="${y + 26}" width="100" height="54" rx="8" fill="${s[1]}"/>`
		b += `<text x="${Pd + 30 + i * 118}" y="${y + 100}" font-family="Segoe UI" font-size="14" fill="#57534E">${s[1]}</text>`
		b += `<text x="${Pd + 30 + i * 118}" y="${y + 120}" font-family="Microsoft YaHei, Segoe UI" font-size="13" fill="#898989">${names[i]}</text>`
	})
	b += note(Pd + 540, y + 52, bd.lead)
	b += note(Pd + 540, y + 84, `要留意的地方：${bd.trade}`)
	b += note(Pd + 540, y + 116, '预览地址：见文末的端口对照', 15, '#898989')
	// large mark on light and dark
	b += `<g transform="translate(${Pd + 30} ${y + 150})">${markAt(bd.variant, 210)}</g>`
	b += `<rect x="${Pd + 340}" y="${y + 150}" width="300" height="190" fill="${warmBlack}"/><g transform="translate(${Pd + 353} ${y + 140})">${markAt(bd.variant, 210, { dark: true })}</g>`
	// real header strip at 1:1 (cropped to 760 px) and a 2x zoom of its left end
	b += pic(Pd + 660, y + 140, 760, 48, await crop(bd.shot, 0, 0, 760, 48))
	b += note(Pd + 660, y + 208, '页面截图：导航栏实际大小', 14, '#898989')
	b += pic(Pd + 660, y + 226, 360, 79, await crop(bd.shot, 0, 0, 180, 48, 360))
	b += note(Pd + 1040, y + 262, '左上角放大 2 倍', 14, '#898989')
	// real pages: desktop hero and mobile
	b += pic(Pd + 660, y + 334, 760, 391, await crop(bd.shot, 0, 0, 1280, 660, 760))
	b += pic(Pd + 30, y + 372, 290, 417, await crop(bd.mobile, 0, 0, 390, 560, 290))
	b += note(Pd + 30, y + 812, '手机端（页面截图）', 14, '#898989')
	// lockup + tiles drawn from the same palette (the preview ports for boards 1 / 2 serve board 3's static icon files)
	const lk = lockup(bd.variant)
	const lkH = 62
	const lkW = Math.round(lk.width * lkH / lk.height)
	b += `<rect x="${Pd + 360}" y="${y + 372}" width="270" height="120" fill="#F1F1F1"/><svg x="${Pd + 360 + Math.round((270 - lkW) / 2)}" y="${y + 372 + 29}" width="${lkW}" height="${lkH}" viewBox="0 0 ${lk.width.toFixed(1)} ${lk.height}">${lk.svg.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`
	b += note(Pd + 360, y + 516, '带小号名字的完整标识', 14, '#898989')
	b += `<g transform="translate(${Pd + 360} ${y + 548})"><rect width="270" height="110" rx="10" fill="#DADADC"/>${markAt(bd.variant, 64).replace('<svg x="0" y="0"', '<svg x="16" y="23"')}${markAt(bd.variant, 32).replace('<svg x="0" y="0"', '<svg x="128" y="39"')}${markAt(bd.variant, 16).replace('<svg x="0" y="0"', '<svg x="180" y="47"')}${markAt(bd.variant, 64, { dark: true }).replace('<svg x="0" y="0"', '<svg x="216" y="23"')}</g>`
	b += note(Pd + 360, y + 680, '小图标：64 / 32 / 16 像素，最右是深色底上的图形', 14, '#898989')
	y += h + 34
}

// ports
b += card(y, 150)
b += label(Pd + 30, y + 36, '页面上直接对比（本地预览，同一个构建）', 18)
b += note(Pd + 30, y + 70, '默认：http://127.0.0.1:3100/en　（现在放的是板 3）')
b += note(Pd + 30, y + 100, '板 1：http://127.0.0.1:3101/en　　板 2：http://127.0.0.1:3102/en　　板 3：http://127.0.0.1:3103/en')
b += note(Pd + 30, y + 130, '3101、3102 两个端口只切换了页面上的图形配色，浏览器标签页图标和分享图仍是板 3 的；定了哪一版之后我会把全套成品换成那一版。', 15, '#898989')
y += 170

const H = y + 10
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${b}</svg>`
fs.writeFileSync('out/proposal.svg', svg)
fs.writeFileSync('out/proposal.png', await sharp(Buffer.from(svg)).png({ compressionLevel: 6 }).toBuffer())
console.log('proposal', W, 'x', H, (fs.statSync('out/proposal.png').size / 1024).toFixed(0), 'KB | default', DEFAULT_VARIANT)
