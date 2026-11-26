import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { Workbench } from '../dsh/workbench.js'
import { importFiles, enqueue, parseJob, extractObservationCandidates } from '../dsh/mineru.js'

test('MinerU 本机抽取骨肉瘤核心指标 → 待核对候选 → 核对入库与重复冲突分流', () => {
  const batch = importFiles([{ name: 'osteo-lab.txt', size: 256 }, { name: 'bad.exe', size: 10 }])
  assert.equal(batch.accepted.length, 1)
  assert.equal(batch.rejected.length, 1)
  const q = enqueue(batch)
  assert.equal(parseJob(q.jobs[0]).status, 'parsing')

  const sampleText = '2026-11-27\n48h MTX: 0.31 μmol/L\n血清碱性磷酸酶: 210 U/L\nMSTS评分: 28 分\n肺结节长径: 0.0 mm'
  const cands = extractObservationCandidates(sampleText)
  assert.ok(cands.length >= 4)

  const dir = mkdtempSync(join(tmpdir(), 'osteo-mineru-'))
  const wb = new Workbench({ root: dir })
  try {
    wb.open()
    const imp = wb.mineruImport({ profileKey: 'profile-a', files: [{ name: 'osteo-lab.txt', size: 256 }] })
    assert.equal(imp.ok, true)
    const ext = wb.mineruExtractLocal({ batchRowId: imp.batchRowId, name: 'osteo-lab.txt', text: sampleText })
    assert.equal(ext.ok, true)
    assert.ok(ext.candidates.length >= 4)

    const ids = ext.candidates.map((c) => c.candidateId)
    const v1 = wb.mineruVerify({ profileKey: 'profile-a', acceptIds: ids })
    assert.equal(v1.ok, true)
    assert.ok(v1.accepted.length >= 3)

    const imp2 = wb.mineruImport({ profileKey: 'profile-a', files: [{ name: 'osteo-lab.txt', size: 256 }] })
    const ext2 = wb.mineruExtractLocal({ batchRowId: imp2.batchRowId, name: 'osteo-lab.txt', text: sampleText })
    const v2 = wb.mineruVerify({ profileKey: 'profile-a', acceptIds: ext2.candidates.map((c) => c.candidateId) })
    assert.ok(v2.conflicts.length >= 3)
  } finally {
    wb.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
