/** 已带时区的 ISO 不再拼北京时间。无时区的后台时间统一按上海时区解析。 */
export function contentDate(value: unknown): string | undefined {
	const raw = String(value ?? '').trim()
	if (!raw)
		return
	let ms: number
	if (/^\d+$/.test(raw)) {
		ms = Number(raw) * (raw.length <= 10 ? 1000 : 1)
	}
	else {
		const parts = /^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)(Z|[+-]\d{2}:?\d{2})?)?$/.exec(raw)
		if (!parts)
			return
		const [, day, time, zone] = parts
		const date = new Date(day)
		if (!Number.isFinite(date.getTime()) || !date.toISOString().startsWith(day))
			return
		ms = Date.parse(`${day}T${time || '00:00:00'}${zone || '+08:00'}`)
	}
	if (ms > 0 && ms <= Date.now())
		return new Date(ms).toISOString()
}
