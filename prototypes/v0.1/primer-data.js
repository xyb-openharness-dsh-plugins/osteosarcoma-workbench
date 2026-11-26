/* 疾病概要（骨肉瘤 Osteosarcoma · 小骨肉宝 OsteoPal · 罕见病 #57）
 * 四段固定顺序：definition → evidence → landscape → trend
 * 仅陈述公开指南与实采事实，不作诊断或个体推荐。 */
window.DISEASE_PRIMER = {
  disease: '骨肉瘤（Osteosarcoma · ICD-O: 9180/3, 9183/3, 9192/3）',
  brand: '小骨肉宝 OsteoPal',
  updated: '2026-11-27',
  disclaimer: '本概要基于公开医学指南与本地整理资料撰写（当前 0 患者访谈 · 0 临床审核），仅供患者/家长背景认知与骨与软组织肿瘤多学科（MDT）复诊沟通准备，不构成诊断、分期推算、手术指征判定或个体化用药推荐。',
  sections: [
    {
      id: 'definition',
      title: '1. 定义',
      intro: '骨肉瘤（Osteosarcoma）是最常见的原发性高度恶性骨肿瘤，以恶性间叶肿瘤细胞直接产生肿瘤性类骨质（Osteoid）或不成熟骨小梁为金标准病理特征。疾病呈典型双峰年龄分布，约 70%–75% 发生于 10–24 岁青少年骨骼快速生长期，好发于围绕膝关节的股骨远端（40%–45%）与胫骨近端（20%–25%）干骺端，次为肱骨近端。',
      points: [
        'WHO 组织学疾病谱：经典高级别普通型髓内骨肉瘤（成骨型/成软骨型/成纤维型，占 75%–80%）；毛细血管扩张型（MRI 见液-液平面需与 ABC 鉴别，但对 MAP 化疗高度敏感）；小细胞型（需排除 EWSR1 重排）；表面骨肉瘤（低级别骨旁型特征性 MDM2/CDK4 扩增，单纯 R0 切除预后极佳）。',
        'Enneking（MSTS）外科分期与 AJCC 第 8 版分期：初诊经典高级别骨肉瘤多为 Enneking Stage IIB 期（高级别 G2 突破骨皮质进入骨外软组织间室 T2，无转移 M0），基线必须拍摄包含上下关节的全长骨 MRI 以排查同骨跳跃转移（AJCC T3）。',
        'TP53（含内含子 1 重排与 3%–7% 胚系 Li-Fraumeni 综合征筛查）与 RB1 失活是核心分子事件；新辅助 MAP 化疗后保肢大标本全剖面网格化病理肿瘤坏死率（Huvos Grade III/IV ≥90% 良好反应 vs Grade I/II <90% 不良反应）是最核心的预后风向标。'
      ],
      sources: [
        {
          org: 'NCCN Clinical Practice Guidelines in Oncology',
          doc: 'Bone Cancer (Osteosarcoma 专科管理指南)',
          version: '公开指南条目',
          original: false,
          secondaryUrl: 'https://www.nccn.org/guidelines/category_1',
          note: '官方目录入口（需注册访问原件）'
        },
        {
          org: 'National Cancer Institute (NCI)',
          doc: 'Osteosarcoma and Undifferentiated Pleomorphic Sarcoma of Bone Treatment (PDQ)',
          version: '2025–2026',
          original: false,
          secondaryUrl: 'https://www.cancer.gov/types/bone/patient/osteosarcoma-treatment-pdq',
          note: 'NCI 骨肉瘤权威患者科普与标准治疗入口'
        }
      ]
    },
    {
      id: 'evidence',
      title: '2. 医学资料规范和指南情况',
      intro: '本工作台仅对照公开权威指南与国际多中心研究终点规范整理客观字段结构，明确标注来源与原件取得状态，所有分期评估、Huvos 坏死率归类、HD-MTX 解救调量与手术决策均归骨与软组织肿瘤 MDT 主诊医生。',
      table: {
        head: ['机构', '文件', '版本 / 年份', '原件状态', '本台的用途'],
        rows: [
          ['WHO / Enneking / AJCC', 'WHO 软组织与骨肿瘤分类（第 5 版）& Enneking / AJCC 第 8 版分期', '2020 / 2017', { nolink: true, text: '公开学术口径已核', note: '对齐骨肉瘤亚型、Enneking IIA/IIB/III 分期、AJCC T3 跳跃病灶与 Huvos I–IV 级原话照录' }, '规范病理、分期与 Huvos 坏死率原话照录字段，工作台绝不推算'],
          ['EURAMOS-1 / COSS / CSCO', '骨肉瘤 MAP 新辅助与辅助化疗及保肢 MSTS 93 评估规范', '2015–2026', { nolink: true, text: '公开指南口径已核', note: '对齐 HD-MTX 24h/48h/72h 药代安全红线（48h <1.0、72h <0.1–0.2 μmol/L）、尿 pH 7.0–8.0 与 MSTS 30 分量表' }, '明确 9 大随访指标分组与 3 项离散散点（Huvos / 顺铂听力 / 口腔黏膜炎）'],
          ['NCI CTCAE / SIOP', 'CTCAE v5.0 & SIOP Boston 顺铂耳毒性分级标准', 'v5.0', { url: 'https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf', kind: 'pdf', text: '官方 PDF 原件 ↗' }, '口腔黏膜炎、骨髓抑制、顺铂高频听力 SIOP 0–4 级与多柔比星心毒性监测对照'],
          ['ClinicalTrials.gov', '骨肉瘤临床试验离线快照（6 项代表性研究）', '2026-11-27', { url: 'https://clinicaltrials.gov/search?cond=Osteosarcoma', kind: 'hub', text: '官方检索入口 ↗', note: '官方检索入口，本台仅保存离线快照供粗筛对账' }, '展示研究三要素与粗筛符合度（登记状态未核实）']
        ]
      },
      sources: [
        {
          org: 'NCCN',
          doc: 'Bone Cancer Guidelines (官方目录)',
          version: '官方入口',
          entry: true,
          url: 'https://www.nccn.org/guidelines/category_1',
          note: 'NCCN 官网目录入口（需注册）'
        },
        {
          org: 'NCI CTCAE',
          doc: 'CTCAE v5.0 Quick Reference',
          version: 'v5.0',
          original: true,
          kind: 'pdf',
          url: 'https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf',
          note: '公开 PDF 原件'
        }
      ]
    },
    {
      id: 'landscape',
      title: '3. 治疗版图与核心监测维度',
      ordering: {
        mode: 'source-order',
        sourceUrl: 'https://www.cancer.gov/types/bone/patient/osteosarcoma-treatment-pdq',
        rationale: '严格按照公开指南与国际共识分类，依次呈现一线 MAP 新辅助/辅助化疗、广泛瘤段切除与肿瘤假体保肢重建、米伐木肽免疫巩固、多靶点抗血管生成 TKI（阿帕替尼/安罗替尼/瑞戈非尼/卡博替尼）联合二线化疗及肺转移灶根治性楔形切除，不作个体排序推荐。'
      },
      intro: '经典高级别骨肉瘤的多学科（MDT）治疗基石是「新辅助全身化疗（MAP）+ R0 广泛保肢手术重建 + 术后辅助化疗巩固」；90% 以上四肢骨肉瘤患者可成功保肢并恢复优良的 MSTS 肢体功能。',
      points: [
        '一线 MAP 化疗生命防线：大剂量甲氨蝶呤（HD-MTX 8–12 g/m²）必须严守 24h/48h/72h 血药浓度、尿 pH 7.0–8.0 与亚叶酸钙精准解救；多柔比星配合右雷佐生护心并追踪 LVEF/cTnI；顺铂全程水化补镁并按 SIOP 分级追踪高频听力。',
        '保肢重建与 Huvos 坏死率：术前 2 大周期 MAP 使软组织肿块回缩形成假包膜后，行广泛瘤段切除（R0）与肿瘤型人工假体置换（胫骨近端联合髌韧带重建与腓肠肌内侧头肌瓣覆盖），大标本全剖面测定 Huvos 坏死率指导后续随访强度。',
        '肺转移防线与二次无瘤机会（Second NED）：肺脏占骨肉瘤转移的 80%–85%，治疗期与术后前 2 年需每 3 个月查 1mm 薄层胸 CT；寡肺转移经阿帕替尼/安罗替尼/瑞戈非尼/卡博替尼 ± GEMDOX 缩瘤后，胸外科完整楔形切除（R0）仍可争取长期无瘤生存。',
        '以上仅为公开指南中的常见治疗路径与监测框架，不代表任何一项适合你；具体化疗周期、解救剂量与保肢康复计划需要问你的医生。'
      ],
      sources: [
        {
          org: 'National Cancer Institute (NCI)',
          doc: 'Osteosarcoma Treatment (PDQ) — Patient Version',
          version: '2025–2026',
          original: false,
          url: 'https://www.cancer.gov/types/bone/patient/osteosarcoma-treatment-pdq',
          secondaryUrl: 'https://www.cancer.gov/types/bone/patient/osteosarcoma-treatment-pdq',
          note: '骨肉瘤病理分期、MAP 化疗与保肢手术权威患者科普'
        }
      ]
    },
    {
      id: 'trend',
      title: '4. 临床研究趋势与保肢长期照护',
      intro: '国际与中国骨肉瘤临床研究正聚焦于「一线 MAP 联合多靶点 TKI 增敏」「B7-H3 抗体偶联药物（ADC）与 GD2/B7-H3 CAR-T 突破复发瓶颈」以及「无创生长型假体与长期心耳肾远期毒性防护」。',
      points: [
        '中国牵头的抗 B7-H3 ADC（如 HS-20093 ARTEMIS-002）、卡瑞利珠单抗+阿帕替尼+MAP 及国际 COG AOST2032（卡博替尼+MAP）正在为 Huvos 不良反应及复发肺转移患者探索更高客观缓解率与更长无进展生存。',
        '保肢术后长期照护需平衡假体保护（避免跑跳等高冲击运动防假体松动）与肌肉力量锻炼，同时监测青少年双下肢全长不等长（LLD）及蒽环类心脏/顺铂听力远期安全。',
        '临床试验快照仅作复诊沟通前的信息对齐（登记状态均标注「未核实」），是否符合入排标准请以 ClinicalTrials.gov 官方页及骨与软组织肿瘤中心核实为准。'
      ],
      sources: [
        {
          org: 'ClinicalTrials.gov',
          doc: 'Osteosarcoma Clinical Trials',
          version: '2026-11-27 快照',
          original: false,
          url: 'https://clinicaltrials.gov/search?cond=Osteosarcoma',
          secondaryUrl: 'https://clinicaltrials.gov/search?cond=Osteosarcoma',
          note: '官方临床试验检索入口'
        }
      ]
    }
  ]
}
