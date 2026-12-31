<script setup lang="ts">
import type { MomentVO } from '~/composables/useMomentApi'
import type { LocalStory } from '~/composables/useTravelCatalog'

import IwLocalStoryCard from './LocalStoryCard.vue'

defineOptions({ name: 'IwMoments' })
const props = defineProps<{ id: number, userId: number, name: string, city?: string, post?: MomentVO, highlights?: LocalStory[] }>()
const id = props.id
const route = useRoute()
const destinations = await useDestinations()
const postPlace = ref<number>()
const { t } = useI18n()
const postPlaces = computed(() => [
	{ value: undefined, label: t('wink.noPlace') },
	...destinations.map(place => ({ value: place.id, label: place.name })),
])
const focusedPost = Number(route.query.moment)
const featured = Number.isSafeInteger(focusedPost) && focusedPost > 0
	? (await useTravelUpdates([focusedPost])).find(item => item.providerId === id)
	: undefined
const userStore = useUserStore()
const { gtag } = useGtag()
const { pageByUser, commentPage, comment: commentApi, like: likeApi, unlike: unlikeApi, create: createMomentApi, deleteMoment: deleteMomentApi, mapMoment, mapComment } = useMomentApi()
const router = useRouter()

// 远端动态 + 远端评论（momentId → 评论列表）
const remoteMoments = ref<MomentVO[]>(props.post ? [{ ...props.post }] : [])
const loading = ref(false)
const failed = ref(false)
const notify = useSiteFeedback()
const remoteComments = ref<Record<number, ReturnType<typeof mapComment>[]>>({})
const commentsFailed = ref(new Set<number>())

// ===== 本人态：仅陪侍师本人（登录用户 = 该陪侍师绑定的会员）可发布 / 回复 / 删除 =====
// 身份依据：member/service-provider 公开接口返回的 userId 即陪侍师绑定的会员编号
const ready = ref(false)
const isOwner = computed(() => ready.value && !!userStore.id && userStore.id === props.userId)

// Only publicly recommended posts have a standalone story URL. Keep other updates
// and the owner's publishing, moderation and reply controls in the original feed.
const highlights = computed(() => isOwner.value || props.post ? [] : props.highlights || [])
const inlinePosts = computed(() => remoteMoments.value.filter(m => !highlights.value.some(note => note.id === m.id)))

async function loadComments(momentId: number) {
	commentsFailed.value.delete(momentId)
	try {
		const cr = await commentPage({ momentId, pageNo: 1, pageSize: 20 })
		remoteComments.value[momentId] = (cr?.list || []).map(mapComment)
	}
	catch {
		commentsFailed.value.add(momentId)
		remoteComments.value[momentId] = []
	}
}

async function loadMoments() {
	if (props.post) {
		await loadComments(props.post.id)
		return
	}
	if (!props.userId)
		return // 接口数据未就绪（无 userId）
	loading.value = true
	failed.value = false
	try {
		const res = await pageByUser({ userId: props.userId, pageNo: 1, pageSize: 20 })
		remoteMoments.value = (res?.list || []).map(mapMoment)
		if (featured && !remoteMoments.value.some(item => item.id === featured.id))
			remoteMoments.value.unshift(featured)
		// 并发拉取每条动态的评论
		await Promise.all(inlinePosts.value.map(m => loadComments(m.id)))
	}
	catch {
		remoteMoments.value = []
		failed.value = true
	}
	finally {
		loading.value = false
	}
}

function commentsView(m: MomentVO) {
	return remoteComments.value[m.id] || []
}

/** 回复目标昵称（评论带 parentId 时展示「回复 @xx」） */
function replyToAuthor(m: MomentVO, c: { parentId?: number }) {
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
	notify(msgNeedLogin)
	router.push(loginRedirect)
	return false
}

// ===== 点赞：乐观更新，失败回滚（错误提示由全局拦截器弹出）=====
const likeBusy = ref<Set<number>>(new Set())

async function toggleLike(momentId: number) {
	if (!requireLogin())
		return
	const m = remoteMoments.value.find(x => x.id === momentId)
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
const editor = ref<HTMLTextAreaElement[]>([])
const draft = useState<{ id: number, text: string } | null>('story-comment-draft', () => null)

async function postComment(momentId: number, content: string, parentId?: number) {
	if (commentBusy.value.has(momentId))
		return
	commentBusy.value.add(momentId)
	try {
		await commentApi({ momentId, content, parentId })
		const m = remoteMoments.value.find(x => x.id === momentId)
		if (m)
			m.commentCount += 1
		await loadComments(momentId)
		return true
	}
	catch {
		return false
	}
	finally {
		commentBusy.value.delete(momentId)
	}
}

async function submitComment(momentId: number) {
	const text = (commentInputs.value[momentId] || '').trim()
	if (!text) {
		editor.value[0]?.focus()
		return
	}
	if (props.post && !isLoggedIn.value)
		draft.value = { id: momentId, text }
	if (!requireLogin())
		return
	gtag('event', 'moment_comment', { moment_id: momentId, staff_id: id })
	const sent = await postComment(momentId, text)
	if (sent && commentInputs.value[momentId]?.trim() === text)
		commentInputs.value[momentId] = ''
}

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
		notify(msgPickImages)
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
	postPlace.value = undefined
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
			destinationId: postPlace.value,
			images: urls.length ? JSON.stringify(urls) : undefined,
		})
		notify(msgPublishOk, 'success')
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

const confirmOpen = ref(false)
const selectedMoment = ref<number>()
async function deleteMoment() {
	if (!selectedMoment.value || !isOwner.value)
		return
	await deleteMomentApi(selectedMoment.value)
	notify(msgDeleteOk, 'success')
	await loadMoments()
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
	gtag('event', 'moment_reply', { moment_id: momentId, staff_id: id })
	const sent = await postComment(momentId, text, commentId)
	if (sent && replyTarget.value?.commentId === commentId && replyInput.value.trim() === text) {
		replyTarget.value = null
		replyInput.value = ''
	}
}

onMounted(async () => {
	ready.value = true
	const restore = props.post && draft.value?.id === props.post.id
	if (restore && draft.value) {
		commentInputs.value[draft.value.id] = draft.value.text
		draft.value = null
	}
	await loadMoments()
	if (props.post && (restore || route.query.reply === '1')) {
		await nextTick()
		editor.value[0]?.focus()
	}
	if (Number.isSafeInteger(focusedPost)) {
		await nextTick()
		document.getElementById(`moment-${focusedPost}`)?.scrollIntoView({ block: 'center' })
	}
})
onBeforeUnmount(resetPublish)
</script>

<template>
	<section v-if="isOwner || loading || failed || remoteMoments.length || highlights.length" class="local-feed" :class="{ discussion: post }">
		<header v-if="!post" class="lo-heading">
			<h2>{{ city || name }} <em>{{ $t('explore.eyes') }}</em></h2>
			<NuxtLink class="link" :to="$path('/stories')">
				{{ $t('explore.allNotes') }} <IwIcon name="right" />
			</NuxtLink>
		</header>
		<div v-if="highlights.length" class="lo-stream local-feed__stories">
			<IwLocalStoryCard
				v-for="note in highlights" :id="`moment-${note.id}`" :key="note.id"
				:note="note" :place="destinations.find(item => item.id === note.destinationId)?.name || city"
			/>
		</div>
		<div class="posts">
			<form v-if="!post && isOwner" class="iw-panel" @submit.prevent="publishMoment">
				<label v-if="destinations.length" class="iw-field">
					{{ $t('wink.postPlace') }}
					<IwSelect v-model="postPlace" :items="postPlaces" :label="$t('wink.postPlace')" name="postPlace" />
				</label>
				<IwInput v-model="publishText" type="textarea" :label="$t('travel.moments.publishPlaceholder')" required />
				<div v-if="publishFiles.length" class="photos">
					<div v-for="(img, i) in publishFiles" :key="img.preview" class="preview">
						<img :src="img.preview" alt="" width="240" height="240" referrerpolicy="no-referrer">
						<button type="button" class="iw-icon" :aria-label="$t('iw.people.remove', { n: i + 1 })" @click="removePublishImage(i)">
							<IwIcon name="close" />
						</button>
					</div>
				</div>
				<div class="row">
					<label class="iw-action iw-action--outline upload">
						<IwIcon name="camera" /> {{ $t('travel.moments.addImages') }}
						<input type="file" accept="image/*" multiple :disabled="publishing || publishFiles.length >= 4" @change="onPickImages">
					</label>
					<IwButton type="submit" :disabled="!publishText.trim()" :loading="publishing">
						{{ $t('travel.moments.publish') }}
					</IwButton>
				</div>
			</form>
			<p v-if="loading" role="status">
				{{ $t('iw.loadingPosts') }}
			</p>
			<IwNotice v-if="failed" kind="error" :message="$t('iw.member.unable')" @retry="loadMoments" />
			<article v-for="m in inlinePosts" :id="`moment-${m.id}`" :key="m.id" :class="{ 'iw-panel': !post }">
				<template v-if="!post">
					<small>{{ m.date }}</small>
					<p>{{ m.text }}</p>
					<div v-if="m.images.length" class="photos">
						<el-image
							v-for="(img, i) in m.images.slice(0, 4)" :key="i" :src="img" :preview-src-list="m.images" :initial-index="i"
							:alt="$t('iw.people.photo', { n: i + 1, name })" fit="cover" lazy
						/>
					</div>
				</template>
				<div class="row">
					<button class="iw-choice" type="button" :aria-label="$t('iw.people.like')" :aria-pressed="m.hasLiked" :disabled="likeBusy.has(m.id)" @click="toggleLike(m.id)">
						<IwIcon name="heart" /> {{ m.likes }}
					</button>
					<span><IwIcon name="chat" /> {{ $t('iw.people.comments') }} ({{ m.commentCount }})</span>
					<IwButton v-if="!post && isOwner" variant="link" @click="selectedMoment = m.id; confirmOpen = true">
						{{ $t('travel.moments.delete') }}
					</IwButton>
				</div>
				<IwNotice v-if="commentsFailed.has(m.id)" kind="error" :message="$t('iw.member.unable')" @retry="loadComments(m.id)" />
				<div v-for="c in commentsView(m)" :key="c.id" class="comment" :class="{ nested: c.parentId }">
					<strong>{{ c.author }}</strong>
					<small v-if="replyToAuthor(m, c)">{{ $t('travel.moments.reply') }} @{{ replyToAuthor(m, c) }}</small>
					{{ c.text }}
					<IwButton v-if="isOwner" variant="link" @click="startReply(m.id, c)">
						{{ $t('travel.moments.reply') }}
					</IwButton>
				</div>
				<form v-if="isOwner && replyTarget?.momentId === m.id" class="row" @submit.prevent="submitReply">
					<span>@{{ replyTarget.author }}</span>
					<input v-model="replyInput" maxlength="500" class="iw-input" :aria-label="$t('travel.moments.replyPlaceholder')" :placeholder="$t('travel.moments.replyPlaceholder')">
					<IwButton type="submit" :disabled="!replyInput.trim() || commentBusy.has(m.id)">
						{{ $t('travel.moments.reply') }}
					</IwButton>
				</form>
				<form class="row" @submit.prevent="submitComment(m.id)">
					<template v-if="post">
						<label :for="`comment-${m.id}`">{{ $t('travel.moments.addComment') }}</label>
						<textarea :id="`comment-${m.id}`" ref="editor" v-model="commentInputs[m.id]" class="iw-input" required rows="3" maxlength="500" :placeholder="$t('travel.moments.placeholder')"></textarea>
						<button class="btn" type="submit" :disabled="commentBusy.has(m.id)" :aria-busy="commentBusy.has(m.id)">
							{{ $t(isLoggedIn ? 'travel.moments.postComment' : 'travel.moments.loginComment') }} <IwIcon name="right" />
						</button>
					</template>
					<template v-else>
						<input v-model="commentInputs[m.id]" maxlength="500" class="iw-input" :aria-label="$t('travel.moments.placeholder')" :placeholder="$t('travel.moments.placeholder')">
						<IwButton type="submit" :disabled="!commentInputs[m.id]?.trim()" :loading="commentBusy.has(m.id)">
							{{ $t('travel.moments.post') }}
						</IwButton>
					</template>
				</form>
			</article>
		</div>
		<IwShopConfirm v-if="isOwner" v-model="confirmOpen" :title="msgDeleteConfirm" :label="$t('travel.moments.delete')" :action="deleteMoment" />
	</section>
</template>

<style scoped>
.local-feed { margin-top: var(--lo-space); }
.local-feed__stories { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.local-feed__stories + .posts:not(:empty) { margin-top: var(--iw-gutter); }
@media screen and (max-width: 720px) {
	.local-feed__stories { grid-template-columns: minmax(0, 1fr); }
}
.local-feed.discussion { display: block; margin: 0; padding: 0; border: 0; }
.discussion .comment { display: grid; gap: 4px; margin-bottom: 14px; font-size: var(--iw-body); }
.discussion .comment strong { color: var(--iw-ink); }
.discussion article > .row:first-child { margin-top: 0; }
.discussion form:has(textarea) { display: grid; justify-items: start; margin-top: 26px; gap: var(--iw-space-2); }
.discussion label { font-size: .9375rem; font-weight: var(--iw-bold); }
.discussion textarea { resize: vertical; scroll-margin-block: 124px; }
.discussion .btn { margin-top: 6px; cursor: pointer; }
.discussion .btn:disabled { opacity: .65; cursor: wait; }
.posts { display: grid; gap: var(--iw-gutter); max-width: 780px; margin-inline: auto; overflow-wrap: anywhere; }
.iw-panel { min-width: 0; }
.posts > form .iw-field + .iw-field { margin-top: var(--iw-space-4); }
.comment .iw-link { margin-inline-start: var(--iw-space-2); }
.row { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin-top: 16px; }
.row span { display: inline-flex; gap: 8px; align-items: center; }
.iw-input { flex: 1 1 190px; }
.photos { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(128px, 100%), 1fr)); gap: 10px; margin-top: 16px; }
.preview, .el-image { aspect-ratio: 4/3; width: 100%; overflow: hidden; position: relative; border-radius: var(--iw-r-control); }
img { object-fit: cover; width: 100%; height: 100%; }
.preview button { position: absolute; top: 4px; right: 4px; background: var(--iw-surface); }
.upload { position: relative; overflow: hidden; }
.upload:focus-within { outline: 3px solid var(--iw-focus); }
.upload input { position: absolute; inset: 0; width: 100%; opacity: 0; cursor: pointer; }
.comment, small, .row span { font-size: var(--iw-small); color: var(--iw-muted); }
.comment { padding-top: 12px; }
.nested { margin-left: 24px; }
p { white-space: pre-line; }
</style>
