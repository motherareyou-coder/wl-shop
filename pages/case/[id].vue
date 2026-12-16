<script setup lang="ts">
import type { CaseCommentVO } from '~/composables/useCaseShareApi'
import { destinationOfTitle, relatedByDestination } from '~/config/destinations'
import { photoCredits, photoMeta } from '~/config/trip-photos'

defineOptions({ name: 'CaseDetail' })
definePageMeta({ layout: 'travel', title: 'Trip Ideas' })

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const { domain } = useRuntimeConfig().public
// 非数字地址会落进 [id] 动态路由：直接 404
const id = parseRouteId(route.params.id)
if (id === null)
	failDetailPage(null, 'Itinerary not found', 'Failed to load itinerary')

// ===== 数据：promotion/case-share 详情 =====
// 行程正文是页面主体内容，必须服务端渲染（SEO 规范 §1.2），否则搜索引擎读到的是空页面
const { addBrowseCount, mapCase } = useCaseShareApi()

// 推荐行程、相关攻略都不依赖详情结果，和详情并发请求，缩短服务端渲染耗时
const [{ data: caseRaw, error: caseError }, allTrips, allGuides] = await Promise.all([
	useAPI<any>('promotion/case-share/get', { params: { id } }),
	// 行程库全站共用一份请求（见 useTripApi），和顶部导航菜单同源
	useAllTrips(),
	useGuides({ pageSize: 50 }, `case-${id}-guides`),
])

// 接口业务错误（行程不存在）或数据为空 → 真实 404；服务端故障 → 5xx，让搜索引擎稍后重试
if (caseError.value || !caseRaw.value)
	failDetailPage(caseError.value, 'Itinerary not found', 'Failed to load itinerary')
const detail = ref<any>(mapCase(caseRaw.value))

// 关联了真实订单的才是客户行程记录，其余一律按示例行程展示
const verified = computed(() => detail.value.orderId > 0)
// 标题形如「Yunnan · Kunming, Dali and Lijiang · 8 Days」，第一段是目的地
const destination = computed(() => String(detail.value.title || '').split('·')[0].trim())

// 正文可由会员提交、后台审核后输出，渲染前必须净化（v-html 只吃白名单标签）
const itineraryHtml = computed(() => toSafeRichText(detail.value.content))

// 沿途照片：与封面重复的不再展示
const photos = computed<any[]>(() => {
	const cover = detail.value.picUrl
	return (detail.value.images || [])
		.filter((url: string) => url && url !== cover)
		.map((url: string, index: number) => ({
			url,
			alt: photoMeta(url).alt || `${destination.value} · ${index + 1}`,
		}))
})
const credits = computed(() => photoCredits([detail.value.picUrl, ...(detail.value.images || [])].filter(Boolean)))

// ===== 相关行程：同目的地的优先，其次同定制类型，最多 3 个 =====
const relatedCases = computed<any[]>(() => {
	const service = detail.value?.serviceType
	const destination = destinationOfTitle(detail.value?.title)?.key
	return allTrips
		.filter(c => c.id !== id)
		.sort((a, b) =>
			Number(destinationOfTitle(b.title)?.key === destination) - Number(destinationOfTitle(a.title)?.key === destination)
			|| Number(b.serviceType === service) - Number(a.serviceType === service)
			|| b.id - a.id)
		.slice(0, 3)
})

// ===== 相关攻略：只取已发布的，和本行程同目的地（按标题判断），最多 3 篇 =====
const relatedGuides = computed<any[]>(() => relatedByDestination(detail.value?.title, allGuides))

// 回调内 $t 不可用（intlify 上下文限制），setup 期预计算
const caseListLabel = $t('tour.caseList.heroTitle') !== 'tour.caseList.heroTitle' ? $t('tour.caseList.heroTitle') : 'Trip Ideas'

const { gtag } = useGtag()
onMounted(() => {
	// 浏览量和评论是客户端行为，不参与服务端渲染
	addBrowseCount(id).catch(() => {})
	loadComments()
	gtag('event', 'screen_view', { screen_name: 'case-detail' })
})

// 动态面包屑：首页 > 行程参考 > [行程名]
route.meta.breadcrumb = [
	{ label: caseListLabel, to: '/case' },
	{ label: detail.value.title || '' },
]

useSEO({
	routeKey: 'articleDetail',
	title: detail.value.title || 'Trip Ideas',
	description: String(detail.value.introduction || '').slice(0, 160),
	keywords: [detail.value.title || '', destination.value].filter(Boolean),
	// 结构化数据里只放页面真实拥有的图片，没有封面就不输出 image
	image: detail.value.picUrl || undefined,
	type: 'article',
	article: {
		headline: detail.value.title || 'Trip Ideas',
		author: 'iswink Planning Team',
		authorIsOrganization: true,
		datePublished: detail.value.date,
	},
	breadcrumbs: [
		{ name: 'Home', url: domain },
		{ name: 'Trip Ideas', url: `${domain}/en/case` },
		{ name: detail.value.title || 'Itinerary', url: `${domain}${route.path}` },
	],
})

// 底部 CTA 按定制类型精准跳转（trip→/custom assistant→/companion full→/full）
const serviceCtaMap: Record<string, { link: string, labelKey: string, fallback: string }> = {
	trip: { link: '/custom', labelKey: 'tour.ctaNav.trip', fallback: 'Custom Trip' },
	assistant: { link: '/companion', labelKey: 'tour.ctaNav.assistant', fallback: 'Companion Service' },
	full: { link: '/full', labelKey: 'tour.ctaNav.full', fallback: 'Full Service' },
}
const serviceCta = computed(() => serviceCtaMap[detail.value!.serviceType] || serviceCtaMap.trip)

// type → 标签（走 i18n，与行程列表页同一套文案，英文站不出现硬编码中文）
const typeKeyMap: Record<string, string> = {
	business: 'tour.caseList.filterBusiness',
	family: 'tour.caseList.filterFamily',
	romantic: 'tour.caseList.filterRomantic',
	culture: 'tour.caseList.filterCulture',
	special: 'tour.caseList.filterSpecial',
	team: 'tour.caseList.filterTeam',
}
const serviceKeyMap: Record<string, string> = {
	trip: 'tour.caseList.serviceTrip',
	assistant: 'tour.caseList.serviceAssistant',
	full: 'tour.caseList.serviceFull',
}
// 模板里调用：只认接口约定的取值，其余返回空串（不显示该标签）
function typeLabel(type: string) {
	return typeKeyMap[type] ? $t(typeKeyMap[type]) : ''
}
function serviceLabel(serviceType: string) {
	return serviceKeyMap[serviceType] ? $t(serviceKeyMap[serviceType]) : ''
}
function tr(key: string, fallback: string) {
	return $t(key) !== key ? $t(key) : fallback
}

// ===== 右侧交流区：对接 promotion/case-share/comment*（游客可看，发表 / 回复 / 删除需登录）=====
const { commentPage, comment: commentApi, deleteComment, mapCaseComment } = useCaseShareApi()

// 一级评论（每条带 replies）；写操作成功后以远端为准刷新
const comments = ref<CaseCommentVO[]>([])
const commentsLoading = ref(false)

async function loadComments() {
	commentsLoading.value = true
	try {
		const res = await commentPage(id)
		comments.value = (res?.list || []).map(mapCaseComment)
	}
	catch {
		comments.value = []
	}
	finally {
		commentsLoading.value = false
	}
}

const commentText = ref('')
const submitting = ref(false)
const isLoggedIn = computed(() => !!userStore.accessToken)
// 事件回调内不可调用 $t/$path（无 setup 上下文，抛错被静默吞掉 → 游客操作无反馈），须在 setup 顶层预计算
const msgNeedLogin = $t('Please sign in first')
const msgCommentEmpty = $t('tour.caseDetail.commentEmpty')
const msgCommentOk = $t('tour.caseDetail.commentSuccess')
const msgDeleteOk = $t('tour.caseDetail.deleteSuccess')
const msgDeleteConfirm = $t('tour.caseDetail.deleteConfirm')
const loginRedirect = `${$path('/login')}?redirect=${encodeURIComponent(route.fullPath)}`

function requireLogin() {
	if (isLoggedIn.value)
		return true
	ElMessage.info(msgNeedLogin)
	router.push(loginRedirect)
	return false
}

// 当前登录用户（userStore 的 getter 为 user）。
// 文案在 setup 阶段算好：登录状态会在客户端变化，computed 重新求值时不在 setup 上下文里，$t 会报错
const mineLabel = $t('tour.caseDetail.mine')
const currentUser = computed(() => ({
	id: userStore.id,
	name: userStore.user?.nickname || mineLabel,
}))

// 回复目标：后端只支持回复一级评论，故对某条回复点「回复」时仍挂到其所属一级评论下
const replyTarget = ref<CaseCommentVO | null>(null)

function startReply(c: CaseCommentVO) {
	if (!requireLogin())
		return
	replyTarget.value = c
}

function cancelReply() {
	replyTarget.value = null
}

async function submitComment() {
	const text = commentText.value.trim()
	if (!text) {
		ElMessage.info(msgCommentEmpty)
		return
	}
	if (!requireLogin())
		return
	submitting.value = true
	try {
		await commentApi({ caseShareId: id, content: text, parentId: replyTarget.value?.id })
		commentText.value = ''
		replyTarget.value = null
		ElMessage.success(msgCommentOk)
		await loadComments()
	}
	catch {
		// 全局拦截器已弹错误提示
	}
	finally {
		submitting.value = false
	}
}

async function removeComment(c: CaseCommentVO) {
	try {
		await ElMessageBox.confirm(msgDeleteConfirm, { type: 'warning' })
	}
	catch {
		return // 用户取消
	}
	try {
		await deleteComment(c.id)
		ElMessage.success(msgDeleteOk)
		if (replyTarget.value?.id === c.id)
			replyTarget.value = null
		await loadComments()
	}
	catch {
		// 全局拦截器已弹错误提示
	}
}

// 交流总数 = 一级评论 + 回复
const commentCount = computed(() => comments.value.reduce((n, c) => n + 1 + c.replies.length, 0))

function avatarText(c: CaseCommentVO) {
	return (c.name || '?').charAt(0).toUpperCase()
}
</script>

<template>
	<div v-if="detail" class="case-detail-page">
		<div class="case-detail__container">
			<!-- 双栏布局：左主内容 + 右交流区 -->
			<div class="case-detail__layout">
				<!-- ========== 左侧：主要内容 ========== -->
				<main class="case-detail__main">
					<!-- ① 行程头图 + 标题 + 快速信息 -->
					<header class="case-detail__hero">
						<div class="case-detail__hero-media">
							<TripPhoto
								v-if="detail.picUrl"
								:src="detail.picUrl"
								:alt="detail.title"
								class="case-detail__hero-image"
								:width="1600"
								:height="820"
								eager
								sizes="(max-width: 1024px) 100vw, 80vw"
							/>
							<span v-else class="case-detail__hero-fallback">{{ destination }}</span>
						</div>
						<div class="case-detail__hero-body">
							<div class="case-detail__hero-tags">
								<span v-if="typeLabel(detail.type)" class="case-detail__type-tag">{{ typeLabel(detail.type) }}</span>
								<span v-if="serviceLabel(detail.serviceType)" class="case-detail__service-tag">{{ serviceLabel(detail.serviceType) }}</span>
								<!-- 「已验证订单」只给关联了真实订单的行程展示，其余明确标为示例行程 -->
								<span v-if="verified" class="case-detail__badge">✓ {{ $t('tour.caseDetail.verifiedOrder') }}</span>
								<span v-else class="case-detail__badge">{{ $t('tour.caseList.sampleBadge') }}</span>
							</div>
							<!-- h1 = 行程名（含目的地关键词） -->
							<h1 class="case-detail__route">
								{{ detail.title }}
							</h1>
							<!-- 只有真实客户行程才显示客户署名和出行日期 -->
							<p v-if="verified" class="case-detail__name">
								{{ detail.author }} · {{ detail.date }}
							</p>
							<ul class="case-detail__quick">
								<li v-if="detail.days">
									<span>{{ $t('tour.caseDetail.days') }}</span>
									<strong>{{ $t('tour.caseList.daysLabel', { n: detail.days }) }}</strong>
								</li>
								<li v-if="detail.people">
									<span>{{ $t('tour.caseDetail.people') }}</span>
									<strong>{{ detail.people }}</strong>
								</li>
								<li v-if="detail.budget">
									<span>{{ $t('tour.caseDetail.budget') }}</span>
									<strong>{{ detail.budget }}</strong>
								</li>
							</ul>
						</div>
					</header>

					<!-- ② 行程概览 -->
					<section v-if="detail.introduction" class="case-detail__panel">
						<h2 class="case-detail__section-title">
							{{ $t('tour.caseDetail.overviewTitle') }}
						</h2>
						<p class="case-detail__overview">
							{{ detail.introduction }}
						</p>
					</section>

					<!-- ③ 示例行程说明：没有关联真实订单的行程，在正文前讲清楚这是什么、价格怎么来 -->
					<div v-if="!verified" class="case-detail__note">
						<p>{{ $t('tour.caseDetail.sampleNote') }}</p>
						<p v-if="detail.budget">
							{{ $t('tour.caseDetail.budgetNote') }}
						</p>
					</div>

					<!-- ④ 逐日行程（后台富文本，渲染前已净化） -->
					<section v-if="itineraryHtml" class="case-detail__panel">
						<h2 class="case-detail__section-title">
							{{ $t('tour.caseDetail.itineraryTitle') }}
						</h2>
						<div class="case-detail__rich rich-text" v-html="itineraryHtml"></div>
					</section>

					<!-- ⑤ 沿途照片 -->
					<section v-if="photos.length" class="case-detail__panel">
						<h2 class="case-detail__section-title">
							{{ $t('tour.caseDetail.photosTitle') }}
						</h2>
						<div class="case-detail__photo-grid" :class="{ 'case-detail__photo-grid--single': photos.length === 1 }">
							<figure v-for="photo in photos" :key="photo.url" class="case-detail__photo">
								<TripPhoto
									:src="photo.url"
									:alt="photo.alt"
									class="case-detail__photo-image"
									:width="800"
									:height="600"
									sizes="(max-width: 720px) 100vw, 40vw"
								/>
							</figure>
						</div>
						<!-- 摄影师署名：有登记才显示 -->
						<p v-if="credits.length" class="case-detail__credits">
							{{ $t('tour.caseDetail.photoCredits') }}: {{ credits.map(c => c.name).join(', ') }}
						</p>
					</section>

					<!-- ⑥ 相关攻略：同目的地的已发布攻略（没有就不显示这一块） -->
					<section v-if="relatedGuides.length" class="case-detail__related">
						<h2 class="case-detail__section-title">
							{{ $t('tour.caseDetail.relatedGuidesTitle') }}
						</h2>
						<div class="case-detail__related-grid">
							<GuideCard v-for="g in relatedGuides" :key="g.id" :item="g" />
						</div>
					</section>

					<!-- ⑦ 相关行程 -->
					<section v-if="relatedCases.length" class="case-detail__related">
						<h2 class="case-detail__section-title">
							{{ $t('tour.caseDetail.relatedTitle') }}
						</h2>
						<div class="case-detail__related-grid">
							<TripCard v-for="c in relatedCases" :key="c.id" :item="c" />
						</div>
					</section>

					<!-- ⑧ CTA -->
					<section class="case-detail__cta">
						<h2 class="case-detail__cta-title">
							{{ tr('tour.caseDetail.ctaTitle', 'Customize a Similar Trip') }}
						</h2>
						<p class="case-detail__cta-desc">
							{{ tr('tour.caseDetail.ctaDesc', 'iswink customizes your exclusive China journey') }}
						</p>
						<NuxtLink class="case-detail__cta-btn" :to="$path(serviceCta.link)">
							{{ tr(serviceCta.labelKey, serviceCta.fallback) }} →
						</NuxtLink>
					</section>
				</main>

				<!-- ========== 右侧：交流区（sticky） ========== -->
				<aside class="case-detail__aside">
					<div class="case-detail__comments">
						<!-- 交流区标题 -->
						<div class="case-detail__comments-header">
							<h2 class="case-detail__comments-title">
								{{ tr('tour.caseDetail.discussionTitle', 'Discussion') }}
							</h2>
							<span class="case-detail__comments-count">{{ commentCount }}</span>
						</div>

						<!-- 输入区 -->
						<div class="case-detail__comment-input">
							<div v-if="!isLoggedIn" class="case-detail__login-hint">
								<p>{{ tr('tour.caseDetail.loginToComment', 'Sign in to join the discussion') }}</p>
								<NuxtLink :to="`${$path('/login')}?redirect=${encodeURIComponent(route.fullPath)}`" class="case-detail__login-btn">
									{{ $t('Please sign in first') }}
								</NuxtLink>
							</div>
							<template v-else>
								<div class="case-detail__input-user">
									<span class="case-detail__input-avatar">{{ currentUser.name.charAt(0) }}</span>
									<span class="case-detail__input-name">{{ currentUser.name }}</span>
								</div>
								<!-- 回复条：点某条评论的「回复」后出现 -->
								<div v-if="replyTarget" class="case-detail__reply-bar">
									<span>{{ tr('tour.caseDetail.reply', 'Reply') }} @{{ replyTarget.name }}</span>
									<button type="button" @click="cancelReply">
										{{ tr('tour.caseDetail.cancelReply', 'Cancel reply') }}
									</button>
								</div>
								<el-input
									v-model="commentText"
									type="textarea"
									:rows="3"
									:placeholder="tr('tour.caseDetail.commentPlaceholder', 'Share your thoughts or ask a question...')"
									:maxlength="500"
									show-word-limit
									class="case-detail__textarea"
								/>
								<button
									type="button"
									class="case-detail__submit-btn"
									:disabled="submitting || !commentText.trim()"
									@click="submitComment"
								>
									{{ submitting ? tr('tour.caseDetail.commentSubmitting', 'Posting...') : tr('tour.caseDetail.submitComment', 'Post') }}
								</button>
							</template>
						</div>

						<!-- 评论列表：一级评论 + 其下回复（数据来自 promotion/case-share/comment-page） -->
						<div class="case-detail__comment-list">
							<div v-if="commentsLoading" class="case-detail__comment-empty">
								{{ $t('Loading') }}
							</div>
							<div v-else-if="!comments.length" class="case-detail__comment-empty">
								{{ tr('tour.caseDetail.noComments', 'No comments yet') }}
							</div>
							<template v-for="comment in comments" :key="comment.id">
								<div
									class="case-detail__comment-item"
									:class="{ 'case-detail__comment-item--mine': comment.userId === currentUser.id }"
								>
									<div class="case-detail__comment-avatar">
										<img v-if="comment.avatar" :src="comment.avatar" :alt="comment.name" referrerpolicy="no-referrer">
										<template v-else>
											{{ avatarText(comment) }}
										</template>
									</div>
									<div class="case-detail__comment-body">
										<div class="case-detail__comment-meta">
											<span class="case-detail__comment-name">{{ comment.name }}</span>
											<span v-if="comment.userId === currentUser.id" class="case-detail__comment-tag">{{ tr('tour.caseDetail.mine', 'Me') }}</span>
											<span class="case-detail__comment-date">{{ comment.date }}</span>
										</div>
										<p class="case-detail__comment-text">
											{{ comment.content }}
										</p>
										<div class="case-detail__comment-actions">
											<button type="button" class="case-detail__comment-btn" @click="startReply(comment)">
												{{ tr('tour.caseDetail.reply', 'Reply') }}
											</button>
											<button
												v-if="comment.userId === currentUser.id" type="button"
												class="case-detail__comment-btn case-detail__comment-btn--danger"
												@click="removeComment(comment)"
											>
												{{ tr('tour.caseDetail.delete', 'Delete') }}
											</button>
										</div>

										<!-- 该评论下的回复（后端只允许回复一级评论，故这里的「回复」仍指向一级评论） -->
										<div v-if="comment.replies.length" class="case-detail__comment-replies">
											<div
												v-for="r in comment.replies" :key="r.id"
												class="case-detail__comment-item case-detail__comment-item--reply"
												:class="{ 'case-detail__comment-item--mine': r.userId === currentUser.id }"
											>
												<div class="case-detail__comment-avatar case-detail__comment-avatar--sm">
													<img v-if="r.avatar" :src="r.avatar" :alt="r.name" referrerpolicy="no-referrer">
													<template v-else>
														{{ avatarText(r) }}
													</template>
												</div>
												<div class="case-detail__comment-body">
													<div class="case-detail__comment-meta">
														<span class="case-detail__comment-name">{{ r.name }}</span>
														<span v-if="r.userId === currentUser.id" class="case-detail__comment-tag">{{ tr('tour.caseDetail.mine', 'Me') }}</span>
														<span class="case-detail__comment-date">{{ r.date }}</span>
													</div>
													<p class="case-detail__comment-text">
														<span v-if="r.replyTo" class="case-detail__comment-replyto">{{ tr('tour.caseDetail.reply', 'Reply') }} @{{ r.replyTo }}</span>{{ r.content }}
													</p>
													<div class="case-detail__comment-actions">
														<button type="button" class="case-detail__comment-btn" @click="startReply(comment)">
															{{ tr('tour.caseDetail.reply', 'Reply') }}
														</button>
														<button
															v-if="r.userId === currentUser.id" type="button"
															class="case-detail__comment-btn case-detail__comment-btn--danger"
															@click="removeComment(r)"
														>
															{{ tr('tour.caseDetail.delete', 'Delete') }}
														</button>
													</div>
												</div>
											</div>
										</div>
									</div>
								</div>
							</template>
						</div>
					</div>
				</aside>
			</div>
		</div>
	</div>
</template>

<style lang="scss" scoped>
/* ===== 通用变量 ===== */
$gold: #A16207;
$gold-light: #CA8A04;
$gold-lighter: #D4A437;
$gold-bg: #FAF2E0;
$dark-bg: #1C1917;
$dark-bg-2: #292524;
$text-base: #191919;
$text-secondary: #6b6b6b;
$text-tertiary: #898989;
$border-warm: #f0ebe0;
$bg-light-grey: #f5f5f5;

.case-detail-page {
	background: $bg-light-grey;
	min-height: 100vh;
}

.case-detail__container {
	max-width: var(--max-width-1400);
	margin: 0 auto;
	padding: 24px 24px 80px;

	@media (max-width: 720px) {
		padding: 16px 16px 60px;
	}
}

/* ===== 双栏布局 ===== */
.case-detail__layout {
	display: grid;
	grid-template-columns: minmax(0, 1fr) 340px;
	gap: 24px;
	align-items: start;

	@media (max-width: 1024px) {
		grid-template-columns: 1fr;
	}
}

/* ========== 左侧主内容 ========== */
.case-detail__main {
	min-width: 0; /* 防止 grid 子元素溢出 */
}

/* ===== ① 行程头图 ===== */
.case-detail {
	&__hero {
		background: #fff;
		border: 1px solid $border-warm;
		border-radius: 16px;
		margin-bottom: 24px;
		overflow: hidden;
		box-shadow: 0 2px 16px rgba(0, 0, 0, 0.04);
	}

	&__hero-media {
		aspect-ratio: 1600 / 820;
		background: linear-gradient(135deg, #44403C, $dark-bg);
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
	}

	&__hero-image {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	&__hero-fallback {
		font-size: clamp(24px, 4vw, 36px);
		font-weight: 700;
		color: #fff;
		letter-spacing: 0.04em;
	}

	&__hero-body {
		padding: 28px 32px 32px;
	}

	&__hero-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-bottom: 14px;
	}

	&__type-tag,
	&__service-tag {
		font-size: 12px;
		font-weight: 600;
		padding: 4px 12px;
		border-radius: 999px;
	}

	/* 出行场景：金底白字 */
	&__type-tag {
		background: linear-gradient(135deg, $gold, $gold-light);
		color: #fff;
	}

	/* 定制类型：描边 */
	&__service-tag {
		border: 1px solid $gold;
		color: $gold;
	}

	/* 示例行程 / 已验证订单 */
	&__badge {
		font-size: 12px;
		font-weight: 600;
		padding: 4px 12px;
		border-radius: 999px;
		background: $text-base;
		color: #fff;
	}

	&__route {
		font-size: clamp(24px, 3.4vw, 34px);
		font-weight: 800;
		line-height: 1.3;
		color: $text-base;
		margin: 0 0 8px;
	}

	&__name {
		font-size: 14px;
		color: $text-secondary;
		margin: 0 0 16px;
	}

	/* 快速信息：时长 / 出行人数 / 预算 */
	&__quick {
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin: 18px 0 0;
		padding: 0;

		li {
			flex: 1 1 180px;
			background: $bg-light-grey;
			border-radius: 10px;
			padding: 12px 16px;
			display: flex;
			flex-direction: column;
			gap: 4px;
			min-width: 0;
		}

		span {
			font-size: 12px;
			color: $text-tertiary;
		}

		strong {
			font-size: 15px;
			font-weight: 700;
			color: $text-base;
		}
	}
}

/* ===== ②–⑤ 通用白色内容卡 ===== */
.case-detail__panel {
	background: #fff;
	border: 1px solid $border-warm;
	border-radius: 16px;
	padding: 32px 36px;
	margin-bottom: 24px;
}

.case-detail__section-title {
	font-size: 22px;
	font-weight: 700;
	color: $text-base;
	margin: 0 0 18px;
	padding-left: 12px;
	border-left: 3px solid $gold;
}

.case-detail__overview {
	font-size: 16px;
	line-height: 1.9;
	color: $text-base;
	margin: 0;
	white-space: pre-wrap;
}

/* ===== ③ 示例行程说明 ===== */
.case-detail__note {
	background: $gold-bg;
	border: 1px solid #F0DEA0;
	border-radius: 12px;
	padding: 16px 20px;
	margin-bottom: 24px;

	p {
		font-size: 13px;
		line-height: 1.75;
		color: #57534E;
		margin: 0;

		& + p {
			margin-top: 6px;
		}
	}
}

/* ===== ④ 富文本行程：排版规则在全局 assets/css/rich-text.scss（.rich-text） ===== */

/* ===== ⑤ 沿途照片 ===== */
.case-detail__photo-grid {
	display: grid;
	grid-template-columns: repeat(2, 1fr);
	gap: 12px;

	&--single {
		grid-template-columns: 1fr;
	}
}

.case-detail__photo {
	margin: 0;
	border-radius: 12px;
	overflow: hidden;
	background: $bg-light-grey;
}

.case-detail__photo-image {
	display: block;
	width: 100%;
	height: 100%;
	aspect-ratio: 4 / 3;
	object-fit: cover;
}

.case-detail__credits {
	font-size: 12px;
	color: $text-tertiary;
	margin: 12px 0 0;
}

/* ===== ⑥ 相关行程 ===== */
.case-detail__related {
	margin-bottom: 24px;
}

.case-detail__related-grid {
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 20px;
}

/* ===== ⑦ CTA ===== */
.case-detail__cta {
	background: linear-gradient(135deg, $dark-bg, $dark-bg-2);
	border-radius: 16px;
	padding: 48px 32px;
	text-align: center;
	position: relative;
	overflow: hidden;

	&::before {
		content: '';
		position: absolute;
		inset: 0;
		background: radial-gradient(circle at 50% 50%, rgba(161, 98, 7, 0.2), transparent 50%);
	}
}

.case-detail__cta-title {
	position: relative;
	z-index: 1;
	color: #fff;
	font-size: clamp(22px, 3.5vw, 28px);
	font-weight: 700;
	margin: 0 0 10px;
}

.case-detail__cta-desc {
	position: relative;
	z-index: 1;
	color: rgba(255, 255, 255, 0.7);
	font-size: 15px;
	margin: 0 0 24px;
	line-height: 1.6;
}

.case-detail__cta-btn {
	position: relative;
	z-index: 1;
	display: inline-block;
	background: linear-gradient(135deg, $gold, $gold-light);
	border-radius: 999px;
	color: #fff;
	font-size: 16px;
	font-weight: 600;
	padding: 14px 40px;
	text-decoration: none;
	transition: transform 0.2s, box-shadow 0.2s;

	&:hover {
		transform: translateY(-2px);
		box-shadow: 0 8px 24px rgba(161, 98, 7, 0.4);
	}
}

/* ========== 右侧交流区 ========== */
.case-detail__aside {
	position: sticky;
	top: 80px; /* 避开 sticky header */

	@media (max-width: 1024px) {
		position: static;
	}
}

.case-detail__comments {
	background: #fff;
	border: 1px solid $border-warm;
	border-radius: 16px;
	overflow: hidden;
	box-shadow: 0 2px 16px rgba(0, 0, 0, 0.04);

	&-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 20px 24px;
		border-bottom: 1px solid $border-warm;
		background: linear-gradient(135deg, rgba(250, 242, 224, 0.5), transparent);
	}

	&-title {
		font-size: 16px;
		font-weight: 700;
		color: $text-base;
		margin: 0;
	}

	&-count {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 24px;
		height: 24px;
		padding: 0 8px;
		border-radius: 999px;
		background: $gold-bg;
		color: $gold;
		font-size: 12px;
		font-weight: 700;
	}
}

/* 输入区 */
.case-detail__comment-input {
	padding: 20px 24px;
	border-bottom: 1px solid $border-warm;
}

.case-detail__login-hint {
	text-align: center;
	padding: 8px 0;

	p {
		font-size: 14px;
		color: $text-secondary;
		margin: 0 0 12px;
	}
}

.case-detail__login-btn {
	display: inline-block;
	padding: 8px 24px;
	font-size: 14px;
	font-weight: 600;
	border-radius: 999px;
	background: linear-gradient(135deg, $gold, $gold-light);
	color: #fff;
	text-decoration: none;
	transition: transform 0.2s, box-shadow 0.2s;

	&:hover {
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(161, 98, 7, 0.3);
	}
}

.case-detail__input-user {
	display: flex;
	align-items: center;
	gap: 8px;
	margin-bottom: 10px;
}

.case-detail__input-avatar {
	width: 28px;
	height: 28px;
	border-radius: 50%;
	background: linear-gradient(135deg, $gold, $gold-light);
	color: #fff;
	font-size: 13px;
	font-weight: 700;
	display: flex;
	align-items: center;
	justify-content: center;
}

.case-detail__input-name {
	font-size: 13px;
	font-weight: 600;
	color: $text-base;
}

.case-detail__textarea {
	margin-bottom: 10px;

	:deep(.mi-textarea__inner) {
		border-radius: 8px;
		border-color: $border-warm;
		font-size: 14px;
		resize: none;

		&:focus {
			border-color: $gold;
		}
	}
}

.case-detail__submit-btn {
	width: 100%;
	padding: 10px;
	font-size: 14px;
	font-weight: 600;
	border-radius: 999px;
	background: linear-gradient(135deg, $gold, $gold-light);
	color: #fff;
	border: none;
	cursor: pointer;
	transition: all 0.3s;

	&:hover:not(:disabled) {
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(161, 98, 7, 0.3);
	}

	&:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
}

/* 交流列表 */
.case-detail__comment-list {
	max-height: 600px;
	overflow-y: auto;
	padding: 8px 0;

	&::-webkit-scrollbar {
		width: 4px;
	}

	&::-webkit-scrollbar-thumb {
		background: #d6d0c0;
		border-radius: 2px;
	}
}

.case-detail__comment-empty {
	padding: 32px 24px;
	text-align: center;
	font-size: 14px;
	color: $text-tertiary;
}

.case-detail__comment-item {
	display: flex;
	gap: 12px;
	padding: 16px 24px;
	transition: background 0.2s;

	&:hover {
		background: rgba(250, 242, 224, 0.3);
	}

	&--mine {
		background: rgba(250, 242, 224, 0.4);
	}
}

.case-detail__comment-avatar {
	width: 36px;
	height: 36px;
	border-radius: 50%;
	background: linear-gradient(135deg, #898989, #6b6b6b);
	color: #fff;
	font-size: 14px;
	font-weight: 700;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;

	img {
		width: 100%;
		height: 100%;
		border-radius: 50%;
		object-fit: cover;
	}

	&--sm {
		width: 28px;
		height: 28px;
		font-size: 12px;
	}
}

.case-detail__comment-item--mine .case-detail__comment-avatar {
	background: linear-gradient(135deg, $gold, $gold-light);
}

.case-detail__comment-body {
	flex: 1;
	min-width: 0;
}

.case-detail__comment-meta {
	display: flex;
	align-items: center;
	gap: 6px;
	margin-bottom: 6px;
}

.case-detail__comment-name {
	font-size: 13px;
	font-weight: 600;
	color: $text-base;
}

.case-detail__comment-tag {
	font-size: 10px;
	font-weight: 700;
	padding: 1px 6px;
	border-radius: 4px;
	background: $gold;
	color: #fff;
}

.case-detail__comment-date {
	font-size: 12px;
	color: $text-tertiary;
	margin-left: auto;
}

.case-detail__comment-text {
	font-size: 14px;
	line-height: 1.7;
	color: $text-base;
	margin: 0 0 8px;
	word-break: break-word;
}

/* 评论操作（回复 / 删除）与回复列表 */
.case-detail__comment-actions {
	display: flex;
	align-items: center;
	gap: 4px;
}

.case-detail__comment-btn {
	font-family: inherit;
	font-size: 12px;
	color: $text-tertiary;
	background: none;
	border: none;
	cursor: pointer;
	padding: 2px 8px;
	border-radius: 999px;
	transition: all 0.2s;

	&:hover {
		color: $gold;
		background: $gold-bg;
	}

	&--danger:hover {
		color: #E03131;
		background: rgba(224, 49, 49, 0.08);
	}
}

.case-detail__comment-replies {
	margin-top: 10px;
	padding-left: 10px;
	border-left: 2px solid $border-warm;

	/* 嵌套在一级评论里：去掉外层条目的左右留白与 hover 底色 */
	.case-detail__comment-item {
		padding: 10px 0 10px 4px;

		&:hover {
			background: transparent;
		}

		&--mine {
			background: transparent;
		}
	}
}

.case-detail__comment-replyto {
	color: $gold;
	margin-right: 4px;
}

/* 回复条（输入区顶部） */
.case-detail__reply-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	margin-bottom: 10px;
	padding: 6px 10px;
	border-radius: 8px;
	background: $gold-bg;
	color: $gold;
	font-size: 13px;
	font-weight: 600;

	button {
		font-family: inherit;
		font-size: 12px;
		color: $text-tertiary;
		background: none;
		border: none;
		cursor: pointer;
		padding: 2px 6px;

		&:hover {
			color: $text-base;
		}
	}
}

/* ===== 响应式 ===== */
@media (max-width: 1024px) {
	.case-detail__related-grid {
		grid-template-columns: repeat(2, 1fr);
	}
}

@media (max-width: 720px) {
	.case-detail {
		&__hero-body {
			padding: 20px;
		}

		&__quick {
			flex-direction: column;

			li {
				flex: none;
			}
		}
	}

	.case-detail__panel {
		padding: 24px 20px;
	}

	.case-detail__photo-grid {
		grid-template-columns: 1fr;
	}

	.case-detail__related-grid {
		grid-template-columns: 1fr;
	}

	.case-detail__cta {
		padding: 36px 24px;
	}
}
</style>
