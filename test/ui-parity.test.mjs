import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { FILES, expected, OUT } from '../scripts/migrate-public.mjs'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))

test('public/ 全部产物与 prototypes/v0.1 定点移植一致', () => {
  assert.ok(FILES.length >= 10)
  for (const f of FILES) {
    const pub = readFileSync(join(OUT, f), 'utf8')
    assert.equal(pub, expected(f), `public/${f} 与定点移植结果不一致`)
  }
  const indexHtml = readFileSync(join(ROOT, 'public/index.html'), 'utf8')
  assert.match(indexHtml, /小骨肉宝 OsteoPal/)
})
