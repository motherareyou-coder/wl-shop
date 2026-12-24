<script setup lang="ts">
import type { Category } from '~/types'

defineOptions({ name: 'SubMenu' })
const props = defineProps({
	data: { type: Array as () => Category[], default: () => [] },
	show: { type: Boolean, default: false },
	detailPath: { type: String, default: '/product' },
	categoryPath: { type: String, default: '/product-list' },
	allLabel: { type: String, default: '' },
	/** 所属一级分类的编号：外层按它找到这一份面板来量高度 */
	menuId: { type: [String, Number], default: '' },
	/** 这个分类下一条内容都没有时的提示语；不传则面板留空（商城） */
	emptyLabel: { type: String, default: '' },
})
const emit = defineEmits(['mouseenter', 'mouseleave', 'link-click'])
const data = toRef(props, 'data')

const curCat = ref<Category | undefined>(data.value[0])
watch(() => props.show, (v) => {
	if (!v)
		curCat.value = data.value[0]
})
// data 被上游重新赋值（同内容新对象）时，curCat 引用会失效导致右侧面板全部隐藏，按 id 重新同步
watch(() => props.data, (v) => {
	if (!v || !v.length) {
		curCat.value = undefined
		return
	}
	if (!v.some(c => c.id === curCat.value?.id))
		curCat.value = v[0]
})

const onmouseenter = () => emit('mouseenter')
const onmouseleave = () => emit('mouseleave')
function moveFocus(event: KeyboardEvent, step: number) {
	const links = (event.currentTarget as HTMLElement).querySelectorAll<HTMLAnchorElement>('.submenu__item a')
	const index = Array.from(links).findIndex(link => link === document.activeElement)
	if (index >= 0)
		links[(index + step + links.length) % links.length]?.focus()
}
</script>

<template>
	<div
		class="submenu__wrapper"
		:class="{
			'submenu__wrapper--pc-show': props.show,
			'iw-container': categoryPath === '/articles',
			'site-container': categoryPath !== '/articles',
		}"
		:data-menu-id="props.menuId"
		:inert="!props.show"
		@mouseenter="onmouseenter"
		@mouseleave="onmouseleave"
	>
		<div
			class="submenu__content"
			:class="{ 'submenu__content--long': data.length > 7 }"
			@keydown.down.prevent="moveFocus($event, 1)"
			@keydown.up.prevent="moveFocus($event, -1)"
		>
			<div v-for="cat in props.data" :key="cat.id" class="submenu__item">
				<div class="submenu__item-title" @mouseenter="curCat = cat" @focusin="curCat = cat">
					<span :class="{ 'submenu__item--open': curCat?.id === cat.id }">
						<nuxt-link :to="$path(cat.travelPath || `${props.categoryPath}?categoryId=${cat.id}`)">
							{{ cat.name }}
						</nuxt-link>
					</span>
				</div>
				<div class="submenu__item-content">
				</div>
			</div>
		</div>
		<div class="submenu__product">
			<div v-for="cat in props.data" :key="cat.id" class="submenu__product-group" :class="{ 'submenu__product-group--show': cat.id === curCat?.id }" :inert="cat.id !== curCat?.id">
				<template v-if="cat.childProduct && cat.childProduct.length">
					<div class="submenu__product-group-list">
						<nuxt-link
							v-for="item in cat.childProduct"
							:key="`${item.kind || 'product'}-${item.id}`"
							:to="$path(item.path || `${props.detailPath}/${item.id}`)"
							class="header-product-item"
							:class="{ 'header-product-item--photo': item.kind }"
						>
							<!-- 商城：商品图 -->
							<app-image
								v-if="!item.kind"
								:src="item.picUrl"
								:alt="item.name"
								class="header-product-item__image"
							/>
							<!-- 旅行：攻略封面 / 行程照片。只给当前展开的分类放图片，
									隐藏的分类不下载图片 -->
							<trip-photo
								v-else-if="props.show && cat.id === curCat?.id"
								:src="item.picUrl"
								:alt="item.name"
								class="header-product-item__image"
								sizes="280px"
							/>
							<div v-else class="header-product-item__image"></div>
							<div class="header-product-item__info">
								<div class="header-product-item__title">
									{{ item.name }}
								</div>
								<div v-if="item.kind === 'trip'" class="header-product-item__kind">
									{{ $t('tour.caseList.sampleBadge') }}
								</div>
							</div>
						</nuxt-link>
					</div>
					<div class="submenu-footer">
						<nuxt-link
							class="submenu-footer__item"
							:to="$path(cat.travelPath || `${props.categoryPath}?categoryId=${cat.id}`)"
						>
							{{ props.allLabel || $t('All Products') }}
							<el-icon>
								<ElIconArrowRight />
							</el-icon>
						</nuxt-link>
					</div>
				</template>
				<!-- 这个分类下还没有内容（攻略未发布、也没有对应行程）：如实提示，不给「查看全部」留空页入口 -->
				<div v-else-if="props.emptyLabel" class="submenu__empty">
					{{ props.emptyLabel }}
				</div>
			</div>
		</div>
	</div>
</template>
