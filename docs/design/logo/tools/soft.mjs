// Tuning sheet: the orange / pink / violet family, softened three ways, next to the current version.
/* eslint-disable */
// Usage: node soft.mjs
import fs from 'node:fs'
import { markInner, PALETTES, RATIO, VIEW } from './mark.mjs'
import { sharp, warmBlack, white } from './lib.mjs'

const markAt = (variant, h, { dark = false } = {}) => `<svg x="0" y="0" width="${(h * RATIO).toFixed(1)}" height="${h}" viewBox="${VIEW}">${markInner(variant, { dark })}</svg>`
const rows = [
	['现在的（12-15）', 'legacy'],
	['板 1　杏橙 · 珊瑚 · 薰衣草', 'legacy-apricot'],
	['板 2　陶土 · 藕粉 · 灰紫', 'legacy-terracotta'],
	['板 3　晚霞（琥珀 · 珊瑚红 · 长春花蓝）', 'legacy-dusk'],
]
function headerBar(variant) {
	return `<svg x="0" y="0" width="700" height="48" viewBox="0 0 700 48"><rect width="700" height="48" fill="${white}"/><g transform="translate(75 6)">${markAt(variant, 36)}</g><text x="162" y="30" font-family="Segoe UI" font-size="16" fill="#191919">Popular Destinations</text><text x="338" y="30" font-family="Segoe UI" font-size="16" fill="#191919">Custom Travel</text><text x="468" y="30" font-family="Segoe UI" font-size="16" fill="#191919">Themed Trips</text><text x="580" y="30" font-family="Segoe UI" font-size="16" fill="#191919">Travel Tips</text></svg>`
}
const W = 1600
const rowH = 330
let body = `<rect width="100%" height="100%" fill="#F4F4F5"/>`
rows.forEach(([name, variant], r) => {
	const y = 14 + r * rowH
	const p = PALETTES[variant].light
	body += `<rect x="16" y="${y}" width="${W - 32}" height="${rowH - 12}" rx="12" fill="${white}"/>`
	body += `<text x="36" y="${y + 28}" font-family="Microsoft YaHei, Segoe UI" font-size="18" font-weight="600" fill="#191919">${name}</text>`
	// swatches
	p.stops.concat([[1, p.dot]]).forEach((s, i) => {
		body += `<rect x="${36 + i * 92}" y="${y + 44}" width="80" height="44" rx="8" fill="${s[1]}"/><text x="${36 + i * 92}" y="${y + 108}" font-family="Segoe UI" font-size="13" fill="#57534E">${s[1]}</text>`
	})
	// large light + dark
	body += `<g transform="translate(36 ${y + 120})">${markAt(variant, 180)}</g>`
	body += `<rect x="330" y="${y + 120}" width="270" height="190" fill="${warmBlack}"/><g transform="translate(365 ${y + 125})">${markAt(variant, 180, { dark: true })}</g>`
	// header at real size + zoom
	body += `<g transform="translate(640 ${y + 40})"><rect x="-6" y="-6" width="712" height="60" fill="#F1F1F1"/>${headerBar(variant)}</g>`
	body += `<text x="1340" y="${y + 64}" font-family="Microsoft YaHei, Segoe UI" font-size="13" fill="#898989">导航栏实际大小</text>`
	body += `<g transform="translate(640 ${y + 112})"><rect width="230" height="150" fill="#F1F1F1"/>${markAt(variant, 120).replace('<svg x="0" y="0"', '<svg x="38" y="15"')}</g>`
	// tiles
	body += `<g transform="translate(920 ${y + 112})"><rect width="380" height="150" rx="10" fill="#DADADC"/>${markAt(variant, 44).replace('<svg x="0" y="0"', '<svg x="18" y="53"')}${markAt(variant, 24).replace('<svg x="0" y="0"', '<svg x="104" y="63"')}${markAt(variant, 12).replace('<svg x="0" y="0"', '<svg x="148" y="69"')}${markAt(variant, 44, { dark: true }).replace('<svg x="0" y="0"', '<svg x="196" y="53"')}${markAt(variant, 100).replace('<svg x="0" y="0"', '<svg x="250" y="25"')}</g>`
})
const H = 14 + rows.length * rowH + 14
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`
fs.writeFileSync('soft.png', await sharp(Buffer.from(svg)).png().toBuffer())
console.log('soft.png', W, H)
