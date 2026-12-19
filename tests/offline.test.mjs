import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { runInNewContext } from 'node:vm'
import { buildOffline } from '../scripts/build-offline.mjs'

const origin = 'https://echo.example'
const files = {
  '/index.html': 'stage',
  '/assets/game.js': 'play()',
  '/icons/nested/actor #1.svg': '<svg/>',
  '/phaser-LICENSE.txt': 'license',
}

async function fixture(t) {
  const directory = await mkdtemp(join(tmpdir(), 'echo-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  await mkdir(join(directory, 'assets'))
  await mkdir(join(directory, 'icons/nested'), { recursive: true })
  for (const [path, body] of Object.entries(files)) await writeFile(join(directory, path), body)
  return directory
}

async function generate(directory) {
  await buildOffline(directory)
  return readFile(join(directory, 'sw.js'), 'utf8')
}

function load(source, caches) {
  const handlers = {}
  const self = {
    location: { origin },
    addEventListener(type, handler) { handlers[type] = handler },
  }
  runInNewContext(source, { self, caches, URL, Request })
  function dispatch(type, request) {
    let result
    function capture(promise) { result = promise }
    handlers[type]({ request, waitUntil: capture, respondWith: capture })
    return result
  }
  return {
    install: () => dispatch('install'),
    activate: () => dispatch('activate'),
    get: (path, options) => dispatch('fetch', new Request(new URL(path, origin), options)),
  }
}

test('offline install covers every file and serves only known local GETs', async t => {
  const directory = await fixture(t)
  const source = await generate(directory)
  assert.equal(await generate(directory), source)
  const entries = new Map()
  const worker = load(source, {
    async open() {
      return {
        async addAll(requests) {
          assert.equal(requests.length, Object.keys(files).length)
          for (const request of requests) {
            const url = new URL(request.url)
            assert.equal(url.origin, origin)
            assert.equal(request.cache, 'reload')
            assert.equal(request.redirect, 'error')
            assert.notEqual(url.pathname, '/index.html')
            const body = files[url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname)]
            assert.equal(request.integrity, 'sha256-' + createHash('sha256').update(body).digest('base64'))
            entries.set(url.pathname, body)
          }
        },
        async match(path) { return entries.get(path) },
      }
    },
  })
  await worker.install()
  assert.equal(await worker.get('/'), 'stage')
  for (const [path, body] of Object.entries(files)) {
    assert.equal(await worker.get(path.replace('#', '%23')), body)
  }
  for (const path of ['/api', '/sw.js', '/index.html?other', 'https://elsewhere.example/index.html']) {
    assert.equal(worker.get(path), undefined)
  }
  assert.equal(worker.get('/', { method: 'POST' }), undefined)
  assert.equal(worker.get('/assets/game.js', { headers: { Range: 'bytes=0-1' } }), undefined)
})

test('a failed upgrade preserves the previous cache until successful activation', async t => {
  const directory = await fixture(t)
  const names = new Set(['other-app', 'eight-second-echo-records'])
  let fail = false
  const caches = {
    async open(name) {
      names.add(name)
      return { async addAll() { if (fail) throw new Error('offline') } }
    },
    async keys() { return [...names] },
    async delete(name) { return names.delete(name) },
  }
  const first = load(await generate(directory), caches)
  await first.install()
  await first.activate()
  const oldName = [...names].at(-1)

  await writeFile(join(directory, 'icons/nested/actor #1.svg'), '<svg>new</svg>')
  const next = load(await generate(directory), caches)
  fail = true
  await assert.rejects(next.install(), /offline/)
  const newName = [...names].at(-1)
  assert.notEqual(oldName, newName)
  assert.ok(names.has(oldName))
  fail = false
  await next.install()
  assert.ok(names.has(oldName))
  await next.activate()
  assert.deepEqual([...names], ['other-app', 'eight-second-echo-records', newName])
})
