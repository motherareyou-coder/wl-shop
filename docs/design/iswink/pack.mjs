// node docs/design/iswink/pack.mjs <destination.html>
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(fileURLToPath(import.meta.url))
const target = process.argv[2]
if (!target || !target.endsWith('.html')) throw new Error('Supply an output .html file')
const read = file => readFileSync(file, 'utf8')
const types = { '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' }
function embed(file) {
	const type = types[extname(file)]
	if (!type) throw new Error('Unknown asset type ' + file)
	return 'data:' + type + ';base64,' + readFileSync(file).toString('base64')
}
function css(path) {
	const file = resolve(root, path)
	const content = read(file).replace(/url\('([^']+)'\)/g, (_, name) => 'url("' + embed(resolve(dirname(file), name)) + '")')
	return '<style>' + content + '</style>'
}
function script(path) {
	const file = resolve(root, path)
	const source = read(file)
	if (path.endsWith('data.js') || path === 'content.js') {
		return source.replace(/'((?:\.\.\/|media\/)[\w/.-]+\.(?:webp|svg))'/g, (_, name) => {
			// Skip the cover alternatives and marks of the previous comparisons.
			if (/^media\/(wall|river|scroll|jade-canal|mark|mark-on-dark)\./.test(name)) return "''"
			return "'" + embed(resolve(dirname(file), name)) + "'"
		})
	}
	return source
}
function images(source) {
	return source.replace(/<img ([^>]*)src="([^"]+)"/g, (_, before, path) =>
		'<img ' + before + 'src="' + embed(resolve(root, path)) + '"')
}
function page(name) {
	const sources = []
	const html = images(read(resolve(root, name + '.html')))
		.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, path) => css(path))
		.replace(/<script defer src="([^"]+)"><\/script>/g, (_, path) => {
			sources.push(script(path))
			return ''
		})
	return html.replace('</body>', () => '<script>' + sources.join('\n') + '</script></body>')
}
const pages = JSON.stringify({ home: page('home'), system: page('system') }).replaceAll('<', '\\u003c')
const html = images(read(resolve(root, 'index.html'))).replace('const pages = null', () => 'const pages = ' + pages)
writeFileSync(resolve(target), html, { flag: 'wx' })
