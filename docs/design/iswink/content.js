// Keep the same sample inventory and service flows as the approved 02A study.
for (const [name, url] of Object.entries(assets)) {
	if (!url.startsWith('data:')) assets[name] = '../homepage-concepts/refine/' + url
}
assets.w = '../../../assets/brand/iswink/iswink.svg'
assets.light = '../../../assets/brand/iswink/iswink-inverse.svg'
designs.signature = {
	...designs.mist,
	kickers: ['Private travel in China', 'Meet our local hosts'],
	actions: ['Plan my trip', 'Explore local hosts'],
	intro: 'Plan a private journey with a China specialist, spend a day with a local host, or combine both.',
	hostIntro: 'Share tea in Chengdu, explore Beijing’s hutongs or plan a day around your own interests.'
}
benefits[0] = ['temple', 'Local knowledge', 'Discover the quiet lanes, family kitchens and tea houses our local hosts know best.']
benefits[1] = ['route', 'Your own trip planner', 'Plan around your dates, interests and budget with one dedicated specialist.']
benefits[2] = ['headset', 'Support in China', 'Get help with train connections, meeting points and changes along the way.']
team[0][1] = 'Local host'
packages[1].name = 'Local host only'
packages[1].action = 'Find a local host'
packages[2].desc = 'A private itinerary with local hosts.'
faqs[4][0] = 'What can a local host help me with?'
