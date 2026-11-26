import { test } from 'node:test'
import assert from 'node:assert/strict'
import '../public/trial-match.js'

const TM = globalThis.TRIAL_MATCH

test('TRIAL_MATCH 导出且双签名 score() 一致工作', () => {
  assert.ok(TM)
  assert.equal(typeof TM.score, 'function')
  assert.equal(typeof TM.items, 'function')

  const study = {
    title: 'Phase II Trial of Anlotinib Plus GEMDOX in Osteosarcoma With Poor Neoadjuvant Necrosis (<90%) or Resectable Pulmonary Metastases',
    conditions: ['Osteosarcoma', 'Huvos Grade I/II Osteosarcoma'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
    hasChinaSite: true,
    healthyVolunteers: false,
    isOsteoSpecific: true,
  }
  const prefs = { type: 'interventional', region: 'china', subtype: 'osteo_poor_huvos_tki' }
  const s1 = TM.score(study, prefs)
  const s2 = TM.score(TM.items(study, prefs))
  assert.equal(s1.pct, 100)
  assert.equal(s1.tier, '字段都对得上')
  assert.equal(s2.pct, s1.pct)
  assert.equal(s2.tier, s1.tier)
})

test('非骨肉瘤瘤种或健康志愿者/预防性疫苗试验硬性排除（pct: 0, tier: 硬性条件不满足）', () => {
  const nonOsteo = {
    title: 'Phase 2 Trial in Breast Cancer',
    conditions: ['Breast Cancer'],
    rawStudyType: 'INTERVENTIONAL',
  }
  const r1 = TM.score(nonOsteo, { type: 'interventional' })
  assert.equal(r1.pct, 0)
  assert.equal(r1.tier, '硬性条件不满足')

  const healthyVol = {
    title: 'Phase 1 Healthy Volunteers Pharmacokinetics Study of Methotrexate',
    conditions: ['Osteosarcoma'],
    rawStudyType: 'INTERVENTIONAL',
    healthyVolunteers: true,
  }
  const r2 = TM.score(healthyVol, { type: 'interventional' })
  assert.equal(r2.pct, 0)
  assert.equal(r2.tier, '硬性条件不满足')

  const vaccine = {
    title: 'Prophylactic Influenza Vaccine Immunogenicity Study in Healthy Adults',
    conditions: ['Influenza'],
    rawStudyType: 'INTERVENTIONAL',
  }
  const r3 = TM.score(vaccine, { type: 'interventional' })
  assert.equal(r3.pct, 0)
  assert.equal(r3.tier, '硬性条件不满足')
})
