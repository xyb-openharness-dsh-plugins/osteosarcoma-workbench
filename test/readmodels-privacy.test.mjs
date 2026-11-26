import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { Workbench } from '../dsh/workbench.js'

test('私密感受记录（is_private=1）在出口读模型中被强制隔离', () => {
  const dir = mkdtempSync(join(tmpdir(), 'osteo-priv-'))
  const wb = new Workbench({ root: dir })
  try {
    wb.open()
    const raw = wb.bootstrapForExit('raw')
    assert.ok(raw.profiles[0].feelings.length >= 1)
    assert.ok(raw.profiles[0].privateCount >= 1)

    const exported = wb.bootstrapForExit('export')
    assert.equal(exported.profiles[0].feelings.length, 0)
    assert.equal(exported.profiles[1].feelings.length, 0)
  } finally {
    wb.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
