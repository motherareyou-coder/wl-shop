<script setup lang="ts">
defineOptions({ name: 'MemberPoints' })
definePageMeta({ layout: 'travel', title: 'MemberPoints' })
const { t } = useI18n()
useSEO({ title: t('iw.shop.points'), noIndex: true })
const user = useUserStore()
</script>

<template>
	<IwAccount :title="t('iw.shop.points')" :back="$path('/user')">
		<div class="booking-stack">
			<div class="iw-panel booking-row">
				<strong class="iw-heading">{{ user.user.point ?? '—' }}</strong>
				<IwButton :to="$path('/user/signin')" arrow>
					{{ t('iw.member.rewards') }}
				</IwButton>
			</div>
			<IwLedger kind="points" />
		</div>
	</IwAccount>
</template>
