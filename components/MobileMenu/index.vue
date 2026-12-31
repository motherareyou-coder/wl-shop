<script setup lang="ts">
import { originalPhotoUrl, sizedPhotoUrl } from '~/config/trip-photos'
import type { Category } from '~/types'

defineOptions({ name: 'MobileMenu' })
const props = defineProps({
	data: { type: Array as () => Category[] | null, default: () => [] },
	/** travel = 旅游站菜单：数据是文章分类，链接指向攻略 / 行程 / 团队，而不是商品 */
	mode: { type: String as () => 'mall' | 'travel', default: 'mall' },
	/** 二级分类下一条内容都没有时的提示语；不传则不显示 */
	emptyLabel: { type: String, default: '' },
})
const emit = defineEmits<{ dismiss: [] }>()
const data = toRef(props, 'data')
// 模板里按模式切换链接地址
const isTravel = computed(() => props.mode === 'travel')
const { shopEntryEnabled } = useRuntimeConfig().public

// 手机端缩略图只有 68 像素：向图床要最小的一档（320 宽，3 倍屏也够用）。数据里记的是小图地址时换成原图再取
const thumbUrl = (url: string) => sizedPhotoUrl(originalPhotoUrl(url), 320)

const currentCat = ref<Category | null>(null)
const activeName = ref()
const backButton = ref<HTMLButtonElement>()
let categoryButton: HTMLButtonElement | null = null
function openCategory(cat: Category, event: MouseEvent) {
	categoryButton = event.currentTarget as HTMLButtonElement
	currentCat.value = cat
	nextTick(() => backButton.value?.focus())
}
function backToCategories() {
	currentCat.value = null
	nextTick(() => categoryButton?.focus())
}
watch(currentCat, (v) => {
	activeName.value = v?.childCategory?.[0]?.id
})

const userStore = useUserStore()
const appStore = useAppStore()

const show = defineModel()
const closeButton = ref<HTMLButtonElement>()
watch(show, (open) => {
	if (open)
		nextTick(() => closeButton.value?.focus())
})
function hide() {
	show.value = false
	currentCat.value = null
}
function dismiss() {
	hide()
	emit('dismiss')
}
const route = useRoute()
watch(() => route.fullPath, hide)
watch(
	() => appStore.isMobile,
	v => v || hide(),
)
</script>

<template>
	<div class="site-slide-menu show">
		<input
			id="site-slide-menu__controller"
			v-model="show"
			type="checkbox"
			class="site-slide-menu__controller"
		>
		<div class="site-slide-menu__wrapper" :inert="!show" @keydown.esc="dismiss">
			<div class="site-slide-menu__card">
				<div
					class="site-slide-menu__header"
					:class="{
						'site-slide-menu__header--verbose': !!currentCat,
					}"
				>
					<div class="header__content text-2xl">
						<button ref="backButton" type="button" class="header__back" :disabled="!currentCat" @click="backToCategories">
							<el-icon><ElIconArrowLeft /></el-icon>
							<span class="back__content">
								{{ currentCat?.name }}
							</span>
						</button>
						<button
							v-if="isTravel" ref="closeButton" class="iw-icon" type="button"
							:aria-label="$t('iw.close')" @click="dismiss"
						>
							<IwIcon name="close" />
						</button>
						<el-icon
							v-else
							class="mi-btn mi-btn--icon mi-btn--light header__close"
							@click="hide"
						>
							<ElIconClose />
						</el-icon>
					</div>
				</div>
				<div class="site-slide-menu__content" :inert="!!currentCat">
					<nuxt-link
						:to="userStore.accessToken ? $path('/user') : { path: $path('/login'), query: { redirect: route.fullPath } }"
						class="content__user"
						@click.stop
					>
						<div
							class="content__user-info content__user-info--logged-in"
						>
							<div class="user-info__avatar-wrapper">
								<app-image
									class="user-info__avatar"
									:src="userStore.info?.avatar || '/avatar.png'"
									alt="userNameAvatar"
								/>
							</div>
							<span class="user-info__nickname">
								{{ userStore.info?.nickname || $t('login') }}
							</span>
						</div>
						<el-icon><ElIconArrowRight /></el-icon>
					</nuxt-link>
					<div class="content__navigation--main">
						<ul class="nav__link-list">
							<li
								v-for="m in data"
								:key="m.id"
								class="nav__link"
							>
								<nuxt-link
									:to="
										$path(
											isTravel
												? m.travelPath || `/articles?categoryId=${m.id}`
												: `/product-list?categoryId=${m.id}`,
										)
									"
									@click.stop
								>
									{{ m.name }}
								</nuxt-link>
								<button
									v-if="m.childCategory?.length" type="button" class="category-arrow"
									:aria-label="m.name" @click="openCategory(m, $event)"
								>
									<el-icon><ElIconArrowRight /></el-icon>
								</button>
							</li>
							<!-- 商城：Discover；旅行：行程参考 / 服务团队 / 全部攻略 -->
							<li v-if="!isTravel" class="nav__link">
								<nuxt-link
									class="navigation__link"
									:to="$path('/articles')"
								>
									{{ $t('Discover') }}
								</nuxt-link>
							</li>
							<template v-else>
								<li v-for="service in ['custom', 'companion', 'full']" :key="service" class="nav__link">
									<NuxtLink class="navigation__link" :to="$path(`/${service}`)">
										{{ $t(service === 'custom' ? 'iw.tours.tab' : service === 'companion' ? 'iw.hosts.tab' : 'iw.full') }}
									</NuxtLink>
								</li>
								<li class="nav__link">
									<nuxt-link class="navigation__link" :to="$path('/case')">
										{{ $t('tour.nav.tripIdeas') }}
									</nuxt-link>
								</li>
								<li class="nav__link">
									<nuxt-link class="navigation__link" :to="$path('/staff')">
										{{ $t('tour.nav.team') }}
									</nuxt-link>
								</li>
								<li v-if="shopEntryEnabled" class="nav__link">
									<NuxtLink class="navigation__link" :to="$path('/product-list')" @click="hide">
										{{ $t('iw.shop.nav') }}
									</NuxtLink>
								</li>
								<li class="nav__link">
									<nuxt-link class="navigation__link" :to="$path('/articles')">
										{{ $t('tour.nav.guides') }}
									</nuxt-link>
								</li>
							</template>
						</ul>
					</div>
				</div>
				<div
					class="submenu__wrapper site-container submenu-mobile__style"
					:inert="!currentCat"
					:class="{ 'submenu-mobile__show': !!currentCat }"
				>
					<el-collapse v-if="currentCat" v-model="activeName" accordion>
						<el-collapse-item v-for="cat in currentCat.childCategory" :key="cat.id" :title="cat.name" :name="cat.id" class="submenu__item">
							<!-- 旅行：二级分类下的内容 = 已发布的攻略 + 示例行程（封面 + 标题），各链到自己的详情页 -->
							<div v-if="isTravel" class="submenu-product submenu-product-mobile">
								<div v-if="cat.childProduct && cat.childProduct.length" class="flex flex-col">
									<nuxt-link
										v-for="item in cat.childProduct"
										:key="`${item.kind || 'product'}-${item.id}`"
										:to="$path(item.path || `/articles/${item.id}`)"
										class="header-product-item header-product-item-mobile"
									>
										<!-- 缩略图只给展开的那一项放：折叠项的内容也在页面里，全放图片的话每页都会白下二十多张 -->
										<app-image v-if="cat.id === activeName" class="mi-image header-product-item__image" :src="thumbUrl(item.picUrl)" :alt="item.name" />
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
									<div class="submenu-footer submenu-footer-mobile">
										<nuxt-link class="submenu-footer__item" :to="$path(cat.travelPath || `/articles?categoryId=${cat.id}`)">
											{{ $t('tour.guide.viewAll') }}
											<el-icon>
												<ElIconArrowRight />
											</el-icon>
										</nuxt-link>
									</div>
								</div>
								<!-- 还没有内容的分类：如实提示 -->
								<div v-else-if="props.emptyLabel" class="submenu__empty">
									{{ props.emptyLabel }}
								</div>
							</div>
							<!-- 商城：子分类下的商品 -->
							<div v-else class="submenu-product submenu-product-mobile">
								<div class="flex flex-col">
									<nuxt-link v-for="item in cat.childProduct" :key="item.id" :to="$path(`/product/${item.id}`)" class="header-product-item header-product-item-mobile">
										<app-image class="mi-image header-product-item__image" :src="item.picUrl" :alt="item.name" />
										<div class="header-product-item__info">
											<div class="header-product-item__title">
												{{ item.name }}
											</div>
											<div class="mi-price header-product-item__price">
												<ProductPrice :data="item.price" />
											</div>
										</div>
									</nuxt-link>
									<div class="submenu-footer submenu-footer-mobile">
										<nuxt-link class="submenu-footer__item" :to="$path(`/product-list?categoryId=${cat.id}`)">
											{{ $t('All Products') }}
											<el-icon>
												<ElIconArrowRight />
											</el-icon>
										</nuxt-link>
									</div>
								</div>
							</div>
						</el-collapse-item>
					</el-collapse>
				</div>
			</div>
		</div>
	</div>
</template>

<style lang="scss">
@import url( './index.scss');
</style>

<style lang="scss" scoped>
.header__back, .category-arrow {
	background: transparent;
	border: 0;
	color: inherit;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: var(--iw-space-2, 8px);
	min-width: var(--iw-target, 44px);
	min-height: var(--iw-target, 44px);
	padding: 0;
	cursor: pointer;
}
.site-slide-menu .site-slide-menu__content .content__navigation--main .nav__link {
	align-items: center;
	padding: 0;
	a { display: flex; align-items: center; min-height: var(--iw-target, 44px); flex: 1; }
}
.mi-collapse{
	--mi-collapse-border-color:transparent;
	:deep(.mi-collapse-item__header){
		padding: 8px 20px;
	}
}
</style>
