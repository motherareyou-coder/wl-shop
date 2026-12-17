<script setup lang="ts">
import photo from '~/assets/imgs/beijing-home.webp'

defineOptions({ name: 'CustomHero' })
</script>

<template>
	<IwPageIntro
		:photo="photo" :label="$t('iw.tours.label')" :title="$t('iw.customTitle')"
		:accent="$t('iw.customAccent')" :lead="$t('tour.customPage.heroSub')"
	>
		<IwButton to="#custom-form">
			{{ $t('iw.tours.action') }} <IwIcon name="down" />
		</IwButton>
		<p><b>500+</b> {{ $t('travel.custom.localAgencies') }} · <b>{{ $t('travel.custom.experienceYears') }}</b> {{ $t('travel.custom.experience') }}</p>
	</IwPageIntro>
</template>

<style scoped>
.iw-action { margin-block: 24px 14px; }
p { font-size: var(--iw-small); color: var(--iw-muted); }
</style>
