<script setup lang="ts">
import type { CaseCommentVO } from '~/composables/useCaseShareApi'
import { contentImageUrls, useRichTextPhotos, withRichPhotos } from '~/composables/useRichTextPhotos'
import { relatedByCategory } from '~/config/destinations'
import { originalPhotoUrl, photoCredits } from '~/config/trip-photos'

defineOptions({ name: 'IwJourneyDetail' })
const props = defineProps<{ story?: boolean }>()

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const { domain } = useRuntimeConfig().public
// 非数字地址会落进 [id] 动态路由：直接 404
const id = parseRouteId(route.params.id)
if (id === null)
	failDetailPage(null, 'Itinerary not found', 'Failed to load itinerary')

const { addBrowseCount, mapCase } = useCaseShareApi()
const [{ data: caseRaw, error: caseError }, picks, allTrips] = await Promise.all([
	useAPI<any>(`${catalogApi}/${props.story ? 'story-get' : 'trip-get'}`, { params: { id } }),
	props.story ? null : useDiscovery({ tripId: id, limit: 4 }),
	useAllTrips(),
])
if (caseError.value || !caseRaw.value || (props.story && !caseRaw.value.verified))
	failDetailPage(caseError.value, 'Itinerary not found', 'Failed to load itinerary')
const detail = ref(mapCase(caseRaw.value))
const verified = props.story
const pace = String(caseRaw.value.pace || '')
const linkedTripIds: number[] = caseRaw.value.tripIds || []
const [hosts, places] = await Promise.all([
	useFeaturedHosts(verified ? (caseRaw.value.hostIds || []) : []),
	useDestinations(),
	useGuideCategories(),
])
const stops = (caseRaw.value.destinationIds || []).flatMap((placeId: number) => places.filter(place => place.id === placeId)) as typeof places
const relatedCases = verified
	? allTrips.filter(trip => linkedTripIds.includes(trip.id))
	: relatedByCategory(detail.value.categoryIds, allTrips, id, 3)
const relatedGuides = picks?.guides || []
const sourceQuery = verified ? `caseId=${id}` : `journey=${id}`
const customise = `${$path('/custom')}?${sourceQuery}#custom-form`
const subtitle = detail.value.title.split('·').slice(1).join(' · ').trim()
const articleDate = contentDate(caseRaw.value.createTime)
const byline = verified ? detail.value.author : $t('iw.journal.defaultAuthor')

// 标题形如「Yunnan · Kunming, Dali and Lijiang · 8 Days」，第一段是目的地
const destination = computed(() => String(detail.value.title || '').split('·')[0].trim())

// 正文里直接插入的照片（后台把图放在对应那一天的段落后面）：说明和署名同样存在后台文件表，按地址批量取
const contentPhotos = contentImageUrls(detail.value.content)
const contentPhotoMeta = await useFileMetaMap(contentPhotos.map(url => originalPhotoUrl(url)))

// 正文可由会员提交、后台审核后输出，渲染前必须净化（v-html 只吃白名单标签）；图片只放行图床上的，
// 净化后再补上分档地址、懒加载和图注。正文栏宽 728px，窄屏占满一屏
// 正文栏的实际宽度（2026-12-23 实测）：1024 及以下单栏约 89vw，以上双栏约 59vw，最宽 994px
const itineraryHtml = computed(() =>
	withRichPhotos(toSafeRichText(detail.value.content, { images: true }), contentPhotoMeta, '(max-width: 1024px) 89vw, (max-width: 1560px) 59vw, 994px'))
// 图床转换地址加载失败时，正文里的图片退回原图
// 在净化后的 HTML 里识别运营按天编写的行程。其他格式完整保留，不推测行程天数。
const itinerary = computed(() => {
	const html = itineraryHtml.value || ''
	const headings = [...html.matchAll(/<h[2-4](?:\s[^>]*)?>\s*Day\s+(\d+)\s*[·:—–-]([^<>]+)<\/h[2-4]>/gi)]
	if (!headings.length)
		return { intro: html, days: [] }
	return {
		intro: html.slice(0, headings[0].index),
		days: headings.map((heading, i) => ({
			number: heading[1],
			title: heading[2].trim().replaceAll('&amp;', '&'),
			body: html.slice(heading.index + heading[0].length, headings[i + 1]?.index),
		})),
	}
})

const { onImgError, recover } = useRichTextPhotos()
const richTextEl = ref<HTMLElement>()

// 图片的说明和署名来自后台文件表（接口按封面 + 图集的顺序带出），按地址查
const photoMetaByUrl = computed(() => new Map<string, any>((detail.value.imageMeta || []).map((meta: any) => [meta.url, meta])))
const photoMeta = (url: string) => photoMetaByUrl.value.get(url)

// 已经放进正文的照片（连同它的大小两档地址），不再出现在末尾的图集里
const inlinePhotoUrls = new Set(contentPhotos.flatMap(url => [url, originalPhotoUrl(url)]))

// 沿途照片：没有放进正文的那部分；与封面重复的不再展示；没有登记说明的图片用「目的地 · 序号」兜底
const photos = computed<any[]>(() => {
	const cover = detail.value.picUrl
	return (detail.value.images || [])
		.filter((url: string) => url && url !== cover && !inlinePhotoUrls.has(url))
		.map((url: string, index: number) => ({
			url,
			alt: photoMeta(url)?.alt || `${destination.value} · ${index + 1}`,
		}))
})
// 署名：封面、图集和正文照片里有署名的（去重）
const credits = computed(() => photoCredits([
	...[detail.value.picUrl, ...(detail.value.images || [])].filter(Boolean).map(photoMeta),
	...contentPhotos.map(url => contentPhotoMeta[originalPhotoUrl(url)] || contentPhotoMeta[url]),
]))

// ===== 相关行程：和本行程有共同分类的优先，没有时退回同定制类型、最新的，最多 3 个 =====
// 回调内 $t 不可用（intlify 上下文限制），setup 期预计算
const caseListLabel = $t('tour.caseList.heroTitle') !== 'tour.caseList.heroTitle' ? $t('tour.caseList.heroTitle') : 'Trip Ideas'

const { gtag } = useGtag()
const commentsReady = ref(false)
onMounted(() => {
	commentsReady.value = true
	// 正文是服务端渲染的，图片可能在脚本接管前就已加载失败，那时没有 error 事件；挂载后补查一次
	recover(richTextEl.value)
	// 浏览量和评论是客户端行为，不参与服务端渲染
	if (verified) {
		addBrowseCount(id).catch(() => {})
		loadComments()
	}
	else {
		$api(`${catalogApi}/trip-browse`, { method: 'put', params: { id } }).catch(() => {})
	}
	gtag('event', 'screen_view', { screen_name: verified ? 'case-detail' : 'trip-detail' })
})

// 动态面包屑：首页 > 行程参考 > [行程名]
const breadcrumbs = [
	{ label: caseListLabel, to: '/case' },
	{ label: detail.value.title || '' },
]
route.meta.breadcrumb = breadcrumbs

useSEO({
	routeKey: verified ? 'caseDetail' : 'tripDetail',
	noIndex: !canIndexTravel('case', caseRaw.value),
	title: detail.value.title || 'Trip Ideas',
	description: String(detail.value.introduction || '').slice(0, 160),
	keywords: [detail.value.title || '', destination.value].filter(Boolean),
	// 结构化数据里只放页面真实拥有的图片，没有封面就不输出 image
	image: detail.value.picUrl || undefined,
	type: 'article',
	article: {
		headline: detail.value.title || 'Trip Ideas',
		author: byline || undefined,
		authorIsOrganization: !verified,
		datePublished: articleDate,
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
const localPath = useLocalePath()
const serviceCta = computed(() => {
	const action = serviceCtaMap[detail.value.serviceType] || serviceCtaMap.trip
	return { ...action, link: `${localPath(action.link)}?${sourceQuery}` }
})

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
const commentsFailed = ref(false)
const notify = useSiteFeedback()

async function loadComments() {
	commentsLoading.value = true
	commentsFailed.value = false
	try {
		const res = await commentPage(id)
		comments.value = (res?.list || []).map(mapCaseComment)
	}
	catch {
		comments.value = []
		commentsFailed.value = true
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
	notify(msgNeedLogin)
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
		notify(msgCommentEmpty)
		return
	}
	if (!requireLogin())
		return
	submitting.value = true
	try {
		await commentApi({ caseShareId: id, content: text, parentId: replyTarget.value?.id })
		commentText.value = ''
		replyTarget.value = null
		notify(msgCommentOk, 'success')
		await loadComments()
	}
	catch {
		// 全局拦截器已弹错误提示
	}
	finally {
		submitting.value = false
	}
}

const confirmOpen = ref(false)
const selectedComment = ref<CaseCommentVO>()
function removeComment(comment: CaseCommentVO) {
	selectedComment.value = comment
	confirmOpen.value = true
}
async function confirmDelete() {
	const comment = selectedComment.value
	if (!comment || !requireLogin() || comment.userId !== currentUser.value.id)
		return
	await deleteComment(comment.id)
	notify(msgDeleteOk, 'success')
	if (replyTarget.value?.id === comment.id)
		replyTarget.value = null
	await loadComments()
}

// 交流总数 = 一级评论 + 回复
const commentCount = computed(() => comments.value.reduce((n, c) => n + 1 + c.replies.length, 0))

function avatarText(c: CaseCommentVO) {
	return (c.name || '?').charAt(0).toUpperCase()
}
</script>

<template>
	<div class="itinerary j-page">
		<IwBreadcrumb class="j-crumbs" :items="breadcrumbs" />
		<template v-if="verified">
			<header class="j-article-top">
				<div class="j-label">
					{{ $t('explore.story') }} · {{ $t('tour.caseDetail.verifiedOrder') }}
				</div>
				<h1 class="j-title">
					{{ detail.title }}
				</h1>
				<p v-if="byline || articleDate" class="j-label">
					{{ byline }} <time v-if="articleDate" :datetime="articleDate">{{ formatGuideDate(articleDate) }}</time>
				</p>
				<p class="j-lead">
					{{ detail.introduction }}
				</p>
			</header>
			<div v-if="detail.picUrl" class="j-visual j-cover">
				<TripPhoto :src="detail.picUrl" :alt="detail.title" eager sizes="90vw" />
			</div>
			<div class="j-reading">
				<div ref="richTextEl" class="rich-text" @error.capture="onImgError" v-html="itineraryHtml"></div>
				<aside class="j-box">
					<template v-if="hosts.length">
						<div class="j-label">
							{{ $t('wink.sharedHosts') }}
						</div>
						<NuxtLink v-for="host in hosts" :key="host.id" :to="$path(`/staff/${host.id}`)" class="trip-host">
							<IwPortrait :item="host" bare />
							<span>{{ host.name }}<small>{{ host.baseLocation }}</small></span><IwIcon name="right" />
						</NuxtLink>
					</template>
					<NuxtLink :to="customise" class="btn">
						{{ $t('explore.itinerary') }} <IwIcon name="right" />
					</NuxtLink>
				</aside>
			</div>
		</template>
		<template v-else>
			<section class="j-detail">
				<div class="j-visual">
					<TripPhoto v-if="detail.picUrl" :src="detail.picUrl" :alt="detail.title" eager sizes="(max-width: 860px) 93vw, 46vw" />
					<span v-if="tripCaption(detail, places)" class="j-stamp"><IwIcon name="pin" /> {{ tripCaption(detail, places) }}</span>
				</div>
				<div>
					<div class="j-label">
						{{ typeLabel(detail.type) || serviceLabel(detail.serviceType) || $t('explore.route') }}
					</div>
					<h1 class="j-title">
						{{ destination }} <em v-if="subtitle">{{ subtitle }}</em>
					</h1>
					<p class="j-label">
						{{ byline }} <time v-if="articleDate" :datetime="articleDate">{{ formatGuideDate(articleDate) }}</time>
					</p>
					<div class="j-facts">
						<span v-if="detail.days"><IwIcon name="calendar" /> {{ $t('explore.days', { n: detail.days }) }}</span>
						<span v-if="pace"><IwIcon name="clock" /> {{ pace }}</span>
						<span v-if="detail.people"><IwIcon name="family" /> {{ detail.people }}</span>
					</div>
					<p class="j-lead">
						{{ detail.introduction }}
					</p>
					<div class="j-actions">
						<NuxtLink :to="customise" class="btn">
							{{ $t('explore.itinerary') }} <IwIcon name="right" />
						</NuxtLink>
						<NuxtLink v-if="picks?.stories[0]" class="link" :to="$path(`/case/${picks.stories[0].id}`)">
							{{ $t('explore.readStory') }} <IwIcon name="right" />
						</NuxtLink>
						<NuxtLink v-else-if="stops[0]" class="link" :to="$path(destinationPath(stops[0]))">
							{{ $t('explore.exploreCity', { city: stops[0].name }) }} <IwIcon name="right" />
						</NuxtLink>
					</div>
				</div>
			</section>
			<section class="j-details j-space">
				<div ref="richTextEl" @error.capture="onImgError">
					<div class="j-intro">
						<h2 v-if="itinerary.days.length" class="j-heading">
							{{ $t('explore.dayBy') }} <em>{{ $t('explore.perDay') }}</em>
						</h2>
						<h2 v-else class="j-heading">
							{{ $t('tour.caseDetail.itineraryTitle') }}
						</h2>
						<p v-if="itinerary.days.length">
							{{ $t('explore.adjust') }}
						</p>
					</div>
					<div v-if="itinerary.intro" class="rich-text" v-html="itinerary.intro"></div>
					<div v-if="itinerary.days.length" class="j-days">
						<details v-for="(day, i) in itinerary.days" :key="i" :open="i === 0">
							<summary><span>{{ $t('explore.day', { n: day.number }) }}</span><strong>{{ day.title }}</strong><IwIcon name="plus" /></summary>
							<div class="rich-text day-content" v-html="day.body"></div>
						</details>
					</div>
				</div>
				<aside class="j-box">
					<div class="j-label">
						<IwIcon name="shield" /> {{ $t('explore.beforeBooking') }}
					</div>
					<h2 class="j-subhead">
						{{ $t('explore.cost') }}
					</h2>
					<p v-if="detail.budget">
						{{ $t('wink.estimate') }} <strong>{{ detail.budget }}</strong>
					</p>
					<p>{{ $t('explore.agencyNote') }}</p>
					<p>{{ $t('explore.hostNote') }}</p>
					<NuxtLink class="link" :to="`${$path('/full')}?${sourceQuery}`">
						{{ $t('explore.withHost') }} <IwIcon name="right" />
					</NuxtLink>
					<NuxtLink class="link" :to="`${$path('/')}?${sourceQuery}#consult`">
						{{ $t('wink.ask') }} <IwIcon name="right" />
					</NuxtLink>
				</aside>
			</section>
		</template>
		<details v-if="photos.length" class="j-space">
			<summary class="gallery-title">
				{{ $t('explore.photos') }} ({{ photos.length }})
			</summary>
			<div class="case-detail__photo-grid">
				<figure v-for="photo in photos" :key="photo.url" class="case-detail__photo">
					<TripPhoto :src="photo.url" :alt="photo.alt" class="case-detail__photo-image" />
				</figure>
			</div>
		</details>
		<p v-if="credits.length" class="case-detail__credits">
			{{ $t('tour.caseDetail.photoCredits') }} {{ credits.map(c => c.name).join(', ') }}
		</p>
		<IwTravelStories v-if="picks" :items="picks.stories" embedded />
		<section v-if="relatedGuides.length || relatedCases.length" class="j-space">
			<div class="j-top">
				<h2 v-if="stops[0]" class="j-heading">
					{{ $t('explore.more') }} <em>{{ stops[0].name }}</em>
				</h2>
				<h2 v-else class="j-heading">
					{{ $t('explore.route') }}
				</h2>
				<NuxtLink v-for="place in stops" :key="place.id" class="link" :to="$path(destinationPath(place))">
					{{ $t('explore.exploreCity', { city: place.name }) }} <IwIcon name="right" />
				</NuxtLink>
			</div>
			<div class="j-card-grid j-pair">
				<NuxtLink v-if="relatedGuides[0]" class="j-card" :to="$path(`/articles/${relatedGuides[0].id}`)">
					<div class="j-visual">
						<TripPhoto v-if="relatedGuides[0].picUrl" :src="relatedGuides[0].picUrl" :alt="relatedGuides[0].title" />
					</div>
					<div class="j-card-text">
						<div class="j-label">
							{{ $t('explore.tips') }}
						</div><h3 class="j-subhead">
							{{ relatedGuides[0].title }}
						</h3><span class="j-route">{{ $t('explore.readGuide') }} <IwIcon name="right" /></span>
					</div>
				</NuxtLink>
				<IwJourneyTile v-for="trip in relatedCases.slice(0, relatedGuides.length ? 1 : 2)" :key="trip.id" :trip="trip" :cities="places" />
			</div>
		</section>
		<IwJourneyPlan :source="serviceCta.link" />
		<div v-if="verified" class="case-detail__comments j-space">
			<!-- 交流区标题 -->
			<div class="case-detail__comments-header">
				<h2 class="case-detail__comments-title">
					{{ tr('tour.caseDetail.discussionTitle', 'Discussion') }}
				</h2>
				<span class="case-detail__comments-count">{{ commentCount }}</span>
			</div>

			<!-- 输入区 -->
			<div class="case-detail__comment-input">
				<div v-if="!commentsReady || !isLoggedIn" class="case-detail__login-hint">
					<p>{{ tr('tour.caseDetail.loginToComment', 'Sign in to join the discussion') }}</p>
					<IwButton :to="`${$path('/login')}?redirect=${encodeURIComponent(route.fullPath)}`" variant="outline">
						{{ $t('Please sign in first') }}
					</IwButton>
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
				<IwNotice v-else-if="commentsFailed" kind="error" :message="$t('iw.member.unable')" @retry="loadComments" />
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
		<IwShopConfirm v-model="confirmOpen" :title="msgDeleteConfirm" :label="$t('tour.caseDetail.delete')" :action="confirmDelete" />
	</div>
</template>

<style lang="scss" scoped>
.j-detail .j-title em { display: block; margin-top: .12em; }
.trip-host { display: flex; gap: 12px; align-items: center; width: 100%; }
.trip-host small { display: block; }
.trip-host .portrait { flex: none; width: 64px; height: 64px; border-radius: 50%; overflow: hidden; }
.trip-host :deep(.initials) { font-size: 1rem; }
.trip-host :deep(img) { object-fit: cover; width: 100%; height: 100%; }
.trip-host svg { margin-left: auto; }
.day-content { padding-bottom: 22px; }
.j-days .day-content :deep(p) { padding-block: 0 8px; }
.j-details .rich-text { margin-top: 12px; }
.j-details :deep(.rich-text img), .j-reading :deep(.rich-text img) { width: 100%; max-width: 100%; height: auto; border-radius: var(--iw-r-card); }
.gallery-title { cursor: pointer; padding-block: 14px; font-weight: var(--iw-bold); color: var(--iw-brand); }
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
	background: var(--iw-mist);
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
	color: var(--iw-muted);
	margin: 12px 0 0;
}

.case-detail__comments {
	background: #fff;
	border: 1px solid var(--iw-border);
	border-radius: var(--iw-r-card);
	overflow: hidden;
	box-shadow: var(--iw-elevation);

	&-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 20px 24px;
		border-bottom: 1px solid var(--iw-border);
		background: linear-gradient(135deg, var(--iw-mist), transparent);
	}

	&-title {
		font-size: 16px;
		font-weight: 700;
		color: var(--iw-ink);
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
		background: var(--iw-mist);
		color: var(--iw-brand);
		font-size: 12px;
		font-weight: 700;
	}
}

/* 输入区 */
.case-detail__comment-input {
	padding: 20px 24px;
	border-bottom: 1px solid var(--iw-border);
}

.case-detail__login-hint {
	text-align: center;
	padding: 8px 0;

	p {
		font-size: 14px;
		color: var(--iw-muted);
		margin: 0 0 12px;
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
	background: var(--iw-brand);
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
	color: var(--iw-ink);
}

.case-detail__textarea {
	margin-bottom: 10px;

	:deep(.mi-textarea__inner) {
		border-radius: 8px;
		border-color: var(--iw-border);
		font-size: 14px;
		resize: none;

		&:focus {
			border-color: var(--iw-brand);
		}
	}
}

.case-detail__submit-btn {
	width: 100%;
	padding: 10px;
	font-size: 14px;
	font-weight: 600;
	border-radius: 999px;
	background: var(--iw-brand);
	color: #fff;
	border: none;
	cursor: pointer;
	transition: all 0.3s;

	&:hover:not(:disabled) {
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(20, 100, 85, 0.3);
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
		background: var(--iw-control-border);
		border-radius: 2px;
	}
}

.case-detail__comment-empty {
	padding: 32px 24px;
	text-align: center;
	font-size: 14px;
	color: var(--iw-muted);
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
	background: var(--iw-brand);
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
	color: var(--iw-ink);
}

.case-detail__comment-tag {
	font-size: 10px;
	font-weight: 700;
	padding: 1px 6px;
	border-radius: 4px;
	background: var(--iw-brand);
	color: #fff;
}

.case-detail__comment-date {
	font-size: 12px;
	color: var(--iw-muted);
	margin-left: auto;
}

.case-detail__comment-text {
	font-size: 14px;
	line-height: 1.7;
	color: var(--iw-ink);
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
	font-size: var(--iw-small);
	min-height: var(--iw-target);
	color: var(--iw-muted);
	background: none;
	border: none;
	cursor: pointer;
	padding: 2px 8px;
	border-radius: var(--iw-r-pill);
	transition: color var(--iw-fast), background-color var(--iw-fast);

	&:hover {
		color: var(--iw-brand);
		background: var(--iw-mist);
	}

	&--danger:hover {
		color: var(--iw-danger);
		background: var(--iw-paper);
	}
}

.case-detail__comment-replies {
	margin-top: 10px;
	padding-left: 10px;
	border-left: 2px solid var(--iw-border);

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
	color: var(--iw-brand);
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
	background: var(--iw-mist);
	color: var(--iw-brand);
	font-size: 13px;
	font-weight: 600;

	button {
		font-family: inherit;
		font-size: 12px;
		color: var(--iw-muted);
		background: none;
		border: none;
		cursor: pointer;
		padding: 2px 6px;

		&:hover {
			color: var(--iw-ink);
		}
	}
}

@media (max-width: 720px) {
	.case-detail__photo-grid { grid-template-columns: 1fr; }
}
</style>
