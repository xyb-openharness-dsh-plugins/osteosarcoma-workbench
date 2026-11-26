/**
 * 小骨肉宝 OsteoPal · 真实 SQLite 持久化层（对应 schema/schema.sql & 0001_initial.sql）
 *
 * 硬约束：
 *  1. 迁移只增不改（schema/00*.sql 按编号执行并记录 sha256 账本）；
 *  2. 裸 SELECT 一律 ORDER BY rowid 保证读序确定；
 *  3. 演示种子直接同源读取 public/demo-data.js（开发态回退 prototypes/v0.1/demo-data.js），杜绝两套数据漂移；
 *  4. 三出口私密隔离走 lib/privacy.mjs 的 filterPublicRecords / stripPrivateFromBootstrap；
 *  5. 全部事实写入支持版本字段 ver，新建真实档案写 is_demo = 0 与 A/B 演示档案并存。
 */
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords } from './privacy.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = join(HERE, '..')
export const SCHEMA_DIR = join(ROOT_DIR, 'schema')

export function migrationFiles(dir = SCHEMA_DIR) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()
}

export function sha256(text) {
  return createHash('sha256').update(text).digest('hex')
}

export function openStore(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('PRAGMA journal_mode = WAL;')
  migrate(db)
  return db
}

export function migrate(db, dir = SCHEMA_DIR) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    migration TEXT PRIMARY KEY,
    sha256 TEXT NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  );`)
  const applied = new Set(
    db.prepare('SELECT migration FROM schema_migrations ORDER BY rowid').all().map((r) => r.migration),
  )
  const files = migrationFiles(dir)
  let ran = 0
  for (const f of files) {
    if (applied.has(f)) continue
    const sql = readFileSync(join(dir, f), 'utf8')
    db.exec('BEGIN')
    try {
      db.exec(sql)
      db.prepare('INSERT INTO schema_migrations (migration, sha256) VALUES (?,?)').run(f, sha256(sql))
      db.exec('COMMIT')
      ran += 1
    } catch (error) {
      db.exec('ROLLBACK')
      throw new Error(`迁移 ${f} 失败：${error.message}`)
    }
  }
  return { ran, total: files.length }
}

export function closeStore(db) {
  try { db?.close?.() } catch { /* 已关闭 */ }
}

export function tableNames(db) {
  return db.prepare(`SELECT name FROM sqlite_master WHERE type='table'
    AND name NOT LIKE 'sqlite_%' AND name <> 'schema_migrations' ORDER BY name`).all().map((r) => r.name)
}

let _cachedSeed = null
export function loadDemoSeed() {
  if (_cachedSeed) return _cachedSeed
  const cands = [
    join(ROOT_DIR, 'public', 'demo-data.js'),
    join(ROOT_DIR, 'prototypes', 'v0.1', 'demo-data.js'),
  ]
  const file = cands.find((p) => existsSync(p))
  if (!file) throw new Error('找不到 demo-data.js（既无 public/ 也无 prototypes/v0.1/）')
  const code = readFileSync(file, 'utf8')
  const sandbox = { window: {} }
  sandbox.globalThis = sandbox.window
  runInNewContext(code, sandbox, { filename: file })
  if (!sandbox.window.DEMO_DATA) throw new Error('demo-data.js 未导出 DEMO_DATA')
  _cachedSeed = sandbox.window.DEMO_DATA
  return _cachedSeed
}

export function hasDemoData(db) {
  const row = db.prepare('SELECT COUNT(*) AS n FROM subjects WHERE is_demo = 1').get()
  return Number(row?.n || 0) > 0
}

const CHILD_TABLES = [
  'lab_results', 'osteo_pathology_staging', 'hdmtx_pk_rescue_logs', 'treatment_courses',
  'organ_toxicity_surveillance', 'limb_prosthesis_lung_logs',
  'feelings_logs', 'visit_prep_items', 'trials_matches',
  'viewpoints', 'reports', 'hospitals', 'documents', 'meds', 'profile_facts',
  'section_titles', 'metric_group_titles',
]

export const DEFAULT_METRIC_GROUPS = [
  { key: 'primary_tumor_necrosis', title: '1. 原发骨病灶与新辅助坏死评估' },
  { key: 'osteogenic_biomarkers', title: '2. 成骨与肿瘤负荷生化标志物' },
  { key: 'hdmtx_pk_rescue', title: '3. 大剂量甲氨蝶呤（HD-MTX）药代与解救防线' },
  { key: 'renal_tubular_guard', title: '4. 顺铂/异环磷酰胺肾小管与膀胱保护' },
  { key: 'cardio_ototoxicity_guard', title: '5. 多柔比星心脏毒性与顺铂高频耳毒性' },
  { key: 'hematology_myelosuppression', title: '6. 血液学与骨髓抑制' },
  { key: 'mucositis_hepatic_ae', title: '7. 口腔黏膜炎与化疗胃肠肝毒性' },
  { key: 'lung_met_surveillance', title: '8. 胸部薄层 CT 肺转移结节监测' },
  { key: 'msts_limb_rehab', title: '9. 保肢假体功能（MSTS）与生长康复' },
]

export function seedDemoData(db, { force = false } = {}) {
  if (!force && hasDemoData(db)) {
    const n = db.prepare('SELECT COUNT(*) AS n FROM subjects').get().n
    return { skipped: true, profiles: Number(n) }
  }
  const seed = loadDemoSeed()
  db.exec('BEGIN')
  try {
    if (force) {
      const demoKeys = db.prepare('SELECT profile_key FROM subjects WHERE is_demo = 1 ORDER BY rowid').all().map((r) => r.profile_key)
      for (const k of demoKeys) {
        for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(k)
        db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(k)
      }
    }

    const insMetric = db.prepare(`INSERT OR REPLACE INTO metric_defs
      (key, title, category, unit, decimals, chart_mode, change_mode, color, ctcae_term, note, ord)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    ;(seed.METRIC_DEFS || []).forEach((m, idx) => {
      insMetric.run(
        m.key, m.title, m.category, m.unit, m.decimals ?? 1,
        m.chartMode || 'curve', m.changeMode || 'pct',
        m.color || '#28558c', m.ctcaeTerm ?? null, m.note ?? null, idx,
      )
    })

    const insSubject = db.prepare(`INSERT OR REPLACE INTO subjects
      (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    const insGroupTitle = db.prepare(`INSERT OR REPLACE INTO metric_group_titles
      (profile_key, category, title, ord) VALUES (?,?,?,?)`)
    const insPath = db.prepare(`INSERT INTO osteo_pathology_staging
      (profile_key, specimen_date, primary_bone_site, histology_subtype_verbatim, staging_text_verbatim,
       molecular_tp53_rb1_text, huvos_necrosis_verbatim, pathology_org, report_ref, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insMtx = db.prepare(`INSERT INTO hdmtx_pk_rescue_logs
      (profile_key, infused_on, cycle_label, mtx_dose_g_m2, conc_24h_umol, conc_48h_umol,
       conc_72h_umol, urine_ph_val, leucovorin_rescue_verbatim, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
    const insTreat = db.prepare(`INSERT INTO treatment_courses
      (profile_key, course_kind, title, regimen_text, start_date, end_date, session_count,
       cycle_count, cumulative_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insLab = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insOrganTox = db.prepare(`INSERT INTO organ_toxicity_surveillance
      (profile_key, recorded_on, serum_creatinine_umol, egfr_val, serum_mg_mmol, echo_lvef_pct,
       ctni_ng_ml, siop_ototox_grade, mucositis_grade, alt_val, toxicity_note_verbatim, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insLimbLung = db.prepare(`INSERT INTO limb_prosthesis_lung_logs
      (profile_key, assessed_on, msts_total_score, limb_flex_rom_deg, lld_cm, lung_nodule_max_mm,
       imaging_rehab_note_verbatim, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
    const insMed = db.prepare(`INSERT INTO meds
      (profile_key, name, schedule_text, since_on, note, is_private, ver)
      VALUES (?,?,?,?,?,?,1)`)
    const insVisit = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
    const insFeel = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
    const insReport = db.prepare(`INSERT INTO reports
      (profile_key, report_key, title, kind, reported_on, source_state, key_finding, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,1,?)`)
    const insDoc = db.prepare(`INSERT INTO documents
      (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?)`)
    const insHosp = db.prepare(`INSERT INTO hospitals
      (profile_key, name, dept, contact, ver, created_on)
      VALUES (?,?,?,?,?,?)`)
    const insTrial = db.prepare(`INSERT OR REPLACE INTO trials_matches
      (profile_key, nct_id, record_id, snapshot_date, tier_label, matched_count, checked_count, unknown_count,
       evidence_json, status_note, is_saved, user_track_state, saved_on, note)
      VALUES (?,?,?,?,?,?,?,?,?,?,1,'准备问',?,NULL)`)
    const insFact = db.prepare(`INSERT OR REPLACE INTO profile_facts
      (profile_key, fact_key, fact_value, fact_date, is_private, ver)
      VALUES (?,?,?,?,0,1)`)

    const groups = Array.isArray(seed.METRIC_GROUPS) && seed.METRIC_GROUPS.length ? seed.METRIC_GROUPS : DEFAULT_METRIC_GROUPS

    for (const p of seed.profiles || []) {
      const dashKeys = Array.isArray(p.dashKeys) && p.dashKeys.length
        ? p.dashKeys
        : ['TUMOR_NECROSIS_PCT', 'MTX_48H_CONC', 'MSTS_SCORE', 'HUVOS_GRADE']
      insSubject.run(
        p.id, p.name, p.ageYears ?? null, p.tag ?? null, p.headline ?? null,
        p.anchorDate ?? null, p.anchorLabel ?? null, p.actionPlan ?? null,
        JSON.stringify(dashKeys), seed.TODAY, p.isDemo ? 1 : 0,
      )
      groups.forEach((g, idx) => insGroupTitle.run(p.id, g.key, g.title, idx))

      if (p.pathology && p.pathology.huvosNecrosisVerbatim) {
        const pt = p.pathology
        insPath.run(
          p.id, pt.specimenDate ?? null, pt.primaryBoneSite || '', pt.histologySubtypeVerbatim ?? null,
          pt.stagingTextVerbatim ?? null, pt.molecularTp53Rb1Text ?? null, pt.huvosNecrosisVerbatim,
          pt.pathologyOrg ?? null, pt.reportRef ?? null, seed.TODAY,
        )
        if (pt.subtypeLabel) insFact.run(p.id, 'osteo_subtype_label', pt.subtypeLabel, seed.TODAY)
      }
      for (const mx of p.mtxRescueLogs || []) {
        insMtx.run(
          p.id, mx.infusedOn, mx.cycleLabel || 'M1', mx.mtxDoseGM2 ?? null,
          mx.conc24hUmol ?? null, mx.conc48hUmol ?? null, mx.conc72hUmol ?? null,
          mx.urinePhVal ?? null, mx.leucovorinRescueVerbatim ?? null, mx.org ?? null, mx.note ?? null,
          mx.private ? 1 : 0, seed.TODAY,
        )
      }
      for (const t of p.treatments || []) {
        insTreat.run(
          p.id, t.courseKind, t.title, t.regimenText ?? null, t.startDate, t.endDate ?? null,
          t.sessionCount ?? null, t.cycleCount ?? null, t.cumulativeNote ?? null,
          t.statusText ?? null, t.org ?? null, t.note ?? null, seed.TODAY,
        )
      }
      for (const l of p.labs || []) {
        insLab.run(
          p.id, l.metricKey, l.date ?? null, l.carePhase ?? null, l.value ?? null, l.valueText ?? null,
          l.unit ?? null, l.refLow ?? null, l.refHigh ?? null, l.method ?? null,
          l.org ?? null, l.reportId ?? null, l.private ? 1 : 0, l.note ?? null,
        )
      }
      for (const ot of p.organToxLogs || []) {
        insOrganTox.run(
          p.id, ot.recordedOn, ot.serumCreatinineUmol ?? null, ot.egfrVal ?? null,
          ot.serumMgMmol ?? null, ot.echoLvefPct ?? null, ot.ctniNgMl ?? null,
          ot.siopOtotoxGrade ?? null, ot.mucositisGrade ?? null, ot.altVal ?? null,
          ot.toxicityNoteVerbatim ?? null, ot.org ?? null, ot.note ?? null, ot.private ? 1 : 0,
        )
      }
      for (const ll of p.limbRehabLogs || []) {
        insLimbLung.run(
          p.id, ll.assessedOn, ll.mstsTotalScore ?? null, ll.limbFlexRomDeg ?? null,
          ll.lldCm ?? null, ll.lungNoduleMaxMm ?? null, ll.imagingRehabNoteVerbatim ?? null,
          ll.org ?? null, ll.note ?? null, ll.private ? 1 : 0,
        )
      }
      for (const m of p.meds || []) {
        insMed.run(p.id, m.name, m.schedule ?? null, m.since ?? null, m.note ?? null, m.private ? 1 : 0)
      }
      for (const v of p.visitPrep || []) {
        insVisit.run(
          p.id, v.kind || 'question', v.content, v.sourceRef ?? null,
          v.selectedForExport === false ? 0 : 1, v.addedOn ?? seed.TODAY, v.answeredOn ?? null, v.private ? 1 : 0,
        )
      }
      for (const f of p.feelings || []) {
        insFeel.run(p.id, f.kind || 'feel', f.notedOn, f.topic ?? null, f.body, f.author ?? '患者', f.private === false ? 0 : 1)
      }
      for (const r of p.reports || []) {
        insReport.run(p.id, r.reportKey ?? null, r.title, r.kind ?? null, r.reportedOn ?? null, r.sourceState ?? '原件已登记', r.keyFinding ?? null, r.private ? 1 : 0, seed.TODAY)
      }
      for (const d of p.docs || []) {
        insDoc.run(p.id, d.name, d.docType ?? null, d.docDate ?? null, d.state ?? '已登记', d.filePath ?? null, d.private ? 1 : 0, seed.TODAY)
      }
      for (const h of p.hospitals || []) {
        insHosp.run(p.id, h.name, h.dept ?? null, h.contact ?? null, 1, seed.TODAY)
      }
      for (const tr of p.savedTrials || []) {
        insTrial.run(
          p.id, tr.nctId, tr.recordId || `CTGOV:${tr.nctId}`, seed.TODAY,
          tr.tierLabel || '字段都对得上', tr.matchedCount ?? 3, tr.checkedCount ?? 3, tr.unknownCount ?? 1,
          JSON.stringify(tr.evidence || []), tr.statusNote || '登记状态，未核实', seed.TODAY,
        )
      }
    }

    db.exec('COMMIT')
    return { skipped: false, profiles: (seed.profiles || []).length }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function readMetricDefs(db) {
  return db.prepare('SELECT * FROM metric_defs ORDER BY ord, rowid').all().map((r) => ({
    key: r.key,
    title: r.title,
    category: r.category,
    unit: r.unit,
    decimals: r.decimals,
    chartMode: r.chart_mode,
    discrete: r.chart_mode === 'dots' || r.chart_mode === 'discrete_node',
    changeMode: r.change_mode,
    color: r.color,
    ctcaeTerm: r.ctcae_term,
    note: r.note,
  }))
}

export function readMetricGroups(db) {
  const rows = db.prepare('SELECT DISTINCT category, title, ord FROM metric_group_titles ORDER BY ord, rowid').all()
  if (!rows.length) return DEFAULT_METRIC_GROUPS
  const seen = new Set()
  const out = []
  for (const r of rows) {
    if (seen.has(r.category)) continue
    seen.add(r.category)
    out.push({ key: r.category, title: r.title })
  }
  return out
}

export function readSubject(db, profileKey) {
  const s = db.prepare('SELECT * FROM subjects WHERE profile_key = ?').get(profileKey)
  if (!s) return null
  const parseJson = (str, fallback) => { try { return str ? JSON.parse(str) : fallback } catch { return fallback } }
  const pathRow = db.prepare('SELECT * FROM osteo_pathology_staging WHERE profile_key = ? ORDER BY rowid DESC LIMIT 1').get(profileKey)
  const subtypeFact = db.prepare("SELECT fact_value FROM profile_facts WHERE profile_key = ? AND fact_key = 'osteo_subtype_label' ORDER BY ver DESC LIMIT 1").get(profileKey)
  const pathology = pathRow ? {
    specimenDate: pathRow.specimen_date,
    primaryBoneSite: pathRow.primary_bone_site,
    histologySubtypeVerbatim: pathRow.histology_subtype_verbatim,
    stagingTextVerbatim: pathRow.staging_text_verbatim,
    molecularTp53Rb1Text: pathRow.molecular_tp53_rb1_text,
    huvosNecrosisVerbatim: pathRow.huvos_necrosis_verbatim,
    pathologyOrg: pathRow.pathology_org,
    reportRef: pathRow.report_ref,
    subtypeLabel: subtypeFact?.fact_value || pathRow.histology_subtype_verbatim || '',
  } : null

  const mtxRescueLogs = db.prepare('SELECT * FROM hdmtx_pk_rescue_logs WHERE profile_key = ? ORDER BY infused_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    infusedOn: r.infused_on,
    cycleLabel: r.cycle_label,
    mtxDoseGM2: r.mtx_dose_g_m2,
    conc24hUmol: r.conc_24h_umol,
    conc48hUmol: r.conc_48h_umol,
    conc72hUmol: r.conc_72h_umol,
    urinePhVal: r.urine_ph_val,
    leucovorinRescueVerbatim: r.leucovorin_rescue_verbatim,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const treatments = db.prepare('SELECT * FROM treatment_courses WHERE profile_key = ? ORDER BY start_date, rowid').all(profileKey).map((r) => ({
    id: r.id,
    courseKind: r.course_kind,
    title: r.title,
    regimenText: r.regimen_text,
    startDate: r.start_date,
    endDate: r.end_date,
    sessionCount: r.session_count,
    cycleCount: r.cycle_count,
    cumulativeNote: r.cumulative_note,
    statusText: r.status_text,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const labs = db.prepare('SELECT * FROM lab_results WHERE profile_key = ? ORDER BY measured_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    metricKey: r.metric_key,
    date: r.measured_on,
    carePhase: r.care_phase,
    value: r.value,
    valueText: r.value_text,
    unit: r.unit,
    refLow: r.ref_low,
    refHigh: r.ref_high,
    method: r.method,
    org: r.org,
    reportId: r.report_id,
    private: Boolean(r.is_private),
    note: r.note,
  }))

  const organToxLogs = db.prepare('SELECT * FROM organ_toxicity_surveillance WHERE profile_key = ? ORDER BY recorded_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    recordedOn: r.recorded_on,
    serumCreatinineUmol: r.serum_creatinine_umol,
    egfrVal: r.egfr_val,
    serumMgMmol: r.serum_mg_mmol,
    echoLvefPct: r.echo_lvef_pct,
    ctniNgMl: r.ctni_ng_ml,
    siopOtotoxGrade: r.siop_ototox_grade,
    mucositisGrade: r.mucositis_grade,
    altVal: r.alt_val,
    toxicityNoteVerbatim: r.toxicity_note_verbatim,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const limbRehabLogs = db.prepare('SELECT * FROM limb_prosthesis_lung_logs WHERE profile_key = ? ORDER BY assessed_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    assessedOn: r.assessed_on,
    mstsTotalScore: r.msts_total_score,
    limbFlexRomDeg: r.limb_flex_rom_deg,
    lldCm: r.lld_cm,
    lungNoduleMaxMm: r.lung_nodule_max_mm,
    imagingRehabNoteVerbatim: r.imaging_rehab_note_verbatim,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const meds = db.prepare('SELECT * FROM meds WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    schedule: r.schedule_text,
    since: r.since_on,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const visitPrep = db.prepare('SELECT * FROM visit_prep_items WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.item_kind,
    content: r.content,
    sourceRef: r.source_ref,
    selectedForExport: Boolean(r.selected_for_export),
    addedOn: r.added_on,
    answeredOn: r.answered_on,
    private: Boolean(r.is_private),
  }))

  const feelings = db.prepare('SELECT * FROM feelings_logs WHERE profile_key = ? ORDER BY noted_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.kind,
    notedOn: r.noted_on,
    topic: r.topic,
    body: r.body,
    author: r.author,
    private: Boolean(r.is_private),
  }))

  const reports = db.prepare('SELECT * FROM reports WHERE profile_key = ? ORDER BY reported_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    reportKey: r.report_key,
    title: r.title,
    kind: r.kind,
    reportedOn: r.reported_on,
    sourceState: r.source_state,
    keyFinding: r.key_finding,
    private: Boolean(r.is_private),
  }))

  const docs = db.prepare('SELECT * FROM documents WHERE profile_key = ? ORDER BY doc_date DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    docType: r.doc_type,
    docDate: r.doc_date,
    state: r.state,
    filePath: r.file_path,
    private: Boolean(r.is_private),
  }))

  const hospitals = db.prepare('SELECT * FROM hospitals WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    dept: r.dept,
    contact: r.contact,
  }))

  const savedTrials = db.prepare('SELECT * FROM trials_matches WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    nctId: r.nct_id,
    recordId: r.record_id,
    snapshotDate: r.snapshot_date,
    tierLabel: r.tier_label,
    matchedCount: r.matched_count,
    checkedCount: r.checked_count,
    unknownCount: r.unknown_count,
    evidence: parseJson(r.evidence_json, []),
    statusNote: r.status_note,
    userTrackState: r.user_track_state,
    savedOn: r.saved_on,
  }))

  const profile = {
    id: s.profile_key,
    name: s.name,
    ageYears: s.age_years,
    tag: s.meta || '',
    headline: s.headline || '',
    anchorDate: s.anchor_date,
    anchorLabel: s.anchor_label || '',
    actionPlan: s.action_plan,
    dashKeys: parseJson(s.dash_keys, ['TUMOR_NECROSIS_PCT', 'MTX_48H_CONC', 'MSTS_SCORE', 'HUVOS_GRADE']),
    isDemo: Boolean(s.is_demo),
    pathology,
    mtxRescueLogs,
    treatments,
    labs,
    organToxLogs,
    limbRehabLogs,
    meds,
    visitPrep,
    feelings,
    reports,
    docs,
    hospitals,
    savedTrials,
  }
  profile.privateCount = countPrivateRecords(profile)
  return profile
}

export function readBootstrap(db) {
  const keys = db.prepare('SELECT profile_key FROM subjects ORDER BY is_demo DESC, rowid ASC').all().map((r) => r.profile_key)
  const profiles = keys.map((k) => readSubject(db, k)).filter(Boolean)
  const seed = (() => { try { return loadDemoSeed() } catch { return { TODAY: '2026-11-27' } } })()
  return {
    TODAY: seed.TODAY || '2026-11-27',
    METRIC_DEFS: readMetricDefs(db),
    METRIC_GROUPS: readMetricGroups(db),
    profiles,
  }
}

export function bootstrapForExit(db, exit = 'export') {
  const raw = readBootstrap(db)
  if (exit === 'raw') return raw
  return stripPrivateFromBootstrap(raw)
}

export function readDerivedStatus(db, profileKey, today = '2026-11-27') {
  const p = readSubject(db, profileKey)
  if (!p) return null
  const publicLabs = filterPublicRecords(p.labs)
  const latestByKey = {}
  for (const l of publicLabs) latestByKey[l.metricKey] = l
  const anchorDays = p.anchorDate ? Math.round((Date.parse(today + 'T00:00:00') - Date.parse(p.anchorDate + 'T00:00:00')) / 86400000) : null
  return {
    profileKey: p.id,
    name: p.name,
    anchorDate: p.anchorDate,
    anchorDays,
    privateCount: countPrivateRecords(p),
    latest: latestByKey,
  }
}

export function listSubjects(db) {
  return db.prepare('SELECT profile_key, name, age_years, meta, is_demo, created_on FROM subjects ORDER BY is_demo DESC, rowid ASC').all()
}

export function createSubject(db, input = {}) {
  const name = String(input.name || '').trim()
  if (!name) throw new Error('患者姓名/称呼不能为空')
  const key = String(input.profileKey || ('osteo-' + Date.now().toString(36))).replace(/[^a-zA-Z0-9_-]/g, '')
  const today = new Date().toISOString().slice(0, 10)
  const ageYears = input.ageYears != null && input.ageYears !== '' ? Number(input.ageYears) : null
  const meta = String(input.meta || input.tag || '新建骨肉瘤随访档案').trim()
  const headline = String(input.headline || `${name} 的本机健康工作台档案，可在各模块陆续登记 Enneking 分期与 Huvos 坏死率、HD-MTX 药代解救、心耳肾毒性、肺结节与 MSTS 康复清单。`).trim()
  const anchorDate = input.anchorDate ? String(input.anchorDate).trim() : today
  const anchorLabel = String(input.anchorLabel || '首次建档随访起点').trim()

  db.prepare(`INSERT INTO subjects
    (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
    VALUES (?,?,?,?,?,?,?,NULL,?,?,0)`)
    .run(key, name, Number.isFinite(ageYears) ? ageYears : null, meta, headline, anchorDate, anchorLabel, JSON.stringify(['TUMOR_NECROSIS_PCT', 'MTX_48H_CONC', 'MSTS_SCORE', 'HUVOS_GRADE']), today)

  const insGroupTitle = db.prepare('INSERT OR REPLACE INTO metric_group_titles (profile_key, category, title, ord) VALUES (?,?,?,?)')
  DEFAULT_METRIC_GROUPS.forEach((g, idx) => insGroupTitle.run(key, g.key, g.title, idx))

  if (input.huvosNecrosisVerbatim || input.primaryBoneSite || input.histologySubtypeVerbatim) {
    db.prepare(`INSERT INTO osteo_pathology_staging
      (profile_key, specimen_date, primary_bone_site, histology_subtype_verbatim, staging_text_verbatim, molecular_tp53_rb1_text, huvos_necrosis_verbatim, created_on)
      VALUES (?,?,?,?,?,?,?,?)`)
      .run(key, anchorDate, String(input.primaryBoneSite || '待补充原发骨部位'), input.histologySubtypeVerbatim ?? null, input.stagingTextVerbatim ?? null, input.molecularTp53Rb1Text ?? null, String(input.huvosNecrosisVerbatim || '待补充新辅助后大标本 Huvos 坏死率原话'), today)
  }
  return { ok: true, profileKey: key, profile: readSubject(db, key) }
}

export function deleteSubject(db, profileKey) {
  const key = String(profileKey || '').trim()
  if (!key) throw new Error('缺少 profileKey')
  const row = db.prepare('SELECT is_demo FROM subjects WHERE profile_key = ?').get(key)
  if (!row) throw new Error('档案不存在：' + key)
  db.exec('BEGIN')
  try {
    for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(key)
    const batches = db.prepare('SELECT id FROM import_batches WHERE profile_key = ?').all(key).map((b) => b.id)
    for (const bid of batches) {
      db.prepare('DELETE FROM import_conflicts WHERE batch_id = ?').run(bid)
      db.prepare('DELETE FROM import_candidates WHERE batch_id = ?').run(bid)
    }
    db.prepare('DELETE FROM import_batches WHERE profile_key = ?').run(key)
    db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(key)
    db.exec('COMMIT')
    return { ok: true, deleted: key }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function saveHospital(db, input = {}) {
  const key = String(input.profileKey || '').trim()
  const name = String(input.name || '').trim()
  if (!key || !name) throw new Error('缺少 profileKey 或医院名称')
  const today = new Date().toISOString().slice(0, 10)
  const info = db.prepare('INSERT INTO hospitals (profile_key, name, dept, contact, ver, created_on) VALUES (?,?,?,?,1,?)')
    .run(key, name, input.dept ? String(input.dept).trim() : null, input.contact ? String(input.contact).trim() : null, today)
  return { ok: true, id: Number(info.lastInsertRowid) }
}

export function addRecord(db, input = {}) {
  const kind = String(input.kind || '').trim()
  const key = String(input.profileKey || '').trim()
  const p = input.payload || {}
  if (!key) throw new Error('缺少 profileKey')
  if (!db.prepare('SELECT 1 FROM subjects WHERE profile_key = ?').get(key)) throw new Error('档案不存在：' + key)
  const today = new Date().toISOString().slice(0, 10)

  if (kind === 'lab') {
    const metricKey = String(p.metricKey || '').trim()
    if (!metricKey) throw new Error('缺少指标代码 metricKey')
    const val = p.value !== undefined && p.value !== null && p.value !== '' ? Number(p.value) : null
    const info = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, metricKey, p.date || today, p.carePhase || '随访期',
        Number.isFinite(val) ? val : null, p.valueText ?? null, p.unit ?? null,
        p.refLow != null ? Number(p.refLow) : null, p.refHigh != null ? Number(p.refHigh) : null,
        p.method || '手工登记', p.org || '患者自录', p.reportId ?? null, p.private ? 1 : 0, p.note ?? null,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'treatment') {
    const title = String(p.title || '').trim()
    if (!title) throw new Error('治疗名称不能为空')
    const info = db.prepare(`INSERT INTO treatment_courses
      (profile_key, course_kind, title, regimen_text, start_date, end_date, session_count, cycle_count, cumulative_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.courseKind || 'other', title, p.regimenText ?? null, p.startDate || today,
        p.endDate || null, p.sessionCount ? Number(p.sessionCount) : null, p.cycleCount ? Number(p.cycleCount) : null,
        p.cumulativeNote ?? null, p.statusText || '进行中', p.org ?? null, p.note ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'mtx_rescue') {
    const info = db.prepare(`INSERT INTO hdmtx_pk_rescue_logs
      (profile_key, infused_on, cycle_label, mtx_dose_g_m2, conc_24h_umol, conc_48h_umol, conc_72h_umol, urine_ph_val, leucovorin_rescue_verbatim, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.infusedOn || today, p.cycleLabel || 'M周期',
        p.mtxDoseGM2 != null && p.mtxDoseGM2 !== '' ? Number(p.mtxDoseGM2) : null,
        p.conc24hUmol != null && p.conc24hUmol !== '' ? Number(p.conc24hUmol) : null,
        p.conc48hUmol != null && p.conc48hUmol !== '' ? Number(p.conc48hUmol) : null,
        p.conc72hUmol != null && p.conc72hUmol !== '' ? Number(p.conc72hUmol) : null,
        p.urinePhVal != null && p.urinePhVal !== '' ? Number(p.urinePhVal) : null,
        p.leucovorinRescueVerbatim ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'organ_tox') {
    const info = db.prepare(`INSERT INTO organ_toxicity_surveillance
      (profile_key, recorded_on, serum_creatinine_umol, egfr_val, serum_mg_mmol, echo_lvef_pct, ctni_ng_ml, siop_ototox_grade, mucositis_grade, alt_val, toxicity_note_verbatim, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.recordedOn || today,
        p.serumCreatinineUmol != null && p.serumCreatinineUmol !== '' ? Number(p.serumCreatinineUmol) : null,
        p.egfrVal != null && p.egfrVal !== '' ? Number(p.egfrVal) : null,
        p.serumMgMmol != null && p.serumMgMmol !== '' ? Number(p.serumMgMmol) : null,
        p.echoLvefPct != null && p.echoLvefPct !== '' ? Number(p.echoLvefPct) : null,
        p.ctniNgMl != null && p.ctniNgMl !== '' ? Number(p.ctniNgMl) : null,
        p.siopOtotoxGrade != null && p.siopOtotoxGrade !== '' ? Number(p.siopOtotoxGrade) : null,
        p.mucositisGrade != null && p.mucositisGrade !== '' ? Number(p.mucositisGrade) : null,
        p.altVal != null && p.altVal !== '' ? Number(p.altVal) : null,
        p.toxicityNoteVerbatim ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'limb_rehab') {
    const info = db.prepare(`INSERT INTO limb_prosthesis_lung_logs
      (profile_key, assessed_on, msts_total_score, limb_flex_rom_deg, lld_cm, lung_nodule_max_mm, imaging_rehab_note_verbatim, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.assessedOn || today,
        p.mstsTotalScore != null && p.mstsTotalScore !== '' ? Number(p.mstsTotalScore) : null,
        p.limbFlexRomDeg != null && p.limbFlexRomDeg !== '' ? Number(p.limbFlexRomDeg) : null,
        p.lldCm != null && p.lldCm !== '' ? Number(p.lldCm) : null,
        p.lungNoduleMaxMm != null && p.lungNoduleMaxMm !== '' ? Number(p.lungNoduleMaxMm) : null,
        p.imagingRehabNoteVerbatim ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'visit_prep') {
    const content = String(p.content || '').trim()
    if (!content) throw new Error('复诊问题内容不能为空')
    const info = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,1,?,NULL,?,1)`)
      .run(key, p.itemKind || 'question', content, p.sourceRef ?? null, p.addedOn || today, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'feeling') {
    const body = String(p.body || '').trim()
    if (!body) throw new Error('感受内容不能为空')
    const info = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
      .run(key, p.kind || 'feel', p.notedOn || today, p.topic ?? null, body, p.author || '患者', p.private === false ? 0 : 1)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'med') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('药物名称不能为空')
    const info = db.prepare('INSERT INTO meds (profile_key, name, schedule_text, since_on, note, is_private, ver) VALUES (?,?,?,?,?,?,1)')
      .run(key, name, p.schedule ?? null, p.since || today, p.note ?? null, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'doc') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('资料名称不能为空')
    const info = db.prepare('INSERT INTO documents (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on) VALUES (?,?,?,?,?,?,?,?)')
      .run(key, name, p.docType || '病历/检查原件', p.docDate || today, p.state || '已登记', p.filePath ?? null, p.private ? 1 : 0, today)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  throw new Error('不支持的记录类型：' + kind)
}
