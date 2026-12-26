<script setup lang="ts">
import type { CaseShareVO } from '~/composables/useCaseShareApi'
import { flattenCategories } from '~/composables/useGuideApi'
import type { StaffVO } from '~/composables/useStaffApi'
import { categoryPhotoForText, destinationCategories } from '~/config/destinations'

defineOptions({ name: 'IwPortrait' })
const props = defineProps<{ item: StaffVO, eager?: boolean, bare?: boolean }>()
const initials = computed(() => props.item.name.trim().split(/\s+/).map(part => part[0]).join('').slice(0, 2))
// 没有头像时用常驻城市（后台的目的地分类）的封面图垫底：城市名和照片都来自后台分类树。
// 分类树页头已经取好（缓存键 guide-categories），这里只读缓存、不再发起请求：
// 每张卡片各自去请求，会把页头那次的状态重置成「加载中」，服务端就把导航渲染成骨架屏（水合不一致）
const { data: categoryTree } = useNuxtData<any[]>('guide-categories')
const { data: trips } = useNuxtData<CaseShareVO[]>('trips-all')
const city = computed(() => {
	const base = props.item.baseLocation?.trim()
	if (!base)
		return ''
	const cover = categoryPhotoForText(destinationCategories(flattenCategories(categoryTree.value)), base)
	if (cover || !props.bare)
		return cover
	return trips.value?.find(trip => trip.picUrl && trip.title?.toLowerCase().includes(base.toLowerCase()))?.picUrl || ''
})
// 告诉浏览器这张图在卡片里的显示宽度（配合 srcset 选档）：手机约 88vw、平板两栏约 45vw、桌面 302–342px。
// 写错一个字符浏览器就会按「占满视口」处理，让小卡片去下最大的图
const sizes = '(max-width: 720px) 88vw, (max-width: 1024px) 45vw, 360px'
</script>

<template>
	<div class="portrait">
		<TripPhoto v-if="!item.avatar && city" :src="city" alt="" :eager="eager" :sizes="sizes" />
		<span class="initials" aria-hidden="true">{{ initials }}</span>
		<TripPhoto v-if="item.avatar" class="avatar" :src="item.avatar" :alt="item.name" :eager="eager" :sizes="sizes" />
		<span v-if="!bare && item.baseLocation" class="iw-badge"><IwIcon name="pin" />{{ item.baseLocation }}</span>
	</div>
</template>

<style scoped>
.portrait { position: relative; display: grid; place-items: center; width: 100%; height: 100%; background: linear-gradient(150deg, var(--iw-sand), var(--iw-selected)); }
.portrait img { position: absolute; inset: 0; }
.avatar { object-position: center 30%; }
.initials { position: relative; display: grid; place-items: center; padding-top: .12em; width: 2.25em; height: 2.25em; color: var(--iw-brand); font: italic 400 2.15rem/1 var(--iw-serif); background: var(--iw-paper); border-radius: 50%; box-shadow: var(--iw-elevation); }
.iw-badge { position: absolute; bottom: 12px; left: 12px; }
</style>
