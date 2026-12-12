import test from 'node:test'
import assert from 'node:assert/strict'
import { parseSeedDataEnabled } from '../src/config/appConfig.js'

test('seed mode is enabled only by the explicit true value', () => {
  assert.equal(parseSeedDataEnabled('true'), true)
  assert.equal(parseSeedDataEnabled(true), true)
  assert.equal(parseSeedDataEnabled('false'), false)
  assert.equal(parseSeedDataEnabled(undefined), false)
  assert.equal(parseSeedDataEnabled('1'), false)
})
