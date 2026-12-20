<script setup lang="ts">
import { tripsForCategory } from '~/config/destinations'
import type { CartItem, Category } from '~/types'

defineOptions({ name: 'AppHeader' })

const props = defineProps({
	/** travel = 旅游站导航：文章分类数据 + 案例/团队快捷入口，其余结构与商城完全一致 */
	mode: { type: String as () => 'mall' | 'travel', default: 'mall' },
})
const isTravel = computed(() => props.mode === 'travel')
const { locales } = useI18n()
const { shopEntryEnabled } = useRuntimeConfig().public

const appStore = useAppStore()
const userStore = useUserStore()
const sideShow = ref(false)
const menuButton = ref<HTMLButtonElement>()
const searchShow = ref(false)

userStore.getInfo()

// 使用异步数据加载，避免阻塞渲染
// 商城：商品分类；旅游：文章分类（childArticle/title 结构，需映射为 AppMenu 兼容格式）
// 旅行版还要行程库：分类下已发布的攻略不满 5 条时，用同分类的示例行程补作三级缩略图
const [categoryRes, tripList] = await Promise.all([
	isTravel.value
		? useGuideCategories()
		: useAPI<Category[]>('product/category/list/top', {
			params: { num: 5 },
			lazy: false,
			dedupe: 'defer',
			transform: rows => rows || [],
		}),
	isTravel.value ? useAllTrips() : Promise.resolve([] as any[]),
])
const { data: rawCategories, pending } = categoryRes

/** 导航右侧每个二级分类最多展示的内容数 */
const MENU_ITEM_COUNT = 3

/** 递归映射：文章分类 childArticle → childProduct，title → name */
function mapArticleToProduct(node: any): Category {
	// 三级内容优先展示已发布的攻略，再用同类示例行程补齐。
	// （目的地分类按行程标题里的地名归属，主题分类按出行场景归属），各带自己的详情链接
	const guides = (node.childArticle || []).slice(0, MENU_ITEM_COUNT).map((a: any) => ({
		id: a.id,
		name: a.title,
		introduction: a.introduction || '',
		categoryId: node.id,
		picUrl: a.picUrl || '',
		sliderPicUrls: [],
		specType: false,
		price: 0,
		kind: 'guide',
		path: `/articles/${a.id}`,
	}))
	const trips = tripsForCategory(node.name, tripList, MENU_ITEM_COUNT - guides.length).map((t: any) => ({
		id: t.id,
		name: t.title,
		introduction: t.introduction || '',
		categoryId: node.id,
		picUrl: t.picUrl || '',
		sliderPicUrls: [],
		specType: false,
		price: 0,
		kind: 'trip',
		path: `/case/${t.id}`,
	}))
	const childCategory = (node.childCategory || node.children || []).map(mapArticleToProduct)
	const childProduct = [...guides, ...trips]
	return {
		id: node.id,
		parentId: node.parentId || 0,
		name: node.name,
		picUrl: node.picUrl || '',
		childCategory: childCategory.length ? childCategory : undefined,
		childProduct: childProduct.length ? childProduct : undefined,
	}
}

const categories = computed<Category[] | null>(() =>
	isTravel.value
		? (rawCategories.value || []).map(mapArticleToProduct)
		: rawCategories.value,
)

const cartStore = useCartStore()
const cartCount = computed(() => cartStore.cartCount)
const validList = computed(() => cartStore.validList)

const showMobileMenu = computed(
	() => appStore.isMobile || (!!appStore.bodyWidth && appStore.bodyWidth <= 1024),
)
const route = useRoute()
const router = useRouter()
const homePath = $path('/')
function logout() {
	userStore.logout().then(() => {
		if (route.path.includes('user') && !route.path.includes('user/cart')) {
			router.push(homePath)
		}
	})
}

const isCart = computed(
	() => route.path.includes('cart') || route.path.includes('checkout'),
)
const { loading, wrapLoading } = useLoading()

function getCartList() {
	wrapLoading(cartStore.getCartList())
}
function handleDelete(p: CartItem) {
	wrapLoading(cartStore.removeCart([p.id]))
}
</script>

<template>
	<MobileMenu
		v-if="showMobileMenu"
		v-model="sideShow"
		:data="categories"
		:mode="mode"
		:empty-label="isTravel ? $t('tour.guide.menuEmpty') : undefined"
		@dismiss="menuButton?.focus()"
	/>
	<header class="site-header site-header--sticky">
		<nav class="site-container site-header__navigation" :class="{ 'with-shop': isTravel && shopEntryEnabled }">
			<!-- 移动端汉堡菜单按钮 -->
			<button
				v-if="isTravel || showMobileMenu"
				ref="menuButton"
				class="navigation__menu-btn"
				:aria-expanded="sideShow"
				:aria-label="$t('iw.menu')"
				@click="sideShow = true"
			>
				<IwIcon v-if="isTravel" name="menu" />
				<i v-else class="micon micon-menu"></i>
			</button>
			<div class="navigation__logo">
				<nuxt-link class="logo__link" :to="$path('/')" aria-label="iswink home">
					<BrandLogo />
				</nuxt-link>
			</div>
			<!-- 分类数据加载中显示骨架屏 -->
			<div v-if="pending" class="navigation__group-wrapper skeleton-menu">
				<div v-for="i in 5" :key="i" class="skeleton-menu-item"></div>
			</div>
			<AppMenu
				v-else
				class="navigation__group-wrapper"
				:data="categories"
				:detail-path="isTravel ? '/articles' : undefined"
				:category-path="isTravel ? '/articles' : undefined"
				:all-label="isTravel ? $t('tour.guide.viewAll') : undefined"
				:empty-label="isTravel ? $t('tour.guide.menuEmpty') : undefined"
			/>
			<div class="navigation__separator"></div>
			<ul class="navigation__group navigation__shortcut">
				<!-- 旅游模式：案例分享 + 服务团队；商城模式：Discover -->
				<template v-if="isTravel">
					<li class="navigation__item shortcut__item travel-shortcut">
						<nuxt-link class="navigation__link" :to="$path('/case')">
							{{ $t('tour.nav.tripIdeas') }}
						</nuxt-link>
					</li>
					<li class="navigation__item shortcut__item travel-shortcut">
						<nuxt-link class="navigation__link" :to="$path('/staff')">
							{{ $t('tour.nav.team') }}
						</nuxt-link>
					</li>
					<li v-if="shopEntryEnabled" class="navigation__item shortcut__item travel-shortcut">
						<NuxtLink class="navigation__link" :to="$path('/product-list')">
							{{ $t('iw.shop.nav') }}
						</NuxtLink>
					</li>
				</template>
				<li v-else-if="appStore.isPC" class="navigation__item shortcut__item">
					<nuxt-link class="navigation__link" :to="$path('/articles')">
						{{ $t('Discover') }}
					</nuxt-link>
				</li>
				<li v-if="locales.length > 1" class="navigation__item shortcut__item">
					<div class="navigation__link">
						<div class="shortcut__item--wrapper">
							<LanguageSelect />
						</div>
					</div>
				</li>
				<!-- 商城暂停期间旅行版不显示商品搜索（搜的是商品，对旅行客户是死路） -->
				<li v-if="!isTravel" class="navigation__item shortcut__item">
					<div class="navigation__link" @click="searchShow = true">
						<div class="shortcut__item--wrapper">
							<i class="micon micon-search-glass shortcut__icon"></i>
						</div>
					</div>
				</li>
				<!-- 购物车是商城功能：旅行版不显示 -->
				<li v-if="!isTravel" class="navigation__item shortcut__item">
					<!-- el-popover 内部用 <Teleport> 到 #mi-popper-container，SSR 下该容器不存在
							会触发 hydration mismatch。整体包 ClientOnly，SSR 用 fallback 渲染图标，避免闪烁 -->
					<ClientOnly>
						<el-popover
							placement="top-end"
							popper-class="shortcut__view shortcut__view-cart"
							:disabled="appStore.isMobile || isCart"
							:show-arrow="false"
							:offset="0"
							@show="getCartList"
						>
							<!-- 购物车数据依赖 client store/接口，SSR 时 cartCount=0 与客户端可能不一致，
							整个 el-popover 已被外层 ClientOnly 包裹，内容无需再包 -->
							<div v-if="cartCount" v-loading="loading">
								<ul class="cart__list">
									<li v-for="p in validList" :key="p.id" class="cart__item">
										<nuxt-link
											:to="$path(`/product/${p.spu?.id}`)"
											class="cart__item-link"
										>
											<app-image
												class="cart__item-image"
												:src="p.spu?.picUrl"
												:alt="p.spu?.name"
											/>
											<div class="cart__item-info">
												<span class="cart__item-detail cart__item-name">
													{{ p.spu?.name }}
												</span>
												<span
													class="cart__item-detail cart__font--muted cart__item-price notranslate"
												>
													<ProductPrice :data="p.sku?.price" />
												</span>
												<span
													class="cart__item-detail cart__font--muted cart__item-quantity"
												>{{ $t('Quantity') }}: {{ p.count }}</span>
											</div>
											<el-icon
												class="micon micon-delete cart__font--muted cart__item-delete"
												@click.prevent.stop="handleDelete(p)"
											/>
										</nuxt-link>
									</li>
								</ul>
								<div class="cart__summary">
									<div class="cart__summary-info">
										<span class="cart__font--muted cart__summary-count">
											{{
												`${$t('Subtotal')} (${validList.length}${$t('items')})`
											}}
										</span>
									</div>
									<nuxt-link
										:to="$path('/user/cart')"
										class="mi-button mi-btn mi-btn--primary cart-footer__submit cart__jump-cart w-full"
										alt="userCart"
										aria-label="userCart"
									>
										{{ $t('Checkout') }}
									</nuxt-link>
								</div>
							</div>
							<span v-else>{{ $t('Your cart is empty') }}</span>
							<template #reference>
								<nuxt-link class="navigation__link" :to="$path('/user/cart')">
									<!-- ssr模式下刷新页面角标消失，暂时用client-only解决 -->
									<client-only>
										<el-badge
											:show-zero="false"
											:is-dot="appStore.isMobile"
											:value="cartCount"
											color="var(--iw-brand, var(--brand-orange))"
											class="shortcut__item--wrapper"
										>
											<i class="micon micon-shopping-cart shortcut__icon"></i>
										</el-badge>
									</client-only>
								</nuxt-link>
							</template>
						</el-popover>
						<!-- SSR 降级：直接渲染购物车图标，保证首屏可见、客户端接管后升级为 popover -->
						<template #fallback>
							<nuxt-link class="navigation__link" :to="$path('/user/cart')" :aria-label="$t('Checkout')">
								<i class="micon micon-shopping-cart shortcut__icon"></i>
							</nuxt-link>
						</template>
					</ClientOnly>
				</li>
				<!-- el-popover 内部 <Teleport> 在 SSR 下无目标容器，触发 hydration mismatch。
						整体包 ClientOnly，SSR 用 fallback 渲染账号图标，客户端接管后升级为 popover -->
				<ClientOnly>
					<el-popover
						v-if="appStore.isPC"
						class="navigation__item shortcut__item"
						popper-class="shortcut__view shortcut__view-account view-account"
						:show-arrow="false"
						:offset="0"
						popper-style="padding:0;width: -webkit-max-content;width: -moz-max-content;width: max-content;min-width:0;"
						width="max-content"
					>
						<template #reference>
							<li class="navigation__item shortcut__item">
								<nuxt-link class="navigation__link outline-none" :to="$path('/user')" :aria-label="$t('My account')">
									<i class="micon micon-account shortcut__icon"></i>
								</nuxt-link>
							</li>
						</template>
						<ul class="view-account__list">
							<template v-if="userStore.id">
								<li class="view-account__item">
									<a :href="$path('/user')" :aria-label="$t('My account')" class="view-account__link">
										{{ $t('My account') }}
									</a>
								</li>
								<li v-if="isTravel" class="view-account__item">
									<NuxtLink class="view-account__link" :to="$path('/user/my-travel')">
										{{ $t('iw.member.title') }}
									</NuxtLink>
								</li>
								<li class="view-account__item">
									<a :href="$path('/user/orderlist')" :aria-label="$t('My orders')" class="view-account__link">
										{{ $t('My orders') }}
									</a>
								</li>
								<li class="view-account__item">
									<a class="view-account__link cursor-pointer" :aria-label="$t('Sign out')" @click="logout">
										{{ $t('Sign out') }}
									</a>
								</li>
							</template>
							<template v-else>
								<li class="view-account__item">
									<a class="view-account__link" :href="`${$path(`/login`)}?redirect=${encodeURIComponent(route.fullPath)}`" :aria-label="$t('Sign in')">
										{{ $t('Sign in') }}
									</a>
								</li>
								<li class="view-account__item">
									<a class="view-account__link" :href="`${$path(`/login?type=1`)}&redirect=${encodeURIComponent(route.fullPath)}`" :aria-label="$t('Sign up')">
										{{ $t('Sign up') }}
									</a>
								</li>
							</template>
						</ul>
					</el-popover>
					<li v-else-if="isTravel" class="navigation__item shortcut__item">
						<NuxtLink class="navigation__link" :to="$path('/user')" :aria-label="$t('My account')">
							<IwIcon class="travel-account" name="person" />
						</NuxtLink>
					</li>
					<!-- SSR 直接渲染账号入口，客户端接管后升级为 popover -->
					<template #fallback>
						<li class="navigation__item shortcut__item">
							<nuxt-link class="navigation__link outline-none" :to="$path('/user')" :aria-label="$t('My account')">
								<i class="micon micon-account shortcut__icon"></i>
							</nuxt-link>
						</li>
					</template>
				</ClientOnly>
			</ul>
		</nav>
	</header>
	<AppSearch v-model="searchShow" />
</template>

<style lang="scss">
@import url('./AppHeader.scss');
</style>

<style lang="scss" scoped>
.navigation__menu-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 40px;
	height: 40px;
	background: none;
	border: none;
	cursor: pointer;
	color: var(--text-base);
	flex-shrink: 0;

	i {
		font-size: 22px;
	}
}

.skeleton-menu {
	display: flex;
	align-items: center;
	gap: 24px;
	flex: 1;
	justify-content: center;
}

.skeleton-menu-item {
	width: 60px;
	height: 20px;
	background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
	background-size: 200% 100%;
	animation: loading 1.5s infinite;
	border-radius: 4px;
}

@keyframes loading {
	0% {
		background-position: 200% 0;
	}
	100% {
		background-position: -200% 0;
	}
}
</style>
