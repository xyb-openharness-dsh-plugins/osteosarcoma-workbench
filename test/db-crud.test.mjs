import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { Workbench } from '../dsh/workbench.js'

test('SQLite 播种、读取、增删患者档案与多表写入闭环', () => {
  const dir = mkdtempSync(join(tmpdir(), 'osteo-db-'))
  const wb = new Workbench({ root: dir })
  try {
    wb.open()
    const boot = wb.bootstrap()
    assert.equal(boot.profiles.length, 2)
    assert.equal(boot.METRIC_GROUPS.length, 9)
    assert.equal(boot.METRIC_DEFS.length, 24)
    assert.match(boot.profiles[0].name, /林浩宇/)
    assert.match(boot.profiles[1].name, /陈星瑶/)

    const created = wb.createSubject({ name: '周子昂', ageYears: 16, tag: '左股骨远端成骨型骨肉瘤' })
    assert.equal(created.ok, true)
    assert.equal(wb.listSubjects().length, 3)

    const labRes = wb.addRecord({ kind: 'lab', profileKey: created.profileKey, payload: { metricKey: 'MTX_48H_CONC', value: 0.35, date: '2026-11-27' } })
    assert.equal(labRes.ok, true)

    const trRes = wb.addRecord({ kind: 'treatment', profileKey: created.profileKey, payload: { courseKind: 'chemo_map_euramos', title: '新辅助 MAP 周期 1', startDate: '2026-11-27' } })
    assert.equal(trRes.ok, true)

    const mtxRes = wb.addRecord({ kind: 'mtx_rescue', profileKey: created.profileKey, payload: { infusedOn: '2026-11-27', cycleLabel: 'M1', mtxDoseGM2: 12.0, conc48hUmol: 0.35, urinePhVal: 7.5 } })
    assert.equal(mtxRes.ok, true)

    const toxRes = wb.addRecord({ kind: 'organ_tox', profileKey: created.profileKey, payload: { recordedOn: '2026-11-27', echoLvefPct: 65, serumMgMmol: 0.84, siopOtotoxGrade: 0 } })
    assert.equal(toxRes.ok, true)

    const rehRes = wb.addRecord({ kind: 'limb_rehab', profileKey: created.profileKey, payload: { assessedOn: '2026-11-27', mstsTotalScore: 27, limbFlexRomDeg: 120, lldCm: 0.4, lungNoduleMaxMm: 0.0 } })
    assert.equal(rehRes.ok, true)

    const hospRes = wb.saveHospital({ profileKey: created.profileKey, name: '测试骨肿瘤医院', dept: '骨与软组织肿瘤科' })
    assert.equal(hospRes.ok, true)

    const delRes = wb.deleteSubject(created.profileKey)
    assert.equal(delRes.ok, true)
    assert.equal(wb.listSubjects().length, 2)
  } finally {
    wb.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
