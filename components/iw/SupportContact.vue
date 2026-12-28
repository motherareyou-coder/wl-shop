<script setup lang="ts">
import type { TravelSupportConfig } from '~/types/travel-support'

defineOptions({ name: 'IwSupportContact' })
const props = defineProps<{ config?: TravelSupportConfig | null, error?: boolean, pending?: boolean, link?: string }>()
defineEmits<{ retry: [] }>()
const { t } = useI18n()
const email = useSupportEmail()
const urgent = computed(() => supportContact(props.config?.urgent))
const contact = computed(() => supportContact(props.config?.contact) || supportContact(email.value))
</script>

<template>
	<section class="iw-panel contact" :aria-busy="pending">
		<div>
			<h2 class="iw-title">
				{{ t('travelSupport.urgent') }}
			</h2>
			<p v-if="pending" role="status">
				{{ t('iw.member.loading') }}
			</p>
			<p v-else class="booking-meta">
				{{ t(urgent && !urgent.email ? 'travelSupport.fallback' : 'travelSupport.unavailable') }}
				{{ t('travelSupport.emailDelay') }}
			</p>
		</div>
		<div class="booking-actions">
			<a v-if="urgent" class="iw-action" :href="urgent.href" rel="noreferrer">
				{{ t('travelSupport.urgentContact') }} · {{ urgent.label }}
			</a>
			<a v-if="contact && contact.href !== urgent?.href" class="iw-link" :href="contact.href" rel="noreferrer">
				{{ t('travelSupport.contact') }} · {{ contact.label }}
			</a>
			<IwButton v-if="link" variant="outline" :to="link" arrow>
				<slot>{{ t('travelSupport.continue') }}</slot>
			</IwButton>
		</div>
		<div v-if="error" class="booking-actions" role="status">
			<span class="booking-meta">{{ t('travelSupport.configError') }}</span>
			<IwButton variant="link" @click="$emit('retry')">
				{{ t('iw.retryLoad') }}
			</IwButton>
		</div>
	</section>
</template>

<style scoped>
.iw-panel.contact { display: grid; gap: var(--iw-space-3); min-width: 0; background: var(--iw-mist); box-shadow: none; overflow-wrap: anywhere; }
.contact p { margin: var(--iw-space-2) 0 0; }
.contact a { min-width: 0; max-width: 100%; }
</style>

<style src="~/assets/css/iswink/account.css"></style>
