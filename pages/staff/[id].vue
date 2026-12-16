<script setup lang="ts">
defineOptions({ name: 'StaffDetail' })
definePageMeta({ layout: 'travel', title: 'Service Team' })

const route = useRoute()
const { domain } = useRuntimeConfig().public
// 非数字地址会落进 [id] 动态路由：直接 404
const id = parseRouteId(route.params.id)
if (id === null)
	failDetailPage(null, 'Staff not found', 'Failed to load profile')
const userStore = useUserStore()

// ===== 详情数据：member/service-provider 接口 =====
// 陪侍师资料是页面主体内容，必须服务端渲染（SEO 规范 §1.2），否则搜索引擎读到的是空页面
const { addViewCount, mapStaff } = useStaffApi()
const { data: staffRaw, error: staffError } = await useAPI<any>(
	'member/service-provider/public-get',
	{ params: { id } },
)

const detail = ref<any>(null)

// 接口业务错误（成员不存在）或数据为空 → 真实 404；服务端故障 → 5xx，让搜索引擎稍后重试
if (staffError.value || !staffRaw.value)
	failDetailPage(staffError.value, 'Staff not found', 'Failed to load profile')
// 评价暂无接口，先给空数组：有真实评价接口后再接入，不展示编造的评价
detail.value = { ...mapStaff(staffRaw.value), reviews: [] }

// 面包屑：首页 > 服务团队 > [成员名]（label 预计算：回调内 $t 不可用）
const staffListLabel = $t('tour.staffList.heroTitle') !== 'tour.staffList.heroTitle' ? $t('tour.staffList.heroTitle') : 'Service Team'
route.meta.breadcrumb = [
	{ label: staffListLabel, to: '/staff' },
	{ label: detail.value?.name || '' },
]

const seoTitle = computed(() => {
	const name = detail.value?.name
	if (!name)
		return 'Service Team'
	return detail.value?.role ? `${name} - ${detail.value.role}` : `${name} - Travel Companion`
})

useSEO({
	routeKey: 'articleDetail',
	title: seoTitle.value,
	description: String(detail.value?.bio || '').slice(0, 160),
	image: detail.value?.avatar,
	type: 'profile',
	profile: {
		name: detail.value?.name || 'Service Team',
		jobTitle: detail.value?.role,
		description: String(detail.value?.bio || '').slice(0, 300),
		languages: detail.value?.languages,
		avatar: detail.value?.avatar,
	},
	breadcrumbs: [
		{ name: 'Home', url: domain },
		{ name: 'Service Team', url: `${domain}/en/staff` },
		{ name: detail.value?.name || 'Profile', url: `${domain}${route.path}` },
	],
})

const { gtag } = useGtag()

onMounted(() => {
	// 浏览量 +1 与朋友圈动态属于客户端行为，不参与服务端渲染
	addViewCount(id).catch(() => {})
	loadMoments()
	gtag('event', 'screen_view', { screen_name: 'staff-detail' })
})

// ===== 右栏：个人动态（朋友圈式）=====
// 数据全部来自 member/moment（按服务人员的 userId 拉取），写操作成功后以远端为准刷新，不再本地追加
const { pageByUser, commentPage, comment: commentApi, like: likeApi, unlike: unlikeApi, create: createMomentApi, deleteMoment: deleteMomentApi, mapMoment, mapComment } = useMomentApi()
const router = useRouter()

// 远端动态 + 远端评论（momentId → 评论列表）
const remoteMoments = ref<any[]>([])
const remoteComments = ref<Record<number, ReturnType<typeof mapComment>[]>>({})

async function loadComments(momentId: number) {
	try {
		const cr = await commentPage({ momentId, pageNo: 1, pageSize: 20 })
		remoteComments.value[momentId] = (cr?.list || []).map(mapComment)
	}
	catch {
		remoteComments.value[momentId] = []
	}
}

async function loadMoments() {
	if (!detail.value?.userId)
		return // 接口数据未就绪（无 userId）
	try {
		const res = await pageByUser({ userId: detail.value.userId, pageNo: 1, pageSize: 20 })
		remoteMoments.value = (res?.list || []).map(mapMoment)
		// 并发拉取每条动态的评论
		await Promise.all(remoteMoments.value.map(m => loadComments(m.id)))
	}
	catch {
		remoteMoments.value = []
	}
}

const staffMoments = computed(() => remoteMoments.value)

function commentsView(m: any) {
	return remoteComments.value[m.id] || []
}

/** 回复目标昵称（评论带 parentId 时展示「回复 @xx」） */
function replyToAuthor(m: any, c: { parentId?: number }) {
	if (!c.parentId)
		return ''
	return commentsView(m).find(x => x.id === c.parentId)?.author || ''
}

// ===== 登录拦截：游客点赞 / 评论 → 提示并跳登录（与案例详情一致）=====
const isLoggedIn = computed(() => !!userStore.accessToken)
// 事件回调内不可调用 $t/$path（无 setup 上下文），文案与路径在 setup 顶层预计算
const msgNeedLogin = $t('Please sign in first')
const loginRedirect = `${$path('/login')}?redirect=${encodeURIComponent(route.fullPath)}`
function requireLogin() {
	if (isLoggedIn.value)
		return true
	ElMessage.info(msgNeedLogin)
	router.push(loginRedirect)
	return false
}

// ===== 点赞：乐观更新，失败回滚（错误提示由全局拦截器弹出）=====
const likeBusy = ref<Set<number>>(new Set())

async function toggleLike(momentId: number) {
	if (!requireLogin())
		return
	const m = staffMoments.value.find(x => x.id === momentId)
	if (!m || likeBusy.value.has(momentId))
		return
	likeBusy.value.add(momentId)
	const wasLiked = !!m.hasLiked
	m.hasLiked = !wasLiked
	m.likes += wasLiked ? -1 : 1
	try {
		await (wasLiked ? unlikeApi(momentId) : likeApi(momentId))
		gtag('event', 'moment_like', { moment_id: momentId, staff_id: id })
	}
	catch {
		m.hasLiked = wasLiked
		m.likes += wasLiked ? 1 : -1
	}
	finally {
		likeBusy.value.delete(momentId)
	}
}

// ===== 评论 / 回复：成功后重拉该条动态的评论 =====
const commentInputs = ref<Record<number, string>>({})
const commentBusy = ref<Set<number>>(new Set())

async function postComment(momentId: number, content: string, parentId?: number) {
	if (commentBusy.value.has(momentId))
		return
	commentBusy.value.add(momentId)
	try {
		await commentApi({ momentId, content, parentId })
		const m = staffMoments.value.find(x => x.id === momentId)
		if (m)
			m.commentCount += 1
		await loadComments(momentId)
	}
	catch {
		// 全局拦截器已弹错误提示
	}
	finally {
		commentBusy.value.delete(momentId)
	}
}

async function submitComment(momentId: number) {
	const text = (commentInputs.value[momentId] || '').trim()
	if (!text || !requireLogin())
		return
	commentInputs.value[momentId] = ''
	gtag('event', 'moment_comment', { moment_id: momentId, staff_id: id })
	await postComment(momentId, text)
}

// ===== 本人态：仅陪侍师本人（登录用户 = 该陪侍师绑定的会员）可发布 / 回复 / 删除 =====
// 身份依据：member/service-provider 公开接口返回的 userId 即陪侍师绑定的会员编号
const isOwner = computed(() => !!userStore.id && userStore.id === detail.value?.userId)

const msgPublishOk = $t('travel.moments.publishSuccess')
const msgDeleteOk = $t('travel.moments.deleteSuccess')
const msgDeleteConfirm = $t('travel.moments.deleteConfirm')

// ===== 发布动态：文字必填，图片最多 4 张（本地 objectURL 仅作预览，发布时先上传到文件服务）=====
const publishText = ref('')
const publishFiles = ref<Array<{ file: File, preview: string }>>([])
const msgPickImages = $t('travel.moments.maxImages')

function onPickImages(e: Event) {
	const input = e.target as HTMLInputElement
	const files = Array.from(input.files || [])
	const room = 4 - publishFiles.value.length
	if (files.length > room)
		ElMessage.info(msgPickImages)
	publishFiles.value = [...publishFiles.value, ...files.slice(0, room).map(file => ({ file, preview: URL.createObjectURL(file) }))]
	input.value = ''
}

function removePublishImage(i: number) {
	URL.revokeObjectURL(publishFiles.value[i]?.preview || '')
	publishFiles.value.splice(i, 1)
}

function resetPublish() {
	publishFiles.value.forEach(f => URL.revokeObjectURL(f.preview))
	publishFiles.value = []
	publishText.value = ''
}

async function uploadImage(file: File): Promise<string> {
	const form = new FormData()
	form.append('file', file)
	return await $api<string>('infra/file/upload', { method: 'post', body: form })
}

const publishing = ref(false)

async function publishMoment() {
	const text = publishText.value.trim()
	if (!text || publishing.value)
		return
	publishing.value = true
	try {
		const urls: string[] = []
		for (const f of publishFiles.value)
			urls.push(await uploadImage(f.file))
		await createMomentApi({
			content: text,
			images: urls.length ? JSON.stringify(urls) : undefined,
		})
		ElMessage.success(msgPublishOk)
		resetPublish()
		await loadMoments() // 以远端为准刷新
		gtag('event', 'moment_publish', { staff_id: id })
	}
	catch {
		// 全局拦截器已弹错误提示；保留已填内容供用户重试
	}
	finally {
		publishing.value = false
	}
}

async function deleteMoment(momentId: number) {
	try {
		await ElMessageBox.confirm(msgDeleteConfirm, { type: 'warning' })
	}
	catch {
		return // 用户取消
	}
	try {
		await deleteMomentApi(momentId)
		ElMessage.success(msgDeleteOk)
		await loadMoments()
	}
	catch {
		// 全局拦截器已弹错误提示
	}
}

// ===== 回复互动：陪侍师点「回复」展开输入，提交时带 parentId 关联原评论 =====
const replyTarget = ref<{ momentId: number, commentId: number, author: string } | null>(null)
const replyInput = ref('')

function startReply(momentId: number, c: { id: number, author: string }) {
	replyTarget.value = { momentId, commentId: c.id, author: c.author }
	replyInput.value = ''
}

async function submitReply() {
	const text = replyInput.value.trim()
	if (!text || !replyTarget.value)
		return
	const { momentId, commentId } = replyTarget.value
	replyTarget.value = null
	replyInput.value = ''
	gtag('event', 'moment_reply', { moment_id: momentId, staff_id: id })
	await postComment(momentId, text, commentId)
}

// 服务特色（综合 skills + specialties 去重）
const serviceFeatures = computed(() => {
	const all = [...(detail.value?.specialties || []), ...(detail.value?.skills || [])]
	return Array.from(new Set(all))
})

// 服务项目分组
const serviceItems = computed(() => {
	if (!detail.value)
		return []
	return [
		{
			icon: '🎯',
			label: tr('tour.staffDetail.scenes', 'Specialties'),
			items: detail.value.specialties,
		},
		{
			icon: '🗣️',
			label: tr('tour.staffDetail.languages', 'Languages'),
			items: detail.value.languages,
		},
		{
			icon: '✨',
			label: tr('tour.staffDetail.features', 'Service Features'),
			items: serviceFeatures.value,
		},
	]
})

function tr(key: string, fallback: string) {
	return $t(key) !== key ? $t(key) : fallback
}
</script>

<template>
	<div v-if="detail" class="staff-detail-page">
		<div class="staff-detail__container staff-detail">
			<!-- 2. 头部（白色大卡片） -->
			<header class="staff-detail__header">
				<div class="staff-detail__photo">
					<Icon name="icon:user" class="staff-detail__photo-icon" />
					<!-- 评分来自后台资料；没有评分数据时不展示徽标 -->
					<span v-if="detail.rating" class="staff-detail__rating-badge">★ {{ detail.rating }}</span>
				</div>
				<div class="staff-detail__info">
					<h1 class="staff-detail__name">
						{{ detail.name }}
					</h1>
					<p class="staff-detail__role">
						{{ detail.role }}
					</p>
					<div class="staff-detail__stats">
						<div v-if="detail.rating" class="staff-detail__stat">
							<span class="staff-detail__stat-stars">★★★★★</span>
							<span class="staff-detail__stat-num">{{ detail.rating }}</span>
						</div>
						<div class="staff-detail__stat">
							<span class="staff-detail__stat-label">{{ tr('tour.staffDetail.orders', '服务单数') }}</span>
							<span class="staff-detail__stat-num staff-detail__stat-num--gold">{{ $t('tour.staffDetail.ordersCount', { n: detail.orders }) }}</span>
						</div>
						<div class="staff-detail__stat">
							<span class="staff-detail__stat-label">{{ tr('tour.staffDetail.experience', '从业年限') }}</span>
							<span class="staff-detail__stat-num staff-detail__stat-num--gold">{{ $t('tour.staffDetail.yearsCount', { n: detail.years }) }}</span>
						</div>
					</div>
				</div>
			</header>

			<!-- 双栏：左=详情内容，右=个人动态（朋友圈） -->
			<div class="staff-detail__cols">
				<div class="staff-detail__main">
					<!-- 3. 技能标签 + 擅长城市 + 语言能力 -->
					<section class="staff-detail__section">
						<h2 class="staff-detail__section-title">
							{{ tr('tour.staffDetail.skillsTitle', '专业能力') }}
						</h2>
						<div class="staff-detail__skills">
							<span v-for="skill in detail.skills" :key="skill" class="staff-detail__skill">{{ skill }}</span>
						</div>
						<div class="staff-detail__cap-row">
							<div class="staff-detail__cap-item">
								<span class="staff-detail__cap-icon">📍</span>
								<span class="staff-detail__cap-label">{{ tr('tour.staffDetail.cities', '擅长目的地') }}</span>
								<span class="staff-detail__cap-value">{{ detail.cities.join('、') }}</span>
							</div>
						</div>
						<div class="staff-detail__cap-row">
							<div class="staff-detail__cap-item">
								<span class="staff-detail__cap-icon">🗣️</span>
								<span class="staff-detail__cap-label">{{ tr('tour.staffDetail.languages', '语言能力') }}</span>
								<span class="staff-detail__cap-value">{{ detail.languages.join('、') }}</span>
							</div>
						</div>
					</section>

					<!-- 4. 个人简介 -->
					<section class="staff-detail__section">
						<h2 class="staff-detail__section-title">
							{{ tr('tour.staffDetail.about', '关于我') }}
						</h2>
						<p class="staff-detail__bio">
							{{ detail.bio }}
						</p>
					</section>

					<!-- 5. 服务项目 -->
					<section class="staff-detail__section">
						<h2 class="staff-detail__section-title">
							{{ tr('tour.staffDetail.services', '服务项目') }}
						</h2>
						<div class="staff-detail__services">
							<div
								v-for="group in serviceItems"
								:key="group.label"
								class="staff-detail__service-group"
							>
								<h3 class="staff-detail__service-label">
									<span class="staff-detail__service-icon">{{ group.icon }}</span>
									{{ group.label }}
								</h3>
								<div class="staff-detail__service-tags">
									<span
										v-for="item in group.items"
										:key="item"
										class="staff-detail__service-tag"
									>{{ item }}</span>
								</div>
							</div>
						</div>
					</section>

					<!-- 6. 客户评价 -->
					<section v-if="detail.reviews.length" class="staff-detail__section">
						<h2 class="staff-detail__section-title">
							{{ tr('tour.staffDetail.reviews', '客户评价') }}
						</h2>
						<div class="staff-detail__reviews">
							<div
								v-for="(review, i) in detail.reviews"
								:key="i"
								class="staff-detail__review"
							>
								<div class="staff-detail__review-quote">
									"
								</div>
								<p class="staff-detail__review-text">
									{{ review.text }}
								</p>
								<div class="staff-detail__review-meta">
									<span class="staff-detail__review-author">{{ review.author }}</span>
									<span class="staff-detail__review-stars">★{{ review.rating }}</span>
									<span class="staff-detail__review-date">{{ review.date }}</span>
								</div>
							</div>
						</div>
					</section>
				</div>

				<!-- 右栏：个人动态（朋友圈式，sticky） -->
				<aside v-if="staffMoments.length || isOwner" class="staff-detail__feed">
					<div class="staff-detail__feed-card">
						<div class="staff-detail__feed-head">
							<h3>{{ tr('travel.moments.title', '个人动态') }}</h3>
							<p>{{ tr('travel.moments.sub', '真实工作日常') }}</p>
						</div>
						<div class="staff-detail__feed-list">
							<!-- 本人态：发布动态（文字 + 最多4图） -->
							<div v-if="isOwner" class="staff-detail__pub">
								<textarea
									v-model="publishText" rows="2"
									:placeholder="tr('travel.moments.publishPlaceholder', '分享今天的工作日常…')"
									class="staff-detail__pub-text"
								></textarea>
								<div v-if="publishFiles.length" class="staff-detail__pub-imgs">
									<div v-for="(img, pi) in publishFiles" :key="pi" class="staff-detail__pub-img">
										<img :src="img.preview" alt="" referrerpolicy="no-referrer">
										<button @click="removePublishImage(pi)">
											×
										</button>
									</div>
								</div>
								<div class="staff-detail__pub-foot">
									<label class="staff-detail__pub-add">
										＋ {{ tr('travel.moments.addImages', '图片') }}
										<input type="file" accept="image/*" multiple :disabled="publishFiles.length >= 4" @change="onPickImages">
									</label>
									<button
										class="staff-detail__pub-btn" :disabled="!publishText.trim() || publishing"
										@click="publishMoment"
									>
										{{ tr('travel.moments.publish', '发布') }}
									</button>
								</div>
							</div>

							<div v-for="m in staffMoments" :key="m.id" class="staff-detail__mo">
								<div class="staff-detail__mo-date">
									{{ m.date }}
								</div>
								<p class="staff-detail__mo-text">
									{{ m.text }}
								</p>
								<div v-if="m.images.length" class="staff-detail__mo-imgs" :class="`staff-detail__mo-imgs--${Math.min(m.images.length, 4)}`">
									<!-- el-image：点击全屏放大预览（多图可切换/缩放，微信朋友圈式） -->
									<el-image
										v-for="(img, ii) in m.images.slice(0, 4)" :key="ii"
										:src="img" :preview-src-list="m.images" :initial-index="ii"
										fit="cover" lazy
										class="staff-detail__mo-img"
									/>
								</div>
								<div class="staff-detail__mo-actions">
									<button class="staff-detail__mo-like" :class="{ 'staff-detail__mo-like--on': m.hasLiked }" @click="toggleLike(m.id)">
										♥ {{ m.likes }}
									</button>
									<span class="staff-detail__mo-ccount">💬 {{ m.commentCount }}</span>
									<!-- 仅陪侍师本人可删除自己的动态（后端二次校验归属） -->
									<button
										v-if="isOwner" class="staff-detail__mo-del"
										@click="deleteMoment(m.id)"
									>
										{{ tr('travel.moments.delete', '删除') }}
									</button>
								</div>
								<div v-if="commentsView(m).length" class="staff-detail__mo-comments">
									<div
										v-for="c in commentsView(m)" :key="c.id" class="staff-detail__mo-comment"
										:class="{ 'staff-detail__mo-comment--reply': c.parentId }"
									>
										<b>{{ c.author }}</b>
										<span v-if="replyToAuthor(m, c)" class="staff-detail__mo-replyto">{{ tr('travel.moments.reply', '回复') }} @{{ replyToAuthor(m, c) }}</span>
										<span>{{ c.text }}</span>
										<button
											v-if="isOwner" class="staff-detail__mo-reply"
											@click="startReply(m.id, c)"
										>
											{{ tr('travel.moments.reply', '回复') }}
										</button>
									</div>
									<!-- 本人回复输入（微信式 @昵称 平铺追加） -->
									<div v-if="isOwner && replyTarget?.momentId === m.id" class="staff-detail__mo-replybox">
										<span class="staff-detail__mo-replyto">@{{ replyTarget.author }}</span>
										<input
											v-model="replyInput"
											:placeholder="tr('travel.moments.replyPlaceholder', '回复 TA…')"
											@keyup.enter="submitReply"
										>
										<button :disabled="!replyInput.trim()" @click="submitReply">
											{{ tr('travel.moments.reply', '回复') }}
										</button>
									</div>
								</div>
								<div class="staff-detail__mo-input">
									<input
										v-model="commentInputs[m.id]"
										:placeholder="tr('travel.moments.placeholder', '说点什么…')"
										@keyup.enter="submitComment(m.id)"
									>
									<button :disabled="!(commentInputs[m.id] || '').trim()" @click="submitComment(m.id)">
										{{ tr('travel.moments.post', '发表') }}
									</button>
								</div>
							</div>
						</div>
					</div>
				</aside>
			</div>

			<!-- 7. CTA（深色渐变） -->
			<section class="staff-detail__cta">
				<h2 class="staff-detail__cta-title">
					{{ tr('tour.staffDetail.ctaTitlePrefix', '预约') }} {{ detail.name }} {{ tr('tour.staffDetail.ctaTitleSuffix', '的服务') }}
				</h2>
				<p class="staff-detail__cta-desc">
					{{ tr('tour.staffDetail.ctaDesc', '立即提交需求，我们将为您安排专属沟通，让专业的人陪伴您的每一段旅程') }}
				</p>
				<div class="staff-detail__cta-btns">
					<NuxtLink class="staff-detail__cta-btn" :to="$path('/companion')">
						{{ tr('tour.staffDetail.ctaBtn', '立即预约咨询') }} →
					</NuxtLink>
					<NuxtLink class="staff-detail__cta-btn staff-detail__cta-btn--ghost" :to="$path('/full')">
						{{ tr('tour.ctaNav.full', '全套尊享定制') }} →
					</NuxtLink>
				</div>
			</section>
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

/* 页面灰底 + 独立容器（对齐 case-detail 布局模式） */
.staff-detail-page {
	background: $bg-light-grey;
	min-height: 100vh;
}

.staff-detail__container {
	max-width: var(--max-width-1400);
	margin: 0 auto;
	padding: 24px 24px 80px;

	@media (max-width: 720px) {
		padding: 16px 16px 60px;
	}
}

.staff-detail {

	/* ===== 1. 返回 ===== */
	/* ===== 2. 头部大卡片 ===== */
	&__header {
		align-items: center;
		background: #fff;
		border: 1px solid $border-warm;
		border-radius: 16px;
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
		display: flex;
		gap: 32px;
		margin: 24px 0;
		padding: 36px 32px;
	}

	&__photo {
		align-items: center;
		background: linear-gradient(135deg, $dark-bg-2, $dark-bg);
		border-radius: 50%;
		display: flex;
		height: 120px;
		justify-content: center;
		position: relative;
		width: 120px;
		flex-shrink: 0;
		box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);

		&::before {
			content: '';
			position: absolute;
			inset: 4px;
			border-radius: 50%;
			background: radial-gradient(circle at 50% 30%, rgba(161, 98, 7, 0.35), transparent 60%);
		}
	}

	&__photo-icon {
		position: relative;
		z-index: 1;
		color: $gold-lighter;
		font-size: 56px;
	}

	&__rating-badge {
		background: linear-gradient(135deg, $gold, $gold-light);
		border-radius: 999px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
		color: #fff;
		font-size: 14px;
		font-weight: 700;
		padding: 3px 12px;
		position: absolute;
		right: -8px;
		top: -4px;
	}

	&__info {
		flex: 1;
	}

	&__name {
		color: $text-base;
		font-size: 28px;
		font-weight: 800;
		margin: 0 0 8px;
	}

	&__role {
		color: $gold;
		font-size: 15px;
		font-weight: 500;
		margin: 0 0 16px;
	}

	&__stats {
		align-items: center;
		display: flex;
		flex-wrap: wrap;
		gap: 32px;
	}

	&__stat {
		align-items: center;
		display: flex;
		gap: 8px;

		&-stars {
			color: $gold;
			font-size: 14px;
			letter-spacing: 1px;
		}

		&-label {
			color: $text-tertiary;
			font-size: 13px;
		}

		&-num {
			color: $text-base;
			font-size: 16px;
			font-weight: 700;

			&--gold {
				color: $gold;
			}
		}
	}

	/* ===== 通用 section ===== */
	&__section {
		background: #fff;
		border: 1px solid $border-warm;
		border-radius: 16px;
		box-shadow: 0 2px 12px rgba(0, 0, 0, 0.03);
		margin-bottom: 20px;
		padding: 28px 32px;
	}

	&__section-title {
		border-left: 3px solid $gold;
		color: $gold;
		font-size: 17px;
		font-weight: 600;
		margin: 0 0 20px;
		padding-left: 12px;
	}

	/* ===== 3. 技能 + 擅长 + 语言 ===== */
	&__skills {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-bottom: 20px;
	}

	&__skill {
		background: $gold-bg;
		border: 1px solid rgba(161, 98, 7, 0.3);
		border-radius: 999px;
		color: $gold;
		font-size: 13px;
		font-weight: 500;
		padding: 5px 16px;
	}

	&__cap-row {
		margin-bottom: 12px;

		&:last-child {
			margin-bottom: 0;
		}
	}

	&__cap-item {
		align-items: center;
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		font-size: 14px;
		line-height: 1.7;
	}

	&__cap-icon {
		flex-shrink: 0;
	}

	&__cap-label {
		color: $text-tertiary;
		font-weight: 600;
		flex-shrink: 0;
	}

	&__cap-value {
		color: $text-base;
	}

	/* ===== 4. 简介 ===== */
	&__bio {
		color: $text-base;
		font-size: 17px;
		line-height: 1.9;
		margin: 0;
		font-weight: 400;
	}

	/* ===== 5. 服务项目 ===== */
	&__services {
		display: flex;
		flex-direction: column;
		gap: 20px;
	}

	&__service-group {
		padding: 16px 20px;
		background: $bg-light-grey;
		border-radius: 10px;
	}

	&__service-label {
		align-items: center;
		display: flex;
		font-size: 15px;
		font-weight: 600;
		color: $text-base;
		gap: 8px;
		margin: 0 0 12px;
	}

	&__service-icon {
		font-size: 18px;
	}

	&__service-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	&__service-tag {
		padding: 5px 14px;
		border-radius: 999px;
		background: #fff;
		border: 1px solid $border-warm;
		color: $text-secondary;
		font-size: 13px;
		transition: all 0.3s;

		&:hover {
			border-color: $gold;
			color: $gold;
		}
	}

	/* ===== 6. 客户评价 ===== */
	&__reviews {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 16px;
	}

	&__review {
		position: relative;
		background: $gold-bg;
		border-radius: 12px;
		padding: 24px 20px 20px;
		overflow: hidden;

		&::before {
			content: '';
			position: absolute;
			top: 0;
			left: 0;
			width: 4px;
			height: 100%;
			background: linear-gradient(180deg, $gold, $gold-light);
		}
	}

	&__review-quote {
		position: absolute;
		top: -10px;
		right: 16px;
		font-size: 56px;
		color: rgba(161, 98, 7, 0.15);
		font-family: Georgia, serif;
		line-height: 1;
		font-weight: 700;
	}

	&__review-text {
		color: $text-base;
		font-size: 14px;
		font-style: italic;
		line-height: 1.8;
		margin: 0 0 16px;
	}

	&__review-meta {
		align-items: center;
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		font-size: 13px;
	}

	&__review-author {
		color: $text-base;
		font-weight: 600;
	}

	&__review-stars {
		color: $gold;
		font-weight: 600;
	}

	&__review-date {
		color: $text-tertiary;
	}

	/* ===== 7. CTA ===== */
	&__cta {
		background: linear-gradient(135deg, $dark-bg, $dark-bg-2);
		border-radius: 16px;
		margin-top: 32px;
		overflow: hidden;
		padding: 48px 32px;
		position: relative;
		text-align: center;

		&::before {
			content: '';
			position: absolute;
			inset: 0;
			background: radial-gradient(circle at 50% 50%, rgba(161, 98, 7, 0.2), transparent 50%);
		}
	}

	&__cta-title {
		color: #fff;
		font-size: clamp(20px, 3vw, 26px);
		font-weight: 700;
		margin: 0 0 12px;
		position: relative;
		z-index: 1;
	}

	&__cta-desc {
		color: rgba(255, 255, 255, 0.7);
		font-size: 15px;
		line-height: 1.6;
		margin: 0 auto 24px;
		max-width: 480px;
		position: relative;
		z-index: 1;
	}

	/* ===== 双栏：左=详情内容，右=个人动态（朋友圈） ===== */
	&__cols {
		display: grid;
		grid-template-columns: 1fr 380px;
		gap: 24px;
		align-items: start;
	}

	&__main {
		min-width: 0;
	}

	/* 右栏朋友圈卡：sticky + 视口内滚动（hover 浮现细滚动条） */
	&__feed {
		position: sticky;
		top: 76px;
	}

	&__feed-card {
		background: #fff;
		border: 1px solid $border-warm;
		border-radius: 16px;
		box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
		max-height: calc(100vh - 110px);
		overflow-y: auto;
		scrollbar-width: thin;
		scrollbar-color: transparent transparent;

		&:hover {
			scrollbar-color: rgba(161, 98, 7, 0.22) transparent;
		}

		&::-webkit-scrollbar {
			width: 4px;
		}

		&::-webkit-scrollbar-track {
			background: transparent;
		}

		&::-webkit-scrollbar-thumb {
			background: transparent;
			border-radius: 4px;
		}

		&:hover::-webkit-scrollbar-thumb {
			background: rgba(161, 98, 7, 0.22);
		}
	}

	&__feed-head {
		padding: 18px 20px 14px;
		border-bottom: 1px solid $border-warm;
		position: sticky;
		top: 0;
		background: #fff;
		z-index: 1;

		h3 {
			font-size: 17px;
			font-weight: 700;
			color: $text-base;
			margin: 0;
		}

		p {
			font-size: 12px;
			color: $text-tertiary;
			margin: 2px 0 0;
		}
	}

	&__feed-list {
		padding: 6px 20px 18px;
	}

	/* ===== 本人态：发布动态卡 ===== */
	&__pub {
		padding: 14px 0;
		border-bottom: 1px solid #f5f1e8;
	}

	&__pub-text {
		width: 100%;
		border: 1px solid #e0dbcd;
		background: $bg-light-grey;
		border-radius: 10px;
		padding: 10px 12px;
		font-size: 13px;
		font-family: inherit;
		line-height: 1.6;
		resize: vertical;
		outline: none;
		transition: all 0.2s;

		&:focus {
			background: #fff;
			border-color: $gold;
			box-shadow: 0 0 0 3px rgba(161, 98, 7, 0.12);
		}
	}

	&__pub-imgs {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 5px;
		margin: 8px 0;
	}

	&__pub-img {
		position: relative;
		aspect-ratio: 1;

		img {
			width: 100%;
			height: 100%;
			object-fit: cover;
			border-radius: 8px;
			display: block;
		}

		button {
			position: absolute;
			top: -6px;
			right: -6px;
			width: 18px;
			height: 18px;
			border-radius: 50%;
			border: none;
			background: rgba(28, 25, 23, 0.8);
			color: #fff;
			font-size: 12px;
			line-height: 1;
			cursor: pointer;
			display: flex;
			align-items: center;
			justify-content: center;
		}
	}

	&__pub-foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 8px;
	}

	&__pub-add {
		font-size: 12.5px;
		color: $text-tertiary;
		cursor: pointer;

		input {
			display: none;
		}

		&:hover {
			color: $gold;
		}
	}

	&__pub-btn {
		padding: 7px 18px;
		border-radius: 999px;
		background: $gold;
		color: #fff;
		font-size: 12.5px;
		font-weight: 600;
		border: none;
		cursor: pointer;
		font-family: inherit;
		transition: background 0.2s;

		&:hover:not(:disabled) {
			background: $gold-light;
		}

		&:disabled {
			opacity: 0.45;
			cursor: not-allowed;
		}
	}

	/* 评论「回复」按钮 + 回复输入（本人态） */
	&__mo-comment {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: 2px;
	}

	&__mo-reply {
		background: none;
		border: none;
		font-family: inherit;
		font-size: 11.5px;
		color: $text-tertiary;
		cursor: pointer;
		padding: 0;
		margin-left: auto;

		&:hover {
			color: $gold;
		}
	}

	&__mo-replybox {
		display: flex;
		align-items: center;
		gap: 6px;
		margin-top: 8px;

		.staff-detail__mo-replyto {
			font-size: 12px;
			color: $gold;
			font-weight: 600;
			flex-shrink: 0;
		}

		input {
			flex: 1;
			min-width: 0;
			border: 1px solid #e0dbcd;
			background: #fff;
			border-radius: 999px;
			padding: 7px 12px;
			font-size: 12.5px;
			font-family: inherit;
			outline: none;

			&:focus {
				border-color: $gold;
			}
		}

		button {
			padding: 7px 14px;
			border-radius: 999px;
			background: $gold;
			color: #fff;
			font-size: 12px;
			font-weight: 600;
			border: none;
			cursor: pointer;
			font-family: inherit;
			white-space: nowrap;

			&:disabled {
				opacity: 0.45;
				cursor: not-allowed;
			}
		}
	}

	/* 单条动态（微信朋友圈式） */
	&__mo {
		padding: 14px 0;
		border-bottom: 1px solid #f5f1e8;

		&:last-child {
			border-bottom: none;
		}
	}

	&__mo-date {
		font-size: 12px;
		color: $gold-lighter;
		font-weight: 600;
		margin-bottom: 4px;
	}

	&__mo-text {
		font-size: 14px;
		line-height: 1.7;
		color: $text-base;
		margin: 0 0 8px;
	}

	/* 图片网格：1=大图 / 2=两列 / 3-4=2×2（el-image 点击放大预览） */
	&__mo-imgs {
		display: grid;
		gap: 5px;
		margin-bottom: 8px;
		border-radius: 10px;
		overflow: hidden;

		/* el-image 根节点撑满格、光标指示可点 */
		:deep(.el-image) {
			width: 100%;
			cursor: zoom-in;
		}

		:deep(.el-image img) {
			width: 100%;
			object-fit: cover;
			display: block;
		}

		&--1 :deep(.el-image img) {
			max-height: 280px;
			border-radius: 8px;
		}

		&--2 {
			grid-template-columns: 1fr 1fr;

			:deep(.el-image img) {
				height: 150px;
			}
		}

		&--3,
		&--4 {
			grid-template-columns: 1fr 1fr;

			:deep(.el-image img) {
				height: 150px;
			}
		}
	}

	&__mo-actions {
		display: flex;
		align-items: center;
		gap: 16px;
		margin-bottom: 8px;
	}

	&__mo-like {
		background: none;
		border: none;
		font-family: inherit;
		font-size: 13px;
		color: $text-tertiary;
		cursor: pointer;
		padding: 0;
		transition: color 0.2s;

		&--on {
			color: #E03131;
			font-weight: 600;
		}
	}

	&__mo-ccount {
		font-size: 13px;
		color: $text-tertiary;
	}

	/* 本人态：删除自己的动态 */
	&__mo-del {
		margin-left: auto;
		background: none;
		border: none;
		font-family: inherit;
		font-size: 12px;
		color: $text-tertiary;
		cursor: pointer;
		padding: 0;
		transition: color 0.2s;

		&:hover {
			color: #E03131;
		}
	}

	/* 评论列表（微信式：昵称 + 内容；回复缩进并标注「回复 @xx」） */
	&__mo-comments {
		background: $bg-light-grey;
		border-radius: 8px;
		padding: 10px 12px;
		margin-bottom: 8px;
	}

	&__mo-comment {
		font-size: 13px;
		line-height: 1.6;
		margin-bottom: 5px;

		&:last-child {
			margin-bottom: 0;
		}

		b {
			color: $gold;
			font-weight: 600;
			margin-right: 6px;
		}

		&--reply {
			padding-left: 14px;

			b {
				color: $text-base;
			}
		}

		.staff-detail__mo-replyto {
			color: $text-secondary;
			margin-right: 6px;
		}

		&--local b {
			color: $text-secondary;
		}
	}

	&__mo-input {
		display: flex;
		gap: 6px;

		input {
			flex: 1;
			min-width: 0;
			border: 1px solid #e0dbcd;
			background: $bg-light-grey;
			border-radius: 999px;
			padding: 8px 14px;
			font-size: 12.5px;
			font-family: inherit;
			outline: none;
			transition: all 0.2s;

			&:focus {
				background: #fff;
				border-color: $gold;
				box-shadow: 0 0 0 3px rgba(161, 98, 7, 0.12);
			}
		}

		button {
			padding: 8px 16px;
			border-radius: 999px;
			background: $gold;
			color: #fff;
			font-size: 12.5px;
			font-weight: 600;
			border: none;
			cursor: pointer;
			font-family: inherit;
			white-space: nowrap;
			transition: background 0.2s;

			&:hover:not(:disabled) {
				background: $gold-light;
			}

			&:disabled {
				opacity: 0.45;
				cursor: not-allowed;
			}
		}
	}

	&__cta-btns {
		display: flex;
		justify-content: center;
		gap: 14px;
		flex-wrap: wrap;
		position: relative;
		z-index: 1;
	}

	&__cta-btn {
		background: linear-gradient(135deg, $gold, $gold-light);
		border-radius: 999px;
		color: #fff;
		display: inline-block;
		font-size: 16px;
		font-weight: 600;
		padding: 13px 36px;
		position: relative;
		text-decoration: none;
		transition: all 0.3s;
		z-index: 1;

		&--ghost {
			background: transparent;
			border: 1px solid rgba(255, 255, 255, 0.4);
			color: rgba(255, 255, 255, 0.85);

			&:hover {
				border-color: $gold-lighter;
				color: $gold-lighter;
				box-shadow: none;
			}
		}

		&:hover {
			transform: translateY(-2px);
			box-shadow: 0 8px 24px rgba(161, 98, 7, 0.4);
		}
	}

}

/* ===== 响应式 ===== */
@media (max-width: 1024px) {
	/* 双栏退化单列：动态落到底部，取消 sticky 与卡内滚动 */
	.staff-detail__cols {
		grid-template-columns: 1fr;
		gap: 24px;
	}

	.staff-detail__feed {
		position: static;
	}

	.staff-detail__feed-card {
		max-height: none;
		overflow-y: visible;
	}

	.staff-detail__reviews {
		grid-template-columns: repeat(2, 1fr);
	}
}

@media (max-width: 720px) {
	.staff-detail {
		padding: 16px 16px 60px;

		&__header {
			flex-direction: column;
			gap: 20px;
			padding: 28px 20px;
			text-align: center;
		}

		&__photo {
			height: 96px;
			width: 96px;
		}

		&__photo-icon {
			font-size: 44px;
		}

		&__stats {
			gap: 16px;
			justify-content: center;
		}

		&__section {
			padding: 22px 18px;
		}

		&__bio {
			font-size: 16px;
		}

		&__reviews {
			grid-template-columns: 1fr;
		}

		&__cta {
			padding: 36px 20px;
		}
	}
}
</style>
