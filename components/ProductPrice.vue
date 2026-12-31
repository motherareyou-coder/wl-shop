<script setup lang="ts">
import { moneyParts, STORE_CURRENCY } from '~/utils/money'

defineOptions({ name: 'ProductPrice' })

// 目录商品统一 USD。历史记录传入单据币种，显式 null 表示币种未经核实。
const props = withDefaults(defineProps<{
	plain?: boolean
	data?: number | string | null
	currency?: string | null
}>(), { currency: STORE_CURRENCY })
const price = computed(() => moneyParts(props.data, props.currency))
</script>

<template>
	<template v-if="price && !price.unit">
		{{ $t('iw.shop.currencyPending', { amount: price.sign + price.amount }) }}
	</template>
	<template v-else-if="plain">
		{{ price ? price.sign + price.unit + price.amount : '—' }}
	</template>
	<strong v-else class="price notranslate">
		<small v-if="price">{{ price.sign }}{{ price.unit }}</small>
		<slot>
			{{ price?.amount || '—' }}
		</slot>
	</strong>
</template>

<style lang="scss" scoped>
strong {
	display: inline-block;
	// margin-inline-end: 4px;
	white-space: nowrap;
	small {
		font-size: inherit;
		display: inline-block;
		font-weight: 400;
		white-space: nowrap;
	}
}
</style>
