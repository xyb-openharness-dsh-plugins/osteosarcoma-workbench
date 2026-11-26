/* 小骨肉宝 OsteoPal · 骨肉瘤演示数据（罕见病 #57 · 虚构合成示例）
 * 0 患者访谈 · 0 临床审核；与 lib/db.mjs SQLite 种子完全同源。
 */
;(function (global) {
  'use strict'

  var TODAY = '2026-11-27'

  var METRIC_GROUPS = [
    { key: 'primary_tumor_necrosis', title: '1. 原发骨病灶与新辅助坏死评估' },
    { key: 'osteogenic_biomarkers', title: '2. 成骨与肿瘤负荷生化标志物' },
    { key: 'hdmtx_pk_rescue', title: '3. 大剂量甲氨蝶呤（HD-MTX）药代与解救防线' },
    { key: 'renal_tubular_guard', title: '4. 顺铂/异环磷酰胺肾小管与膀胱保护' },
    { key: 'cardio_ototoxicity_guard', title: '5. 多柔比星心脏毒性与顺铂高频耳毒性' },
    { key: 'hematology_myelosuppression', title: '6. 血液学与骨髓抑制' },
    { key: 'mucositis_hepatic_ae', title: '7. 口腔黏膜炎与化疗胃肠肝毒性' },
    { key: 'lung_met_surveillance', title: '8. 胸部薄层 CT 肺转移结节监测' },
    { key: 'msts_limb_rehab', title: '9. 保肢假体功能（MSTS）与生长康复' }
  ]

  var METRIC_DEFS = [
    { key: 'MAX_TUMOR_DIAM', title: 'MRI 靶病灶最大长径', shortTitle: 'MRI 靶病灶长径', category: 'primary_tumor_necrosis', unit: 'mm', decimals: 0, chartMode: 'curve', changeMode: 'pct', color: '#28558c', ctcaeTerm: null, refText: '新辅助后软组织肿块回缩、骨化假包膜形成有利 R0 保肢；瘤段切除清零记 0 mm', note: '全长骨增强 MRI + DWI 评估' },
    { key: 'TUMOR_NECROSIS_PCT', title: '肿瘤病理/影像估算坏死率', shortTitle: '病理坏死率', category: 'primary_tumor_necrosis', unit: '%', decimals: 0, chartMode: 'curve', changeMode: 'abs', color: '#2d7d6b', ctcaeTerm: null, refText: '≥90% 为良好病理反应（Good Responder）；<90% 为不良反应（Poor Responder）', note: '保肢大标本全剖面网格化病理评估为金标准' },
    { key: 'HUVOS_GRADE', title: 'Huvos / Rosen 病理坏死分级', shortTitle: 'Huvos 反应分级', category: 'primary_tumor_necrosis', unit: '级', decimals: 0, chartMode: 'dots', discrete: true, changeMode: 'abs', color: '#6d5aa6', ctcaeTerm: null, refText: '1=<50% · 2=50%–89%（不良反应）· 3=90%–99% · 4=100% pCR（良好反应，离散散点）', note: '仅原话照录病理分级，系统绝不自动推算' },
    { key: 'SERUM_ALP', title: '血清碱性磷酸酶（ALP）', shortTitle: '血清 ALP', category: 'osteogenic_biomarkers', unit: 'U/L', decimals: 0, chartMode: 'curve', changeMode: 'pct', color: '#3b6ea5', ctcaeTerm: '碱性磷酸酶升高', refText: '成人 45–125 U/L；青少年生长期约 150–350 U/L；初诊超龄升高、术后回落，反弹需警惕复发', note: '成骨活性核心生化标志物' },
    { key: 'SERUM_LDH', title: '血清乳酸脱氢酶（LDH）', shortTitle: '血清 LDH', category: 'osteogenic_biomarkers', unit: 'U/L', decimals: 0, chartMode: 'curve', changeMode: 'pct', color: '#4f6b82', ctcaeTerm: 'LDH升高', refText: '正常 120–250 U/L；>250 U/L 提示高肿瘤增殖负荷', note: '肿瘤负荷经典独立预后参考' },
    { key: 'MTX_24H_CONC', title: '24h MTX 血药浓度', shortTitle: '24h MTX 浓度', category: 'hdmtx_pk_rescue', unit: 'μmol/L', decimals: 2, chartMode: 'curve', changeMode: 'pct', color: '#2b6cb0', ctcaeTerm: null, refText: 'HD-MTX（8–12 g/m²）安全阈值 <10.0 μmol/L；≥10 提示早期排泄延迟', note: '输注开始后第 24 小时同步启动亚叶酸钙解救' },
    { key: 'MTX_48H_CONC', title: '48h MTX 血药浓度', shortTitle: '48h MTX 浓度', category: 'hdmtx_pk_rescue', unit: 'μmol/L', decimals: 2, chartMode: 'curve', changeMode: 'pct', color: '#c05621', ctcaeTerm: null, refText: '安全阈值 <1.0 μmol/L；≥1.0 须按 Bleyer Nomogram 成倍上调亚叶酸钙解救', note: 'HD-MTX 排泄延迟最关键预警节点' },
    { key: 'MTX_72H_CONC', title: '72h MTX 血药浓度', shortTitle: '72h MTX 浓度', category: 'hdmtx_pk_rescue', unit: 'μmol/L', decimals: 2, chartMode: 'curve', changeMode: 'pct', color: '#9b2c2c', ctcaeTerm: null, refText: '安全解救终点 <0.10–0.20 μmol/L；未达标严禁停用亚叶酸钙', note: '解救达标出院硬红线' },
    { key: 'URINE_PH', title: '水化碱化尿液 pH 值', shortTitle: '尿液 pH', category: 'hdmtx_pk_rescue', unit: 'pH', decimals: 1, chartMode: 'curve', changeMode: 'abs', color: '#319795', ctcaeTerm: null, refText: 'HD-MTX 全程维持 7.0–8.0；<7.0 易析出 7-OH-MTX 结晶致急性肾损伤', note: '碳酸氢钠充分水化碱化监测' },
    { key: 'SERUM_CREATININE', title: '血清肌酐（SCr）', shortTitle: '血肌酐 SCr', category: 'renal_tubular_guard', unit: 'μmol/L', decimals: 0, chartMode: 'curve', changeMode: 'pct', color: '#4c51bf', ctcaeTerm: '肌酐升高', refText: '青少年/成人 45–90 μmol/L；较基线升高 ≥50% 需紧急肾脏干预', note: 'HD-MTX 与顺铂肾小球滤过监控' },
    { key: 'EGFR_LEVEL', title: '估算肾小球滤过率（eGFR）', shortTitle: 'eGFR', category: 'renal_tubular_guard', unit: 'mL/min/1.73m²', decimals: 0, chartMode: 'curve', changeMode: 'abs', color: '#2f855a', ctcaeTerm: null, refText: '正常 ≥90 mL/min/1.73m²；<60 需推迟 HD-MTX 并调整顺铂剂量', note: '每周期化疗前必查肾功能基线' },
    { key: 'SERUM_MG', title: '血清镁浓度（Serum Mg）', shortTitle: '血镁 Mg', category: 'renal_tubular_guard', unit: 'mmol/L', decimals: 2, chartMode: 'curve', changeMode: 'abs', color: '#805ad5', ctcaeTerm: '低镁血症', refText: '正常 0.75–1.02 mmol/L；顺铂特异性损伤远端肾小管致肾性失镁，<0.70 需补镁', note: '顺铂肾小管损伤哨兵指标' },
    { key: 'ECHO_LVEF', title: '超声心动图左室射血分数（LVEF）', shortTitle: '心脏 LVEF', category: 'cardio_ototoxicity_guard', unit: '%', decimals: 0, chartMode: 'curve', changeMode: 'abs', color: '#2b7a78', ctcaeTerm: '左室收缩功能障碍', refText: '正常 ≥55%；较基线下降 >10% 或 <50% 提示蒽环类心肌损伤（多柔比星累积 ≤375–450 mg/m²）', note: '联合右雷佐生护心并每 2 周期复查心超' },
    { key: 'CTNI_LEVEL', title: '高敏心肌肌钙蛋白 I（cTnI）', shortTitle: '肌钙蛋白 cTnI', category: 'cardio_ototoxicity_guard', unit: 'ng/mL', decimals: 3, chartMode: 'curve', changeMode: 'abs', color: '#b7791f', ctcaeTerm: '肌钙蛋白升高', refText: '正常 <0.040 ng/mL；升高提示急性心肌微损伤', note: '蒽环类早期心肌损伤灵敏哨兵' },
    { key: 'OTOTOX_GRADE', title: '顺铂高频听力 SIOP / Chang 分级', shortTitle: 'SIOP 听力分级', category: 'cardio_ototoxicity_guard', unit: '级', decimals: 0, chartMode: 'dots', discrete: true, changeMode: 'abs', color: '#dd6b20', ctcaeTerm: '耳毒性/听力受损', refText: '0=正常 · 1=>4000Hz下降 · 2=4000Hz下降 · 3=2000-3000Hz言语频段受累 · 4=<2000Hz重度（离散散点）', note: '纯音测听 250–8000 Hz 纵向监控' },
    { key: 'ANC', title: '中性粒细胞绝对值（ANC）', shortTitle: '中性粒 ANC', category: 'hematology_myelosuppression', unit: '×10⁹/L', decimals: 2, chartMode: 'curve', changeMode: 'pct', color: '#28558c', ctcaeTerm: '中性粒细胞减少', refText: '正常 1.80–6.30 ×10⁹/L；化疗开启要求 ≥1.0，<0.5 为 4 级粒缺需 G-CSF 防 FN', note: 'AP 与 GEMDOX 骨髓抑制谷值防线' },
    { key: 'PLT', title: '血小板计数（PLT）', shortTitle: '血小板 PLT', category: 'hematology_myelosuppression', unit: '×10⁹/L', decimals: 0, chartMode: 'curve', changeMode: 'pct', color: '#3182ce', ctcaeTerm: '血小板减少', refText: '正常 100–300 ×10⁹/L；化疗开启要求 ≥75–100 ×10⁹/L', note: '监测化疗后造血恢复节奏' },
    { key: 'HB', title: '血红蛋白浓度（Hb）', shortTitle: '血红蛋白 Hb', category: 'hematology_myelosuppression', unit: 'g/L', decimals: 0, chartMode: 'curve', changeMode: 'pct', color: '#38a169', ctcaeTerm: '贫血', refText: '正常 115–160 g/L；保肢围术期维持良好携氧储备', note: '评估贫血与术后恢复情况' },
    { key: 'MUCOSITIS_GRADE', title: 'WHO / CTCAE 口腔黏膜炎分级', shortTitle: '口腔黏膜炎分级', category: 'mucositis_hepatic_ae', unit: '级', decimals: 0, chartMode: 'dots', discrete: true, changeMode: 'abs', color: '#b36b12', ctcaeTerm: '口腔黏膜炎', refText: '0=无 · 1=红斑轻痛 · 2=散在溃疡可软食 · 3=融合溃疡仅流质 · 4=需肠外营养（离散散点）', note: 'HD-MTX/多柔比星常见黏膜毒性监测' },
    { key: 'ALT', title: '丙氨酸氨基转移酶（ALT）', shortTitle: '血清 ALT', category: 'mucositis_hepatic_ae', unit: 'U/L', decimals: 0, chartMode: 'curve', changeMode: 'pct', color: '#718096', ctcaeTerm: 'ALT升高', refText: '正常 7–40 U/L；HD-MTX 后常见一过性可逆升高，下周期前降至 <2.5–3×ULN', note: '护肝支持与化疗准入监控' },
    { key: 'LUNG_NODULE_MM', title: '胸部薄层 CT 最大肺结节长径', shortTitle: '薄层CT肺结节', category: 'lung_met_surveillance', unit: 'mm', decimals: 1, chartMode: 'curve', changeMode: 'abs', color: '#9b2c2c', ctcaeTerm: null, refText: '无转移基线 0.0 mm；新发实性/钙化结节 ≥5 mm 高度警惕肺转移，缩瘤后 R0 楔形切除清零记 0.0 mm', note: '胸部 1mm 薄层高分辨 CT 每 3 个月随访' },
    { key: 'MSTS_SCORE', title: 'MSTS 93 保肢肌肉骨骼功能总分', shortTitle: 'MSTS 功能总分', category: 'msts_limb_rehab', unit: '分', decimals: 0, chartMode: 'curve', changeMode: 'abs', color: '#2d7d6b', ctcaeTerm: null, refText: '满分 30 分（6 项×5 分）：≥23 分（≥75%）为优，15–22 分为良', note: '疼痛、功能、接受度、支具、行走与步态综合评估' },
    { key: 'LIMB_FLEX_ROM', title: '保肢关节主动屈曲活动度（ROM）', shortTitle: '保肢屈曲 ROM', category: 'msts_limb_rehab', unit: '°', decimals: 0, chartMode: 'curve', changeMode: 'abs', color: '#319795', ctcaeTerm: null, refText: '肿瘤膝假体置换术后目标 ≥110°–125°；胫骨近端髌韧带重建者术后前 4–6 周需伸直支具制动', note: '量角器主动屈膝角度追踪' },
    { key: 'LLD_CM', title: '双下肢全长不等长差值（LLD）', shortTitle: '双下肢不等长 LLD', category: 'msts_limb_rehab', unit: 'cm', decimals: 1, chartMode: 'curve', changeMode: 'abs', color: '#4f6b82', ctcaeTerm: null, refText: '<1.0–1.5 cm 步态对称良好；≥2.0 cm 需增高鞋垫或无创磁力延长假体微调', note: '每 6 个月双下肢全长站立位 X 线测量' }
  ]

  var TRIAL_SAMPLES = [
    {
      recordId: 'CTGOV:NCT04690231',
      nctId: 'NCT04690231',
      title: '卡瑞利珠单抗联合阿帕替尼及新辅助 MAP 化疗治疗高危或新辅助反应不佳高级别骨肉瘤的多中心 II 期临床研究',
      fullTitle: 'A Multicenter Phase II Study of Camrelizumab Combined With Apatinib and MAP Chemotherapy in Patients With High-Risk or Poor-Responding High-Grade Osteosarcoma',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE2'],
      conditions: ['High-Grade Osteosarcoma', 'Extremity Osteosarcoma', 'Poor Histologic Response (Huvos I/II)'],
      interventions: ['Apatinib (VEGFR2 TKI)', 'Camrelizumab (Anti-PD-1)', 'MAP Chemotherapy'],
      countries: ['China'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isOsteoSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT04690231',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: TODAY
    },
    {
      recordId: 'CTGOV:NCT05691478',
      nctId: 'NCT05691478',
      title: '安罗替尼（Anlotinib）联合吉西他滨与多西他赛（GEMDOX）用于骨肉瘤术后病理坏死率 <90% 或寡肺转移围术期转化的前瞻性 II 期研究',
      fullTitle: 'Phase II Trial of Anlotinib Plus Gemcitabine and Docetaxel (GEMDOX) in Osteosarcoma With Poor Neoadjuvant Necrosis (<90%) or Resectable Pulmonary Metastases',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE2'],
      conditions: ['Osteosarcoma', 'Osteosarcoma With Lung Metastases', 'Huvos Grade I/II Osteosarcoma'],
      interventions: ['Anlotinib 12 mg d1-14', 'Gemcitabine + Docetaxel (GEMDOX) Q3W', 'Pulmonary Metastasectomy'],
      countries: ['China'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isOsteoSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT05691478',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: TODAY
    },
    {
      recordId: 'CTGOV:NCT04661852',
      nctId: 'NCT04661852',
      title: '卡博替尼（Cabozantinib）联合一线 MAP 化疗及外科保肢手术治疗初诊高级别骨肉瘤儿童与青年患者的 COG 随机研究（AOST2032）',
      fullTitle: 'A Randomized Phase 2/3 Study of Cabozantinib in Combination With Cisplatin, Doxorubicin, and High-Dose Methotrexate (MAP) in Newly Diagnosed Osteosarcoma (COG AOST2032)',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE2', 'PHASE3'],
      conditions: ['Newly Diagnosed High-Grade Osteosarcoma', 'Localized or Metastatic Osteosarcoma'],
      interventions: ['MAP (HD-MTX 12g/m² + Doxorubicin + Cisplatin)', 'Cabozantinib (XL184)'],
      countries: ['United States', 'Canada', 'Australia'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isOsteoSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT04661852',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: TODAY
    },
    {
      recordId: 'CTGOV:NCT02389244',
      nctId: 'NCT02389244',
      title: '瑞戈非尼（Regorafenib）对比安慰剂治疗一线化疗失败的转移性或不可切除高级别骨肉瘤的随机双盲 II 期研究（REGOBONE）',
      fullTitle: 'A Randomized, Double-Blind, Placebo-Controlled Phase II Study of Regorafenib in Patients With Metastatic Bone Sarcomas (Osteosarcoma Cohort - REGOBONE)',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'COMPLETED',
      phases: ['PHASE2'],
      conditions: ['Metastatic Osteosarcoma', 'Relapsed or Refractory High-Grade Osteosarcoma'],
      interventions: ['Regorafenib 160 mg QD (d1-21 Q28d)', 'Placebo'],
      countries: ['France', 'Belgium', 'United Kingdom'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isOsteoSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT02389244',
      statusNote: 'COMPLETED（登记状态，未核实）',
      snapshotDate: TODAY
    },
    {
      recordId: 'CTGOV:NCT05830123',
      nctId: 'NCT05830123',
      title: '靶向 B7-H3（CD276）抗体偶联药物 HS-20093 治疗复发或难治性骨肉瘤及软组织肉瘤的开放标签 II 期临床研究（ARTEMIS-002）',
      fullTitle: 'A Phase 2, Open-Label, Multi-Center Study of HS-20093 (B7-H3 Directed ADC) in Patients With Relapsed or Refractory Osteosarcoma and Other Sarcomas (ARTEMIS-002)',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE2'],
      conditions: ['Relapsed or Refractory Osteosarcoma', 'B7-H3 Positive Bone Sarcoma', 'Pulmonary Metastatic Osteosarcoma'],
      interventions: ['HS-20093 (B7-H3 ADC) 8.0 or 12.0 mg/kg IV Q3W'],
      countries: ['China'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isOsteoSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT05830123',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: TODAY
    },
    {
      recordId: 'CTGOV:NCT04539366',
      nctId: 'NCT04539366',
      title: '靶向 GD2 或 B7-H3 嵌合抗原受体 T 细胞（CAR-T）联合淋巴细胞清除治疗复发/肺转移儿童及青年骨肉瘤的 I/II 期临床试验',
      fullTitle: 'Phase I/II Study of GD2 / B7-H3 Specific CAR-T Cells in Pediatric and Young Adult Patients With Relapsed or Refractory Osteosarcoma',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE1', 'PHASE2'],
      conditions: ['Pediatric and Young Adult Osteosarcoma', 'GD2+ or B7-H3+ Relapsed Osteosarcoma'],
      interventions: ['Fludarabine + Cyclophosphamide', 'GD2 / B7-H3 CAR-T Cells'],
      countries: ['China', 'United States'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isOsteoSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT04539366',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: TODAY
    }
  ]

  function buildProfileALabs() {
    var d = ['2026-03-10', '2026-05-18', '2026-07-12', '2026-09-15', '2026-11-20']
    var ph = ['首诊基线', '新辅助MAP后', '保肢术后大病理', '辅助MAP+米伐木肽', 'MAP结疗复查']
    var rows = []
    function addSeries(key, unit, vals, method, org, notes) {
      for (var i = 0; i < d.length; i++) {
        rows.push({
          metricKey: key, date: d[i], carePhase: ph[i], value: vals[i], unit: unit,
          method: method, org: org, note: (notes && notes[i]) || ''
        })
      }
    }
    addSeries('MAX_TUMOR_DIAM', 'mm', [78, 48, 0, 0, 0], '全长骨3.0T增强MRI', '北医人民骨肿瘤影像科', ['左股骨远端干骺端溶骨成骨肿块伴软组织包块', '2周期MAP新辅助后骨外软组织肿块显著回缩并钙化壳形成', '广泛瘤段切除+肿瘤膝假体置换，原发灶R0清零', '假体周围无复发', '结疗复查假体在位稳固'])
    addSeries('TUMOR_NECROSIS_PCT', '%', [15, 88, 95, 95, 95], '大标本全剖面病理/DWI', '北医人民骨肿瘤病理科', ['穿刺活检基线自发坏死', 'DWI-MRI估算大面积液化坏死', '42块蜡块全剖面金标准病理坏死率95%', '保肢病理基准维持', '结疗持续NED'])
    addSeries('HUVOS_GRADE', '级', [1, 3, 3, 3, 3], 'Huvos/Rosen病理分级', '北医人民骨肿瘤病理科', ['基线未化疗', '术前影像提示显著坏死', '大病理原话：Huvos Grade III级（≥90%良好反应）', '维持Huvos III级记录', '维持Huvos III级记录'])
    addSeries('SERUM_ALP', 'U/L', [685, 360, 235, 218, 205], '速率法', '中心检验科', ['初诊显著成骨活跃', '新辅助后大幅回落', '保肢术后回到15岁青少年正常区间', '稳定正常', '持续正常'])
    addSeries('SERUM_LDH', 'U/L', [342, 228, 186, 174, 168], '速率法', '中心检验科', ['初诊高肿瘤负荷', '回落正常', '正常', '正常', '正常'])
    addSeries('MTX_24H_CONC', 'μmol/L', [4.80, 6.20, 9.40, 4.10, 3.65], '荧光偏振免疫法', '治疗药物监测室', ['M1周期顺畅', 'M4周期平稳', 'M5周期轻度排泄减慢', 'M8周期停用PPI后极快', 'M12收官周期极佳'])
    addSeries('MTX_48H_CONC', 'μmol/L', [0.42, 0.68, 1.25, 0.35, 0.28], '荧光偏振免疫法', '治疗药物监测室', ['<1.0安全', '<1.0安全', '触发>1.0预警，亚叶酸钙上调至100mg/m² Q6H', '<1.0安全', '<1.0安全'])
    addSeries('MTX_72H_CONC', 'μmol/L', [0.08, 0.11, 0.18, 0.07, 0.05], '荧光偏振免疫法', '治疗药物监测室', ['<0.10安全停解救', '达标', '96h降至0.06安全停解救', '达标', '安全收官'])
    addSeries('URINE_PH', 'pH', [7.5, 7.4, 7.6, 7.5, 7.6], '尿液试纸/尿常规', '骨肿瘤病房', ['碱化达标', '碱化达标', '强化碳酸氢钠碱化', '碱化达标', '碱化达标'])
    addSeries('SERUM_CREATININE', 'μmol/L', [54, 62, 68, 63, 58], '酶法', '中心检验科', ['基线正常', '顺铂水化保护良好', 'M5轻度波动', '平稳', '结疗正常'])
    addSeries('EGFR_LEVEL', 'mL/min/1.73m²', [122, 112, 104, 110, 116], 'CKD-EPI/Schwartz', '中心检验科', ['正常', '正常', '正常', '正常', '正常'])
    addSeries('SERUM_MG', 'mmol/L', [0.88, 0.76, 0.69, 0.81, 0.85], '二甲苯胺蓝法', '中心检验科', ['正常', '临界低值', '轻度顺铂肾性失镁，加服门冬氨酸钾镁片', '补镁后复常', '稳定正常'])
    addSeries('ECHO_LVEF', '%', [66, 65, 64, 63, 64], '超声心动图', '心脏超声科', ['右雷佐生护心基线', '稳定', '稳定', '多柔比星满450mg/m²仍稳健', '结疗心功能优良'])
    addSeries('CTNI_LEVEL', 'ng/mL', [0.008, 0.012, 0.015, 0.018, 0.010], '化学发光高敏法', '中心检验科', ['正常', '正常', '正常', '正常', '正常'])
    addSeries('OTOTOX_GRADE', '级', [0, 0, 1, 1, 1], '纯音测听 250-8000Hz', '耳鼻喉听力室', ['全频段≤15dB', '正常', '8000Hz阈值25dB，言语频段完好', '顺铂满480mg/m²停用，稳定1级', '耳鸣消失，课堂听讲无障碍'])
    addSeries('ANC', '×10⁹/L', [4.25, 2.15, 2.80, 2.40, 3.85], '血细胞分析仪', '中心检验科', ['基线正常', 'PEG-rhG-CSF支持平稳', '术后恢复良好', '周期前准入达标', '结疗造血完全恢复'])
    addSeries('PLT', '×10⁹/L', [248, 162, 185, 154, 226], '血细胞分析仪', '中心检验科', ['正常', '正常', '正常', '正常', '正常'])
    addSeries('HB', 'g/L', [136, 118, 112, 121, 134], '血细胞分析仪', '中心检验科', ['正常', '轻度下降', '术后恢复期', '稳步回升', '恢复基线'])
    addSeries('MUCOSITIS_GRADE', '级', [0, 1, 2, 0, 0], 'WHO/CTCAE评估', '骨肿瘤病房', ['无黏膜炎', '颊黏膜轻度红斑', 'M5后下唇2处小溃疡，亚叶酸钙含漱4天愈合', '无', '无'])
    addSeries('ALT', 'U/L', [18, 56, 84, 34, 22], '速率法', '中心检验科', ['正常', 'HD-MTX后一过性轻升', '护肝后迅速回落', '复常', '正常'])
    addSeries('LUNG_NODULE_MM', 'mm', [0.0, 0.0, 0.0, 0.0, 0.0], '1mm薄层胸部平扫CT', '影像医学科', ['双肺清晰0结节', '0结节', '0结节', '0结节', '持续无瘤生存NED'])
    addSeries('MSTS_SCORE', '分', [14, 20, 18, 25, 28], 'MSTS 93量表', '骨肿瘤康复门诊', ['术前肿瘤疼痛期', '新辅助止痛后提升', '保肢假体术后3周助行器过渡', '术后2.5月脱拐独立行走', '术后近5月重返校园，28/30分优'])
    addSeries('LIMB_FLEX_ROM', '°', [75, 105, 90, 115, 124], '标准量角器', '骨肿瘤康复门诊', ['术前疼痛受限', '新辅助缩瘤后改善', '术后早期CPM康复', '脱拐屈膝115°', '主动屈曲124°自由上下楼'])
    addSeries('LLD_CM', 'cm', [0.0, 0.0, 0.2, 0.4, 0.6], '双下肢全长站立位X线', '影像医学科', ['基线等长', '等长', '术后轻度差值', '生长追踪中', '0.6cm步态对称无需垫高'])
    return rows
  }

  function buildProfileBLabs() {
    var d = ['2026-03-15', '2026-05-22', '2026-07-16', '2026-09-18', '2026-11-22']
    var ph = ['首诊基线', '新辅助MAP期', '保肢术后+肺转移发现', '阿帕替尼+GEMDOX缩瘤', '胸腔镜R0切除达二次NED']
    var rows = []
    function addSeries(key, unit, vals, method, org, notes) {
      for (var i = 0; i < d.length; i++) {
        rows.push({
          metricKey: key, date: d[i], carePhase: ph[i], value: vals[i], unit: unit,
          method: method, org: org, note: (notes && notes[i]) || ''
        })
      }
    }
    addSeries('MAX_TUMOR_DIAM', 'mm', [84, 66, 0, 0, 0], '全长骨3.0T增强MRI', '积水潭骨肿瘤影像科', ['右胫骨近端干骺端分叶状成软骨肿块', '新辅助后回缩较慢', '右胫骨近端广泛切除+肿瘤假体+腓肠肌肌瓣，原发灶R0清零', '假体周围无局部复发', '原发骨床持续无复发'])
    addSeries('TUMOR_NECROSIS_PCT', '%', [10, 68, 74, 74, 86], '大标本全剖面病理', '积水潭骨肿瘤病理科', ['基线穿刺', '术前MRI估算', '38块蜡块全剖面病理坏死率74%（不良反应）', '原发大病理基准', '切除肺结节病理见>85%治疗后玻璃样坏死'])
    addSeries('HUVOS_GRADE', '级', [1, 2, 2, 2, 2], 'Huvos/Rosen病理分级', '积水潭骨肿瘤病理科', ['基线未化疗', '术前评估反应欠佳', '大病理原话：Huvos Grade II级（<90%不良反应）', '维持Huvos II级记录', '维持Huvos II级记录'])
    addSeries('SERUM_ALP', 'U/L', [412, 276, 165, 118, 88], '速率法', '中心检验科', ['初诊升高', '新辅助后下降', '检出右肺成骨结节时仍轻度偏高', '阿帕替尼+GEMDOX控制后回落正常', '肺结节R0切除达NED后完全正常'])
    addSeries('SERUM_LDH', 'U/L', [318, 254, 232, 185, 162], '速率法', '中心检验科', ['初诊偏高', '临界', '正常高值', '回落正常', '完全正常'])
    addSeries('MTX_24H_CONC', 'μmol/L', [7.50, 14.80, 5.10, 0.00, 0.00], '荧光偏振免疫法', '治疗药物监测室', ['新辅助M1', 'M3周期明显排泄延迟', '术后M5强化碱化后顺畅', '转用阿帕替尼+GEMDOX非MTX周期', '阿帕替尼维持期'])
    addSeries('MTX_48H_CONC', 'μmol/L', [0.85, 2.40, 0.46, 0.00, 0.00], '荧光偏振免疫法', '治疗药物监测室', ['<1.0安全', '显著延迟！亚叶酸钙上调至150mg/m² Q6H解救至120h清零', '<1.0安全', '非MTX周期', '非MTX周期'])
    addSeries('MTX_72H_CONC', 'μmol/L', [0.14, 0.42, 0.09, 0.00, 0.00], '荧光偏振免疫法', '治疗药物监测室', ['达标', '持续解救至120h降至0.07', '达标', '非MTX周期', '非MTX周期'])
    addSeries('URINE_PH', 'pH', [7.3, 7.2, 7.8, 7.0, 7.0], '尿常规', '骨肿瘤病房', ['碱化达标', 'M3延迟期加大碳酸氢钠', '强化碱化7.8排泄顺畅', '常规随访', '常规随访'])
    addSeries('SERUM_CREATININE', 'μmol/L', [52, 96, 64, 59, 56], '酶法', '中心检验科', ['基线正常', 'M3排泄延迟期一过性肾损伤', '完全恢复', '正常', '正常'])
    addSeries('EGFR_LEVEL', 'mL/min/1.73m²', [118, 76, 106, 112, 115], 'CKD-EPI', '中心检验科', ['正常', '一过性下降', '恢复正常', '稳定', '稳定'])
    addSeries('SERUM_MG', 'mmol/L', [0.86, 0.72, 0.78, 0.84, 0.86], '二甲苯胺蓝法', '中心检验科', ['正常', '轻度偏低口服补镁', '恢复正常', '稳定', '稳定'])
    addSeries('ECHO_LVEF', '%', [65, 63, 62, 62, 63], '超声心动图', '心脏超声科', ['基线正常', '稳定', '稳定', '停用蒽环后平稳', '心功能稳健'])
    addSeries('CTNI_LEVEL', 'ng/mL', [0.006, 0.014, 0.016, 0.012, 0.009], '化学发光高敏法', '中心检验科', ['正常', '正常', '正常', '正常', '正常'])
    addSeries('OTOTOX_GRADE', '级', [0, 1, 1, 1, 1], '纯音测听 250-8000Hz', '耳鼻喉听力室', ['正常', '8000Hz轻度阈值上移', '稳定1级', '停用顺铂后无进展', '稳定1级日常无障碍'])
    addSeries('ANC', '×10⁹/L', [3.90, 1.45, 2.65, 2.20, 3.50], '血细胞分析仪', '中心检验科', ['基线正常', 'M3延迟后轻度骨髓抑制', '恢复良好', 'GEMDOX期平稳', '完全恢复'])
    addSeries('PLT', '×10⁹/L', [230, 118, 176, 142, 210], '血细胞分析仪', '中心检验科', ['正常', '轻度下降', '正常', '正常', '正常'])
    addSeries('HB', 'g/L', [128, 108, 116, 120, 127], '血细胞分析仪', '中心检验科', ['正常', '轻度贫血', '回升', '恢复正常', '稳定'])
    addSeries('MUCOSITIS_GRADE', '级', [0, 2, 1, 0, 0], 'WHO/CTCAE评估', '骨肿瘤病房', ['无', 'M3延迟期2级溃疡，亚叶酸钙含漱愈合', '轻度红斑', '无', '无'])
    addSeries('ALT', 'U/L', [16, 142, 38, 28, 24], '速率法', '中心检验科', ['正常', 'M3延迟期一过性肝酶升高，护肝1周复常', '复常', '正常', '正常'])
    addSeries('LUNG_NODULE_MM', 'mm', [0.0, 3.2, 11.5, 6.2, 0.0], '1mm薄层胸部平扫CT', '胸外科/影像科', ['基线双肺清晰', '右肺下叶背段3.2mm不定性微结节', '增大至11.5mm伴成骨钙化，确诊孤立肺转移', '阿帕替尼+GEMDOX 2周期缩瘤46%达PR，无新发', '胸腔镜R0楔形切除后清零，达成二次NED'])
    addSeries('MSTS_SCORE', '分', [15, 19, 16, 23, 26], 'MSTS 93量表', '骨肿瘤康复门诊', ['术前基线', '术前', '胫骨近端假体+髌韧带重建术后3周支具保护', '解锁支具主动康复后达23分优', '主动伸膝有力无迟滞，26/30分优'])
    addSeries('LIMB_FLEX_ROM', '°', [80, 96, 45, 102, 116], '标准量角器', '骨肿瘤康复门诊', ['术前受限', '新辅助后改善', '按骨科医嘱前4周限角保护髌韧带止点', '解锁支具后稳步提升', '主动屈曲116°'])
    addSeries('LLD_CM', 'cm', [0.0, 0.0, 0.2, 0.2, 0.2], '双下肢全长站立位X线', '影像医学科', ['等长', '等长', '19岁骨骺已闭合，术后恒定0.2cm', '恒定0.2cm', '恒定0.2cm步态对称'])
    return rows
  }

  var profiles = [
    {
      id: 'profile-a',
      name: '林浩宇（模拟档案 A）',
      ageYears: 15,
      isDemo: true,
      tag: '15岁男性 · 左股骨远端经典成骨型骨肉瘤 Enneking IIB期 · 保肢术后 Huvos III级（95%坏死）· MAP+米伐木肽结疗',
      headline: '左股骨远端干骺端经典高级别成骨细胞型骨肉瘤（Enneking Stage IIB / AJCC cT1N0M0 IIA，NGS 示体细胞 TP53 内含子 1 重排 + RB1 缺失，胚系 TP53 阴性排除 Li-Fraumeni），完成 2 大周期 EURAMOS-1 标准 MAP 新辅助化疗后施行左股骨远端广泛瘤段切除（R0）+ 组配式肿瘤型人工膝关节假体保肢重建；全剖面大病理原话证实肿瘤坏死率 95%（Huvos Grade III 级，≥90% 良好病理反应）；术后完成辅助 MAP 联合米伐木肽巩固，双肺薄层 CT 持续 0 结节，左膝主动屈曲 ROM 124°，MSTS 保肢功能评分达 28/30 分（优）。',
      anchorDate: '2026-03-10',
      anchorLabel: '左股骨远端骨肉瘤启动 MAP 新辅助与保肢全周期随访起点',
      dashKeys: ['TUMOR_NECROSIS_PCT', 'MTX_48H_CONC', 'MSTS_SCORE', 'HUVOS_GRADE'],
      actionPlan: '【骨与软组织肿瘤 MDT 医嘱原话】1）已完成全部 6 大周期 MAP 化疗，继续米伐木肽（2 mg/m² QW）巩固至满 36 周；2）结疗后前 2 年每 3 个月复查胸部 1mm 薄层平扫 CT 及左股骨全长正侧位 X 线 + 假体超声/去金属伪影 MRI；3）每 6 个月复查双下肢全长站立位 X 线监测双下肢不等长（目前 LLD 0.6 cm 无需干预）及超声心动图 LVEF + 纯音测听；4）严禁跑跳、篮球等高冲击剧烈运动以防假体柄松动，推荐游泳、平地骑行与股四头肌直腿抬高训练。',
      pathology: {
        specimenDate: '2026-07-12',
        primaryBoneSite: '左股骨远端干骺端（突破骨皮质累及骨外软组织间室）',
        subtypeLabel: '经典高级别成骨细胞型骨肉瘤（ICD-O 9180/3）· Enneking IIB · Huvos III 级（95%）',
        histologySubtypeVerbatim: '左股骨远端经典高级别普通型髓内骨肉瘤（成骨细胞型为主，ICD-O 9180/3）；穿刺标本示高度异型梭形/多角形肉瘤细胞编织花边样肿瘤性类骨质，IHC：SATB2（弥漫核强+）、MDM2（-）、CDK4（-）。',
        stagingTextVerbatim: 'Enneking（MSTS）外科分期 Stage IIB（G2 T2 M0，高级别间室外无转移）；AJCC 第 8 版 cT1N0M0 Stage IIA（基线最大径 7.8 cm，全股骨 MRI 除外同骨跳跃病灶 T3，胸部 1mm 薄层 CT 及全身骨显像无远处转移）。',
        molecularTp53Rb1Text: '肿瘤组织 NGS 检出体细胞 TP53 内含子 1 倒位重排及 RB1（13q14）双等位缺失；外周血胚系 TP53 基因测序阴性（已排除 Li-Fraumeni 综合征，无需限制常规低剂量随访胸 CT）。',
        huvosNecrosisVerbatim: '左股骨远端保肢瘤段切除标本全剖面网格化取样（共 42 块蜡块）：镜下见广泛肿瘤性类骨质玻璃样变、纤维化及坏死，仅于干骺端外侧皮质下见极少许退变残存肿瘤细胞，病理肿瘤坏死率 95%，符合新辅助化疗后 Huvos Grade III 级（≥90% 良好病理反应 Good Responder）；截骨近端髓腔切缘及周围软组织切缘均阴性（R0）。',
        pathologyOrg: '北京大学人民医院骨肿瘤病理科（合成示例）',
        reportRef: 'OSTEO-PATH-2026-0712-A'
      },
      mtxRescueLogs: [
        { infusedOn: '2026-03-10', cycleLabel: '新辅助 M1', mtxDoseGM2: 12.0, conc24hUmol: 4.80, conc48hUmol: 0.42, conc72hUmol: 0.08, urinePhVal: 7.5, leucovorinRescueVerbatim: '第24h准时启动亚叶酸钙 15mg/m² Q6H，尿pH维持7.5，72h浓度0.08 μmol/L安全停解救。', org: '骨肿瘤化疗病房' },
        { infusedOn: '2026-07-12', cycleLabel: '术后辅助 M5', mtxDoseGM2: 12.0, conc24hUmol: 9.40, conc48hUmol: 1.25, conc72hUmol: 0.18, urinePhVal: 7.6, leucovorinRescueVerbatim: '48h MTX 1.25 μmol/L 触发轻度排泄延迟预警，按 Bleyer Nomogram 立即上调亚叶酸钙至 100mg/m² Q6H 静滴并强化碳酸氢钠碱化（pH 7.6），96h 降至 0.06 μmol/L 平稳停药。', org: '骨肿瘤化疗病房' },
        { infusedOn: '2026-11-20', cycleLabel: '辅助收官 M12', mtxDoseGM2: 12.0, conc24hUmol: 3.65, conc48hUmol: 0.28, conc72hUmol: 0.05, urinePhVal: 7.6, leucovorinRescueVerbatim: '全程避开 PPI 及 NSAIDs 药物，排泄极顺畅，72h 0.05 μmol/L 圆满收官。', org: '骨肿瘤化疗病房' }
      ],
      treatments: [
        { courseKind: 'chemo_map_euramos', title: '新辅助 MAP（2大周期）', regimenText: 'EURAMOS-1 标准 MAP：HD-MTX 12g/m² ×4次 + 多柔比星 75mg/m²（联用右雷佐生护心）+ 顺铂 120mg/m² ×2周期。', startDate: '2026-03-10', endDate: '2026-05-20', cycleCount: 2, cumulativeNote: '肿瘤长径 78→48mm，形成清晰骨化假包膜', statusText: '已完成', org: '骨与软组织肿瘤中心' },
        { courseKind: 'surgery_limb_salvage', title: '左股骨远端广泛切除+肿瘤假体保肢', regimenText: '距 MRI 反应带外 3cm 安全边界整块切除（R0），置入组配式旋转铰链肿瘤型人工膝关节假体，保留完整股四头肌伸膝装置。', startDate: '2026-06-22', endDate: '2026-06-22', sessionCount: 1, cumulativeNote: '42块蜡块病理 Huvos Grade III级（95%坏死），R0切缘阴性', statusText: '已完成', org: '骨肿瘤外科' },
        { courseKind: 'chemo_map_euramos', title: '术后辅助 MAP（4大周期）', regimenText: '继续原有效 MAP 方案巩固至总 6 大周期（多柔比星累积 450mg/m²、顺铂累积 480mg/m²），PEG-rhG-CSF 一级预防粒缺。', startDate: '2026-07-08', endDate: '2026-11-20', cycleCount: 4, cumulativeNote: 'LVEF 64%，SIOP听力1级，已全部结疗', statusText: '已完成', org: '骨与软组织肿瘤中心' },
        { courseKind: 'immuno_mifamurtide', title: '米伐木肽（Mifamurtide）免疫巩固', regimenText: '米伐木肽脂质体 2mg/m² 静脉输注 1h（前12周 BIW，后24周 QW，共36周48剂）激活肺泡巨噬细胞防微转移。', startDate: '2026-07-15', endDate: null, cycleCount: 19, cumulativeNote: '首剂对乙酰氨基酚预防寒战发热，耐受良好', statusText: '进行中', org: '日间免疫输注室' }
      ],
      labs: buildProfileALabs(),
      organToxLogs: [
        { recordedOn: '2026-07-12', serumCreatinineUmol: 68, egfrVal: 104, serumMgMmol: 0.69, echoLvefPct: 64, ctniNgMl: 0.015, siopOtotoxGrade: 1, mucositisGrade: 2, altVal: 84, toxicityNoteVerbatim: 'M5 周期后血镁 0.69 轻度偏低加服门冬氨酸钾镁片；口腔 2 处小溃疡予亚叶酸钙含漱 4 天愈合；纯音测听 8000Hz 25dB（SIOP 1 级）。', org: '骨肿瘤随访门诊' },
        { recordedOn: '2026-11-20', serumCreatinineUmol: 58, egfrVal: 116, serumMgMmol: 0.85, echoLvefPct: 64, ctniNgMl: 0.010, siopOtotoxGrade: 1, mucositisGrade: 0, altVal: 22, toxicityNoteVerbatim: 'MAP 结疗评估：心超 LVEF 64%、cTnI 正常、血镁 0.85 复常，高频听力稳定 SIOP 1 级无日常言语障碍。', org: '骨肿瘤随访门诊' }
      ],
      limbRehabLogs: [
        { assessedOn: '2026-07-12', mstsTotalScore: 18, limbFlexRomDeg: 90, lldCm: 0.2, lungNoduleMaxMm: 0.0, imagingRehabNoteVerbatim: '左股骨远端肿瘤膝假体置换术后 3 周，助行器部分负重过渡，CPM 辅助屈膝达 90°，胸薄层 CT 双肺 0 结节。', org: '骨肿瘤康复门诊' },
        { assessedOn: '2026-11-20', mstsTotalScore: 28, limbFlexRomDeg: 124, lldCm: 0.6, lungNoduleMaxMm: 0.0, imagingRehabNoteVerbatim: '术后近 5 个月已重返校园，MSTS 28/30 分（93.3% 优），主动屈膝 124°，LLD 0.6 cm 步态对称，双肺薄层 CT 持续 0 结节（NED）。', org: '骨肿瘤康复门诊' }
      ],
      meds: [
        { name: '米伐木肽（Mifamurtide / Mepact）', schedule: '2 mg/m² 静脉输注 1h，当前每周 1 次（QW），拟完成总 36 周', since: '2026-07-15', note: '输注前 30 分钟常规口服对乙酰氨基酚防寒战发热；忌联用大剂量激素' },
        { name: '门冬氨酸钾镁片', schedule: '每次 2 片，每日 2 次口服（顺铂肾性失镁恢复巩固）', since: '2026-07-12', note: '血镁已回升至 0.85 mmol/L，下次复查评估停用' }
      ],
      visitPrep: [
        { kind: 'question', content: 'MAP 已全部结疗，后续前 2 年每 3 个月胸部 1mm 薄层 CT 是否固定同一台设备对比？', sourceRef: '肺转移薄层 CT 随访', selectedForExport: true, addedOn: '2026-11-22', answeredOn: null },
        { kind: 'question', content: '目前左腿较右腿短 0.6 cm（15 岁生长期），预计骨骺闭合前 LLD 会否超过 2 cm？', sourceRef: 'LLD 双下肢全长 X 线', selectedForExport: true, addedOn: '2026-11-24', answeredOn: null },
        { kind: 'question', content: '体育课能否参加平地慢骑自行车与蛙泳，哪些腿部动作需终身避免以保护假体柄？', sourceRef: 'MSTS 保肢假体康复', selectedForExport: true, addedOn: '2026-11-25', answeredOn: null }
      ],
      feelings: [
        { kind: 'rehab_stress', notedOn: '2026-11-23', topic: '重返高中校园的假体心理适应（私密）', body: '虽然走路已经看不出跛行，但体育课看到同学打篮球还是有点失落，也不太敢穿短裤露出大腿侧面的手术疤痕。这条只留在私密区，不进复诊导出。', author: '患者自述', private: true }
      ],
      reports: [
        { reportKey: 'RPT-A1', title: '左股骨远端保肢瘤段切除大标本全剖面病理（Huvos III 级 95%）', kind: '保肢大标本Huvos病理', reportedOn: '2026-07-12', sourceState: '原件已登记', keyFinding: '42 块蜡块全剖面网格化评估：肿瘤坏死率 95%，符合 Huvos Grade III 级良好反应，近端髓腔及软组织切缘均为 R0 阴性。' },
        { reportKey: 'RPT-A2', title: '结疗胸部 1mm 薄层平扫 CT + 左股骨假体全长 X 线', kind: '1mm薄层胸部CT', reportedOn: '2026-11-20', sourceState: '原件已登记', keyFinding: '双肺实质清晰未见转移结节（0.0 mm）；左股骨肿瘤型人工膝假体在位稳固，无松动或骨溶解，LLD 0.6 cm。' }
      ],
      docs: [
        { name: '2026-07-12_左股骨远端大病理Huvos95原件.pdf', docType: '病理原件', docDate: '2026-07-12', state: '已核对' },
        { name: '2026-11-20_胸部1mm薄层CT与假体全长片.pdf', docType: '影像原件', docDate: '2026-11-20', state: '已核对' }
      ],
      hospitals: [
        { name: '北京大学人民医院（合成示例）', dept: '骨与软组织肿瘤科 / 骨肿瘤康复门诊', contact: '每 3 个月 MDT 复诊' }
      ],
      savedTrials: [
        { nctId: 'NCT04661852', recordId: 'CTGOV:NCT04661852', tierLabel: '字段都对得上', matchedCount: 2, checkedCount: 2, unknownCount: 1, statusNote: 'RECRUITING（登记状态，未核实）' }
      ]
    },
    {
      id: 'profile-b',
      name: '陈星瑶（模拟档案 B）',
      ageYears: 19,
      isDemo: true,
      tag: '19岁女性 · 右胫骨近端成软骨型骨肉瘤 · 术后 Huvos II级（74%坏死）· 右肺孤立转移经阿帕替尼+GEMDOX缩瘤后胸腔镜 R0 切除达二次 NED',
      headline: '右胫骨近端高级别成软骨细胞型骨肉瘤（Enneking Stage IIB / AJCC cT2N0M0 IIB，初诊长径 84 mm，体细胞 TP53 R248Q 突变，胚系 TP53 阴性），新辅助 MAP 期间第 3 次 HD-MTX 曾现 48h 浓度 2.40 μmol/L 排泄延迟经高剂量亚叶酸钙（150 mg/m² Q6H）安全解救复常；2026 年 7 月行右胫骨近端广泛瘤段切除 + 肿瘤膝假体 + 髌韧带钛缆补片重建 + 腓肠肌内侧头肌瓣覆盖术（R0），全剖面大病理原话示肿瘤坏死率 74%（Huvos Grade II 级，<90% 不良反应）；术后薄层胸 CT 检出右肺下叶背段 11.5 mm 单发转移结节，即刻转入阿帕替尼联合 GEMDOX 缩瘤至 6.2 mm（PR 无新发），10 月成功施行胸腔镜（VATS）右肺下叶转移灶 R0 楔形切除，现双肺完全清零达成二次无瘤状态（Second NED），右膝假体 MSTS 评分 26/30 分，屈曲 ROM 116°。',
      anchorDate: '2026-03-15',
      anchorLabel: '右胫骨近端成软骨型骨肉瘤新辅助、保肢及肺转移转化切除随访起点',
      dashKeys: ['LUNG_NODULE_MM', 'SERUM_ALP', 'LIMB_FLEX_ROM', 'OTOTOX_GRADE'],
      actionPlan: '【骨肿瘤科与胸外科联合 MDT 医嘱原话】1）右肺下叶孤立转移结节已行胸腔镜 R0 楔形切除（病理见 >85% 治疗后玻璃样坏死，切缘阴性），术后继续阿帕替尼 500 mg QD 口服维持治疗并监控血压、尿蛋白与手足皮肤反应；2）每 8–12 周严格复查胸部 1mm 薄层 CT 及血清 ALP/LDH；3）右胫骨近端假体髌韧带重建处愈合稳固（无伸膝迟滞），继续弹力带抗阻伸膝与平衡训练。',
      pathology: {
        specimenDate: '2026-07-16',
        primaryBoneSite: '右胫骨近端干骺端（累及骨外软组织及后方腘肌间隙）',
        subtypeLabel: '高级别成软骨细胞型骨肉瘤（ICD-O 9180/3）· Enneking IIB · Huvos II 级（74%）· 肺转移 R0 切除后二次 NED',
        histologySubtypeVerbatim: '右胫骨近端高级别成软骨细胞型骨肉瘤（Chondroblastic Osteosarcoma，ICD-O 9180/3），软骨样基质丰富并见恶性肿瘤细胞直接生成花边样类骨质；IHC：SATB2（+）、S100（软骨区+）、IDH1 R132H（-）。',
        stagingTextVerbatim: '初诊 Enneking Stage IIB / AJCC 第 8 版 cT2N0M0 Stage IIB（最大径 8.4 cm >8 cm）；2026-07 术后复查进展为孤立性肺转移（Stage IVA / M1a），2026-10 胸腔镜 R0 楔形切除全部转移灶后达成二次无瘤状态（Second NED）。',
        molecularTp53Rb1Text: '体细胞 NGS 检出 TP53 p.R248Q 错义突变及 VEGFR2/PDGFRα 拷贝数扩增；外周血胚系 TP53 阴性（排除 Li-Fraumeni 综合征）；肿瘤免疫组化提示 B7-H3（CD276）强阳性表达（3+，备用临床试验靶点）。',
        huvosNecrosisVerbatim: '右胫骨近端保肢瘤段切除标本全剖面网格化取样（共 38 块蜡块）：镜下成软骨及成骨肉瘤区见灶性坏死与钙化，后方软组织肿块区仍见较多成片存活异型肿瘤细胞，病理肿瘤坏死率 74%，符合新辅助化疗后 Huvos Grade II 级（<90% 不良病理反应 Poor Responder）；所有骨及软组织切缘阴性（R0）。',
        pathologyOrg: '北京积水潭医院骨肿瘤病理科（合成示例）',
        reportRef: 'OSTEO-PATH-2026-0716-B'
      },
      mtxRescueLogs: [
        { infusedOn: '2026-03-15', cycleLabel: '新辅助 M1', mtxDoseGM2: 10.0, conc24hUmol: 7.50, conc48hUmol: 0.85, conc72hUmol: 0.14, urinePhVal: 7.3, leucovorinRescueVerbatim: '常规亚叶酸钙 15mg/m² Q6H 解救，72h 降至 0.14 μmol/L 达标。', org: '骨肿瘤化疗病房' },
        { infusedOn: '2026-05-22', cycleLabel: '新辅助 M3（排泄延迟）', mtxDoseGM2: 10.0, conc24hUmol: 14.80, conc48hUmol: 2.40, conc72hUmol: 0.42, urinePhVal: 7.2, leucovorinRescueVerbatim: '48h MTX 达 2.40 μmol/L 伴血肌酐一过性升至 96 μmol/L 及 2 级口腔黏膜炎；立即上调亚叶酸钙至 150mg/m² Q6H 静滴 + 充分水化碱化，持续解救至 120h 降至 0.07 μmol/L 安全出院。', org: '骨肿瘤化疗病房' },
        { infusedOn: '2026-07-16', cycleLabel: '术后 M5', mtxDoseGM2: 10.0, conc24hUmol: 5.10, conc48hUmol: 0.46, conc72hUmol: 0.09, urinePhVal: 7.8, leucovorinRescueVerbatim: '提前 12h 充分水化碱化尿 pH 至 7.8，48h 0.46 μmol/L 顺畅解救。', org: '骨肿瘤化疗病房' }
      ],
      treatments: [
        { courseKind: 'chemo_map_euramos', title: '新辅助 MAP 化疗（2周期）', regimenText: 'HD-MTX 10g/m² + 多柔比星 75mg/m² + 顺铂 120mg/m²；M3 周期经高剂量亚叶酸钙安全解救。', startDate: '2026-03-15', endDate: '2026-05-28', cycleCount: 2, cumulativeNote: '成软骨成分回缩较慢（84→66mm）', statusText: '已完成', org: '骨肿瘤中心' },
        { courseKind: 'surgery_limb_salvage', title: '右胫骨近端假体+髌韧带+腓肠肌肌瓣', regimenText: '右胫骨近端广泛瘤段切除（R0）+ 组配式肿瘤膝假体 + 钛缆补片重建髌韧带止点 + 腓肠肌内侧头肌瓣转位覆盖假体前方。', startDate: '2026-06-25', endDate: '2026-06-25', sessionCount: 1, cumulativeNote: 'Huvos Grade II级（74%坏死），前4周伸直位支具保护髌韧带', statusText: '已完成', org: '骨肿瘤外科' },
        { courseKind: 'tki_apatinib_gemdox', title: '阿帕替尼 + GEMDOX 肺转移转化', regimenText: '针对术后 Huvos II 级及右肺下叶 11.5mm 孤立转移灶，予阿帕替尼 500mg QD + 吉西他滨 900mg/m² d1,d8 + 多西他赛 75mg/m² d8 Q3W 转化 2 周期后转阿帕替尼维持。', startDate: '2026-07-22', endDate: null, cycleCount: 4, cumulativeNote: '肺结节 11.5→6.2mm（缩小46% PR且无新发）', statusText: '进行中', org: '骨与软组织肿瘤内科' },
        { courseKind: 'surgery_lung_metastasectomy', title: '胸腔镜右肺下叶转移灶 R0 楔形切除', regimenText: '全麻单孔胸腔镜（VATS）右肺下叶背段转移灶完整楔形切除，术中切缘冰冻阴性，术后大病理见 >85% 玻璃样坏死。', startDate: '2026-10-16', endDate: '2026-10-16', sessionCount: 1, cumulativeNote: '双肺清零（0.0mm），达成二次无瘤状态 Second NED', statusText: '已完成', org: '胸外科联合 MDT' }
      ],
      labs: buildProfileBLabs(),
      organToxLogs: [
        { recordedOn: '2026-05-22', serumCreatinineUmol: 96, egfrVal: 76, serumMgMmol: 0.72, echoLvefPct: 63, ctniNgMl: 0.014, siopOtotoxGrade: 1, mucositisGrade: 2, altVal: 142, toxicityNoteVerbatim: 'M3 HD-MTX 48h 排泄延迟期伴血肌酐 96、ALT 142 及 2 级口腔黏膜炎，经 150mg/m² Q6H 亚叶酸钙、水化及护肝 1 周完全恢复。', org: '骨肿瘤化疗病房' },
        { recordedOn: '2026-11-22', serumCreatinineUmol: 56, egfrVal: 115, serumMgMmol: 0.86, echoLvefPct: 63, ctniNgMl: 0.009, siopOtotoxGrade: 1, mucositisGrade: 0, altVal: 24, toxicityNoteVerbatim: '阿帕替尼维持期肝肾心功能完全正常，SIOP 听力稳定 1 级无进展，血压 124/78 mmHg 控制平稳。', org: '骨肿瘤随访门诊' }
      ],
      limbRehabLogs: [
        { assessedOn: '2026-07-16', mstsTotalScore: 16, limbFlexRomDeg: 45, lldCm: 0.2, lungNoduleMaxMm: 11.5, imagingRehabNoteVerbatim: '胫骨近端髌韧带重建术后 3 周，铰链支具严格限角保护止点愈合；同期薄层胸 CT 检出右肺下叶 11.5 mm 单发转移结节。', org: '骨肿瘤与胸外科 MDT' },
        { assessedOn: '2026-11-22', mstsTotalScore: 26, limbFlexRomDeg: 116, lldCm: 0.2, lungNoduleMaxMm: 0.0, imagingRehabNoteVerbatim: '胸腔镜肺转移 R0 切除术后 1 月双肺清零（Second NED）；右膝髌韧带愈合稳固无伸膝迟滞，主动屈曲 116°，MSTS 26/30 分。', org: '骨肿瘤与胸外科 MDT' }
      ],
      meds: [
        { name: '甲磺酸阿帕替尼片（Apatinib）', schedule: '500 mg 口服，每日 1 次（餐后半小时，术前曾停药 2 周防切口渗血，术后 3 周已恢复）', since: '2026-07-22', note: '每日自测血压，每 4 周查尿常规蛋白及甲状腺功能' }
      ],
      visitPrep: [
        { kind: 'question', content: '右肺单发转移 R0 切除后已达二次 NED，阿帕替尼维持治疗预计持续满 1 年还是 2 年？', sourceRef: '肺转移术后维持策略', selectedForExport: true, addedOn: '2026-11-23', answeredOn: null },
        { kind: 'question', content: '肿瘤组织 B7-H3 强阳性（3+），如果未来随访再出现微小结节，是否具备入组 HS-20093（ARTEMIS-002）临床试验的参考条件？', sourceRef: '临床试验粗筛对照', selectedForExport: true, addedOn: '2026-11-25', answeredOn: null }
      ],
      feelings: [
        { kind: 'scan_anxiety', notedOn: '2026-11-21', topic: '每次等薄层胸 CT 报告前都会整晚失眠（私密）', body: '7 月看到肺结节 11.5mm 时差点崩溃，好在阿帕替尼+GEMDOX 缩瘤后胸腔镜切干净了。现在离复查前两天还是会心跳加快。这条只留在私密区。', author: '患者自述', private: true }
      ],
      reports: [
        { reportKey: 'RPT-B1', title: '右胫骨近端保肢大标本病理（Huvos Grade II 级 74%）', kind: '保肢大标本Huvos病理', reportedOn: '2026-07-16', sourceState: '原件已登记', keyFinding: '38 块蜡块全剖面病理肿瘤坏死率 74%（Huvos Grade II 级不良反应），所有骨与软组织切缘 R0 阴性。' },
        { reportKey: 'RPT-B2', title: '胸腔镜右肺下叶转移灶楔形切除术后病理及复查薄层胸 CT', kind: '1mm薄层胸部CT', reportedOn: '2026-11-22', sourceState: '原件已登记', keyFinding: '切除结节见 >85% 治疗后玻璃样坏死，切缘阴性（R0）；复查 1mm 薄层胸 CT 双肺清零（0.0 mm），达成二次 NED。' }
      ],
      docs: [
        { name: '2026-07-16_右胫骨近端大病理Huvos74原件.pdf', docType: '病理原件', docDate: '2026-07-16', state: '已核对' },
        { name: '2026-10-20_胸腔镜肺转移R0切除病理与薄层CT.pdf', docType: '胸外手术与影像原件', docDate: '2026-10-20', state: '已核对' }
      ],
      hospitals: [
        { name: '北京积水潭医院（合成示例）', dept: '骨肿瘤科 / 胸外科联合 MDT', contact: '每 8–12 周复查薄层胸 CT 与假体' }
      ],
      savedTrials: [
        { nctId: 'NCT05691478', recordId: 'CTGOV:NCT05691478', tierLabel: '字段都对得上', matchedCount: 4, checkedCount: 4, unknownCount: 1, statusNote: 'RECRUITING（登记状态，未核实）' },
        { nctId: 'NCT05830123', recordId: 'CTGOV:NCT05830123', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: 'RECRUITING（登记状态，未核实）' }
      ]
    }
  ]

  global.DEMO_DATA = {
    TODAY: TODAY,
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: profiles
  }
})(typeof window !== 'undefined' ? window : globalThis)
