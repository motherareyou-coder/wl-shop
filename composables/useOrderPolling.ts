/** 只轮询已创建的支付单。切换路由、超时和成功都会终止后续请求。 */
export function useOrderPolling() {
	const waiting = ref(false)
	const timedOut = ref(false)
	let timer: ReturnType<typeof setTimeout>
	let expiry: ReturnType<typeof setTimeout>
	let run = 0
	let disposed = false
	function stop() {
		run++
		clearTimeout(timer)
		clearTimeout(expiry)
		waiting.value = false
	}
	onBeforeUnmount(() => {
		disposed = true
		stop()
	})
	function start(id: number, confirmed: (result: { status: number, no?: string }) => boolean, onSuccess: () => void) {
		if (disposed)
			return
		stop()
		const current = run
		waiting.value = true
		timedOut.value = false
		async function poll() {
			try {
				const data = await $api<{ status: number, no?: string }>('pay/order/get', { params: { id } })
				if (current === run && data && confirmed(data)) {
					stop()
					onSuccess()
				}
			}
			catch {
				// 短暂断网时继续等到本轮超时
			}
			if (current === run)
				timer = setTimeout(poll, 2000)
		}
		expiry = setTimeout(() => {
			stop()
			timedOut.value = true
		}, 120000)
		timer = setTimeout(poll, 2000)
	}
	return { start, waiting, timedOut }
}
