<script setup lang="ts">
/**
 * 匿名诉求手动归集入口（设计文档 product-spec-travel-escort-service §2.1 规则 3）：
 * 用户用其他邮箱注册时，可手动绑定匿名提交时使用的邮箱，把诉求归集到当前账号
 */
const emit = defineEmits<{ bound: [] }>()

// 事件回调内不可调用 $t（无 setup 上下文），文案在 setup 顶层预计算
const msgRequired = $t('travel.inquiry.bindEmailRequired')
const msgFormat = $t('travel.inquiry.bindEmailFormat')
const msgSuccess = $t('travel.inquiry.bindSuccess')
const emailRe = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/

const visible = ref(false)
const email = ref('')
const submitting = ref(false)

function open() {
	email.value = ''
	visible.value = true
}

async function submit() {
	const v = email.value.trim()
	if (!v) {
		ElMessage.info(msgRequired)
		return
	}
	if (!emailRe.test(v)) {
		ElMessage.info(msgFormat)
		return
	}
	submitting.value = true
	try {
		await $api('travel/inquiry/bind-email', { method: 'post', params: { email: v } })
		ElMessage.success(msgSuccess)
		visible.value = false
		emit('bound')
	}
	catch {
		// 全局拦截器已弹错误提示
	}
	finally {
		submitting.value = false
	}
}
</script>

<template>
	<a class="travel-bind-entry" @click="open">{{ $t('travel.inquiry.bindEntry') }}</a>

	<el-dialog
		v-model="visible"
		:title="$t('travel.inquiry.bindTitle')"
		width="420px"
		append-to-body
		class="travel-bind-dialog"
	>
		<p class="travel-bind-dialog__desc">
			{{ $t('travel.inquiry.bindDesc') }}
		</p>
		<el-input
			v-model="email"
			:placeholder="$t('travel.inquiry.bindPlaceholder')"
			@keydown.enter="submit"
		/>
		<template #footer>
			<el-button @click="visible = false">
				{{ $t('Cancel') }}
			</el-button>
			<el-button type="primary" :loading="submitting" @click="submit">
				{{ $t('Confirm') }}
			</el-button>
		</template>
	</el-dialog>
</template>

<style lang="scss" scoped>
.travel-bind-entry {
	display: inline-block;
	font-size: 13px;
	font-weight: 600;
	color: var(--brand-orange, #A16207);
	cursor: pointer;
	text-decoration: none;

	&:hover {
		text-decoration: underline;
	}
}
.travel-bind-dialog__desc {
	margin: 0 0 14px;
	font-size: 14px;
	line-height: 1.7;
	color: var(--text-secondary, #898989);
}
</style>
