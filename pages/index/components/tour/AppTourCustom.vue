<script setup lang="ts">
defineOptions({ name: 'AppTourCustom' })
const { t } = useI18n()
const cases = await useFeaturedCases(4)
const tripTypes = [
	{ key: 'business', icon: 'case' },
	{ key: 'family', icon: 'family' },
	{ key: 'culture', icon: 'culture' },
	{ key: 'themed', icon: 'camera' },
] as const
const selected = ref('')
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
		await $api('travel/inquiry/create', {
			method: 'post',
			body: {
				email: form.contact.trim(),
				destination: form.destination.trim() || 'Not specified',
				startDate: new Date().toISOString().split('T')[0],
				travelerCount: Number.parseInt(form.people) || 1,
				specialRequirements: [
					`Name: ${form.name.trim()}`,
					'Travel dates not collected on the homepage. Confirm before planning.',
					!form.people ? 'Group size not provided. Confirm with the traveler.' : '',
					selected.value ? `Trip type: ${t(`iw.${selected.value}`)}` : '',
					form.requirement ? `Requests: ${form.requirement}` : '',
				].filter(Boolean).join('\n'),
			},
		})
		tried.value = false
		Object.assign(form, initial)
		selected.value = ''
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
	<div>
		<section class="iw-section planning">
			<div class="iw-container iw-grid split">
				<div class="intro">
					<p class="iw-label">
						{{ $t('iw.tours.label') }}
					</p>
					<h2 class="iw-heading">
						{{ $t('iw.plan') }}
					</h2>
					<p>{{ $t('iw.planIntro') }}</p>
					<ul>
						<li v-for="i in 3" :key="i">
							<IwIcon name="check" /> {{ $t(`iw.planPoint${i}`) }}
						</li>
					</ul>
					<IwOptions v-model="selected" optional :items="tripTypes" :label="$t('iw.plan')" />
				</div>
				<form class="iw-panel" novalidate @submit.prevent="submit">
					<h3 class="iw-title">
						{{ $t('iw.formTitle') }}
					</h3>
					<p>{{ $t('iw.formLead') }}</p>
					<div class="fields">
						<IwInput v-model="form.name" name="name" required autocomplete="name" :label="$t('iw.name')" :placeholder="$t('iw.yourName')" :error="tried ? errors.name : ''" />
						<IwInput v-model="form.contact" name="email" type="email" required autocomplete="email" :label="$t('iw.email')" :placeholder="$t('iw.emailHint')" :error="tried ? errors.email : ''" />
						<IwInput v-model="form.destination" name="destination" :label="$t('iw.destination')" :placeholder="$t('iw.where')" />
						<IwInput v-model="form.people" name="people" inputmode="numeric" maxlength="6" :label="$t('iw.count')" :placeholder="$t('iw.countHint')" :error="tried ? errors.people : ''" />
						<IwInput v-model="form.requirement" name="requirement" type="textarea" wide :label="$t('iw.request')" :placeholder="$t('iw.requestHint')" />
					</div>
					<button v-if="selected" class="iw-link" type="button" @click="selected = ''">
						{{ $t(`iw.${selected}`) }} <IwIcon name="close" />
					</button>
					<p v-if="failed" class="iw-error" role="alert">
						{{ $t('iw.failed') }}
					</p>
					<IwButton type="submit" :loading="submitting" arrow>
						{{ $t('iw.submit') }}
					</IwButton>
					<small>{{ $t('iw.privacy') }}</small>
				</form>
				<IwDialog v-model="sent" :title="$t('iw.sent')">
					<p>{{ $t('Submitted successfully, a planner will contact you soon!') }}</p>
				</IwDialog>
			</div>
		</section>
		<IwSection v-if="cases.length" :title="$t('iw.ideas')" :intro="$t('iw.ideasIntro')" :to="$path('/case')" :action="$t('iw.allTrips')">
			<IwRail :label="$t('iw.ideas')">
				<TripCard v-for="item in cases" :key="item.id" :item="item" compact />
			</IwRail>
		</IwSection>
	</div>
</template>

<style scoped>
.planning { background: var(--iw-mist); }
.split { align-items: center; }
.split > * { grid-column: span 6; }
.intro { padding-right: 7%; }
.iw-label { margin-bottom: 14px; }
.intro > p:not(.iw-label) { margin: 12px 0; max-width: 50ch; }
ul { display: grid; gap: 9px; margin: 24px 0; padding: 0; }
li { display: flex; gap: 10px; align-items: center; font-size: .9375rem; }
li svg { width: 18px; color: var(--iw-brand); }
form .iw-title { font-size: clamp(1.5rem, 2vw, 2rem); }
form p { font-size: var(--iw-small); margin: 7px 0 22px; }
.fields { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 15px; }
form .iw-action { width: 100%; margin-top: 20px; }
small { display: block; margin-top: 12px; text-align: center; color: var(--iw-muted); font-size: var(--iw-caption); }
@media (max-width: 1024px) {
	.intro { padding: 0; }
	.fields { grid-template-columns: 100%; }
}
@media (max-width: 720px) {
	.split { row-gap: 28px; }
	.split > * { grid-column: 1/-1; }
}
</style>
