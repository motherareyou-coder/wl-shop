<script setup lang="ts">
import IwDestinationInput from '~/components/iw/DestinationInput.vue'

defineOptions({ name: 'AppTourCustom' })
const { t } = useI18n()
const consult = useTripConsultation()
const destinations = await useDestinations()
const { gtag } = useGtag()
const initial = { name: '', contact: '', destination: '', people: '', requirement: '' }
const form = reactive({ ...initial })
const submitting = ref(false)
const sent = ref(false)
const failed = ref(false)
const tried = ref(false)
const errors = computed(() => ({
	name: form.name.trim() ? '' : t('tour.form.nameRequired'),
	email: !form.contact.trim() ? t('tour.form.contactRequired') : /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(form.contact.trim()) ? '' : t('iw.invalidEmail'),
	people: form.people && !/^[1-9]\d*$/.test(form.people.trim()) ? t('iw.invalidCount') : '',
}))
async function submit(event: Event) {
	if (submitting.value)
		return
	const element = event.currentTarget as HTMLFormElement
	failed.value = false
	tried.value = true
	if (Object.values(errors.value).some(Boolean)) {
		await nextTick()
		element.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
		return
	}
	submitting.value = true
	try {
		await consult({
			name: form.name.trim(),
			email: form.contact.trim(),
			destination: form.destination.trim() || undefined,
			destinationId: findDestinationId(destinations, form.destination),
			travelerCount: form.people ? Number(form.people) : undefined,
			message: form.requirement.trim() || undefined,
		})
		gtag('event', 'generate_lead', { source: 'home-consultation' })
		tried.value = false
		Object.assign(form, initial)
		sent.value = true
	}
	catch {
		failed.value = true
	}
	finally {
		submitting.value = false
	}
}
</script>

<template>
	<section id="consult" class="plan planning">
		<div class="iw-container iw-grid">
			<div class="intro">
				<p class="iw-label">
					{{ $t('explore.private') }}
				</p>
				<h2 class="iw-heading">
					{{ $t('wink.home.plan') }} <span class="iw-heading__accent">{{ $t('wink.home.trip') }}</span>
				</h2>
				<p class="iw-lead">
					{{ $t('explore.lead') }}
				</p>
				<ol class="steps">
					<li v-for="i in 3" :key="i">
						<span>0{{ i }}</span>
						<div><h3>{{ $t(`explore.step${i}`) }}</h3><p>{{ $t(`explore.note${i}`) }}</p></div>
					</li>
				</ol>
			</div>
			<form class="iw-panel contact" novalidate @submit.prevent="submit">
				<h3 class="iw-title">
					{{ $t('explore.form') }}
				</h3>
				<p>{{ $t('explore.required') }}</p>
				<div class="fields">
					<IwInput v-model="form.name" name="name" maxlength="120" required autocomplete="name" :label="$t('iw.name')" :placeholder="$t('iw.yourName')" :error="tried ? errors.name : ''" />
					<IwInput v-model="form.contact" name="email" maxlength="254" type="email" required autocomplete="email" :label="$t('iw.email')" :placeholder="$t('iw.emailHint')" :error="tried ? errors.email : ''" />
					<IwDestinationInput v-model="form.destination" :places="destinations" :label="$t('iw.destination')" :placeholder="$t('iw.where')" />
					<IwInput v-model="form.people" name="people" inputmode="numeric" maxlength="6" :label="$t('explore.travellers')" :placeholder="$t('iw.countHint')" :error="tried ? errors.people : ''" />
					<IwInput v-model="form.requirement" name="requirement" type="textarea" rows="3" maxlength="1500" wide :label="$t('iw.request')" :placeholder="$t('explore.hint')" />
				</div>
				<p v-if="failed" class="iw-error" role="alert">
					{{ $t('iw.failed') }}
				</p>
				<IwButton type="submit" :loading="submitting" arrow>
					{{ $t('explore.submit') }}
				</IwButton>
				<IwPrivacyNote />
			</form>
			<IwDialog v-model="sent" :title="$t('iw.sent')">
				<p>{{ $t('Submitted successfully, a planner will contact you soon!') }}</p>
			</IwDialog>
		</div>
	</section>
</template>
