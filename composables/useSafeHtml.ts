/**
 * 富文本白名单净化：只保留排版标签，去掉 script / style / iframe、事件属性和不安全的链接。
 * 案例（行程）正文可以由会员提交、后台审核后通过 v-html 输出，渲染前必须先过这里；
 * 纯字符串实现，服务端和浏览器结果一致。
 *
 * 实现上全部用 indexOf 顺序扫描、不用带回溯的正则：正文来自用户，不能给“超长恶意文本卡住渲染”留口子
 */
import { isHostedImage } from '~/config/trip-photos'

/** 允许输出的标签（一律不带属性，a 标签的 href 除外） */
const ALLOWED_TAGS = new Set([
	'p',
	'h2',
	'h3',
	'h4',
	'ul',
	'ol',
	'li',
	'strong',
	'b',
	'em',
	'i',
	'br',
	'blockquote',
	'a',
])

/**
 * 连同内容整段删除的标签。
 * 没有内容的空元素（link、meta 等）不列在这里：它们不在白名单里，第二步会把标签本身去掉
 */
const BLOCKED_ELEMENTS = [
	'script',
	'style',
	'iframe',
	'object',
	'embed',
	'noscript',
	'svg',
	'math',
	'template',
	'title',
	'head',
	'form',
]

const isLetter = (ch: string) => (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')
const isNameChar = (ch: string) => isLetter(ch) || (ch >= '0' && ch <= '9') || ch === '-'

/** 富文本编辑器会把文本里的特殊字符存成实体，先还原，稍后统一重新转义 */
function decodeEntities(text: string): string {
	return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
		if (entity.startsWith('#')) {
			const code = entity[1].toLowerCase() === 'x'
				? Number.parseInt(entity.slice(2), 16)
				: Number.parseInt(entity.slice(1), 10)
			// 0 与代理区不是合法字符，原样保留
			return Number.isFinite(code) && code > 0 && !(code >= 0xD800 && code <= 0xDFFF)
				? String.fromCodePoint(code)
				: match
		}
		const named: Record<string, string> = {
			amp: '&',
			lt: '<',
			gt: '>',
			quot: '"',
			apos: '\'',
			nbsp: '\u00A0',
			hellip: '…',
			mdash: '—',
			ndash: '–',
			rsquo: '’',
			lsquo: '‘',
			rdquo: '”',
			ldquo: '“',
		}
		return named[entity] ?? match
	})
}

function escapeText(text: string): string {
	return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function escapeAttr(value: string): string {
	return escapeText(value).replace(/"/g, '&quot;')
}

/**
 * 删除某个危险标签及其内容：<tag ...>…</tag>。
 * 没有闭合标签时，从它开始到结尾全部丢弃：宁可少显示，也不让脚本内容漏出来
 */
function stripElement(source: string, lower: string, tag: string): string {
	const open = `<${tag}`
	const close = `</${tag}`
	let out = ''
	let cursor = 0
	for (;;) {
		const start = lower.indexOf(open, cursor)
		if (start === -1)
			return out + source.slice(cursor)
		// 标签名后必须不是名字字符，<scriptx> 不算 <script>
		const after = source[start + open.length]
		if (after !== undefined && isNameChar(after)) {
			out += source.slice(cursor, start + open.length)
			cursor = start + open.length
			continue
		}
		const closeAt = lower.indexOf(close, start + open.length)
		const closeEnd = closeAt === -1 ? -1 : lower.indexOf('>', closeAt)
		if (closeAt === -1 || closeEnd === -1)
			return out + source.slice(cursor, start)
		out += source.slice(cursor, start)
		cursor = closeEnd + 1
	}
}

/** a 标签：只保留安全的 href，外链新窗口打开 */
function buildAnchor(attrs: string): string {
	const hrefMatch = attrs.match(/href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i)
	if (!hrefMatch)
		return '<a>'
	const href = decodeEntities(hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3] ?? '').trim()
	// 只放行 http(s) 绝对地址和站内相对路径，javascript: / data: 一律丢弃
	const isSafe = /^(?:https?:\/\/|\/(?!\/)|#)/i.test(href)
	if (!isSafe)
		return '<a>'
	const isExternal = /^https?:\/\//i.test(href)
	return `<a href="${escapeAttr(href)}"${isExternal ? ' target="_blank" rel="noopener noreferrer"' : ''}>`
}

function readAttr(attrs: string, name: string): string {
	const match = attrs.match(new RegExp(`${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, 'i'))
	if (!match)
		return ''
	return decodeEntities(match[1] ?? match[2] ?? match[3] ?? '').trim()
}

export interface SanitizeRichTextOptions {
	/**
	 * 是否保留图片。只保留图床（img.iswink.com）上的图片，其它来源（外站图、data: 地址）整个标签丢掉，
	 * 避免正文被用来加载追踪图片。图片只带 src 和 alt；分档地址、懒加载等由页面在净化之后补上
	 */
	images?: boolean
}

/**
 * 标签的结束位置：第一个不在引号里的「>」。
 * 属性值里可以有「>」（如 alt="a > b"），按它截断会把标签的后半截当成文字显示出来
 */
function findTagEnd(source: string, from: number): number {
	let quote = ''
	for (let i = from; i < source.length; i++) {
		const ch = source[i]
		if (quote) {
			if (ch === quote)
				quote = ''
		}
		else if (ch === '"' || ch === '\'') {
			quote = ch
		}
		else if (ch === '>') {
			return i
		}
	}
	return -1
}

/** img 标签：只放行图床地址；不是图床的图片不输出 */
function buildImage(attrs: string): string {
	const src = readAttr(attrs, 'src')
	if (!isHostedImage(src))
		return ''
	const alt = readAttr(attrs, 'alt')
	return `<img src="${escapeAttr(src)}"${alt ? ` alt="${escapeAttr(alt)}"` : ''}>`
}

export function sanitizeRichText(html: unknown, options: SanitizeRichTextOptions = {}): string {
	// 1. 危险标签连同内容整段删除（每删一种，位置都会变，下标表要重新生成）
	let rest = typeof html === 'string' ? html : ''
	if (!rest)
		return ''
	for (const tag of BLOCKED_ELEMENTS)
		rest = stripElement(rest, rest.toLowerCase(), tag)

	// 2. 逐段处理：文本解码后重新转义，标签只放行白名单
	let out = ''
	let cursor = 0
	for (;;) {
		const start = rest.indexOf('<', cursor)
		if (start === -1) {
			out += escapeText(decodeEntities(rest.slice(cursor)))
			break
		}
		out += escapeText(decodeEntities(rest.slice(cursor, start)))
		const slash = rest[start + 1] === '/' ? 1 : 0
		// 「<」后面不是字母：不是标签，按文本输出
		if (!isLetter(rest[start + 1 + slash])) {
			out += '&lt;'
			cursor = start + 1
			continue
		}
		let nameEnd = start + 1 + slash
		while (nameEnd < rest.length && isNameChar(rest[nameEnd]))
			nameEnd++
		const end = findTagEnd(rest, nameEnd)
		// 没有结束符的「<」：按文本输出
		if (end === -1) {
			out += '&lt;'
			cursor = start + 1
			continue
		}
		const name = rest.slice(start + 1 + slash, nameEnd).toLowerCase()
		if (options.images && name === 'img')
			out += slash ? '' : buildImage(rest.slice(nameEnd, end))
		else if (ALLOWED_TAGS.has(name))
			out += slash ? `</${name}>` : name === 'a' ? buildAnchor(rest.slice(nameEnd, end)) : `<${name}>`
		cursor = end + 1
	}
	return out
}

/**
 * 后台富文本 → 可直接 v-html 的内容（已净化）。
 * 纯文本内容（没有标签）按空行分段、保留换行，避免整段挤成一团
 */
export function toSafeRichText(html: unknown, options: SanitizeRichTextOptions = {}): string {
	const raw = typeof html === 'string' ? html.trim() : ''
	if (!raw)
		return ''
	if (!/<[a-z!/]/i.test(raw)) {
		const paragraphs = raw
			.split(/\n{2,}/)
			.map(paragraph => `<p>${paragraph.replace(/\n/g, '<br>')}</p>`)
			.join('')
		return sanitizeRichText(paragraphs, options)
	}
	return sanitizeRichText(raw, options)
}
