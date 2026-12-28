<script setup lang="ts">
import type { TravelSupportConfig } from '~/types/travel-support'

defineOptions({ name: 'IwSupportRules' })
defineProps<{ config?: TravelSupportConfig | null }>()
</script>

<template>
	<div class="terms">
		<strong>{{ $t('travelSupport.rules') }}</strong>
		<p v-if="config?.description" class="booking-copy">
			{{ config.description }}
		</p>
		<ul v-if="config?.rules?.length">
			<li v-for="(rule, index) in config.rules" :key="index" class="booking-copy">
				{{ rule }}
			</li>
		</ul>
		<p v-else>
			{{ $t('travelSupport.checkRules') }}
		</p>
	</div>
</template>

<style scoped>
.terms { display: grid; gap: var(--iw-space-2); color: var(--iw-muted); font-size: var(--iw-small); }
.terms strong { color: var(--iw-ink); }
.terms ul { list-style: disc; padding-inline-start: 1.3em; }
</style>
