/** 页面与站点地图共用可见文字的判断，跳过富文本里的空行与图片。 */
export function hasGuideContent(content: unknown) {
	const text = String(content || '').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>|&nbsp;|&#160;/gi, ' ').replace(/\s+/g, ' ').trim()
	return text.length >= 300
}
export function canIndexTravel(kind: 'articles' | 'case' | 'staff', row: Record<string, unknown>) {
	if (kind === 'staff')
		return !!String(row.nickname || '').trim() && !!String(row.intro || '').trim()
	if (!String(row.title || '').trim())
		return false
	return kind === 'articles' ? hasGuideContent(row.content) : !!String(row.introduction || '').trim() || hasGuideContent(row.content)
}
