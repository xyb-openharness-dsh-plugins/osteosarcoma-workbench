import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { openStore, closeStore, tableNames, sha256 } from '../lib/db.mjs'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))

test('schema/0001_initial.sql 与 schema/schema.sql 逐字节一致且与冻结契约 SHA-256 对齐', () => {
  const initSql = readFileSync(join(ROOT, 'schema/0001_initial.sql'), 'utf8')
  const fullSql = readFileSync(join(ROOT, 'schema/schema.sql'), 'utf8')
  const contract = readFileSync(join(ROOT, 'schema/freeze-contract.md'), 'utf8')
  assert.equal(initSql, fullSql)
  assert.ok(contract.includes(sha256(initSql)))

  const db = openStore(':memory:')
  try {
    const tables = tableNames(db)
    assert.equal(tables.length, 23)
    assert.ok(tables.includes('osteo_pathology_staging'))
    assert.ok(tables.includes('hdmtx_pk_rescue_logs'))
    assert.ok(tables.includes('organ_toxicity_surveillance'))
    assert.ok(tables.includes('limb_prosthesis_lung_logs'))
  } finally {
    closeStore(db)
  }
})
