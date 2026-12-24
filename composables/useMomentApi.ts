/**
 * 会员动态（朋友圈）相关接口 —— 对接 member/moment
 * /staff/[id] 详情页右栏朋友圈使用
 */

export interface MomentCommentVO {
	id: number
	userId?: number
	author: string // ← userNickname
	text: string
	date: string
	parentId?: number // 非空表示回复某条评论
}

export interface MomentVO {
	id: number
	userId: number
	text: string // ← content
	images: string[]
	likes: number // ← likeCount
	commentCount: number
	date: string // ← createTime 截取日期
	hasLiked: boolean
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

function mapMoment(raw: any): MomentVO {
	return {
		id: raw.id,
		userId: raw.userId,
		text: raw.content || '',
		images: Array.isArray(raw.images)
			? raw.images
			: (() => {
					try {
						const arr = typeof raw.images === 'string' ? JSON.parse(raw.images) : []
						return Array.isArray(arr) ? arr : []
					}
					catch {
						return []
					}
				})(),
		likes: Number(raw.likeCount) || 0,
		commentCount: Number(raw.commentCount) || 0,
		date: toDateStr(raw.createTime),
		hasLiked: Boolean(raw.hasLiked),
	}
}

function mapComment(raw: any): MomentCommentVO {
	return {
		id: raw.id,
		userId: raw.userId,
		author: raw.userNickname || '会员',
		text: raw.content || '',
		date: toDateStr(raw.createTime),
		parentId: raw.parentId ?? undefined,
	}
}

export function useMomentApi() {
	/** 某用户（陪侍师）的公开动态分页 */
	const pageByUser = (params: { userId: number, pageNo?: number, pageSize?: number }) =>
		$api<any>('member/moment/page-by-user', { method: 'get', params })

	/** 动态评论分页 */
	const commentPage = (params: { momentId: number, pageNo?: number, pageSize?: number }) =>
		$api<any>('member/moment/comment-page', { method: 'get', params })

	/** 发表评论（需登录；parentId 支持回复） */
	const comment = (data: { momentId: number, content: string, parentId?: number }) =>
		$api<number>('member/moment/comment', { method: 'post', body: data })

	/** 点赞 / 取消点赞（需登录） */
	const like = (momentId: number) => $api('member/moment/like', { method: 'post', params: { momentId } })
	const unlike = (momentId: number) => $api('member/moment/unlike', { method: 'delete', params: { momentId } })

	/** 发布动态（需登录，服务人员本人；content + images 最多 4 张） */
	const create = (data: { content: string, images?: string, destinationId?: number }) =>
		$api<number>('member/moment/create', { method: 'post', body: data })

	/** 删除自己的动态（后端校验仅本人可删） */
	const deleteMoment = (id: number) =>
		$api('member/moment/delete', { method: 'delete', params: { id } })

	return { pageByUser, commentPage, comment, like, unlike, create, deleteMoment, mapMoment, mapComment }
}
