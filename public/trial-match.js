/* 罕见病 #57 · 骨肉瘤临床试验粗筛纯函数（小骨肉宝 OsteoPal · 仅展示层计算）
 * 红线约束：
 *   1. 判据只来自快照真实字段（title/conditions/studyType/overallStatus/hasChinaSite/healthyVolunteers）；未结构化项标 '?' 不进已对照分母；
 *   2. 可对照项不足 2 条不出百分数（pct = null，归入「需补充信息」）；
 *   3. 待确认（'?'）按 0 符合计，不进已对照分母；
 *   4. 受试人群红线：健康人群 / 预防性疫苗试验一律判「硬性条件不满足」（pct: 0）；
 *   5. 符合度 pct 只在展示层计算，不写判读列、不称"入选资格"或"疗效预测"；
 *   6. 登记状态一律标注「未核实，以官方登记页与主诊医生为准 · 快照 2026-11-27」。
 */
;(function (global) {
  'use strict'

  var RELEVANT = /osteosarcoma|osteogenic\s+sarcoma|bone\s+sarcoma|telangiectatic\s+osteosarcoma|parosteal\s+osteosarcoma|periosteal\s+osteosarcoma|chondroblastic\s+osteosarcoma|osteoblastic\s+osteosarcoma|huvos|enneking|mifamurtide|l[-\s]?mtp[-\s]?pe|hd[-\s]?mtx|high[-\s]?dose\s+methotrexate|map\s+chemotherapy|aost2032|regobone|artemis[-\s]?002|hs[-\s]?20093|b7[-\s]?h3|骨肉瘤|成骨肉瘤|毛细血管扩张型骨肉瘤|骨旁骨肉瘤|骨膜骨肉瘤/i

  function items(facts, prefs) {
    var out = []
    var title = String((facts && (facts.fullTitle || facts.title)) || '')
    var conds = Array.isArray(facts && facts.conditions) ? facts.conditions.join(' / ') : String((facts && facts.conditions) || '')
    var haystack = title + ' ' + conds
    var rawType = String((facts && (facts.rawStudyType || facts.studyType)) || '')
    var status = String((facts && (facts.overallStatus || facts.status)) || '')
    var hasChina = Boolean(facts && facts.hasChinaSite)
    var prefType = prefs && prefs.type ? String(prefs.type) : 'all'
    var prefRegion = prefs && prefs.region ? String(prefs.region) : 'all'
    var prefSubtype = prefs && prefs.subtype ? String(prefs.subtype) : 'all'

    /* ① 疾病相关性（硬性条件） */
    var relOk = Boolean(facts && facts.isOsteoSpecific) || RELEVANT.test(haystack)
    out.push({
      state: relOk ? '✓' : '✕',
      label: '与本台疾病相关（骨肉瘤 Osteosarcoma / 成骨肉瘤 / MAP / Huvos）',
      hard: true,
      got: '题目「' + (title.length > 48 ? title.slice(0, 48) + '…' : title) + '」',
      req: '登记题目或适应症字段包含 Osteosarcoma / Bone Sarcoma / MAP / B7-H3 / Huvos 相关词条'
    })

    /* ①b 受试人群红线：健康人群 / 预防性疫苗试验不是骨肉瘤患者治疗试验 */
    var healthyPop = Boolean(facts && facts.healthyVolunteers) ||
      /healthy\s+(volunteer|participant|female|male|adult|child|subject|women|men)s?|健康(人群|志愿者|受试者)/i.test(haystack + ' ' + title)
    var prophVaccine = /vaccin|疫苗/i.test(haystack + ' ' + title) &&
      /immunogenicity|prophylactic|preventive|phase\s*1\s*healthy|免疫原性|预防性/i.test(haystack + ' ' + title) &&
      !/therapeutic|treatment of|osteosarcoma|bone\s+sarcoma|治疗性/i.test(title)
    if (healthyPop || prophVaccine) {
      out.push({
        state: '✕',
        label: '受试人群为骨肉瘤患者（非健康人群 / 预防性疫苗试验）',
        hard: true,
        got: '题目/入排字段提示：接受健康志愿者或属于预防性疫苗研究',
        req: '本台只对照骨肉瘤（Osteosarcoma）患者治疗/随访类研究；健康人群或预防性疫苗试验不适用已确诊患者'
      })
    }

    /* ② 研究类型偏好 */
    if (prefType !== 'all') {
      var wantInterv = prefType === 'interventional'
      var isInterv = /INTERVENTIONAL|干预|介入/i.test(rawType)
      var isObs = /OBSERVATIONAL|观察/i.test(rawType)
      var typeKnown = isInterv || isObs
      out.push({
        state: !typeKnown ? '?' : ((wantInterv && isInterv) || (!wantInterv && isObs) ? '✓' : '✕'),
        label: '研究类型与偏好一致',
        hard: false,
        got: rawType ? '快照字段 studyType：「' + rawType + '」' : '快照未填 studyType（待核原登记页）',
        req: '建档偏好：' + (wantInterv ? '干预性研究（INTERVENTIONAL）' : '观察性研究（OBSERVATIONAL）')
      })
    } else if (rawType) {
      out.push({
        state: /INTERVENTIONAL|OBSERVATIONAL|干预|观察/i.test(rawType) ? '✓' : '?',
        label: '已登记明确研究类型',
        hard: false,
        got: '快照字段 studyType：「' + rawType + '」',
        req: '登记库具备明确研究类型字段'
      })
    }

    /* ③ 地区/中国中心偏好 */
    if (prefRegion === 'china') {
      out.push({
        state: hasChina ? '✓' : '✕',
        label: '登记信息含中国/港澳台研究中心',
        hard: false,
        got: hasChina ? '快照地区字段含中国/港澳台中心（待核实地开组状态）' : '快照地区字段未见中国中心',
        req: '建档偏好：优先查看含中国/港澳台中心的登记研究'
      })
    }

    /* ④ 骨肉瘤临床分期与治疗路径精准偏好 */
    if (prefSubtype === 'osteo_map_neoadjuvant') {
      var mMap = /map|hd[-\s]?mtx|methotrexate|doxorubicin|cisplatin|mifamurtide|aost2032|newly\s+diagnosed|neoadjuvant|新辅助|甲氨蝶呤|米伐木肽/i.test(haystack)
      out.push({
        state: mMap ? '✓' : '?',
        label: '登记词条涉及初诊或围术期 MAP（HD-MTX + 多柔比星 + 顺铂）新辅助/辅助强化',
        hard: false,
        got: mMap ? '标题/适应症含 MAP / HD-MTX / AOST2032 或初诊新辅助相关词条' : '快照摘要未结构化标注一线 MAP 围术期方案，标为待确认',
        req: '档案关注一线 MAP 新辅助/辅助化疗及强化研究，以方案原文为准'
      })
    } else if (prefSubtype === 'osteo_poor_huvos_tki') {
      var mTki = /huvos|necrosis|<90%|poor\s+respond|apatinib|anlotinib|regorafenib|cabozantinib|gemdox|regobone|坏死率|阿帕替尼|安罗替尼|瑞戈非尼|卡博替尼/i.test(haystack)
      out.push({
        state: mTki ? '✓' : '?',
        label: '登记词条涉及 Huvos I/II 级（<90% 坏死）或抗血管生成 TKI（阿帕替尼/安罗替尼/瑞戈非尼/卡博替尼）',
        hard: false,
        got: mTki ? '标题/适应症含 Huvos 不良反应或抗 VEGFR TKI / GEMDOX 相关词条' : '快照摘要未结构化标注 Huvos 分级或 TKI 靶向方案，标为待确认',
        req: '档案关注术后病理坏死率 <90% 或多靶点 TKI 联合方案，以方案原文为准'
      })
    } else if (prefSubtype === 'osteo_lung_met_salvage') {
      var mLung = /lung\s+met|pulmonary\s+met|metastasectomy|relapsed|refractory|metastatic|肺转移|楔形切除|复发/i.test(haystack)
      out.push({
        state: mLung ? '✓' : '?',
        label: '登记词条涉及肺转移结节围术期转化、胸腔镜楔形切除或复发难治骨肉瘤挽救',
        hard: false,
        got: mLung ? '标题/适应症含肺转移 / 复发难治骨肉瘤相关词条' : '快照摘要未结构化标注肺转移/复发队列，标为待确认',
        req: '档案关注肺转移结节转化治疗或复发骨肉瘤挽救研究，以方案原文为准'
      })
    } else if (prefSubtype === 'osteo_b7h3_gd2_adc_cart') {
      var mAdc = /b7[-\s]?h3|hs[-\s]?20093|artemis|gd2|car[-\s]?t|adc|camrelizumab|pd[-\s]?1|抗体偶联/i.test(haystack)
      out.push({
        state: mAdc ? '✓' : '?',
        label: '登记词条涉及抗 B7-H3 ADC（HS-20093）或 GD2/B7-H3 CAR-T 免疫疗法',
        hard: false,
        got: mAdc ? '标题/适应症含 B7-H3 ADC / HS-20093 / GD2 CAR-T / PD-1 相关词条' : '快照摘要未结构化标注 ADC 或 CAR-T 靶点，标为待确认',
        req: '档案关注新一代 B7-H3 ADC 或 GD2/B7-H3 CAR-T 细胞治疗，以方案原文为准'
      })
    }

    /* ⑤ 招募状态（硬口径：登记状态未核实，始终标待确认 '?' 不进分母） */
    out.push({
      state: '?',
      label: '当前招募与入排资格（待核官方登记页）',
      hard: false,
      got: '快照登记状态：' + (status || '未知') + '（登记状态一律未核实，条目无法结构化替代入排审核，标为待确认，需核方案原文 · 快照 2026-11-27）',
      req: '实时在招且符合全部年龄/Huvos 坏死率/LVEF ≥55%/eGFR ≥70 入排标准——以 ClinicalTrials.gov 官方登记页与骨与软组织肿瘤中心核实为准'
    })

    return out
  }

  function score(itemListOrFacts, prefs) {
    var list = Array.isArray(itemListOrFacts) ? itemListOrFacts : items(itemListOrFacts || {}, prefs || {})
    var hardFail = list.some(function (i) { return i.hard && i.state === '✕' })
    var comparable = list.filter(function (i) { return i.state !== '?' })
    var unknown = list.filter(function (i) { return i.state === '?' }).length
    if (hardFail) {
      var failReason = '未满足硬性条件（疾病相关性或受试人群为骨肉瘤患者）；仅作粗筛参考，登记状态未核实 · 快照 2026-11-27'
      return {
        items: list,
        pct: 0,
        ok: 0,
        matched: 0,
        m: comparable.length,
        checked: comparable.length,
        unknown: unknown,
        tier: '硬性条件不满足',
        reason: failReason,
        note: failReason
      }
    }
    if (comparable.length < 2) {
      var okLow = comparable.filter(function (i) { return i.state === '✓' }).length
      var lowReason = '可对照项不足 2 条，暂不出粗筛百分数；待确认项按 0 符合计，需核方案原文 · 快照 2026-11-27'
      return {
        items: list,
        pct: null,
        ok: okLow,
        matched: okLow,
        m: comparable.length,
        checked: comparable.length,
        unknown: unknown,
        tier: '需补充信息',
        reason: lowReason,
        note: lowReason
      }
    }
    var ok = comparable.filter(function (i) { return i.state === '✓' }).length
    var pct = Math.round((ok / comparable.length) * 100)
    var okReason = '粗筛符合度仅反映已对照字段命中比例，不是入组资格，也不代表效果；登记状态未核实 · 快照 2026-11-27'
    return {
      items: list,
      pct: pct,
      ok: ok,
      matched: ok,
      m: comparable.length,
      checked: comparable.length,
      unknown: unknown,
      tier: tierOf(pct),
      reason: okReason,
      note: okReason
    }
  }

  function tierOf(pct) {
    if (pct == null) return '需补充信息'
    if (pct >= 75) return '字段都对得上'
    if (pct >= 40) return '部分对得上'
    if (pct >= 1) return '需补充信息'
    return '硬性条件不满足'
  }

  function tierLabel(pct) {
    if (pct == null) return '需补充信息（可对照不足 2 条）'
    if (pct >= 75) return '高 · 字段都对得上'
    if (pct >= 40) return '中 · 部分对得上'
    if (pct >= 1) return '低 · 少数对得上'
    return '硬性条件不满足'
  }

  var api = {
    items: items,
    score: score,
    tier: tierOf,
    tierLabel: tierLabel,
    RELEVANT: RELEVANT
  }

  global.TRIAL_MATCH = api
  global.OsteoTrialMatch = api
})(typeof window !== 'undefined' ? window : globalThis)
