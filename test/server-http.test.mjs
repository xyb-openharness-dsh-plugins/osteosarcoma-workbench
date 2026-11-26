import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { Workbench } from '../dsh/workbench.js'
import { createHandler, resolveStatic, checkDataDir } from '../dsh/server.js'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))

test('HTTP 服务健康检查、bootstrap、路径穿越拦截与数据目录校验', async () => {
  assert.equal(checkDataDir('').ok, false)
  assert.equal(checkDataDir('/tmp/evil').ok, false)
  assert.equal(checkDataDir('/Users/someone').ok, false)
  assert.equal(checkDataDir('/Users/someone/OsteoData').ok, true)
  assert.equal(resolveStatic(join(ROOT, 'public'), '/../package.json'), null)

  const dir = mkdtempSync(join(tmpdir(), 'osteo-http-'))
  const wb = new Workbench({ root: dir })
  wb.open()
  const handler = createHandler({
    apiBase: '',
    publicDir: join(ROOT, 'public'),
    services: {
      version: '0.1.0',
      displayVersion: 'v0.1.0',
      buildDate: '2026-11-27',
      capabilities: ['health', 'bootstrap', 'subjects', 'records'],
      bootstrap: () => wb.bootstrap(),
      listSubjects: () => wb.listSubjects(),
      createSubject: (i) => wb.createSubject(i),
      addRecord: (i) => wb.addRecord(i),
      dataRoot: () => wb.dataRoot,
    },
  })

  const call = (method, url, body) => new Promise((resolve) => {
    let status = 0
    let out = ''
    const req = {
      method, url,
      on(ev, fn) {
        if (ev === 'data' && body) fn(JSON.stringify(body))
        if (ev === 'end') fn()
      },
    }
    const res = {
      writeHead(code) { status = code },
      end(chunk) { out += chunk || ''; resolve({ status, body: out }) },
    }
    handler(req, res)
  })

  try {
    const health = await call('GET', '/api/health')
    assert.equal(health.status, 200)
    assert.equal(JSON.parse(health.body).ok, true)

    const boot = await call('GET', '/api/bootstrap')
    assert.equal(boot.status, 200)
    const parsed = JSON.parse(boot.body)
    assert.equal(parsed.profiles.length, 2)
    assert.equal(parsed.METRIC_GROUPS.length, 9)

    const notFound = await call('GET', '/api/does-not-exist')
    assert.equal(notFound.status, 404)
  } finally {
    wb.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
