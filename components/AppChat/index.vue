<script setup lang="ts">
import dayjs from 'dayjs'
import { isString } from 'lodash-es'
import type { OrderDetail, ProductDetail } from '~/types'
import MessageInput from './components/MessageInput.vue'
import MessageItem, { type Message, MessageType } from './components/MessageItem.vue'
import { emojiList } from './utils/emoji'

defineOptions({
	name: 'AppChat',
})

const { shortDomain, kefuWsUrl } = useRuntimeConfig().public
const supportEmail = useSupportEmail()
const userStore = useUserStore()
const appStore = useAppStore()
const chatStore = useChatStore()
const { t } = useI18n()
const notify = useSiteFeedback()

const visible = ref(false)
const msgList = computed(() => chatStore.msgList)
const msg = ref('')

const unavailable = ref(false)
const socketUrl = ref<string>()
const { status, data, open, close } = useWebSocket(socketUrl, {
	autoReconnect: {
		retries: 5,
		delay: 1000,
		onFailed() {
			unavailable.value = true
			notify(t('连接客服失败'))
		},
	},
	immediate: false,
	heartbeat: true,
})
onBeforeUnmount(close)

const isOpen = computed(() => status.value === 'OPEN')

function handleOpen() {
	visible.value = true
	// 用当前会话建立连接。HTTPS 页不会把登录凭证交给明文客服地址。
	try {
		const url = new URL(kefuWsUrl)
		if (url.protocol !== 'wss:' && !(url.protocol === 'ws:' && location.protocol === 'http:')) {
			unavailable.value = true
			return
		}
		url.searchParams.set('token', userStore.accessToken || '')
		unavailable.value = false
		// useWebSocket 监听地址变化，重开相同地址时才需要手动 open。
		if (socketUrl.value !== url.href)
			socketUrl.value = url.href
		else if (status.value === 'CLOSED')
			open()
	}
	catch {
		unavailable.value = true
	}
}

watch(() => userStore.accessToken, (token) => {
	close()
	socketUrl.value = undefined
	if (!token) {
		visible.value = false
		msg.value = ''
	}
	else if (visible.value) {
		handleOpen()
	}
})

// 监听跨组件的"打开聊天"信号（如首页悬浮咨询按钮触发）
watch(() => chatStore.openSignal, (n) => {
	if (n > 0)
		handleOpen()
})

function handleSend({ type, value }: Pick<Message, 'type' | 'value'>) {
	const obj = {
		type,
		value,
		sender: userStore.info.nickname,
		senderAvatar: userStore.info.avatar,
		createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
	}
	switch (type) {
		case MessageType.Text:
			if (!msg.value)
				return
			msg.value = ''
			break
		case MessageType.Image:
			break
		case MessageType.Emoji:
			break
		case MessageType.Order:
			break
		case MessageType.Product:
			break
	}
	pushMsg(obj)
}

// 接收消息
function handleReceive(data: string | Message) {
	if (!data)
		return
	if (data === 'pong')
		return
	const m = isString(data) ? JSON.parse(data) : data
	if (m.type !== 'kefu_message_read_status_change')
		receiveHandlerMsg(m)
}

// 接收消息后处理，只能接收两种消息,文字+文字表情，图片
async function receiveHandlerMsg(data: string) {
	const msgDataTemp = {}
	switch (data.type) {
		case 'kefu_message_type': {
			// 接收到消息,消息三种类型，contentType.1 表情,文字 2.图片
			const messageTemp = JSON.parse(data.content)
			if (messageTemp.contentType === MessageType.Text || messageTemp.contentType === MessageType.Emoji) {
				const textObj = replaceEmoji(messageTemp.content)
				msgDataTemp.type = textObj.contentType
				msgDataTemp.value = textObj.content
			}
			if (messageTemp.contentType === MessageType.Image) {
				msgDataTemp.type = MessageType.Image
				msgDataTemp.value = messageTemp.content
			}
			break
		}
	}
	msgDataTemp.sender = shortDomain
	msgDataTemp.senderAvatar = new URL('@/assets/emoji/iswink.png', import.meta.url).href
	msgDataTemp.createTime = dayjs(data.createTime).format('YYYY-MM-DD HH:mm:ss')// 将时间戳格式化为指定格式
	msgList.value.push(msgDataTemp)
}

// 将文本中的表情转换为图片
function replaceEmoji(content: string) {
	let newData = content
	let contentType = MessageType.Text
	if (typeof newData !== 'object') {
		const reg = /\[(.+?)\]/g // [] 中括号
		const zhEmojiName = newData.match(reg)
		if (zhEmojiName) {
			// 后台发送多个表情时,只取一个表情
			if (zhEmojiName.length > 1) {
				newData = emojiList.find(emoji => emoji.name === zhEmojiName[0])?.name
			}
			else {
				zhEmojiName.forEach((item) => {
					newData = emojiList.find(emoji => emoji.name === item)?.name
				})
			}
			contentType = MessageType.Emoji
		}
	}
	return {
		contentType,
		content: newData,
	}
}

// 发送消息
async function pushMsg(data: Message) {
	switch (data.type) {
		case MessageType.Order:
			data.value = JSON.stringify((await $api<OrderDetail>(
				'trade/order/get-detail',
				{ params: { id: data.value } },
			)))
			break
		case MessageType.Product:
			data.value = JSON.stringify((await $api<ProductDetail>(
				'product/spu/get-detail',
				{ params: { id: data.value } },
			)))
			break
	}
	$api('/promotion/kefu-message/send', {
		method: 'post',
		body: {
			contentType: data.type,
			content: data.value,
		},
	})
	msgList.value.push(data)
}

watch(data, handleReceive, { immediate: true })
const scrollbar = ref()

function scrollToBottom() {
	nextTick(() => {
		scrollbar.value?.wrapRef.scrollTo({
			top: scrollbar.value?.wrapRef.scrollHeight,
			behavior: 'smooth',
		})
	})
}

useResizeObserver(computed(() => scrollbar.value?.wrapRef?.children[0]), scrollToBottom)
</script>

<template>
	<app-modal
		v-model="visible" :title="$t('在线客服')" :style="appStore.isMobile ? 'min-height: 100vh' : ''"
		class="customer-service" :class="[appStore.isPC ? 'is-pc' : 'is-mobile']"
	>
		<div v-if="unavailable" class="chat-fallback" role="status">
			<p>{{ t('policies.offline') }}</p>
			<a v-if="supportEmail" :href="`mailto:${supportEmail}`">{{ supportEmail }}</a>
		</div>
		<div v-else class="message-list">
			<el-scrollbar ref="scrollbar">
				<MessageItem
					v-for="item in msgList" :key="item.id" :data="item" class="my-4"
					:current-user="userStore.info.nickname"
				/>
			</el-scrollbar>
		</div>
		<template #footer>
			<MessageInput v-if="!unavailable" v-model="msg" :disabled="!isOpen" @send="handleSend" />
		</template>
	</app-modal>
</template>

<style lang="scss">
@import url('./index.scss');
</style>

<style scoped>
.chat-fallback { padding: 24px; line-height: 1.65; }
.chat-fallback a { display: inline-flex; align-items: center; min-height: 44px; overflow-wrap: anywhere; text-decoration: underline; }
</style>
