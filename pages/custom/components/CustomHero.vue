<script setup lang="ts">
defineOptions({ name: 'CustomHero' })
// 头图来自后台轮播图（位置「定制页头图」），说明文字来自后台文件表；没有配置头图时不显示图片
const photo = await usePageHero(BANNER_POSITION.CUSTOM_HERO)
const photoMeta = await useFileMetaMap([photo])
// 数字来自后台「站点数字」；没有配置时不显示这一行
const stats = await useSiteStats()
</script>

<template>
	<IwPageIntro
		:photo="photo" :alt="photoMeta[photo]?.alt || ''" :label="$t('iw.tours.label')" :title="$t('iw.customTitle')"
		:accent="$t('iw.customAccent')" :lead="$t('tour.customPage.heroSub')"
	>
		<IwButton to="#custom-form">
			{{ $t('iw.tours.action') }} <IwIcon name="down" />
		</IwButton>
		<p v-if="stats.length">
			<template v-for="(item, index) in stats" :key="item.label">
				<span v-if="index > 0"> · </span><b>{{ item.value }}</b> {{ item.label }}
			</template>
		</p>
	</IwPageIntro>
</template>

<style scoped>
.iw-action { margin-block: 24px 14px; }
p { font-size: var(--iw-small); color: var(--iw-muted); }
</style>
