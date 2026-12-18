<script setup lang="ts">
import type { PayWallet } from '~/types'

defineOptions({ name: 'MemberHome' })
definePageMeta({ layout: 'travel', title: 'My account' })
const { t } = useI18n()
useSEO({ title: t('iw.member.account'), noIndex: true })
const user = useUserStore()
const app = useAppStore()
const profile = computed(() => user.user)
const router = useRouter()
const home = $path('/')
const [favourites, wallet] = await Promise.all([
	useAPI<number>('product/favorite/get-count'),
	useAPI<PayWallet>('pay/wallet/get'),
])
const travel = [
	{ key: 'travel', icon: 'route' },
	{ key: 'escort', icon: 'person' },
	{ key: 'preorder', icon: 'calendar' },
	{ key: 'order', icon: 'case' },
] as const
const shop = [
	{ key: 'unpaid', link: '/user/orderlist?type=0' },
	{ key: 'shipped', link: '/user/orderlist?type=20' },
	{ key: 'reviews', link: '/user/orderlist?type=30' },
	{ key: 'returns', link: '/user/aftersale' },
]
const other = [
	{ key: 'address', icon: 'pin', link: '/user/address' },
	{ key: 'saved', icon: 'heart', link: '/user/favorite' },
	{ key: 'coupons', icon: 'spark', link: '/user/coupon' },
	{ key: 'group', icon: 'family', link: '/user/combination' },
	{ key: 'rewards', icon: 'sun', link: '/user/signin' },
] as const

const edit = ref(false)
const change = ref(false)
const signingOut = ref(false)
const notice = ref('')
const failed = ref(false)
function saved(password = false) {
	edit.value = change.value = false
	notice.value = t(password ? 'iw.auth.updated' : 'iw.member.updated')
}
async function logout() {
	if (signingOut.value)
		return
	signingOut.value = true
	failed.value = false
	try {
		await user.logout()
		await router.push(home)
	}
	catch {
		failed.value = true
	}
	finally {
		signingOut.value = false
	}
}
</script>

<template>
	<IwAccount :title="profile.nickname ? t('iw.member.welcome', { name: profile.nickname }) : t('iw.member.account')" :label="t('iw.member.account')" photo>
		<template #header>
			<div class="identity">
				<img v-if="profile.avatar" :src="profile.avatar" :alt="profile.nickname" width="44" height="44" referrerpolicy="no-referrer">
				<span v-if="profile.email">{{ profile.email }}</span>
				<IwButton variant="link" @click="edit = true">
					{{ t('iw.member.edit') }} <IwIcon name="out" />
				</IwButton>
			</div>
		</template>
		<p v-if="notice" role="status" class="notice">
			{{ notice }}
		</p>
		<div class="iw-grid board">
			<div class="primary">
				<section>
					<header>
						<h2 class="iw-title">
							{{ t('iw.member.dashboard') }}
						</h2>
						<IwButton variant="link" arrow :to="$path('/user/my-travel')">
							{{ t('iw.member.open') }}
						</IwButton>
					</header>
					<div class="services">
						<NuxtLink v-for="item in travel" :key="item.key" class="iw-panel service" :to="`${$path('/user/my-travel')}?tab=${item.key}`">
							<IwIcon :name="item.icon" /><h3>{{ t(`iw.member.${item.key}`) }}</h3><IwIcon name="out" />
							<p>{{ t(`iw.member.${item.key}Hint`) }}</p>
						</NuxtLink>
					</div>
				</section>
				<section class="shop">
					<header>
						<h2 class="iw-title">
							{{ t('iw.member.shop') }}
						</h2>
						<IwButton variant="link" arrow :to="$path('/user/orderlist')">
							{{ t('iw.member.shopAll') }}
						</IwButton>
					</header>
					<div class="shop-links">
						<NuxtLink v-for="item in shop" :key="item.key" :to="$path(item.link)" class="iw-choice">
							{{ t(`iw.member.${item.key}`) }}
						</NuxtLink>
					</div>
				</section>
			</div>
			<aside>
				<h2 class="iw-title">
					{{ t('iw.member.settings') }}
				</h2>
				<NuxtLink class="row" :to="$path('/user/level')">
					<IwIcon name="shield" />{{ t('iw.member.level') }}<span>{{ profile.level?.name }}</span><IwIcon name="right" />
				</NuxtLink>
				<NuxtLink class="row" :to="$path('/user/wallet?type=1')">
					<IwIcon name="wallet" />{{ t('iw.member.wallet') }}
					<span><ProductPrice v-if="wallet.data.value?.balance != null" :data="wallet.data.value.balance" plain /></span><IwIcon name="right" />
				</NuxtLink>
				<NuxtLink class="row" :to="$path(app.isMobile ? '/user/points' : '/user/wallet?type=0')">
					<IwIcon name="spark" />{{ t('iw.member.points') }}<span>{{ profile.point }}</span><IwIcon name="right" />
				</NuxtLink>
				<NuxtLink v-for="item in other" :key="item.key" class="row" :to="$path(item.link)">
					<IwIcon :name="item.icon" />{{ t(`iw.member.${item.key}`) }}<span>{{ item.key === 'saved' ? favourites.data.value : '' }}</span><IwIcon name="right" />
				</NuxtLink>
				<div v-if="wallet.error.value || favourites.error.value" role="alert">
					{{ t('iw.loadError') }}
					<IwButton variant="link" @click="wallet.refresh(); favourites.refresh()">
						{{ t('iw.retryLoad') }}
					</IwButton>
				</div>
				<div v-else-if="wallet.pending.value || favourites.pending.value" role="status">
					{{ t('iw.member.loading') }}
				</div>
				<div class="settings">
					<IwButton variant="link" @click="change = true">
						{{ t('iw.auth.change') }}
					</IwButton>
					<IwButton variant="link" :loading="signingOut" @click="logout">
						{{ t('iw.auth.signOut') }}
					</IwButton>
				</div>
				<p v-if="failed" class="iw-error" role="alert">
					{{ t('iw.member.actionError') }}
				</p>
			</aside>
		</div>
		<IwDialog v-model="edit" :title="t('iw.member.edit')">
			<IwProfileForm v-if="edit" @saved="saved()" />
		</IwDialog>
		<IwDialog v-model="change" :title="t('iw.auth.change')">
			<IwPasswordForm v-if="change" mode="change" :email="profile.email" @saved="saved(true)" />
		</IwDialog>
	</IwAccount>
</template>

<style scoped>
.identity, header, .settings, .shop-links { display: flex; gap: 6px 16px; align-items: center; flex-wrap: wrap; }
.identity { margin-top: 12px; font-size: var(--iw-small); }
.identity img { object-fit: cover; border-radius: 50%; }
.notice { margin-bottom: 16px; color: var(--iw-brand); }
.board { align-items: start; }
.primary { grid-column: span 8; }
aside { grid-column: span 4; border-radius: var(--iw-r-card); padding: var(--iw-padding); background: var(--iw-mist); }
aside h2 { margin-bottom: 14px; }
header, .settings { justify-content: space-between; margin-bottom: 14px; }
.settings { gap: 0 8px; margin: 16px 0 0; }
.services { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.service { display: grid; grid-template-columns: 1fr auto; align-content: start; gap: 8px; color: inherit; padding: var(--iw-space-6); transition: border-color var(--iw-fast); }
.service:hover { border-color: var(--iw-brand); }
.service > .ic:first-child { grid-column: 1/-1; width: 30px; height: 30px; margin-bottom: 12px; }
.ic { color: var(--iw-brand); }
h3 { font-size: var(--iw-lead); font-weight: var(--iw-bold); }
.service p { grid-column: 1/-1; color: var(--iw-muted); margin: 0; font-size: var(--iw-small); }
.row { display: flex; min-height: 52px; align-items: center; gap: 12px; font-size: var(--iw-small); color: inherit; border-bottom: 1px solid var(--iw-border); }
.row:hover { color: var(--iw-hover); text-decoration: underline; }
.row span { margin-left: auto; color: var(--iw-muted); }
.row .ic:last-child { width: 16px; }
.shop { margin-top: 36px; }
.shop-links { gap: 10px; }
@media (min-width: 721px) and (max-width: 1024px) {
	.primary { grid-column: span 7; }
	aside { grid-column: span 5; }
	.service { padding: 16px; }
}
@media (max-width: 720px) {
	.primary, aside { grid-column: 1/-1; }
	.services { grid-template-columns: minmax(0, 1fr); gap: 12px; }
	.service { padding: 18px; grid-template-columns: auto 1fr auto; gap: 4px 12px; }
	.service > .ic:first-child { grid-column: 1; grid-row: span 2; width: 24px; height: 24px; margin: 0; }
	.service p { grid-column: 2/-1; }
	.shop { margin: 24px 0; }
}
</style>
