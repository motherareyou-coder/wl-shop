const one = selector => document.querySelector(selector)
const styles = getComputedStyle(document.body)
const token = key => styles.getPropertyValue('--iw-' + key).trim()
const palette = {
	ink: '墨青 · 主文字', muted: '次级文字', brand: '雾青 · 主操作', hover: '深青 · 悬停', pine: '松绿 · 深底',
	paper: '暖白 · 页面', surface: '白 · 表单', mist: '雾色 · 分区', sand: '浅砂 · 分区', honey: '晨金 · 标志',
	border: '分隔线', 'control-border': '输入框边线', selected: '选中底色', focus: '键盘焦点', danger: '校验错误',
	disabled: '禁用底色', 'disabled-ink': '禁用文字',
}
one('.swatches').innerHTML = Object.entries(palette).map(([key, label]) =>
	'<button type="button" data-key="' + key + '"><i style="background:var(--iw-' + key + ')"></i><b>' + label + '</b><code>--iw-' + key + '</code><small>' + token(key).toUpperCase() + '</small></button>'
).join('')
let timer
one('.swatches').onclick = async (e) => {
	const key = e.target.closest('button')?.dataset.key
	if (!key) return
	const value = 'var(--iw-' + key + ')'
	let msg
	try {
		await navigator.clipboard.writeText(value)
		msg = '已复制 ' + value
	} catch {
		msg = value + ' · ' + token(key)
	}
	one('output').textContent = msg
	clearTimeout(timer)
	timer = setTimeout(() => { one('output').textContent = '' }, 2600)
}
function luminance(key) {
	const [r,g,b] = token(key).slice(1).match(/../g).map(hex => {
		const x = parseInt(hex,16)/255
		return x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4
	})
	return .2126*r + .7152*g + .0722*b
}
one('.ratios').innerHTML = [['ink','paper','正文'],['muted','paper','次级文字'],['brand','surface','主按钮'],['danger','surface','错误文字']].map(([a,b,name]) => '<span>' + name + '对比度 ' + ((luminance(b)+.05)/(luminance(a)+.05)).toFixed(1) + '∶1</span>').join('')
one('.spaces').innerHTML = [1,2,3,4,5,6,8,10,12].map(key => '<div><i style="width:var(--iw-space-' + key + ')"></i><code>' + token('space-'+key) + '</code></div>').join('')
const typeRows = Array.from(document.querySelectorAll('.types code'), el => [el,el.textContent])
function refresh() {
	const n = innerWidth
	one('#size').textContent = n + ' × ' + innerHeight
	one('#layout').textContent = n <= 720 ? '移动端' : n <= 1024 ? '平板布局' : '宽屏布局'
	one('.shapes').innerHTML = Object.entries({control:'控件',card:'卡片',cover:'横幅',pill:'主按钮'}).map(([key,label]) => '<div style="border-radius:var(--iw-r-' + key + ')">' + label + '<code>' + token('r-'+key) + '</code></div>').join('')
	for (const [el,name] of typeRows) {
		const css = getComputedStyle(el.previousElementSibling)
		el.textContent = '--iw-' + name + '　' + Math.round(parseFloat(css.fontSize)*10)/10 + ' px / ' + css.fontWeight
	}
	const tracks = getComputedStyle(one('#columns')).gridTemplateColumns.split(' ').length
	one('#columns').innerHTML = Array.from({length:tracks},(_,i) => '<span>' + (i+1) + '</span>').join('')
	one('.facts').innerHTML = Object.entries({inset:'最小边距',gutter:'栏间距',section:'章节内距',padding:'面板内距',logo:'横标宽度'}).map(([key,label]) => '<span>' + label + ' ' + (key === 'inset' ? Math.round(one('main').getBoundingClientRect().left)+'px' : token(key)) + '</span>').join('')
	const current = [720,1024,1440,1920,Infinity].findIndex(limit=>n<=limit)
	document.querySelectorAll('.matrix>div').forEach((el,i)=>el.classList.toggle('current',i===current+1))
}
refresh()
window.addEventListener('resize',refresh)
document.fonts.ready.then(refresh)
document.querySelectorAll('.switches').forEach(box=>{
	box.onclick = event => {
		const chosen = event.target.closest('button')
		if (!chosen) return
		box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===chosen))
	}
})
const nameField = one('#name')
function validate() {
	const invalid = !nameField.value.trim()
	nameField.setAttribute('aria-invalid',invalid)
	one('#hint').hidden = !invalid
	return !invalid
}
nameField.oninput = validate
one('#action').onclick = () => {
	const ready = validate()
	one('#demo-status').textContent = ready ? '已通过本地校验，没有发送数据。' : '请填写姓名，再查看通过校验后的状态。'
	if (!ready) nameField.focus()
}
one('#reset').onclick = () => {
	document.querySelectorAll('.demo input').forEach(el=>el.value='')
	document.querySelectorAll('.switches').forEach(el=>el.firstElementChild.click())
	validate()
	one('#demo-status').textContent = '示例控件不会发送或保存信息。'
}
one('nav').onclick = (e) => {
	const link = e.target.closest('a')
	if (link) {e.preventDefault();one(link.hash).scrollIntoView()}
}
window.addEventListener('message', e => {
	if (e.source !== parent || e.data?.kind !== 'study') return
	const target = document.getElementById(e.data.section)
	if (target?.tagName === 'SECTION') target.scrollIntoView()
})
