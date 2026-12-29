import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import test from 'node:test'
import { app } from './server.js'
import { readSaved, writeSaved } from './src/saved.js'

test('the API returns ten unique providers and the SQL counts them by city', async t => {
  const server = app.listen(0)
  t.after(() => server.close())
  const response = await fetch(`http://localhost:${server.address().port}/api/providers`)
  assert.equal(response.status, 200)
  const providers = await response.json()
  assert.equal(providers.length, 10)
  assert.equal(new Set(providers.map(p => p.id)).size, 10)

  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  db.exec('CREATE TABLE providers (city TEXT NOT NULL)')
  const insert = db.prepare('INSERT INTO providers VALUES (?)')
  for (const provider of providers) insert.run(provider.city)
  const rows = db.prepare(readFileSync('providers-by-city.sql', 'utf8')).all()
  assert.deepEqual(rows.map(row => [row.city, row.provider_count]), [
    ['Bengaluru', 2], ['Delhi', 2], ['Hyderabad', 2], ['Mumbai', 2], ['Pune', 2],
  ])
})

test('a damaged saved list can be read and replaced', t => {
  const storage = new Map([['saved', 'invalid']])
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  })
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => storage.get(key),
    setItem: (key, value) => storage.set(key, value),
  } })
  assert.deepEqual(readSaved(), [])
  writeSaved([1, 3])
  assert.deepEqual(readSaved(), [1, 3])
})
