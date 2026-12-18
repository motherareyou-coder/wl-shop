<script setup lang="ts">
import OrderView from '../orderview/[id].vue'

defineOptions({ name: 'PaymentReturn' })
definePageMeta({ layout: 'travel', title: 'ORDER DETAILS' })
</script>

<template>
	<OrderView />
</template>
