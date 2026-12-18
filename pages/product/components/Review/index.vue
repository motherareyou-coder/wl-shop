<script setup lang="ts">
import type { Review } from '~/types'

defineOptions({ name: 'ProductReviews' })
const { t } = useI18n()
const dayjs = useDayjs()
const id = Number(useRoute().params.id)
const tag = ref('0')
const page = ref(1)
const choices = computed(() => ['All', 'Good', 'Neutral', 'Bad'].map((label, i) => ({ key: String(i), label: t(label) })))
const { data, pending, error, refresh } = await useShopRecords<Review>('product/comment/page', () => ({ spuId: id, type: Number(tag.value), pageNo: page.value, pageSize: 10 }))
</script>

<template>
	<section class="booking-stack">
		<h2 class="iw-title">
			{{ t('iw.shop.productReviews') }}
		</h2>
		<IwChoices v-model="tag" :items="choices" :label="t('iw.shop.productReviews')" tabs @update:model-value="page = 1" />
		<IwRecords :data="data" :pending="pending" :error="!!error" :page="page" :empty="t('iw.shop.noReviews')" @retry="refresh()" @change="page = $event">
			<article v-for="entry in data?.list" :key="entry.id" class="iw-panel booking-stack">
				<div class="booking-row">
					<strong>{{ entry.anonymous ? t('iw.shop.anonymous') : entry.userNickname }}</strong>
					<span v-if="entry.scores" class="score">★ {{ entry.scores }} / 5</span>
					<span class="booking-meta">{{ dayjs(entry.createTime).format('D MMM YYYY') }}</span>
				</div>
				<p class="booking-copy">
					{{ entry.content }}
				</p>
				<p v-if="entry.additionalContent" class="booking-copy">
					{{ entry.additionalContent }}
				</p>
				<div v-if="entry.picUrls?.length || entry.additionalPicUrls?.length" class="booking-actions">
					<img v-for="photo in [...(entry.picUrls || []), ...(entry.additionalPicUrls || [])]" :key="photo" :src="photo" :alt="entry.spuName" loading="lazy" width="100" height="100">
				</div>
				<p v-if="entry.replyStatus && entry.replyContent" class="booking-meta">
					<strong>{{ t('iw.shop.replied') }}</strong> {{ entry.replyContent }}
				</p>
			</article>
		</IwRecords>
	</section>
</template>

<style scoped>
.score { color:var(--iw-brand); }
img { border-radius:var(--iw-r-control); object-fit:cover; }
</style>
