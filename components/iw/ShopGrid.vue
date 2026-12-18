<script setup lang="ts">
defineOptions({ name: 'IwShopGrid' })
</script>

<template>
	<div class="goods">
		<slot></slot>
	</div>
</template>

<style scoped>
.goods { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:var(--iw-gutter); }
@media (min-width:1025px) { .goods:has(> :nth-child(3):last-child) { grid-template-columns:repeat(3,minmax(0,1fr)); } }
@media (max-width:1024px) { .goods { grid-template-columns:repeat(3,minmax(0,1fr)); } }
@media (max-width:720px) { .goods { grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px 12px; } }
</style>
