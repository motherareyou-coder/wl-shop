/** 接口的无时区日期按中国标准时间处理。每日场次按北京时间划分。 */
export function offerTime(value?: number | string) {
	if (typeof value === 'number' || /^\d+$/.test(String(value)))
		return Number(value)
	if (!value)
		return Number.NaN
	const iso = value.replace(' ', 'T')
	return Date.parse(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(iso) ? `${iso}+08:00` : iso)
}

export function useOfferClock(enabled = true) {
	const initial = useState('offer-clock', () => Date.now())
	const now = ref(initial.value)
	onMounted(() => {
		if (!enabled)
			return
		const tick = () => {
			now.value = Date.now()
		}
		tick()
		const timer = setInterval(tick, 1000)
		onBeforeUnmount(() => clearInterval(timer))
	})
	function active(start?: string | number, end?: string | number) {
		return now.value >= offerTime(start) && now.value < offerTime(end)
	}
	function remaining(until?: string | number) {
		const seconds = Math.max(0, Math.ceil((offerTime(until) - now.value) / 1000))
		return { days: Math.floor(seconds / 86400), clock: [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60].map(n => String(n).padStart(2, '0')).join(':') }
	}
	return { now, active, remaining }
}
