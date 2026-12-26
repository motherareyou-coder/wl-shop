<script setup lang="ts">
import type { HostApplicationInput } from '~/composables/useHostApplication'

defineOptions({ name: 'StaffApply' })
definePageMeta({
	layout: 'travel',
	middleware: async (to) => {
		const user = useUserStore()
		const localePath = useLocalePath()
		if (user.accessToken && !user.id)
			await user.getInfo()
		if (!user.accessToken || !user.id)
			return navigateTo(`${localePath('/login')}?redirect=${encodeURIComponent(to.fullPath)}`)
	},
})

const { t } = useI18n()
useSEO({ title: t('hostApplication.title'), noIndex: true })
const user = useUserStore()
const memberId = user.id
const login = useLocalePath()('/login')
const route = useRoute()
watch(() => user.accessToken, (token) => {
	if (!token)
		navigateTo(`${login}?redirect=${encodeURIComponent(route.fullPath)}`)
})
const { gtag } = useGtag()
gtag('event', 'screen_view', { screen_name: 'host-application' })
const [{ data: profile, pending, error, refresh }, directory, { team }] = await Promise.all([
	useHostApplication(memberId),
	useDestinationDirectory(),
	useTravelTeam(),
	useGuideCategories(),
	useAllTrips(),
])
const hosts = computed(() => team.value.slice(0, 4))
const { data: destinations, error: cityError, pending: cityPending, refresh: retryCities } = directory
const { mapStaff } = useStaffApi()
const status = computed(() => {
	const value = profile.value
	if (!value)
		return 'new'
	switch (value.auditStatus) {
		case 0: return 'waiting'
		case 1: return value.status === 0 ? 'active' : 'paused'
		case 2: return 'rejected'
		case 3: return 'withdrawn'
		default: return 'unknown'
	}
})
const busy = ref(false)
const editing = ref(false)
const uploading = ref(false)
const confirmation = ref(false)
const failed = ref(false)
const uploadFailed = ref(false)
const feedback = ref('')
const attempted = ref(false)
const statusPanel = ref<HTMLElement>()
const application = ref<HTMLFormElement>()
const fields = ['languages', 'serviceTypes', 'skills', 'specialties'] as const
const form = reactive({
	nickname: '',
	role: '',
	avatar: '',
	baseLocation: '',
	years: '',
	intro: '',
	cities: [] as string[],
	languages: '',
	serviceTypes: '',
	skills: '',
	specialties: '',
})
const cityOptions = computed(() => Array.from(new Set([
	...(destinations.value || []).map(d => d.name).filter(Boolean),
	...form.cities,
])))

function resetForm() {
	const previous = profile.value
	const staff = previous && mapStaff(previous)
	form.nickname = staff?.name || ''
	form.avatar = staff?.avatar || ''
	form.baseLocation = staff?.baseLocation || ''
	form.role = staff?.role || ''
	form.years = previous?.years == null ? '' : String(previous.years)
	form.intro = staff?.bio || ''
	form.cities = staff?.cities || []
	for (const field of fields)
		form[field] = staff?.[field].join(', ') || ''
	attempted.value = false
	failed.value = false
	uploadFailed.value = false
}

watch(profile, resetForm, { immediate: true })
function refreshStatus() {
	feedback.value = ''
	return refresh()
}

function edit(value: boolean) {
	resetForm()
	feedback.value = ''
	editing.value = value
	nextTick(() => {
		if (value)
			application.value?.querySelector<HTMLInputElement>('input[name=nickname]')?.focus()
		else
			statusPanel.value?.focus()
	})
}

function toggleCity(city: string) {
	if (form.cities.includes(city))
		form.cities = form.cities.filter(name => name !== city)
	else
		form.cities.push(city)
}

function tags(field: typeof fields[number]) {
	const raw = profile.value?.[field]
	// 旧资料的某个标签本身可能含逗号。未修改的字段按原值送回。
	if (raw && mapStaff(profile.value)[field].join(', ') === form[field])
		return raw
	return JSON.stringify(Array.from(new Set(form[field].split(/[,，]/).map(item => item.trim()).filter(Boolean))))
}

function fieldError(field: typeof fields[number]) {
	return attempted.value && tags(field).length > (field === 'skills' ? 1000 : 500)
		? t('hostApplication.shorten')
		: ''
}
const citiesTooLong = computed(() => attempted.value && JSON.stringify(form.cities).length > 500)

async function upload(event: Event) {
	const input = event.target as HTMLInputElement
	const file = input.files?.[0]
	if (!file || busy.value || uploading.value)
		return
	uploadFailed.value = false
	uploading.value = true
	try {
		if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
			uploadFailed.value = true
			return
		}
		const body = new FormData()
		body.append('file', file)
		const data = await $api<string | string[]>('infra/file/upload', { method: 'post', body })
		const url = Array.isArray(data) ? data[0] : data
		if (url)
			form.avatar = url
		else
			uploadFailed.value = true
	}
	catch {
		uploadFailed.value = true
	}
	finally {
		uploading.value = false
		input.value = ''
	}
}

async function submit(withdraw = false) {
	if (busy.value || uploading.value || pending.value || error.value || user.id !== memberId || !user.accessToken)
		return
	if (!withdraw) {
		attempted.value = true
		if (!form.nickname.trim() || fields.some(fieldError) || citiesTooLong.value) {
			await nextTick()
			application.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
			return
		}
	}
	busy.value = true
	failed.value = false
	feedback.value = ''
	try {
		if (withdraw) {
			if (!await withdrawHostApplication()) {
				failed.value = true
				return
			}
		}
		else {
			const payload: HostApplicationInput = {
				nickname: form.nickname.trim(),
				avatar: form.avatar,
				role: form.role.trim(),
				intro: form.intro.trim(),
				baseLocation: form.baseLocation.trim(),
				years: form.years === '' ? undefined : Number(form.years),
				cities: JSON.stringify(form.cities),
				languages: tags('languages'),
				serviceTypes: tags('serviceTypes'),
				specialties: tags('specialties'),
				skills: tags('skills'),
				lifePhotos: profile.value?.lifePhotos,
			}
			if (!await saveHostApplication(payload, !!profile.value)) {
				failed.value = true
				return
			}
		}
		confirmation.value = false
		editing.value = false
		feedback.value = t(withdraw ? 'hostApplication.withdrawalSaved' : 'hostApplication.submitted')
		await refresh()
		await nextTick()
		statusPanel.value?.focus()
	}
	catch {
		failed.value = true
	}
	finally {
		busy.value = false
	}
}
</script>

<template>
	<div class="itinerary lo-shell">
		<IwBreadcrumb class="j-crumbs" :items="[{ label: t('explore.hosts'), to: '/staff' }, { label: t('explore.join') }]" />
		<div class="application-layout">
			<header class="lo-pitch">
				<div class="eyebrow">
					{{ t('hostApplication.title') }}
				</div>
				<h1>{{ t('explore.share') }} <em>{{ t('explore.yourCity') }}</em></h1>
				<p>{{ t('explore.applyIntro') }}</p>
				<div v-if="hosts.length" class="lo-faces">
					<NuxtLink v-for="host in hosts" :key="host.id" :to="$path(`/staff/${host.id}`)" :aria-label="host.name">
						<IwPortrait :item="host" bare />
					</NuxtLink>
				</div>
				<h2>{{ t('explore.how') }}</h2>
				<ol>
					<li v-for="n in 3" :key="n">
						{{ t(`explore.applyStep${n}`) }}
					</li>
				</ol>
				<NuxtLink class="link" :to="$path('/staff')">
					{{ t('hostApplication.browse') }} <IwIcon name="right" />
				</NuxtLink>
			</header>
			<IwLoadState :pending="pending" :error="!!error" @retry="refreshStatus">
				<div class="iw-panel application-body">
					<section ref="statusPanel" class="status" tabindex="-1">
						<p class="iw-label">
							{{ t('hostApplication.statusLabel') }}
						</p>
						<h2 class="iw-heading">
							{{ t(`hostApplication.${status}`) }}
						</h2>
						<p>{{ t(`hostApplication.${status}Help`) }}</p>
						<p v-if="feedback" class="success" role="status">
							{{ feedback }}
						</p>
						<IwButton v-if="profile && !editing" variant="link" :disabled="busy" @click="refreshStatus">
							{{ t('hostApplication.reload') }}
						</IwButton>
					</section>
					<section v-if="profile && !editing" class="details">
						<div class="identity">
							<img v-if="profile.avatar" :src="profile.avatar" :alt="profile.nickname" width="84" height="84" referrerpolicy="no-referrer">
							<div>
								<h2 class="iw-title">
									{{ profile.nickname }}
								</h2>
								<p v-if="profile.baseLocation">
									{{ profile.baseLocation }}
								</p>
							</div>
						</div>
						<p v-if="profile.intro" class="intro">
							{{ profile.intro }}
						</p>
						<div class="actions">
							<IwButton v-if="status === 'active'" :to="$path(`/staff/${profile.id}`)" arrow>
								{{ t('hostApplication.view') }}
							</IwButton>
							<IwButton v-if="status !== 'unknown'" :variant="status === 'active' ? 'outline' : 'solid'" :disabled="busy" @click="edit(true)">
								{{ t(status === 'withdrawn' ? 'hostApplication.again' : 'hostApplication.edit') }}
							</IwButton>
							<IwButton v-if="status !== 'withdrawn' && status !== 'unknown'" variant="link" :disabled="busy" @click="failed = false; confirmation = true">
								{{ t('hostApplication.withdraw') }}
							</IwButton>
						</div>
					</section>
					<form v-else ref="application" class="details" :aria-busy="busy || uploading" @submit.prevent="submit()">
						<fieldset :disabled="busy" class="fields">
							<legend class="iw-title">
								{{ t('hostApplication.profile') }}
							</legend>
							<p class="wide note">
								{{ t('hostApplication.privacy') }}
							</p>
							<div class="identity wide">
								<img v-if="form.avatar" :src="form.avatar" :alt="form.nickname" width="84" height="84" referrerpolicy="no-referrer">
								<label class="iw-link upload">
									<IwIcon name="camera" />
									{{ t(uploading ? 'iw.member.loading' : form.avatar ? 'hostApplication.changeAvatar' : 'hostApplication.avatar') }}
									<input type="file" accept="image/jpeg,image/png,image/webp" :disabled="uploading" @change="upload">
								</label>
								<IwButton v-if="form.avatar" variant="link" :disabled="uploading" @click="form.avatar = ''">
									{{ t('hostApplication.removeAvatar') }}
								</IwButton>
								<span v-if="uploadFailed" class="iw-error" role="alert">{{ t('hostApplication.uploadFailed') }}</span>
							</div>
							<IwInput v-model="form.nickname" name="nickname" autocomplete="nickname" maxlength="64" required :label="t('hostApplication.nickname')" :error="attempted && !form.nickname.trim() ? t('iw.member.required') : ''" />
							<IwInput v-model="form.role" name="role" maxlength="128" :label="t('hostApplication.role')" />
							<IwInput v-model="form.baseLocation" name="baseLocation" maxlength="256" :label="t('hostApplication.base')" />
							<IwInput v-model="form.years" name="years" type="number" min="0" step="1" :label="t('hostApplication.years')" />
							<IwInput v-model="form.intro" name="intro" type="textarea" :rows="4" :label="t('hostApplication.intro')" :placeholder="t('hostApplication.introHint')" wide />
						</fieldset>
						<fieldset :disabled="busy" class="cities">
							<legend class="iw-title">
								{{ t('hostApplication.where') }}
							</legend>
							<IwLoadState :pending="cityPending" :error="!!cityError" @retry="retryCities()">
								<p class="note">
									{{ t(cityOptions.length ? 'hostApplication.cityHint' : 'hostApplication.noCities') }}
								</p>
								<div v-if="cityOptions.length" class="actions">
									<button v-for="city in cityOptions" :key="city" type="button" class="iw-choice" :aria-pressed="form.cities.includes(city)" :aria-invalid="citiesTooLong" @click="toggleCity(city)">
										<IwIcon v-if="form.cities.includes(city)" name="check" />{{ city }}
									</button>
								</div>
								<p v-if="citiesTooLong" class="iw-error" role="alert">
									{{ t('hostApplication.shorten') }}
								</p>
							</IwLoadState>
						</fieldset>
						<fieldset :disabled="busy" class="fields">
							<legend class="iw-title">
								{{ t('hostApplication.services') }}
							</legend>
							<p class="wide note">
								{{ t('hostApplication.separate') }}
							</p>
							<IwInput v-for="field in fields" :key="field" v-model="form[field]" :name="field" :label="t(`hostApplication.${field}`)" :error="fieldError(field)" />
						</fieldset>
						<p v-if="failed" role="alert" class="iw-error">
							{{ t('iw.member.actionError') }}
						</p>
						<div class="actions">
							<IwButton type="submit" :disabled="uploading || cityPending || !!cityError" :loading="busy" arrow>
								{{ t(profile ? 'hostApplication.resubmit' : 'hostApplication.submit') }}
							</IwButton>
							<IwButton v-if="profile" variant="link" :disabled="busy || uploading" @click="edit(false)">
								{{ t('hostApplication.discard') }}
							</IwButton>
						</div>
					</form>
				</div>
			</IwLoadState>
		</div>
		<IwDialog v-model="confirmation" :title="t('hostApplication.confirm')">
			<p>{{ t('hostApplication.warning') }}</p>
			<p v-if="failed" class="iw-error" role="alert">
				{{ t('iw.member.actionError') }}
			</p>
			<div class="actions">
				<IwButton :disabled="busy" @click="confirmation = false">
					{{ t('hostApplication.keep') }}
				</IwButton>
				<IwButton variant="outline" :loading="busy" @click="submit(true)">
					{{ t('hostApplication.withdraw') }}
				</IwButton>
			</div>
		</IwDialog>
	</div>
</template>

<style scoped>
.application-layout { display: grid; grid-template-columns: minmax(0, .85fr) minmax(0, 1.15fr); gap: clamp(32px, 5vw, 88px); align-items: start; }
.lo-pitch { padding-top: 16px; }
.lo-pitch p { margin-top: 18px; font-size: var(--iw-lead); }
.lo-pitch h2, .application-body .status h2 { font-size: clamp(24px, 2.5vw, 32px); }
.lo-pitch ol { margin: 16px 0; padding-left: 1.25em; }
.lo-pitch li { list-style: decimal; color: var(--iw-muted); padding-bottom: 10px; }
.lo-faces { display: flex; margin: 24px 0; }
.lo-faces a { width: 60px; height: 60px; border-radius: 50%; border: 3px solid var(--iw-paper); overflow: hidden; }
.lo-faces a + a { margin-left: -8px; }
.lo-faces :deep(img) { width: 100%; height: 100%; object-fit: cover; }
.lo-faces :deep(.initials) { font-size: 14px; }
.application-body { min-width: 0; }
.status { margin-bottom: 24px; }
.status h2 { margin-block: var(--iw-space-3) var(--iw-space-4); }
.status p:not(.iw-label) { color: var(--iw-muted); line-height: 1.7; }
.status .success { color: var(--iw-brand); font-weight: var(--iw-bold); }
.details { display: grid; gap: var(--iw-space-6); overflow-wrap: anywhere; }
.fields, .cities { margin: 0; border: 0; padding: 0; min-width: 0; }
.fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--iw-space-4); }
legend { padding: 0; margin-bottom: var(--iw-space-3); }
.wide { grid-column: 1 / -1; }
.note, .identity p { color: var(--iw-muted); font-size: var(--iw-small); line-height: 1.6; margin: 0; }
.cities .note { margin-bottom: var(--iw-space-3); }
.identity, .actions { display: flex; align-items: center; gap: var(--iw-space-3); flex-wrap: wrap; }
.identity > div { min-width: 0; }
.identity img { border-radius: 50%; object-fit: cover; }
.intro { white-space: pre-line; line-height: 1.7; margin: 0; }
.upload { position: relative; overflow: hidden; }
.upload:focus-within { outline: 3px solid var(--iw-focus); }
.upload input { position: absolute; inset: 0; width: 100%; opacity: 0; cursor: pointer; }
@media (max-width: 1024px) {
	.application-layout { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 720px) {
	.fields { grid-template-columns: minmax(0, 1fr); }
	.actions .iw-action { width: 100%; }
}
</style>
