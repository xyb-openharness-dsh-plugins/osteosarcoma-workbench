/* 骨肉瘤（Osteosarcoma · 小骨肉宝 OsteoPal · 罕见病 #57）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是患者/照护者视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * 骨肉瘤数据层红线（0 判读列）：
 *   A. 全库不设任何判读类、分期推算类、手术指征推算类、因果归属类或入选资格类列名；
 *   B. WHO 组织学亚型、Enneking/AJCC 分期、TP53/RB1 分子检测与保肢大标本 Huvos 坏死率仅原话照录，工作台绝不推算；
 *   C. 9 大分组 24 项核心指标（含 HUVOS_GRADE / OTOTOX_GRADE / MUCOSITIS_GRADE 离散散点）仅存客观测量值与自带参考区间；
 *   D. 临床试验匹配仅存核对项数（matched_count / checked_count / unknown_count），pct 读时计算；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     INTEGER,
  meta          TEXT,            -- 侧栏第二行（如 左股骨远端经典成骨型骨肉瘤 Enneking IIB期 · Huvos III级 95%）
  headline      TEXT,            -- 看板顶部客观事实摘要
  anchor_date   TEXT,            -- 首诊/MAP新辅助/保肢手术随访锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,            -- 如「左股骨远端骨肉瘤启动 MAP 新辅助与保肢全周期随访起点」
  action_plan   TEXT,            -- 医生行动计划【原话照录】，界面不生成；无则 NULL
  dash_keys     TEXT,            -- JSON 数组：看板快捷卡键序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- 9大随访分组 key
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（连续曲线） / dots（离散散点，不连折线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct / abs
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 CTCAE / SIOP / Huvos 条目，无则 NULL
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心化验与监测指标（1） ---------- */

CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 首诊基线 / 新辅助MAP / 保肢术后 / 辅助巩固 / 肺转移转化 / 结疗随访
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本
  unit          TEXT,
  ref_low       REAL,            -- 报告自带参考下限
  ref_high      REAL,            -- 报告自带参考上限
  method        TEXT,            -- 增强MRI / 全剖面大病理 / 免疫荧光MTX血药浓度 / 1mm薄层胸CT / 量角器测角
  org           TEXT,            -- 检验/影像机构或「患者自录」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、骨肉瘤专属临床实体（5） ---------- */

/* 1. 穿刺/保肢大标本病理、WHO 亚型、Enneking/AJCC 分期、TP53/RB1 分子与 Huvos 坏死率原话照录 */
CREATE TABLE IF NOT EXISTS osteo_pathology_staging (
  id                         INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                TEXT NOT NULL REFERENCES subjects(profile_key),
  specimen_date              TEXT,            -- 穿刺或保肢大标本病理报告日期
  primary_bone_site          TEXT NOT NULL,   -- 原发骨部位（左股骨远端 / 右胫骨近端 / 肱骨近端等）
  histology_subtype_verbatim TEXT,            -- WHO 组织学亚型原话（经典高级别成骨型/成软骨型/毛细血管扩张型等）
  staging_text_verbatim      TEXT,            -- Enneking（MSTS）与 AJCC 第 8 版分期原话
  molecular_tp53_rb1_text    TEXT,            -- 体细胞/胚系 TP53（Li-Fraumeni 筛查）与 RB1 分子检测原话
  huvos_necrosis_verbatim    TEXT NOT NULL,   -- 新辅助后全剖面病理 Huvos/Rosen 坏死率原话照录（0 判读列）
  pathology_org              TEXT,
  report_ref                 TEXT,
  is_private                 INTEGER NOT NULL DEFAULT 0,
  ver                        INTEGER NOT NULL DEFAULT 1,
  superseded_by              INTEGER,
  created_on                 TEXT
);

/* 2. 大剂量甲氨蝶呤（HD-MTX 8–12 g/m²）药代血药浓度与亚叶酸钙解救日志 */
CREATE TABLE IF NOT EXISTS hdmtx_pk_rescue_logs (
  id                         INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                TEXT NOT NULL REFERENCES subjects(profile_key),
  infused_on                 TEXT NOT NULL,
  cycle_label                TEXT NOT NULL,   -- M1 / M3 / M5 / M8 / M12 等
  mtx_dose_g_m2              REAL,            -- HD-MTX 给药剂量（g/m²，如 12.0）
  conc_24h_umol              REAL,            -- 24h MTX 血药浓度（μmol/L）
  conc_48h_umol              REAL,            -- 48h MTX 血药浓度（μmol/L，安全阈值 <1.0）
  conc_72h_umol              REAL,            -- 72h MTX 血药浓度（μmol/L，解救终点 <0.10–0.20）
  urine_ph_val               REAL,            -- 水化碱化尿液 pH 值（7.0–8.0）
  leucovorin_rescue_verbatim TEXT,            -- 亚叶酸钙解救方案与排泄延迟处置原话
  org                        TEXT,
  note                       TEXT,
  is_private                 INTEGER NOT NULL DEFAULT 0,
  ver                        INTEGER NOT NULL DEFAULT 1,
  superseded_by              INTEGER,
  created_on                 TEXT
);

/* 3. MAP 新辅助/辅助化疗、保肢重建手术、米伐木肽、抗血管生成 TKI+GEMDOX 与肺转移楔形切除历程 */
CREATE TABLE IF NOT EXISTS treatment_courses (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind      TEXT NOT NULL,     -- chemo_map_euramos / surgery_limb_salvage / immuno_mifamurtide / chemo_mapie_salvage / tki_apatinib_gemdox / surgery_lung_metastasectomy / other
  title            TEXT NOT NULL,     -- 简短标签（用于一图秀泳道）
  regimen_text     TEXT,              -- 完整化疗/术式/靶向给药方案原话
  start_date       TEXT NOT NULL,
  end_date         TEXT,              -- NULL 表示进行中
  session_count    INTEGER,           -- 输注或手术次数
  cycle_count      INTEGER,           -- 周期数或随访月数
  cumulative_note  TEXT,              -- 累积剂量或保肢/解救关键备注
  status_text      TEXT,              -- 已完成 / 进行中 / 已换方案 / 计划中
  org              TEXT,
  note             TEXT,
  is_private       INTEGER NOT NULL DEFAULT 0,
  ver              INTEGER NOT NULL DEFAULT 1,
  superseded_by    INTEGER,
  created_on       TEXT
);

/* 4. 顺铂肾小管/血镁、高频听力 SIOP 分级、多柔比星心脏超声与口腔黏膜炎/肝酶监测日志 */
CREATE TABLE IF NOT EXISTS organ_toxicity_surveillance (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key            TEXT NOT NULL REFERENCES subjects(profile_key),
  recorded_on            TEXT NOT NULL,
  serum_creatinine_umol  REAL,            -- 血肌酐（μmol/L）
  egfr_val               REAL,            -- eGFR（mL/min/1.73m²）
  serum_mg_mmol          REAL,            -- 血镁（mmol/L，顺铂肾性失镁防线）
  echo_lvef_pct          REAL,            -- 超声心动图 LVEF（%）
  ctni_ng_ml             REAL,            -- 高敏肌钙蛋白 I（ng/mL）
  siop_ototox_grade      INTEGER,         -- 顺铂高频听力 SIOP/Chang 分级（0–4 离散节点）
  mucositis_grade        INTEGER,         -- WHO/CTCAE 口腔黏膜炎分级（0–4 离散节点）
  alt_val                REAL,            -- ALT（U/L）
  toxicity_note_verbatim TEXT,            -- 护心（右雷佐生）/补镁/听力/黏膜炎支持医嘱原话
  org                    TEXT,
  note                   TEXT,
  is_private             INTEGER NOT NULL DEFAULT 0,
  ver                    INTEGER NOT NULL DEFAULT 1,
  superseded_by          INTEGER
);

/* 5. 保肢假体 MSTS 功能、关节主动屈曲 ROM、双下肢不等长（LLD）与薄层胸 CT 肺结节随访记录 */
CREATE TABLE IF NOT EXISTS limb_prosthesis_lung_logs (
  id                          INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                 TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on                 TEXT NOT NULL,
  msts_total_score            REAL,            -- MSTS 93 保肢功能总分（0–30 分）
  limb_flex_rom_deg           REAL,            -- 保肢膝/受累关节主动屈曲 ROM（°）
  lld_cm                      REAL,            -- 双下肢全长站立位不等长 LLD（cm）
  lung_nodule_max_mm          REAL,            -- 胸部 1mm 薄层 CT 最大肺结节长径（mm，清零记 0.0）
  imaging_rehab_note_verbatim TEXT,            -- 胸 CT 肺结节与假体/髌韧带康复随访原话
  org                         TEXT,
  note                        TEXT,
  is_private                  INTEGER NOT NULL DEFAULT 0,
  ver                         INTEGER NOT NULL DEFAULT 1,
  superseded_by               INTEGER
);

/* ---------- 四、私密感受、复诊准备与临床试验（4） ---------- */

CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / scan_anxiety / rehab_stress / family
  noted_on      TEXT NOT NULL,
  topic         TEXT,            -- 复查胸CT前焦虑 / 保肢康复压力 / HD-MTX住院排泄等待 / 返校社交适应
  body          TEXT NOT NULL,
  author        TEXT,            -- 患者 / 家长自述
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / checklist / reminder
  content             TEXT NOT NULL,
  source_ref          TEXT,          -- 来源说明（如 HD-MTX 48h 解救 / 薄层胸CT肺结节 / MSTS 康复）
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

CREATE TABLE IF NOT EXISTS trials_matches (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id            TEXT NOT NULL,
  record_id         TEXT NOT NULL,
  snapshot_date     TEXT NOT NULL,
  tier_label        TEXT NOT NULL, -- 字段都对得上 / 部分对得上 / 需补充信息 / 硬性条件不满足
  matched_count     INTEGER NOT NULL DEFAULT 0,
  checked_count     INTEGER NOT NULL DEFAULT 0,
  unknown_count     INTEGER NOT NULL DEFAULT 0,
  evidence_json     TEXT,
  status_note       TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved          INTEGER NOT NULL DEFAULT 0,
  user_track_state  TEXT,          -- 在跟 / 准备问 / 已归档
  saved_on          TEXT,
  note              TEXT,
  UNIQUE (profile_key, nct_id)
);

CREATE TABLE IF NOT EXISTS viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 五、资料档案、用药、医院与导入闭环（9） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- 保肢大标本Huvos病理 / HD-MTX药代解救记录 / 1mm薄层胸部CT / 超声心动图与纯音测听
  reported_on   TEXT,
  source_state  TEXT,            -- 原件已登记 / 官方入口 / 未取得原件 / 仅题录
  key_finding   TEXT,            -- 报告原话摘录
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,            -- 已登记 / 已核对 / 待核对
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,            -- 处方医嘱原文照录
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS profile_facts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key      TEXT NOT NULL,
  fact_value    TEXT NOT NULL,
  fact_date     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  UNIQUE (profile_key, fact_key, ver)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT             -- pending / partial / done / failed
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  target_table  TEXT NOT NULL,
  payload       TEXT NOT NULL,
  in_use        INTEGER NOT NULL DEFAULT 0,
  is_private    INTEGER NOT NULL DEFAULT 0,
  review_note   TEXT
);

CREATE TABLE IF NOT EXISTS import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER REFERENCES import_candidates(id),
  conflict_kind TEXT,            -- duplicate / unit_mismatch / method_mismatch
  detail        TEXT,
  resolved_on   TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* ---------- 六、查询索引 ---------- */

CREATE INDEX IF NOT EXISTS idx_lab_profile_metric ON lab_results(profile_key, metric_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_osteo_pathology_profile ON osteo_pathology_staging(profile_key, specimen_date);
CREATE INDEX IF NOT EXISTS idx_hdmtx_pk_profile ON hdmtx_pk_rescue_logs(profile_key, infused_on);
CREATE INDEX IF NOT EXISTS idx_treatments_profile ON treatment_courses(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_organ_toxicity_profile ON organ_toxicity_surveillance(profile_key, recorded_on);
CREATE INDEX IF NOT EXISTS idx_limb_prosthesis_lung_profile ON limb_prosthesis_lung_logs(profile_key, assessed_on);
CREATE INDEX IF NOT EXISTS idx_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_trials_profile ON trials_matches(profile_key, is_saved);
