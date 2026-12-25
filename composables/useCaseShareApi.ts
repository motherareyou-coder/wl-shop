/**
 * 案例分享（客户案例库）相关接口 —— 对接 promotion/case-share
 * /case 列表 + /case/[id] 详情使用
 */

export interface CaseShareVO {
	verified?: boolean
	pace?: string
	legacyCaseId?: number
	destinationIds?: number[]
	id: number
	userId: number
	title: string
	picUrl: string
	content: string // 富文本正文
	images: string[]
	introduction: string // 摘要
	type: string // 出行场景：business/family/romance/culture/special/team
	serviceType: string // 定制类型：trip/assistant/full
	days: number
	people: string
	budget: string
	browseCount: number
	likeCount: number
	shareCount: number
	commentCount: number // 含回复
	author: string // ← userNickname
	avatar: string // ← userAvatar
	date: string // ← createTime 截取日期
	topHome: boolean
	hasLiked: boolean
	orderId: number // ← 关联订单号；0 表示未关联，页面不展示「已验证订单」
	/** 置顶首页的行程之间比较排序值，大的在前 */
	sort: number
	/** 后台勾选的归属分类编号：导航缩略图、目的地卡、相关内容按它归类 */
	categoryIds: number[]
	/** 封面和图集里每张图的说明与署名（封面在前），来自后台文件表；没有登记说明的只有地址 */
	imageMeta: CaseImageMeta[]
}

/** 行程图片的说明与署名 */
export interface CaseImageMeta {
	url: string
	alt: string
	credit: string
}

/** 案例评论（一级评论带 replies；回复带 replyTo） */
export interface CaseCommentVO {
	id: number
	userId: number
	name: string // ← userNickname
	avatar: string // ← userAvatar（可能为空，展示层用首字母兜底）
	date: string
	content: string
	parentId?: number
	replyTo?: string // ← replyUserNickname
	replies: CaseCommentVO[]
}

/** 后端时间兼容：createTime 可能是 'YYYY-MM-DD HH:mm:ss' 或毫秒时间戳 */
function toDateStr(v: any): string {
	if (!v)
		return ''
	if (typeof v === 'number') {
		const d = new Date(v)
		return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10)
	}
	return String(v).slice(0, 10)
}

export function mapCase(raw: any): CaseShareVO {
	const parseImgs = (v: any): string[] => {
		if (Array.isArray(v))
			return v
		try {
			const arr = typeof v === 'string' ? JSON.parse(v) : []
			return Array.isArray(arr) ? arr : []
		}
		catch {
			return []
		}
	}
	return {
		id: raw.id,
		userId: Number(raw.userId) || 0,
		verified: raw.verified === true,
		pace: raw.pace,
		legacyCaseId: raw.legacyCaseId,
		destinationIds: Array.isArray(raw.destinationIds) ? raw.destinationIds.map(Number) : [],
		title: raw.title || '',
		picUrl: raw.picUrl || '',
		content: raw.content || '',
		images: parseImgs(raw.images),
		introduction: raw.introduction || '',
		type: raw.type || '',
		serviceType: raw.serviceType || '',
		days: Number(raw.days) || 0,
		people: raw.people || '',
		budget: raw.budget || '',
		browseCount: Number(raw.browseCount) || 0,
		likeCount: Number(raw.likeCount) || 0,
		shareCount: Number(raw.shareCount) || 0,
		commentCount: Number(raw.commentCount) || 0,
		// 没有关联订单的案例是运营整理的故事：不把挂载账号的昵称当成客户署名展示
		author: raw.verified === true ? raw.userNickname || '' : '',
		avatar: raw.userAvatar || '',
		date: toDateStr(raw.createTime),
		// 后端没有案例评分字段：统一记 0，页面不展示星级（不得用固定 5 星充当客户评分）
		rating: 0,
		// 关联的订单号：只有关联了真实订单的案例才展示「已验证订单」标记（接口未返回 orderId 时为 0，标记不展示）
		orderId: Number(raw.orderId) || 0,
		topHome: Boolean(raw.topHome),
		hasLiked: Boolean(raw.hasLiked),
		sort: Number(raw.sort) || 0,
		categoryIds: Array.isArray(raw.categoryIds) ? raw.categoryIds.map(Number) : [],
		imageMeta: (Array.isArray(raw.imageList) ? raw.imageList : []).map((item: any) => ({
			url: item?.url || '',
			alt: item?.alt || '',
			credit: item?.credit || '',
		})).filter((item: CaseImageMeta) => item.url),
	}
}

function mapCaseComment(raw: any): CaseCommentVO {
	return {
		id: raw.id,
		userId: raw.userId,
		name: raw.userNickname || 'Member',
		avatar: raw.userAvatar || '',
		date: toDateStr(raw.createTime),
		content: raw.content || '',
		parentId: raw.parentId ?? undefined,
		replyTo: raw.replyUserNickname || '',
		replies: Array.isArray(raw.replies) ? raw.replies.map(mapCaseComment) : [],
	}
}

export function useCaseShareApi() {
	/** 公开案例分页（审核通过；筛选 type/serviceType；topHome=true 查精选） */
	const page = (params: {
		pageNo?: number
		pageSize?: number
		userId?: number
		topHome?: boolean
		type?: string
		serviceType?: string
	}) => $api<any>('promotion/case-share/page', { method: 'get', params })

	/** 案例详情 */
	const get = (id: number) => $api<any>('promotion/case-share/get', { method: 'get', params: { id } })

	/** 点赞（需登录） */
	const like = (id: number) => $api('promotion/case-share/like', { method: 'post', params: { id } })

	/** 评论分页：一级评论 + 其下回复（游客可见） */
	const commentPage = (caseShareId: number, pageNo = 1, pageSize = 20) =>
		$api<any>('promotion/case-share/comment-page', { method: 'get', params: { caseShareId, pageNo, pageSize } })

	/** 发表评论 / 回复（需登录；仅可评论审核通过的案例） */
	const comment = (data: { caseShareId: number, content: string, parentId?: number }) =>
		$api<number>('promotion/case-share/comment', { method: 'post', body: data })

	/** 删除自己的评论（一级评论会级联删除其下回复） */
	const deleteComment = (id: number) =>
		$api('promotion/case-share/delete-comment', { method: 'delete', params: { id } })

	/** 浏览量 +1 */
	const addBrowseCount = (id: number) => $api('promotion/case-share/add-browse-count', { method: 'put', params: { id } })

	return { page, get, like, commentPage, comment, deleteComment, addBrowseCount, mapCase, mapCaseComment }
}

// 列表类的共享请求（useAllTrips / useFeaturedCases）在 useTripApi.ts
