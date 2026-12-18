<script setup lang="ts">
defineOptions({ name: 'IwShopSupport' })
const chat = useChatStore()
</script>

<template>
	<IwButton variant="link" aria-haspopup="dialog" @click="chat.requestOpen()">
		<IwIcon name="headset" /> {{ $t('support') }}
	</IwButton>
</template>
