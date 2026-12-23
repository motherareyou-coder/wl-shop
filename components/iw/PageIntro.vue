<script setup lang="ts">
defineOptions({ name: 'IwPageIntro' })
// alt：头图的说明文字（后台文件表里的图片说明）；没传时图片按装饰图处理（空 alt）
defineProps<{ label: string, title: string, lead: string, accent?: string, photo?: string, alt?: string }>()
</script>

<template>
	<header class="intro" :class="{ illustrated: photo }">
		<div class="iw-container">
			<div class="copy">
				<p class="iw-label">
					{{ label }}
				</p>
				<h1 class="iw-display">
					{{ title }} <em v-if="accent">{{ accent }}</em>
				</h1>
				<p class="iw-lead">
					{{ lead }}
				</p>
				<slot></slot>
			</div>
			<div v-if="photo" class="frame">
				<TripPhoto :src="photo" :alt="alt || ''" eager />
			</div>
		</div>
	</header>
</template>

<style scoped>
.intro { width: min(95%, 1810px); margin-inline: auto; border-radius: var(--iw-r-cover); background: var(--iw-mist); }
.intro .iw-container { width: min(var(--iw-width), 100% - 2 * var(--iw-padding)); }
.copy { padding-block: calc(var(--iw-section) * .78); }
h1.iw-display { font-size: min(var(--iw-display), 3.625rem); margin: 14px 0; text-wrap: balance; }
h1.iw-display em { display: inline-block; }
.iw-lead { max-width: 65ch; color: var(--iw-muted); }
.illustrated { overflow: hidden; position: relative; }
.illustrated .copy { width: 49%; padding-right: var(--iw-gutter); }
.frame { position: absolute; inset: 0 0 0 50%; }
.frame img { width: 100%; height: 100%; object-fit: cover; }
@media (max-width: 720px) {
	.intro { width: calc(100% - 24px); }
	.illustrated .copy { width: 100%; padding-right: 0; }
	.frame { position: static; aspect-ratio: 2 / 1; margin-inline: calc(-1 * var(--iw-padding)); }
}
</style>
