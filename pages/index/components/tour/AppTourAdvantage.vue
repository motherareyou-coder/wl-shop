<script setup lang="ts">
defineOptions({ name: 'AppTourAdvantage' })
</script>

<template>
	<section class="why iw-container">
		<div class="section-title">
			<h2 class="iw-heading">
				{{ $t('iw.why') }}
			</h2>
			<p>{{ $t('iw.whyIntro') }}</p>
		</div>
		<div class="facts">
			<article v-for="n in 3" :key="n">
				<svg class="feature-icon" viewBox="0 0 64 58" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
					<g v-if="n === 1">
						<path d="M6 43h52M11 47h42M21 51h22M15 41V29m35 12V29M24 42V30m17 12V30M31 42v-8h4v8M9 26q15-1 23-12 8 11 23 12-22 4-46 0Zm7-10q8 1 16-9 7 9 16 9-16 5-32 0Zm16-8V3M7 26l-2-3m52 3 2-3M19 31h26" />
					</g>
					<g v-else-if="n === 2">
						<circle cx="33" cy="30" r="19" />
						<circle cx="33" cy="30" r="23" />
						<path d="m24 40 6-13 13-7-7 13Zm7-13 5 6M33 11v4m0 30v4M14 30h4m30 0h4M3 15h5m-2-3v6m49 28h5m-2-3v6" />
					</g>
					<g v-else-if="n === 3">
						<path d="M13 34v-7a19 19 0 0 1 38 0v7M13 23a3 3 0 0 1 4 0v17a3 3 0 0 1-4 0q-6 0-6-8 0-8 6-8Zm38 0a3 3 0 0 0-4 0v17a3 3 0 0 0 4 0q6 0 6-8 0-8-6-8Zm0 18q0 10-16 10" />
						<rect x="27" y="49" width="9" height="4" rx="2" />
						<path d="M22 29v4m5-8v12m5-16v20m5-16v12m5-8v4" />
					</g>
				</svg>
				<div>
					<h3 class="iw-title">
						{{ $t(`iw.reason${n}`) }}
					</h3>
					<p>{{ $t(`iw.reason${n}Text`) }}</p>
				</div>
			</article>
		</div>
	</section>
</template>

<style scoped>
.section-title { display: flex; justify-content: space-between; gap: 20px; }
.section-title { margin-bottom: var(--iw-space-8); }
.why { padding-block: calc(var(--iw-section) * .7) calc(var(--iw-section) * .84); }
.why .section-title { align-items: baseline; }
.why .section-title p { max-width: 46%; font-size: var(--iw-small); }
.why .facts { padding-top: var(--iw-padding); border-top: 1px solid var(--iw-border); display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); }
.why article { display: flex; gap: 18px; padding-inline: min(2.25vw, 44px); }
.why article:first-child { padding-left: 0; }
.why article:last-child { padding-right: 0; }
.why article + article { border-left: 1px solid var(--iw-border); }
.feature-icon { flex: none; width: 47px; height: 43px; color: var(--iw-brand); stroke-width: 1.9; }
.facts p { margin-top: var(--iw-space-2); font-size: var(--iw-small); }
@media screen and (min-width: 721px) and (max-width: 1024px) {
	.why article { display: block; padding-inline: 18px; }
	.feature-icon { margin-bottom: 14px; }
	.why .section-title { align-items: center; }
	.why .section-title p { max-width: 40%; margin: 0; }
}
@media screen and (max-width: 720px) {
	.section-title.with-link, .why .section-title { display: block; }
	.section-title, .iw .why .section-title { margin-bottom: 20px; }
	.section-title p, .why .section-title p { max-width: none; font-size: var(--iw-small); margin-top: 10px; }
	.why { padding-block: 36px 42px; }
	.why .facts { grid-template-columns: 100%; gap: 23px; padding-top: 23px; }
	.why .facts article { padding: 0; border: 0; gap: 14px; }
	.feature-icon { width: 38px; height: 36px; }
	.facts p { margin-top: 5px; }
}
</style>
