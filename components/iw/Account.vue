<script setup lang="ts">
import river from '~/assets/images/iswink/jade-mist.webp'

defineOptions({ name: 'IwAccount' })
defineProps<{ title: string, label?: string, description?: string, back?: string, backLabel?: string, photo?: boolean }>()
</script>

<template>
	<div class="iw-container account">
		<IwButton v-if="back" :to="back" variant="link" class="back">
			<IwIcon name="right" /> {{ backLabel || $t('iw.member.account') }}
		</IwButton>
		<header :class="{ scenic: photo }">
			<div class="copy">
				<p v-if="label" class="iw-label">
					{{ label }}
				</p>
				<h1 class="iw-heading">
					{{ title }}
				</h1>
				<p v-if="description" class="lead">
					{{ description }}
				</p>
				<slot name="header"></slot>
			</div>
			<TripPhoto v-if="photo" :src="river" alt="" eager />
			<slot v-else name="actions"></slot>
		</header>
		<slot></slot>
	</div>
</template>

<style scoped>
.account { padding-block: 16px var(--iw-section); overflow-wrap: anywhere; }
.back .ic { transform: rotate(180deg); }
header { display: flex; gap: var(--iw-gutter); align-items: center; justify-content: space-between; flex-wrap: wrap; padding-block: 20px var(--iw-padding); }
.copy { min-width: 0; max-width: 100%; }
.iw-label { margin-bottom: 12px; }
.lead { color: var(--iw-muted); margin-top: 10px; }
.scenic { position: relative; isolation: isolate; background: var(--iw-mist); overflow: hidden; border-radius: var(--iw-r-cover); margin: 12px 0 var(--iw-padding); padding: var(--iw-padding); }
.scenic .copy { width: 58%; }
.scenic .iw-heading { font-weight: 575; font-size: min(var(--iw-display), 3.125rem); }
.scenic img { z-index: -1; position: absolute; inset: 0 0 0 auto; width: 50%; height: 100%; object-fit: cover; object-position: center 62%; mask-image: linear-gradient(90deg, transparent, black 50%); }
@media (max-width: 720px) {
	.account { padding-top: 6px; }
	.scenic .copy { width: 100%; }
	.scenic img { opacity: .24; mask-image: linear-gradient(90deg, transparent, black); }
	.scenic .lead { color: var(--iw-ink); }
}
</style>

<style src="~/assets/css/iswink/account.css"></style>
