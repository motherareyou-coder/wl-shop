// Node 22.6+   node --experimental-strip-types scripts/check-iswink-usd.mjs [--admin]
import assert from 'node:assert/strict'
import process from 'node:process'
import { contentDate } from '../utils/contentDate.ts'
import { classifyVisit, validVisit } from '../utils/firstVisit.ts'
import { guidePageQuery } from '../utils/guidePageQuery.ts'
import { bookingAmount, isUsdBooking, moneyParts, STORE_CURRENCY } from '../utils/money.ts'

assert.equal(STORE_CURRENCY, 'USD')
assert.equal(bookingAmount(0, 'USD'), '$0.00')
assert.equal(bookingAmount('7', 'USD'), '$0.07')
assert.equal(bookingAmount(-101, 'USD'), '-$1.01')
assert.equal(bookingAmount(12345, 'USD'), '$123.45')
assert.equal(bookingAmount(12345, 'CNY'), 'CNY\u00A0123.45')
assert.equal(moneyParts(12345, null).unit, '')
for (const invalid of [undefined, null, '', '1.5', '2e1', 0.1, Number.NaN, Infinity, 2 ** 53])
	assert.equal(moneyParts(invalid, 'USD'), null)
assert.equal(isUsdBooking({ currency: 'USD', lines: [{ currency: 'USD' }] }), true)
for (const booking of [null, {}, { currency: 'CNY' }, { currency: 'USD', lines: [{ currency: 'CNY' }] }])
	assert.equal(isUsdBooking(booking), false)

for (const input of ['2024-01-01T00:00:00Z', '2024-01-01T08:00:00+08:00', '2024-01-01 08:00:00', 1704067200, 1704067200000])
	assert.equal(contentDate(input), '2024-01-01T00:00:00.000Z')
for (const invalid of [null, 'invalid', '2024-02-30', '2024-01-01T00:00:00Z+08:00', Date.now() + 100000])
	assert.equal(contentDate(invalid), undefined)
assert.equal(guidePageQuery('/en/articles', '2'), '?page=2')
for (const invalid of ['1', '0', '02', ['3'], '2.0', '2&x=1', '-3'])
	assert.equal(guidePageQuery('/en/articles', invalid), '')
assert.equal(guidePageQuery('/en/staff', '2'), '')

const page = new URL('https://www.iswink.com/en/trips/10?note=private#contact')
const ai = classifyVisit(page, 'https://chatgpt.com/c/private')
assert.deepEqual(ai, { firstChannel: 'ai', firstReferrer: 'chatgpt.com', firstLandingPage: '/en/trips/10' })
assert.ok(validVisit(ai))
assert.equal(validVisit({ ...ai, firstReferrer: 'fake.example' }), false)
assert.equal(validVisit({ ...ai, firstLandingPage: '/en/user/orderview/1' }), false)
assert.equal(classifyVisit(new URL('/en/user', page), 'https://bing.com'), undefined)
assert.equal(classifyVisit(page, 'https://www.google.co.uk/search?q=private').firstChannel, 'organic')
assert.equal(classifyVisit(page, 'https://bing.com.invalid').firstChannel, 'other')
assert.equal(classifyVisit(page, '').firstChannel, 'unknown')
assert.equal(classifyVisit(new URL('?gclid=test', page), 'https://google.com').firstChannel, 'other')

if (process.argv.includes('--admin')) {
	const admin = await import('../../yudao-ui-admin-vue3/src/utils/money.ts')
	assert.equal(admin.USD, STORE_CURRENCY)
	assert.equal(admin.formatMoney(12345, admin.USD), 'USD 123.45')
	assert.equal(admin.editableUsd(12345, 'CNY'), undefined)
	assert.equal(admin.editableUsd(12345, admin.USD), 123.45)
	assert.equal(admin.settlementCurrency([{ currency: admin.USD }, { currency: 'CNY' }]), undefined)
	for (const value of [0, 0.01, 19.99, admin.MAX_USD])
		assert.equal(admin.validUsd(value), true)
	for (const invalid of [-1, 1.001, admin.MAX_USD + 0.01, null, undefined, Infinity])
		assert.equal(admin.validUsd(invalid), false)
	for (const invalid of ['CNY 100', '€200', 'CA$80', '￥90', '100'])
		assert.equal(admin.isUsdText(invalid), false)
	assert.ok(admin.isUsdText('From $350 for two'))
}
console.log('OK currency, booking, dates, pagination and first visit', process.argv.includes('--admin') ? '+ admin' : '')
