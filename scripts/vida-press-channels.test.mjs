import test from 'node:test'
import assert from 'node:assert/strict'
import { PRESS_BRANDS } from '../src/vida-de-craque/press-brands.ts'
import { pressChannel } from '../src/vida-de-craque/press-channel.ts'

test('cada país tem sua própria emissora, sem herdar o canal local',()=>{
 const channels=PRESS_BRANDS.map(brand=>pressChannel(brand.id))
 assert.equal(new Set(channels.map(channel=>channel.name)).size,PRESS_BRANDS.length)
 assert.ok(channels.every(channel=>channel!==pressChannel('local')))
 assert.equal(new Set(channels.map(channel=>channel.studio)).size,4)
 assert.deepEqual(pressChannel('unknown'),pressChannel('local'))
})
