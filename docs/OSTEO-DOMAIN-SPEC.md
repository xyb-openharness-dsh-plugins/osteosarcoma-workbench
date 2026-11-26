# 小骨肉宝 OsteoPal · 骨肉瘤专业医学架构简报（OSTEO-DOMAIN-SPEC）

> **工作台定位**：罕见病 #57 骨肉瘤（Osteosarcoma，`osteosarcoma-workbench`，**小骨肉宝 OsteoPal**）
> **诚实声明**：**0 患者访谈 · 0 临床审核**。本工作台所含 WHO 软组织与骨肿瘤组织学亚型、Enneking（MSTS）外科分期与 AJCC 第 8 版分期、新辅助化疗后病理肿瘤坏死率（Huvos/Rosen 分级原话）、大剂量甲氨蝶呤（HD-MTX 8–12 g/m²）药代血药浓度与亚叶酸钙解救记录、多柔比星心脏/顺铂耳肾毒性监测、MSTS 保肢假体功能量表及临床试验快照，仅用于患者/家属个人复诊资料整理与骨与软组织肿瘤多学科（MDT）医患沟通准备；**工作台绝不推算分期、Huvos 坏死率良劣归属或化疗解救剂量；所有临床试验登记状态均标注「未核实」，不代表入组资格或疗效预测，请以官方登记页及骨与软组织肿瘤专科主诊医生评估为准**。

---

## 1. 硬性工程与命名空间契约（供 `@osteo-builder` 与 `@osteo-auditor` 对齐）

- `PACKAGE_NAME = '@xyb-community/osteosarcoma-workbench'`
- `API_PREFIX = 'osteosarcoma'`
- `PLUGIN_ID = 'osteosarcoma-main'`
- `HOME_DIR = 'osteosarcoma'`
- `DB_FILE = 'osteosarcoma_workbench.sqlite'`
- 前端全局命名空间：`window.OSTEO_APP`
- 临床试验粗筛全局导出：`globalThis.TRIAL_MATCH`（同时挂载 `globalThis.OsteoTrialMatch`，并兼容 `TRIAL_MATCH.score(facts, prefs)` 与 `TRIAL_MATCH.score(TRIAL_MATCH.items(facts, prefs))` 双调用签名）
- 路由入口：`dsh/index.js` 注册 `'/osteosarcoma'` 与 `'/api/osteosarcoma'`，`src/client.js` 中 `UI_ENTRY = '/osteosarcoma/'`（并同步编译 `lib/client.js`）
- 门禁首两项：`package.json` 的 `check` 首两项必为 `node scripts/check-frontend-syntax.mjs . && node scripts/check-css-classes.mjs .`（未定义 CSS 类 `<= 2`）
- 视觉与渲染铁律：
  - 保留 `public/style.css` 中 `UI-COMPAT-BEGIN...END` 及显式 3D 翻转背面隐藏规则（`.flip-front { transform: rotateY(0deg); backface-visibility: hidden; -webkit-backface-visibility: hidden; }` 与 `.flip-back { transform: rotateY(180deg); backface-visibility: hidden; -webkit-backface-visibility: hidden; background: var(--accent-soft); }`），杜绝正反面文字透叠/镜像；
  - 5 点一图秀 SVG 右侧内边距 `padR >= 168`，禁止过短截断右侧末端标签；
  - 离散等级指标（`HUVOS_GRADE`、`OTOTOX_GRADE`、`MUCOSITIS_GRADE`）统一声明 `chartMode: 'dots'` 与 `discrete: true`（仅渲染离散散点圆圈，不连折线）；
  - `scripts/capture-shots.mjs` 点击翻转卡片后等待 `>= 750ms` 再截图；全仓零前任疾病词条（TGCT/腱鞘巨细胞瘤/小腱宝/儿童B细胞淋巴瘤/伯基特/小童淋宝/小童脑宝/west-syndrome 等）残留。

---

## 2. 骨肉瘤核心疾病谱、Enneking/AJCC 分期、Huvos 坏死率与分子病理（WHO 2020 + NCCN / EURAMOS-1 / CSCO 指南）

骨肉瘤（Osteosarcoma）是最常见的原发性高度恶性骨肿瘤，以**恶性间叶肿瘤细胞直接产生肿瘤性类骨质（Osteoid）或不成熟骨小梁**为金标准病理特征。疾病呈典型的双峰年龄分布：**第一高峰也是主高峰位于 10–24 岁青少年骨骼快速生长期（占 70%–75%）**，好发于长管状骨干骺端（**股骨远端 40%–45% > 胫骨近端 20%–25% > 肱骨近端 10%–12%**，即围绕膝关节周围占约 70%）；第二小高峰见于 60 岁以上老年人（常继发于 Paget 骨病或既往放疗史）。

### 2.1 骨肉瘤核心组织学疾病谱（WHO 2020 骨肿瘤分类）

| 病理亚型 | WHO ICD-O 编码与占比 | 解剖与影像学特征 | 组织病理与分子鉴别要点 | 标准治疗策略与预后特征 |
|---|---|---|---|---|
| **经典高级别普通型髓内骨肉瘤（Conventional High-Grade Central Osteosarcoma）**<br>— **成骨细胞型（Osteoblastic，60%–70%）**<br>— **成软骨细胞型（Chondroblastic，15%–25%）**<br>— **成纤维细胞型（Fibroblastic，~10%）** | `9180/3`（占全部骨肉瘤 `75%–80%`） | 长骨干骺端混合性溶骨-成骨破坏，突破皮质形成 **Codman 三角**、**日光放射状（Sunburst）骨膜反应**及骨外软组织肿块 | 高度异型梭形/多角形肉瘤细胞直接编织花边样（Lace-like）粉染类骨质；IHC 示 `SATB2+`（核强阳性成骨分化标志）、`MDM2-` | **新辅助化疗（MAP）→ 广泛整块保肢切除（R0）→ 病理 Huvos 坏死率评估 → 术后辅助化疗**；局限期 5 年 OS `65%–75%` |
| **毛细血管扩张型骨肉瘤（Telangiectatic Osteosarcoma）** | `9183/3`（约占 `3%–4%`） | X 线与 CT 呈纯粹膨胀性、地图样溶骨破坏；**MRI T2WI 见多房囊腔与广泛「液-液平面（Fluid-fluid levels）」**，极易误诊为良性动脉瘤样骨囊肿（ABC），常并发病理性骨折 | 大体呈充满凝血块的海绵状多囊腔，**高倍镜下囊壁间隔内可见高级别多形性肉瘤细胞及少量纤细类骨质**（ABC 囊壁无恶性异型细胞且常具 `USP6` 重排） | 虽溶骨剧烈，但肿瘤血供极其丰富，**对 MAP 新辅助化疗高度敏感**，治愈率与经典高级别成骨型相当 |
| **小细胞型骨肉瘤（Small Cell Osteosarcoma）** | `9185/3`（约占 `1%–1.5%`） | 干骺端溶骨伴广泛软组织浸润，髓腔延伸范围大 | 由小圆形蓝染细胞组成，酷似尤文肉瘤，但必见局灶恶性肿瘤细胞直接生成花边样类骨质；**FISH/RNA-seq 排除 `EWSR1::FLI1/ERG`、`BCOR` 及 `CIC` 重排** | 按高级别骨肉瘤 MAP/MAPIE 强化全身化疗 + 广泛保肢切除，预后略逊于经典成骨型 |
| **表面骨肉瘤谱系（Surface Osteosarcomas）**<br>1) **骨旁骨肉瘤（Parosteal，低级别）**<br>2) **骨膜骨肉瘤（Periosteal，中级别）**<br>3) **高级别表面骨肉瘤（High-grade surface）** | `9192/3`（骨旁，`~4%`）<br>`9193/3`（骨膜，`~1.5%`）<br>`9194/3`（高级别表面，`<1%`） | **骨旁型**：最常贴附于**股骨远端后方（腘窝侧）皮质表面**，呈分叶状高密度象牙样骨块，与宿主骨皮质间可见细线状透亮带（String sign）；<br>**骨膜型**：胫骨/股骨骨干皮质外浅碟状压迹伴垂直放射状骨针 | **骨旁型**：高分化纤维基质包裹平行骨小梁，特征性检出染色体 `12q13-15` 环状染色体扩增（**`MDM2` 与 `CDK4` 共扩增阳性**）；约 15%–20% 可发生**高级别去分化（Dedifferentiated）** | **单纯低级别骨旁型**：仅需 R0 广泛外科切除（5 年 OS `>90%`，无需化疗）；**一旦去分化或属高级别表面型**：必须等同经典高级别骨肉瘤执行新辅助+辅助 MAP 化疗 |

### 2.2 Enneking（MSTS）外科分期与 AJCC 第 8 版分期对比

骨与软组织肿瘤外科医生在制定保肢（Limb-Salvage）或截肢手术边界时，核心依赖 **Enneking（MSTS）外科分期系统**，同时结合 **AJCC 第 8 版 TNM 分期** 量化肿瘤尺寸与跳跃转移：

| 分期系统与期别 | 分期定义（G 分级 · T 解剖间室/大小 · M 转移） | 骨肉瘤临床分布与外科保肢意义 |
|---|---|---|
| **Enneking Stage IA / IB** | `G1 T1 M0`（IA，间室内） / `G1 T2 M0`（IB，间室外） | 仅适用于**低级别骨旁骨肉瘤**或低级别中心型骨肉瘤；标准为广泛切除（Wide excision），无需常规全身化疗 |
| **Enneking Stage IIA** | **`G2 T1 M0`**：高级别（High-grade `G2`），肿瘤完全局限于骨皮质间室内（Intracompartmental `T1`），无转移 | 较少见（`<10%`），骨皮质尚未被穿破，保肢手术较易获得极其安全的广泛软组织包膜边界 |
| **Enneking Stage IIB** | **`G2 T2 M0`**：高级别（`G2`），肿瘤突破骨皮质或关节软骨进入骨外肌肉/血管神经间室（Extracompartmental `T2`），无远处转移 | **临床最常见首诊期别（占经典青少年骨肉瘤 `75%–85%`）**；必须先经 2 个周期（约 8–10 周）MAP 新辅助化疗使骨外软组织水肿带回缩、形成致密纤维假包膜并钙化后，再施行肿瘤型人工假体保肢重建 |
| **Enneking Stage III** | **`Any G, Any T, M1`**：任何级别与间室范围，合并区域淋巴结或远处转移（`M1`） | 首诊转移约占 `15%–20%`（其中 **肺转移占 80%–85%**，次为远隔骨转移）；要求全身化疗控制下，**尽可能对原发骨病灶及所有可切除肺转移结节（双肺楔形切除/胸腔镜/开胸探查）实行全部 R0 清除** |
| **AJCC 第 8 版（四肢/躯干骨）** | `T1` 最大长径 `≤8 cm` · `T2` 最大长径 `>8 cm` · `T3` 原发骨内**不连续跳跃病灶（Skip metastasis）**<br>`Stage IIA (T1N0M0 G2/3)` · `Stage IIB (T2N0M0 G2/3)` · **`Stage III (T3N0M0 G2/3 跳跃病灶)`** · **`Stage IVA (M1a 仅肺转移)`** · **`Stage IVB (N1 或 M1b 骨/肺外转移)`** | **全长骨 MRI 铁律**：基线必须拍摄包含相邻上下两个关节的**全股骨/全胫骨 MRI**，以排查同骨或跨关节**跳跃病灶（`T3`）**，防止假体截骨平面遗留肿瘤！ |

### 2.3 新辅助化疗后病理肿瘤坏死率（Huvos / Rosen 分级）与原话照录铁律

新辅助化疗（通常为 8–10 周 MAP 方案）后整块切除标本的**组织病理学肿瘤坏死率（Histologic Tumor Necrosis Rate）**，是迄今骨肉瘤最独立、最强大的预后风向标：

| Huvos / Rosen 分级 | 病理标本全剖面网格化评估标准 | 坏死率区间 | 临床反应归类（EURAMOS-1 / COSS / NCCN 标准） | 5 年无事件生存率（EFS）参考与术后治疗决策 |
|---|---|---|---|---|
| **Grade I（Huvos I 级）** | 化疗几乎无效应，大面积成片存活恶性骨肉瘤细胞 | **`<50%`** | **不良病理反应（Poor Responder，`<90%` 坏死）** | 预后高危；需严密监测早期肺转移，术后继续完成足量辅助化疗，复发进展期及时桥接抗血管生成 TKI（阿帕替尼/安罗替尼/瑞戈非尼/卡博替尼）或二线化疗/临床试验 |
| **Grade II（Huvos II 级）** | 肿瘤部分坏死、纤维化及类骨质钙化，但残余成片存活肿瘤细胞仍 `>10%` | **`50%–89%`** | **不良病理反应（Poor Responder，`<90%` 坏死）** | 同上（注：国际随机 III 期 EURAMOS-1 证实盲目对所有不良反应者叠加高剂量 IFOS+VP16 未能显著改善总体 OS 但毒性剧增，故临床需个体化 MDT 决策） |
| **Grade III（Huvos III 级）** | 绝大部分肿瘤完全坏死，全剖面仅见散在、孤立的显微镜下残余存活肿瘤灶（`<10%`） | **`90%–99%`** | **良好病理反应（Good Responder，`≥90%` 坏死）** | 5 年 EFS 可达 `70%–80%`；术后继续原有效 MAP 方案完成全部既定周期（共约 29–35 周） |
| **Grade IV（Huvos IV 级）** | 全剖面所有网格蜡块（30–50 块）均未见任何存活肿瘤细胞（完全病理缓解 pCR） | **`100%`** | **良好病理反应（Good Responder，`100%` 坏死）** | 远期无瘤生存率最优，继续按计划完成术后 MAP 巩固化疗 |

> **数据层铁律（0 判读列）**：工作台绝不在数据库或前端代码中根据百分比自行推算「良好反应/不良反应」，仅在 `osteo_pathology_staging.huvos_necrosis_verbatim` 字段中**原话照录骨肿瘤病理科出具的大标本全剖面报告原文**：
> - **Grade III/IV 良好反应原话示例**：「左股骨远端保肢瘤段切除标本全剖面网格化取样（共 42 块蜡块）：镜下见广泛肿瘤性类骨质玻璃样变、纤维化及坏死，仅于干骺端外侧皮质下见极少许退变残存肿瘤细胞，病理肿瘤坏死率 95%，符合新辅助化疗后 Huvos Grade III 级（≥90% 良好病理反应 Good Responder）；截骨近端髓腔切缘及周围软组织切缘均阴性（R0）。」
> - **Grade I/II 不良反应原话示例**：「右胫骨近端保肢瘤段切除标本全剖面网格化取样（共 38 块蜡块）：镜下成软骨及成骨肉瘤区见灶性坏死与钙化，后方软组织肿块区仍见较多成片存活异型肿瘤细胞，病理肿瘤坏死率 74%，符合新辅助化疗后 Huvos Grade II 级（<90% 不良病理反应 Poor Responder）；所有骨及软组织切缘阴性（R0）。」

### 2.4 `TP53`（Li-Fraumeni 综合征）与 `RB1` 分子状态

1. **`TP53` 抑癌基因失活（体细胞改变率 `80%–90%`）与 Li-Fraumeni 综合征（LFS）筛查**：
   - 骨肉瘤基因组以剧烈的染色体碎裂（Chromothripsis）和结构变异（SV）著称，其中 **`TP53` 第一内含子（Intron 1）倒位/重排**是骨肉瘤高度特异的失活机制（普通外显子测序易漏检，需全基因组或含内含子捕获面板检出），另有外显子 5–8 错义/截短突变。
   - **胚系 `TP53` 基因筛查临床红线**：约 **`3%–7%` 的儿童及青少年骨肉瘤患者携带胚系（Germline）`TP53` 致病/可能致病突变（即 Li-Fraumeni 综合征，LFS）**。若检出胚系 `TP53` 突变，临床管理必须立刻调整：**尽量避免任何治疗性放疗及减少非必要高剂量 CT 辐射暴露（首选全身 MRI 监测二次肿瘤）**，并启动家庭遗传咨询。
2. **`RB1`（`13q14`）基因缺失/失活（发生率 `60%–70%`）**：
   - `RB1` 双等位基因失活解除 G1/S 细胞周期检查点刹车，与 `TP53` 协同驱动成骨前体细胞基因组崩溃；胚系 `RB1` 突变（遗传性视网膜母细胞瘤）患儿青少年期发生第二原发骨肉瘤的风险较普通人群高出数百倍。
3. **靶向与免疫微环境标志物**：
   - `VEGFR2 (KDR)`、`PDGFRα/β`、`RET`、`MET`、`AXL` 通路高表达：支撑多靶点抗血管生成 TKI（**阿帕替尼 Apatinib、安罗替尼 Anlotinib、瑞戈非尼 Regorafenib、卡博替尼 Cabozantinib**）单药或联合化疗（如 GEMDOX 吉西他滨+多西他赛）在复发/肺转移骨肉瘤中的显著疾病控制率；
   - 细胞表面蛋白靶点：**`GD2`（双唾液酸神经节苷脂）**、**`B7-H3 (CD276)`**、**`HER2 (ERBB2)`** 与 **`LRRC15`** 高表达，为新一代 ADC（抗 B7-H3 ADC）及 GD2/B7-H3 CAR-T 临床试验提供分子入组依据。

---

## 3. 九大随访指标分组架构（含 5 点纵向趋势示例与 3 项离散散点 `chartMode: 'dots'`）

为覆盖骨肉瘤患者从「新辅助 MAP 化疗（HD-MTX 药代解救 + 多柔比星心脏保护 + 顺铂耳肾监测）— 保肢手术 Huvos 坏死率 — 胸部薄层 CT 肺结节监控 — 肿瘤假体 MSTS 功能与肢体等长康复」的全周期闭环，本架构严格定义 **9 大随访指标分组（共 24 项明细指标）**。

> **工程映射说明（供 `@osteo-builder` 实现 `METRIC_GROUPS`、`METRIC_DEFS` 与 SQLite `metric_defs`）**：
> - **连续曲线指标（`chartMode: 'curve'`）**：共 21 项，渲染平滑趋势线与 5 刻度纵向节点；
> - **离散散点指标（`chartMode: 'dots', discrete: true`）**：严格按任务契约锁定 **3 项**——
>   1. 组 1：`HUVOS_GRADE`（Huvos/Rosen 化疗病理坏死反应分级，1–4 级）
>   2. 组 5：`OTOTOX_GRADE`（顺铂高频听力损失 SIOP/Chang 分级，0–4 级）
>   3. 组 7：`MUCOSITIS_GRADE`（WHO/CTCAE 口腔黏膜炎分级，0–4 级）
> - 一图秀右侧内边距必须保持 `padR >= 168`，确保如 `48h MTX 浓度`、`病理坏死率`、`MSTS 功能总分`、`Huvos 反应分级` 等右侧末端标签完整显示、绝不裁切或重叠。

### 3.1 九大随访指标分组总览表

| 分组序号 | 分组 Key (`category`) | 分组中文名称 (`title`) | 指标键 (`key`) | 指标中文名 (`title`) | 英文缩写 | 单位 | 参考范围 / 临床判读阈值 | 图表模式 (`chartMode`) |
|---:|---|---|---|---|---|---|---|---|
| **组 1** | `primary_tumor_necrosis` | 1. 原发骨病灶与新辅助坏死评估 | `MAX_TUMOR_DIAM`<br>`TUMOR_NECROSIS_PCT`<br>`HUVOS_GRADE` | MRI 靶病灶最大长径<br>肿瘤病理/影像估算坏死率<br>Huvos/Rosen 病理坏死分级 | MRI Max Diam<br>Necrosis Pct<br>Huvos Grade | `mm`<br>`%`<br>`级` (1–4) | **靶病灶长径**：新辅助后软组织肿块回缩、假包膜骨化壳形成有利 R0 保肢（术后瘤段切除清零记 `0 mm`）；<br>**坏死率**：**`≥90%` 为良好反应（Good Responder）**，`<90%` 为不良反应（Poor Responder）；<br>**`HUVOS_GRADE`（离散 1–4 级）**：`1` (`<50%`) · `2` (`50%–89%`) · `3` (`90%–99%`) · `4` (`100%` pCR) | `curve`<br>`curve`<br>**`dots`（离散散点）** |
| **组 2** | `osteogenic_biomarkers` | 2. 成骨与肿瘤负荷生化标志物 | `SERUM_ALP`<br>`SERUM_LDH` | 血清碱性磷酸酶<br>血清乳酸脱氢酶 | ALP<br>LDH | `U/L`<br>`U/L` | **ALP**：成人 `45–125 U/L`，儿童青少年生长期生理性上限约 `150–350 U/L`（初诊显著超龄升高提示成骨肿瘤高活性，术后回落至同龄区间并在复发/骨转移时再度跃升）；<br>**LDH**：`120–250 U/L`（`>250 U/L` 提示高肿瘤增殖负荷与不良预后因子） | `curve`<br>`curve` |
| **组 3** | `hdmtx_pk_rescue` | 3. 大剂量甲氨蝶呤（HD-MTX）药代与解救防线 | `MTX_24H_CONC`<br>`MTX_48H_CONC`<br>`MTX_72H_CONC`<br>`URINE_PH` | 24h MTX 血药浓度<br>48h MTX 血药浓度<br>72h MTX 血药浓度<br>水化碱化尿液 pH 值 | 24h MTX<br>48h MTX<br>72h MTX<br>Urine pH | `μmol/L`<br>`μmol/L`<br>`μmol/L`<br>`pH` | **HD-MTX（8–12 g/m² 输注 4–6h）排泄安全红线**：<br>• `24h MTX`：安全阈值 `<10.0 μmol/L`（`≥10` 提示早期排泄延迟）；<br>• `48h MTX`：安全阈值 **`<1.0 μmol/L`**（`≥1.0` 须按 Nomogram 成倍上调亚叶酸钙解救剂量并强化水化）；<br>• `72h MTX`：安全解救终点 **`<0.10–0.20 μmol/L`**（未达标严禁停用亚叶酸钙！）；<br>• **尿液 pH**：全程维持 **`7.0–8.0`**（`<7.0` 易在肾小管析出 7-OH-MTX 结晶致急性肾衰） | `curve`<br>`curve`<br>`curve`<br>`curve` |
| **组 4** | `renal_tubular_guard` | 4. 顺铂/异环磷酰胺肾小管与膀胱保护 | `SERUM_CREATININE`<br>`EGFR_LEVEL`<br>`SERUM_MG` | 血清肌酐<br>估算肾小球滤过率 eGFR<br>血清镁浓度 | SCr<br>eGFR<br>Serum Mg | `μmol/L`<br>`mL/min/1.73m²`<br>`mmol/L` | **血肌酐**：青少年/成人 `45–90 μmol/L`（HD-MTX 或顺铂后较基线升高 `≥50%` 需紧急干预）；<br>**eGFR**：正常 `≥90 mL/min/1.73m²`（`<60` 需推迟 HD-MTX 并调整顺铂剂量）；<br>**血镁**：正常 **`0.75–1.02 mmol/L`**（顺铂特异性损伤远端肾小管导致**肾性失镁**，`<0.70 mmol/L` 需常规静脉/口服补镁防手足搐搦与心律失常） | `curve`<br>`curve`<br>`curve` |
| **组 5** | `cardio_ototoxicity_guard` | 5. 多柔比星心脏毒性与顺铂高频耳毒性 | `ECHO_LVEF`<br>`CTNI_LEVEL`<br>`OTOTOX_GRADE` | 超声心动图左室射血分数<br>高敏心肌肌钙蛋白 I<br>顺铂高频听力 SIOP/Chang 分级 | LVEF<br>cTnI<br>SIOP Ototox | `%`<br>`ng/mL`<br>`级` (0–4) | **LVEF**：正常 `≥55%`（较基线下降 `>10%` 或 `<50%` 提示蒽环类心肌损伤；多柔比星累积剂量控制在 `≤375–450 mg/m²`，联合右雷佐生 Dexrazoxane 心脏保护）；<br>**cTnI**：正常 `<0.04 ng/mL`；<br>**`OTOTOX_GRADE`（SIOP 0–4 级，离散）**：`0` 正常 · `1` `>4000 Hz` 超高频下降 `>20 dB` · `2` `4000 Hz` 下降 `>20 dB` · `3` `2000–3000 Hz` 言语频段受累（需助听干预并减停顺铂） · `4` `<2000 Hz` 重度耳聋 | `curve`<br>`curve`<br>**`dots`（离散散点）** |
| **组 6** | `hematology_myelosuppression` | 6. 血液学与骨髓抑制 | `ANC`<br>`PLT`<br>`HB` | 中性粒细胞绝对值<br>血小板计数<br>血红蛋白浓度 | ANC<br>PLT<br>Hb | `×10⁹/L`<br>`×10⁹/L`<br>`g/L` | **ANC**：正常 `1.80–6.30 ×10⁹/L`（MAP 周期开启要求 `ANC ≥1.0 ×10⁹/L`；`<0.5` 为 4 级粒缺，需 PEG-rhG-CSF 支持防粒缺发热 FN）；<br>**PLT**：正常 `100–300 ×10⁹/L`（化疗开启要求 `≥75–100 ×10⁹/L`）；<br>**Hb**：正常 `115–160 g/L` | `curve`<br>`curve`<br>`curve` |
| **组 7** | `mucositis_hepatic_ae` | 7. 口腔黏膜炎与化疗胃肠肝毒性 | `MUCOSITIS_GRADE`<br>`ALT` | WHO/CTCAE 口腔黏膜炎分级<br>丙氨酸氨基转移酶 | Mucositis<br>ALT | `级` (0–4)<br>`U/L` | **`MUCOSITIS_GRADE`（离散 0–4 级）**：`0` 无 · `1` 口腔红斑轻痛 · `2` 散在溃疡尚可进软食 · `3` 融合溃疡仅能进流质（常由 HD-MTX 排泄延迟或阿霉素叠加诱发，需亚叶酸钙含漱+冰敷） · `4` 无法进食需肠外营养；<br>**ALT**：正常 `7–40 U/L`（HD-MTX 后常有可逆性一过性升高，下一周期前降至 `<2.5–3×ULN` 即可继续） | **`dots`（离散散点）**<br>`curve` |
| **组 8** | `lung_met_surveillance` | 8. 胸部薄层 CT 肺转移结节监测 | `LUNG_NODULE_MM` | 胸部薄层 CT 最大肺结节长径 | Lung Nodule | `mm` | **胸部 1mm 薄层高分辨 CT**：无转移基线为 `0 mm`；骨肉瘤血行转移 85% 首选双肺外周胸膜下，常伴结节内细小成骨钙化；**新发实性结节 `≥5 mm` 或进行性增大**高度提示肺转移，靶向缩瘤后行胸腔镜/开胸楔形完整切除（R0）可恢复长期无瘤生存（切除后清零记 `0 mm`） | `curve` |
| **组 9** | `msts_limb_rehab` | 9. 保肢假体功能（MSTS）与生长康复 | `MSTS_SCORE`<br>`LIMB_FLEX_ROM`<br>`LLD_CM` | MSTS 保肢肌肉骨骼功能总分<br>保肢关节主动屈曲活动度<br>双下肢全长不等长差值（LLD） | MSTS Score<br>Limb ROM<br>LLD | `分` (0–30)<br>`°`<br>`cm` | **MSTS 评分**（疼痛、功能、心理接受度、支具需求、行走能力、步态 6 项 × 5 分 = **30 分满分**）：`≥23 分`（`≥75%`）为**功能优**，`15–22 分` 为良；<br>**保肢膝关节屈曲 ROM**：肿瘤假体置换术后目标 `≥110°–125°`（满足日常坐立与上下楼）；<br>**双下肢不等长 LLD**：骨骼未成熟患儿切除股骨远端/胫骨近端骨骺后需定期全长 X 线测差值，`<1.0–1.5 cm` 步态良好，`≥2.0 cm` 需无创磁力延长假体微调或增高鞋垫补偿 | `curve`<br>`curve`<br>`curve` |

---

### 3.2 九大分组临床意义深度解析与双档案 5 点纵向趋势 / 离散散点完整示例数据

以下提供全部 9 组、24 项指标在 **5 个标准随访时间点（`2026-03` 首诊/基线 → `2026-05` 新辅助后评估 → `2026-07` 保肢术后与辅助强化期 → `2026-09` 巩固/肺结节干预节点 → `2026-11` 最新随访复查）** 的完整示例数据，供 `@osteo-builder` 直接同源写入 `lib/db.mjs` SQLite 种子与 `prototypes/v0.1/demo-data.js`。

#### 分组 1：原发骨病灶与新辅助坏死评估（`primary_tumor_necrosis`）—— **含离散散点 `chartMode: 'dots'`**
- **指标**：`MAX_TUMOR_DIAM`（MRI 靶病灶最大长径 `mm`，`chartMode: 'curve'`）、`TUMOR_NECROSIS_PCT`（病理或动态增强/DWI-MRI 肿瘤坏死率 `%`，`chartMode: 'curve'`）、**`HUVOS_GRADE`**（Huvos/Rosen 化疗病理反应分级 `1–4 级`，**`chartMode: 'dots'` 离散散点**）。
- **临床意义**：新辅助 MAP 化疗 2 个大周期后，通过增强 MRI + DWI 评估骨外软组织肿块缩小及钙化壳包绕情况，并于保肢整块切除（En-bloc resection）后由骨肿瘤病理科对瘤段行网格化全剖面坏死率测定。**Huvos Grade III（90%–99% 坏死）与 Grade IV（100% 坏死）** 定义为良好病理反应（Good Responder）。术后若原发瘤段实现 R0 广泛切除且假体周围无局部复发，`MAX_TUMOR_DIAM` 持续维持 `0 mm`。
- **5 点趋势与离散散点示例数据**：
  - **档案 A（林浩宇 · 15 岁男 · 左股骨远端经典高级别成骨型骨肉瘤 Enneking IIB 期 · MAP 新辅助+肿瘤假体保肢+MAP+米伐木肽辅助）**：
    - `2026-03-10`（首诊新辅助前基线）：`MAX_TUMOR_DIAM = 78 mm`（左股骨远端干骺端溶骨成骨肿块伴软组织包块）· `TUMOR_NECROSIS_PCT = 15 %`（穿刺活检基线自发坏死）· `HUVOS_GRADE = 1 级`
    - `2026-05-18`（2 周期 MAP 新辅助化疗结束术前 MRI）：`MAX_TUMOR_DIAM = 48 mm`（骨外软组织肿块显著回缩并形成清晰骨化周边壳）· `TUMOR_NECROSIS_PCT = 88 %`（DWI-MRI 估算大面积液化坏死）· `HUVOS_GRADE = 3 级`
    - `2026-07-12`（左股骨远端广泛瘤段切除 + 组配式生长型肿瘤膝假体置换术后大病理）：`MAX_TUMOR_DIAM = 0 mm`（原发灶 R0 完整切除清零）· `TUMOR_NECROSIS_PCT = 95 %`（42 块蜡块全剖面金标准病理坏死率 **95%**）· `HUVOS_GRADE = 3 级`（**Grade III 良好反应 Good Responder**）
    - `2026-09-15`（术后辅助 MAP + 米伐木肽第 4 周期复查）：`MAX_TUMOR_DIAM = 0 mm` · `TUMOR_NECROSIS_PCT = 95 %` · `HUVOS_GRADE = 3 级`
    - `2026-11-20`（全部 MAP 化疗结疗复查）：`MAX_TUMOR_DIAM = 0 mm`（假体在位稳固，无局部复发）· `TUMOR_NECROSIS_PCT = 95 %` · `HUVOS_GRADE = 3 级`
  - **档案 B（陈星瑶 · 19 岁女 · 右胫骨近端成软骨型骨肉瘤 · 术后病理 Huvos II 级 `74%` 不良反应 → 辅助期右肺单发转移经阿帕替尼+GEMDOX 缩瘤后胸腔镜 R0 楔形切除）**：
    - `2026-03-15`（首诊新辅助前基线）：`MAX_TUMOR_DIAM = 84 mm`（右胫骨近端干骺端分叶状肿块）· `TUMOR_NECROSIS_PCT = 10 %` · `HUVOS_GRADE = 1 级`
    - `2026-05-22`（新辅助 MAP 后术前 MRI）：`MAX_TUMOR_DIAM = 66 mm`（成软骨基质回缩较慢）· `TUMOR_NECROSIS_PCT = 68 %` · `HUVOS_GRADE = 2 级`
    - `2026-07-16`（右胫骨近端广泛切除+肿瘤假体+腓肠肌内侧头肌瓣重建术后大病理）：`MAX_TUMOR_DIAM = 0 mm`（右胫骨原发灶 R0 切除）· `TUMOR_NECROSIS_PCT = 74 %`（38 块蜡块病理坏死率 **74%**）· `HUVOS_GRADE = 2 级`（**Grade II `<90%` 不良反应 Poor Responder**）
    - `2026-09-18`（阿帕替尼 + GEMDOX 全身治疗期原发骨床复查）：`MAX_TUMOR_DIAM = 0 mm`（右胫骨近端假体周围无局部复发）· `TUMOR_NECROSIS_PCT = 74 %` · `HUVOS_GRADE = 2 级`
    - `2026-11-22`（右肺下叶转移灶胸腔镜 R0 楔形切除术后复查，切除肺结节病理见 >85% 玻璃样坏死）：`MAX_TUMOR_DIAM = 0 mm` · `TUMOR_NECROSIS_PCT = 86 %` · `HUVOS_GRADE = 2 级`

#### 分组 2：成骨与肿瘤负荷生化标志物（`osteogenic_biomarkers`）
- **指标**：`SERUM_ALP`（血清碱性磷酸酶 `U/L`，`chartMode: 'curve'`）、`SERUM_LDH`（血清乳酸脱氢酶 `U/L`，`chartMode: 'curve'`）。
- **临床意义**：恶性成骨肉瘤细胞活跃分泌骨源性碱性磷酸酶（BALP），使初诊患者 `SERUM_ALP` 常攀升至正常上限的 `2–5 倍`；同时高细胞增殖与组织缺氧糖酵解导致 `SERUM_LDH` 升高。NCCN 与 EURAMOS-1 均证实基线高 ALP 与高 LDH 是高肿瘤负荷的经典独立预后指标；新辅助化疗奏效及保肢切除后，两者应阶梯式回落至同龄参考区间，若随访期 ALP 无故反弹需高度警惕骨局部复发或骨/肺成骨性转移。
- **5 点趋势示例数据**：
  - **档案 A（林浩宇 · 15 岁男，青春期少年正常 ALP 上限约 300 U/L）**：
    - `2026-03-10`：`SERUM_ALP = 685 U/L`（显著成骨活跃）· `SERUM_LDH = 342 U/L`
    - `2026-05-18`：`SERUM_ALP = 360 U/L`（新辅助 MAP 后大幅下降）· `SERUM_LDH = 228 U/L`
    - `2026-07-12`：`SERUM_ALP = 235 U/L`（保肢术后回到青少年正常生长区间）· `SERUM_LDH = 186 U/L`
    - `2026-09-15`：`SERUM_ALP = 218 U/L` · `SERUM_LDH = 174 U/L`
    - `2026-11-20`：`SERUM_ALP = 205 U/L` · `SERUM_LDH = 168 U/L`
  - **档案 B（陈星瑶 · 19 岁女，骨骺已闭合，成人 ALP 参考 45–125 U/L）**：
    - `2026-03-15`：`SERUM_ALP = 412 U/L` · `SERUM_LDH = 318 U/L`
    - `2026-05-22`：`SERUM_ALP = 276 U/L` · `SERUM_LDH = 254 U/L`
    - `2026-07-16`：`SERUM_ALP = 165 U/L`（术后发现右肺下叶成骨微结节时仍轻度偏高）· `SERUM_LDH = 232 U/L`
    - `2026-09-18`：`SERUM_ALP = 118 U/L`（阿帕替尼+GEMDOX 控制肺转移灶后回落正常）· `SERUM_LDH = 185 U/L`
    - `2026-11-22`：`SERUM_ALP = 88 U/L`（肺转移灶楔形切除达 NED 后完全正常）· `SERUM_LDH = 162 U/L`

#### 分组 3：大剂量甲氨蝶呤（HD-MTX 8–12 g/m²）药代与解救防线（`hdmtx_pk_rescue`）
- **指标**：`MTX_24H_CONC`（`μmol/L`）、`MTX_48H_CONC`（`μmol/L`）、`MTX_72H_CONC`（`μmol/L`）、`URINE_PH`（`pH`），全组 4 项均为 `chartMode: 'curve'`。
- **临床意义（骨肉瘤 MAP 化疗最核心生命防线！）**：
  - 骨肉瘤对常规剂量甲氨蝶呤天然耐药，必须采用 **`8–12 g/m²`（约为白血病/类风湿常规剂量的数百倍，属致死剂量级）** 持续静脉输注 4–6 小时，依靠被动扩散跨膜冲破肿瘤细胞叶酸转运屏障；
  - 随后在开始输注后 **第 24 小时** 准时启动 **亚叶酸钙（Leucovorin / Calcium Folinate，常规 15 mg/m² Q6H）** 精准解救正常骨髓与胃肠黏膜细胞，并配合 **`2.5–3.0 L/m²/d` 充分水化 + 碳酸氢钠静脉滴注碱化尿液（全程维持 `URINE_PH` 在 `7.0–8.0`）**，防止 MTX 及其代谢物 7-OH-MTX 在酸性尿液中沉积堵塞肾小管。
  - **药代监测铁律（Bleyer 解救列线图 Nomogram）**：
    - `24h MTX < 10.0 μmol/L`、`48h MTX < 1.0 μmol/L`、`72h MTX < 0.10–0.20 μmol/L` 为标准安全排泄曲线；
    - 一旦 **`48h MTX ≥ 1.0 μmol/L` 或 `72h MTX ≥ 0.20 μmol/L`**（排泄延迟 Delayed Elimination），必须立即将亚叶酸钙解救剂量从 `15 mg/m² Q6H` 上调至 `100–1000 mg/m² Q3H–Q6H` 持续静脉解救，直至血药浓度完全降至 `<0.10 μmol/L` 方可停解救药！
- **5 点趋势示例数据**：
  - **档案 A（林浩宇 · 12 g/m² HD-MTX 标准顺畅排泄，偶有第 3 次周期轻度 48h 波动经加密解救平稳过关）**：
    - `2026-03-10`（M1 周期）：`MTX_24H_CONC = 4.80 μmol/L` · `MTX_48H_CONC = 0.42 μmol/L` · `MTX_72H_CONC = 0.08 μmol/L` · `URINE_PH = 7.5`
    - `2026-05-18`（M4 周期）：`MTX_24H_CONC = 6.20 μmol/L` · `MTX_48H_CONC = 0.68 μmol/L` · `MTX_72H_CONC = 0.11 μmol/L` · `URINE_PH = 7.4`
    - `2026-07-12`（术后 M5 周期，轻度排泄减慢）：`MTX_24H_CONC = 9.40 μmol/L` · `MTX_48H_CONC = 1.25 μmol/L`（触发 `>1.0` 预警，亚叶酸钙立即上调至 `100 mg/m² Q6H` + 强化碱化）· `MTX_72H_CONC = 0.18 μmol/L`（96h 降至 `0.06` 安全停药）· `URINE_PH = 7.6`
    - `2026-09-15`（M8 周期，停用质子泵抑制剂与非甾体药后排泄极快）：`MTX_24H_CONC = 4.10 μmol/L` · `MTX_48H_CONC = 0.35 μmol/L` · `MTX_72H_CONC = 0.07 μmol/L` · `URINE_PH = 7.5`
    - `2026-11-20`（M12 收官周期）：`MTX_24H_CONC = 3.65 μmol/L` · `MTX_48H_CONC = 0.28 μmol/L` · `MTX_72H_CONC = 0.05 μmol/L` · `URINE_PH = 7.6`
  - **档案 B（陈星瑶 · 前期 MAP 新辅助阶段曾发生 1 次典型 HD-MTX 排泄延迟，后期转入二线阿帕替尼+GEMDOX 无 MTX 暴露期维持 0.00）**：
    - `2026-03-15`（新辅助 M1 周期）：`MTX_24H_CONC = 7.50 μmol/L` · `MTX_48H_CONC = 0.85 μmol/L` · `MTX_72H_CONC = 0.14 μmol/L` · `URINE_PH = 7.3`
    - `2026-05-22`（新辅助 M3 周期排泄延迟）：`MTX_24H_CONC = 14.80 μmol/L` · `MTX_48H_CONC = 2.40 μmol/L`（明显排泄延迟，亚叶酸钙上调至 `150 mg/m² Q6H` 解救至 120h 清零）· `MTX_72H_CONC = 0.42 μmol/L` · `URINE_PH = 7.2`
    - `2026-07-16`（术后 M5 周期强化水化碱化 pH 7.8 后顺畅排泄）：`MTX_24H_CONC = 5.10 μmol/L` · `MTX_48H_CONC = 0.46 μmol/L` · `MTX_72H_CONC = 0.09 μmol/L` · `URINE_PH = 7.8`
    - `2026-09-18`（换用阿帕替尼+GEMDOX 方案，非 MTX 周期）：`MTX_24H_CONC = 0.00 μmol/L` · `MTX_48H_CONC = 0.00 μmol/L` · `MTX_72H_CONC = 0.00 μmol/L` · `URINE_PH = 7.0`
    - `2026-11-22`（肺转移灶切除后阿帕替尼维持期）：`MTX_24H_CONC = 0.00 μmol/L` · `MTX_48H_CONC = 0.00 μmol/L` · `MTX_72H_CONC = 0.00 μmol/L` · `URINE_PH = 7.0`

#### 分组 4：顺铂/异环磷酰胺肾小管与膀胱保护（`renal_tubular_guard`）
- **指标**：`SERUM_CREATININE`（血肌酐 `μmol/L`）、`EGFR_LEVEL`（eGFR `mL/min/1.73m²`）、`SERUM_MG`（血镁 `mmol/L`），均为 `chartMode: 'curve'`。
- **临床意义**：
  - **顺铂（Cisplatin，120 mg/m²/周期）** 不仅可引起肾小球滤过率（eGFR）下降，还会高度特异地损伤髓袢升支粗段与远端肾小管上皮细胞的镁重吸收通道（TRPM6），导致高达 50%–70% 患儿出现**顺铂相关性低镁血症（`<0.75 mmol/L`）**；
  - 若二线或强化方案包含 **异环磷酰胺（Ifosfamide，12–14 g/m²）**，必须同步足量联用 **美司钠（Mesna）** 预防出血性膀胱炎，并警惕近端肾小管 Fanconi 综合征（失磷、失镁、失钾）。
- **5 点趋势示例数据**：
  - **档案 A（林浩宇 · MAP 方案含顺铂 120 mg/m²，常规水化+甘露醇利尿+预防性门冬氨酸钾镁补充）**：
    - `2026-03-10`：`SERUM_CREATININE = 54 μmol/L` · `EGFR_LEVEL = 122 mL/min/1.73m²` · `SERUM_MG = 0.88 mmol/L`
    - `2026-05-18`：`SERUM_CREATININE = 62 μmol/L` · `EGFR_LEVEL = 112 mL/min/1.73m²` · `SERUM_MG = 0.76 mmol/L`
    - `2026-07-12`：`SERUM_CREATININE = 68 μmol/L` · `EGFR_LEVEL = 104 mL/min/1.73m²` · `SERUM_MG = 0.69 mmol/L`（轻度顺铂肾性失镁，医嘱每日加服门冬氨酸钾镁片）
    - `2026-09-15`：`SERUM_CREATININE = 63 μmol/L` · `EGFR_LEVEL = 110 mL/min/1.73m²` · `SERUM_MG = 0.81 mmol/L`（补镁后复常）
    - `2026-11-20`：`SERUM_CREATININE = 58 μmol/L` · `EGFR_LEVEL = 116 mL/min/1.73m²` · `SERUM_MG = 0.85 mmol/L`
  - **档案 B（陈星瑶 · 前期 M3 排泄延迟时血肌酐一过性升至 96 μmol/L，经解救水化完全恢复）**：
    - `2026-03-15`：`SERUM_CREATININE = 52 μmol/L` · `EGFR_LEVEL = 118 mL/min/1.73m²` · `SERUM_MG = 0.86 mmol/L`
    - `2026-05-22`：`SERUM_CREATININE = 96 μmol/L`（HD-MTX 排泄延迟期一过性轻度肾损伤）· `EGFR_LEVEL = 76 mL/min/1.73m²` · `SERUM_MG = 0.72 mmol/L`
    - `2026-07-16`：`SERUM_CREATININE = 64 μmol/L`（肾功能完全恢复）· `EGFR_LEVEL = 106 mL/min/1.73m²` · `SERUM_MG = 0.78 mmol/L`
    - `2026-09-18`：`SERUM_CREATININE = 59 μmol/L` · `EGFR_LEVEL = 112 mL/min/1.73m²` · `SERUM_MG = 0.84 mmol/L`
    - `2026-11-22`：`SERUM_CREATININE = 56 μmol/L` · `EGFR_LEVEL = 115 mL/min/1.73m²` · `SERUM_MG = 0.86 mmol/L`

#### 分组 5：多柔比星心脏毒性与顺铂高频耳毒性（`cardio_ototoxicity_guard`）—— **含离散散点 `chartMode: 'dots'`**
- **指标**：`ECHO_LVEF`（超声心动图左室射血分数 `%`，`chartMode: 'curve'`）、`CTNI_LEVEL`（高敏心肌肌钙蛋白 I `ng/mL`，`chartMode: 'curve'`）、**`OTOTOX_GRADE`**（顺铂高频听力损失 SIOP/Chang 分级 `0–4 级`，**`chartMode: 'dots'` 离散散点**）。
- **临床意义**：
  - **多柔比星（Doxorubicin / Adriamycin，75 mg/m²/周期，总累积剂量 `375–450 mg/m²`）**：通过产生活性氧与抑制心肌拓扑异构酶 IIβ 引起剂量依赖性心肌病；临床通过 **48h 持续静脉泵注或联用右雷佐生（Dexrazoxane，剂量比 10:1）** 保护心肌，每 2 个周期复查超声心动图 `ECHO_LVEF` 与 `cTnI`。
  - **顺铂（Cisplatin，累积剂量 `480 mg/m²`）耳毒性防线**：顺铂优先破坏耳蜗底回外毛细胞，最早表现为 **`4000–8000 Hz` 超高频感音神经性听力下降与高调耳鸣**，逐渐向 `2000–3000 Hz` 日常汉语辅音识别频段蔓延。国际儿童肿瘤学会（**SIOP Boston 耳毒性分级 0–4 级**）是决定顺铂是否减量或换用卡铂/硫代硫酸钠（STS）耳保护的硬性依据，前端采用 **`chartMode: 'dots'` 离散散点**呈现。
- **5 点趋势与离散散点示例数据**：
  - **档案 A（林浩宇 · 全程联用右雷佐生护心，LVEF 维持 ≥62%；顺铂满 4 周期后仅见 SIOP 1 级 8000Hz 轻度高频阈值上移，日常言语听力完全正常）**：
    - `2026-03-10`：`ECHO_LVEF = 66 %` · `CTNI_LEVEL = 0.008 ng/mL` · `OTOTOX_GRADE = 0 级`（纯音测听 250–8000 Hz 全频段 `≤15 dB`）
    - `2026-05-18`：`ECHO_LVEF = 65 %` · `CTNI_LEVEL = 0.012 ng/mL` · `OTOTOX_GRADE = 0 级`
    - `2026-07-12`：`ECHO_LVEF = 64 %` · `CTNI_LEVEL = 0.015 ng/mL` · `OTOTOX_GRADE = 1 级`（`8000 Hz` 高频气导阈值 25 dB，偶有短暂耳鸣，言语频段 500–4000 Hz 完好）
    - `2026-09-15`：`ECHO_LVEF = 63 %` · `CTNI_LEVEL = 0.018 ng/mL` · `OTOTOX_GRADE = 1 级`（稳定 1 级，顺铂已按计划满 480 mg/m² 收官停用）
    - `2026-11-20`：`ECHO_LVEF = 64 %` · `CTNI_LEVEL = 0.010 ng/mL` · `OTOTOX_GRADE = 1 级`（耳鸣消失，课堂听讲无任何障碍）
  - **档案 B（陈星瑶 · 心脏功能稳健，顺铂停用转入阿帕替尼+GEMDOX 后听力维持 SIOP 1 级无进展）**：
    - `2026-03-15`：`ECHO_LVEF = 65 %` · `CTNI_LEVEL = 0.006 ng/mL` · `OTOTOX_GRADE = 0 级`
    - `2026-05-22`：`ECHO_LVEF = 63 %` · `CTNI_LEVEL = 0.014 ng/mL` · `OTOTOX_GRADE = 1 级`
    - `2026-07-16`：`ECHO_LVEF = 62 %` · `CTNI_LEVEL = 0.016 ng/mL` · `OTOTOX_GRADE = 1 级`
    - `2026-09-18`：`ECHO_LVEF = 62 %` · `CTNI_LEVEL = 0.012 ng/mL` · `OTOTOX_GRADE = 1 级`
    - `2026-11-22`：`ECHO_LVEF = 63 %` · `CTNI_LEVEL = 0.009 ng/mL` · `OTOTOX_GRADE = 1 级`

#### 分组 6：血液学与骨髓抑制（`hematology_myelosuppression`）
- **指标**：`ANC`（中性粒细胞绝对值 `×10⁹/L`）、`PLT`（血小板计数 `×10⁹/L`）、`HB`（血红蛋白 `g/L`），全组均为 `chartMode: 'curve'`。
- **临床意义**：多柔比星+顺铂（AP 周期）及二线吉西他滨+多西他赛（GEMDOX）具有较强的骨髓抑制效应，通常在给药后第 7–12 天达粒细胞与血小板谷值（Nadir）。在 AP 周期结束后 24–48 小时预防性皮下注射聚乙二醇化重组人粒细胞刺激因子（PEG-rhG-CSF），可有效缩短 4 级粒缺持续时间，保障每周期化疗与 HD-MTX 按时（On-schedule）推进，避免化疗剂量强度（Dose Intensity）打折。
- **5 点趋势示例数据**：
  - **档案 A（林浩宇 · PEG-rhG-CSF 一级预防支持下造血恢复平稳）**：
    - `2026-03-10`：`ANC = 4.25 ×10⁹/L` · `PLT = 248 ×10⁹/L` · `HB = 136 g/L`
    - `2026-05-18`：`ANC = 2.15 ×10⁹/L` · `PLT = 162 ×10⁹/L` · `HB = 118 g/L`
    - `2026-07-12`：`ANC = 2.80 ×10⁹/L` · `PLT = 185 ×10⁹/L` · `HB = 112 g/L`（保肢术后恢复期）
    - `2026-09-15`：`ANC = 2.40 ×10⁹/L` · `PLT = 154 ×10⁹/L` · `HB = 121 g/L`
    - `2026-11-20`：`ANC = 3.85 ×10⁹/L` · `PLT = 226 ×10⁹/L` · `HB = 134 g/L`
  - **档案 B（陈星瑶）**：
    - `2026-03-15`：`ANC = 3.90 ×10⁹/L` · `PLT = 230 ×10⁹/L` · `HB = 128 g/L`
    - `2026-05-22`：`ANC = 1.45 ×10⁹/L`（M3 排泄延迟后轻度骨髓抑制）· `PLT = 118 ×10⁹/L` · `HB = 108 g/L`
    - `2026-07-16`：`ANC = 2.65 ×10⁹/L` · `PLT = 176 ×10⁹/L` · `HB = 116 g/L`
    - `2026-09-18`：`ANC = 2.20 ×10⁹/L` · `PLT = 142 ×10⁹/L` · `HB = 120 g/L`
    - `2026-11-22`：`ANC = 3.50 ×10⁹/L` · `PLT = 210 ×10⁹/L` · `HB = 127 g/L`

#### 分组 7：口腔黏膜炎与化疗胃肠肝毒性（`mucositis_hepatic_ae`）—— **含离散散点 `chartMode: 'dots'`**
- **指标**：**`MUCOSITIS_GRADE`**（WHO/CTCAE 口腔黏膜炎分级 `0–4 级`，**`chartMode: 'dots'` 离散散点**）、`ALT`（丙氨酸氨基转移酶 `U/L`，`chartMode: 'curve'`）。
- **临床意义**：HD-MTX 与多柔比星均靶向快速更新的口腔及消化道黏膜基底上皮细胞。一旦 HD-MTX 48h 浓度偏高，极易在给药后 3–7 天诱发 **WHO 2–3 级溃疡性口腔黏膜炎**（伴吞咽剧痛与继发感染风险）及一过性急性转氨酶（`ALT`）跃升。通过输注期口腔冰敷（Cryotherapy）、亚叶酸钙稀释液局部含漱及复方甘草酸苷/双环醇护肝，可使黏膜与肝酶在下周期化疗前迅速复原。
- **5 点离散散点与趋势示例数据**：
  - **档案 A（林浩宇）**：
    - `2026-03-10`：`MUCOSITIS_GRADE = 0 级` · `ALT = 18 U/L`
    - `2026-05-18`：`MUCOSITIS_GRADE = 1 级`（颊黏膜轻度红斑，不影响进食）· `ALT = 56 U/L`
    - `2026-07-12`：`MUCOSITIS_GRADE = 2 级`（M5 周期 48h MTX 1.25 μmol/L 后下唇内侧出现 2 处小溃疡，可进半流质，亚叶酸钙含漱 4 天愈合）· `ALT = 84 U/L`
    - `2026-09-15`：`MUCOSITIS_GRADE = 0 级` · `ALT = 34 U/L`
    - `2026-11-20`：`MUCOSITIS_GRADE = 0 级` · `ALT = 22 U/L`
  - **档案 B（陈星瑶 · 5 月 M3 周期排泄延迟时曾发 2 级口腔黏膜炎与 ALT 142 U/L 一过性升高，后期复常）**：
    - `2026-03-15`：`MUCOSITIS_GRADE = 0 级` · `ALT = 16 U/L`
    - `2026-05-22`：`MUCOSITIS_GRADE = 2 级` · `ALT = 142 U/L`（HD-MTX 排泄延迟相关性一过性肝酶升高，护肝 1 周回落正常）
    - `2026-07-16`：`MUCOSITIS_GRADE = 1 级` · `ALT = 38 U/L`
    - `2026-09-18`：`MUCOSITIS_GRADE = 0 级` · `ALT = 28 U/L`
    - `2026-11-22`：`MUCOSITIS_GRADE = 0 级` · `ALT = 24 U/L`

#### 分组 8：胸部薄层 CT 肺转移结节监测（`lung_met_surveillance`）
- **指标**：`LUNG_NODULE_MM`（胸部 1mm 薄层高分辨 CT 最大可疑肺结节长径 `mm`，`chartMode: 'curve'`）。
- **临床意义**：肺脏是骨肉瘤血行转移的「第一靶器官」（占所有转移的 **80%–85%**）。与多数晚期实体瘤一旦转移即失去根治机会截然不同，**骨肉瘤寡肺转移（Oligometastatic lung disease）通过全身靶向/二线化疗控制后，联合胸外科实行所有肺转移结节的完整外科楔形切除（Metastasectomy，R0），仍可使 30%–45% 的患者重新获得长期无瘤生存（NED）乃至临床治愈**！因此指南要求治疗期及术后前 2 年每 3 个月必查**胸部 1mm 薄层平扫 CT**。
- **5 点趋势示例数据（双档案分别代表「全程双肺清零无转移」与「术后孤立肺转移经阿帕替尼+GEMDOX 缩瘤后胸腔镜 R0 楔形切除清零」两大经典临床路径）**：
  - **档案 A（林浩宇 · 全程双肺薄层 CT 0 转移结节）**：
    - `2026-03-10`：`LUNG_NODULE_MM = 0.0 mm`（双肺实质清晰，未见实性或钙化转移结节）
    - `2026-05-18`：`LUNG_NODULE_MM = 0.0 mm`
    - `2026-07-12`：`LUNG_NODULE_MM = 0.0 mm`
    - `2026-09-15`：`LUNG_NODULE_MM = 0.0 mm`
    - `2026-11-20`：`LUNG_NODULE_MM = 0.0 mm`（持续无瘤生存 NED）
  - **档案 B（陈星瑶 · Huvos II 级不良反应患者，7 月术后胸部薄层 CT 检出右肺下叶背段胸膜下 11.5 mm 单发成骨性转移结节 → 阿帕替尼+GEMDOX 2 周期缩至 6.2 mm 无新发 → 10 月胸腔镜 R0 楔形切除达二次 NED 清零）**：
    - `2026-03-15`（首诊基线）：`LUNG_NODULE_MM = 0.0 mm`
    - `2026-05-22`（术前复查）：`LUNG_NODULE_MM = 3.2 mm`（右肺下叶背段胸膜下微小不定性结节，MDT 建议术后密切随访）
    - `2026-07-16`（保肢术后复查确诊孤立肺转移）：`LUNG_NODULE_MM = 11.5 mm`（结节增大伴中心点状成骨钙化，确诊右肺下叶单发转移灶）
    - `2026-09-18`（阿帕替尼 500mg QD + GEMDOX 治疗 8 周复查）：`LUNG_NODULE_MM = 6.2 mm`（结节缩小 46% 达 PR、内部致密钙化且双肺无任何新发病灶，达到最佳胸外科切除窗口）
    - `2026-11-22`（胸腔镜右肺下叶转移灶 R0 楔形切除术后 1 个月复查）：`LUNG_NODULE_MM = 0.0 mm`（双肺完全清零，达成二次无瘤状态 **Second NED**！）

#### 分组 9：保肢假体功能（MSTS）与生长康复（`msts_limb_rehab`）
- **指标**：`MSTS_SCORE`（国际骨与软组织肿瘤保肢协会 MSTS 93 功能量表总分 `0–30 分`，`chartMode: 'curve'`）、`LIMB_FLEX_ROM`（保肢膝关节主动屈曲活动度 `°`，`chartMode: 'curve'`）、`LLD_CM`（双下肢全长站立位 X 线不等长差值 `cm`，`chartMode: 'curve'`）。
- **临床意义**：现代骨肉瘤治疗中 **90% 以上患者可成功施行保肢手术（Limb-Salvage Surgery）**，以组配式旋转铰链型肿瘤人工膝关节假体（Modular Rotating-Hinge Endoprosthesis）重建骨缺损。
  - **MSTS 93 评分（满分 30 分）**：涵盖疼痛、功能活动、心理情感接受度、支具辅助需求、行走耐力与步态 6 维度，是全球骨肿瘤外科衡量保肢质量的通用标尺；
  - **主动屈曲 ROM 与伸膝肌力**：术后在支具保护下循序开展 CPM 被动与主动屈膝训练（注意：**胫骨近端骨肉瘤重建髌韧带止点+腓肠肌肌瓣者，术后前 4–6 周需伸直位支具制动保护髌韧带愈合，随后再阶梯式屈曲进阶**！）；
  - **双下肢不等长（Leg Length Discrepancy, LLD）**：青少年股骨远端骨骺贡献股骨总生长量的 70%（约每年 `0.9–1.0 cm`），切除该骨骺后需每 6 个月拍双下肢全长负重位 X 线追踪 `LLD_CM`，以便适时使用鞋垫补偿或对无创可延长假体进行体外电磁微延长。
- **5 点趋势示例数据**：
  - **档案 A（林浩宇 · 15 岁男 · 左股骨远端保肢假体置换，股四头肌止点完整保留，早期即可启动屈伸康复）**：
    - `2026-03-10`（术前肿瘤疼痛期）：`MSTS_SCORE = 14 分` · `LIMB_FLEX_ROM = 75 °` · `LLD_CM = 0.0 cm`
    - `2026-05-18`（新辅助缩瘤止痛后术前）：`MSTS_SCORE = 20 分` · `LIMB_FLEX_ROM = 105 °` · `LLD_CM = 0.0 cm`
    - `2026-07-12`（保肢假体置换术后 3 周早期康复）：`MSTS_SCORE = 18 分`（助行器部分负重过渡期）· `LIMB_FLEX_ROM = 90 °` · `LLD_CM = 0.2 cm`
    - `2026-09-15`（术后 2.5 个月脱拐独立行走）：`MSTS_SCORE = 25 分` · `LIMB_FLEX_ROM = 115 °` · `LLD_CM = 0.4 cm`
    - `2026-11-20`（术后近 5 个月重返校园）：`MSTS_SCORE = 28 分`（`93.3%` 功能优）· `LIMB_FLEX_ROM = 124 °`（自由上下楼梯与慢走）· `LLD_CM = 0.6 cm`（步态对称无需垫高）
  - **档案 B（陈星瑶 · 19 岁女 · 右胫骨近端假体+髌韧带重建+腓肠肌内侧头肌瓣，骨骺已闭合故 LLD 恒定为 0.2 cm；术后严格执行 4 周伸膝制动保护髌韧带后稳步恢复屈曲）**：
    - `2026-03-15`（术前基线）：`MSTS_SCORE = 15 分` · `LIMB_FLEX_ROM = 80 °` · `LLD_CM = 0.0 cm`
    - `2026-05-22`（术前）：`MSTS_SCORE = 19 分` · `LIMB_FLEX_ROM = 96 °` · `LLD_CM = 0.0 cm`
    - `2026-07-16`（右胫骨近端假体+髌韧带重建术后 3 周，铰链支具锁定保护期）：`MSTS_SCORE = 16 分` · `LIMB_FLEX_ROM = 45 °`（按骨科医嘱前 4 周限角保护髌韧带-假体结合部）· `LLD_CM = 0.2 cm`
    - `2026-09-18`（解锁支具主动康复后）：`MSTS_SCORE = 23 分` · `LIMB_FLEX_ROM = 102 °` · `LLD_CM = 0.2 cm`
    - `2026-11-22`（术后近 5 个月）：`MSTS_SCORE = 26 分`（`86.7%` 功能优，主动伸膝有力无伸膝迟滞）· `LIMB_FLEX_ROM = 116 °` · `LLD_CM = 0.2 cm`

---

## 4. 真实骨肉瘤代表性全身化疗、免疫/靶向与外科保肢方案库

供 SQLite `treatment_courses` 表、一图秀治疗泳道及顶部/底部「+ 新增治疗」`<dialog>` 弹窗标准预设使用：

| 方案类别 (`courseKind`) | 代表性方案名称 | 适用分期与 MDT 指征 | 标准术式 / 给药剂量与药代要点 | 核心风险与随访监测重点 |
|---|---|---|---|---|
| `chemo_map_euramos` | **EURAMOS-1 / COSS 标准 MAP 新辅助与辅助化疗方案（HD-MTX + 多柔比星 + 顺铂）** | **经典高级别骨肉瘤（Enneking IIA/IIB/III）国际一线基石方案**（术前 2 大周期约 10 周 + 术后 4 大周期至第 29 周） | • **A（多柔比星 Doxorubicin）**：`75 mg/m²`（37.5 mg/m²/d × 2d 持续静滴 + 右雷佐生护心）；<br>• **P（顺铂 Cisplatin）**：`120 mg/m²`（60 mg/m²/d × 2d 充分水化利尿）；<br>• **M（大剂量甲氨蝶呤 HD-MTX）**：**`12 g/m²`**（成人或 >40kg 常用 8–12 g/m²，输注 4h），第 24h 起 **亚叶酸钙 15 mg/m² Q6H** 解救至 `<0.1–0.2 μmol/L` | 必查 **24h/48h/72h MTX 血药浓度** 与 **尿 pH（7.0–8.0）**；严密监控顺铂肾性失镁（`SERUM_MG`）、高频听力（`OTOTOX_GRADE`）、多柔比星左室射血分数（`ECHO_LVEF`）及 4 级粒缺/口腔黏膜炎 |
| `surgery_limb_salvage` | **四肢骨肉瘤广泛瘤段整块切除（R0）+ 组配式肿瘤型人工关节假体保肢重建术（± 腓肠肌肌瓣）** | 新辅助化疗后血管神经束（股动静脉/坐骨神经/胫后血管）未被肿瘤包绕、软组织覆盖充足的 Enneking IIA/IIB 期患者 | 距 MRI 肿瘤水肿反应带外 `2–3 cm` 安全边界截骨（R0），置入组配式旋转铰链肿瘤膝/髋/肩假体；**胫骨近端切除必须行髌韧带止点钛缆/补片重建并转移腓肠肌内侧头肌瓣覆盖假体前方防切口坏死感染** | 切除大标本送骨肿瘤病理科行 **全剖面网格化 Huvos/Rosen 坏死率测定**；术后分阶段开展股四头肌力量与屈曲 ROM 康复，长期警惕假体周围感染、无菌性松动及青少年双下肢不等长（`LLD_CM`） |
| `immuno_mifamurtide` | **米伐木肽（Mifamurtide / L-MTP-PE / Mepact）巨噬细胞激活剂联合术后 MAP 辅助治疗** | 根治性保肢切除术后的非转移性高级别骨肉瘤儿童与青年患者（INT-0133 / EMA 获批适应症） | **`2 mg/m²` 脂质体静脉输注 1 小时**：前 12 周每周 2 次（BIW，间隔 ≥3 天），后 24 周每周 1 次（QW），共 36 周 48 剂；激活肺泡及组织单核-巨噬细胞杀伤微小残余骨肉瘤细胞 | 首次给药极常见一过性寒战、发热（38–39℃）及心动过速（可通过对乙酰氨基酚预处理缓解，禁忌常规大剂量糖皮质激素以免抵消巨噬细胞免疫激活效应） |
| `chemo_mapie_salvage` | **MAPIE / 高剂量异环磷酰胺 + 依托泊苷（IE：Ifosfamide + Etoposide + Mesna）强化方案** | 部分新辅助化疗不良反应（Huvos I/II 级 `<90%` 坏死）、交界可切除病灶缩瘤或一线复发挽救治疗 | **异环磷酰胺 `2.5–2.8 g/m²/d × 5d`（总 12.5–14 g/m²）+ 同等剂量美司钠（Mesna 0h/4h/8h 或持续静滴护膀胱）+ 依托泊苷（VP-16）`100 mg/m²/d × 5d`** | 警惕出血性膀胱炎（全程查尿红细胞+足量美司钠水化）、异环磷酰胺脑病（嗜睡/幻觉，可用亚甲蓝逆转）及近端肾小管酸中毒/低磷低镁血症 |
| `tki_apatinib_gemdox` | **多靶点抗血管生成 TKI（阿帕替尼 / 安罗替尼 / 瑞戈非尼 / 卡博替尼）单药或联合 GEMDOX（吉西他滨+多西他赛）** | 术后病理不良反应伴早期肺转移、不可切除复发/难治性骨肉瘤或肺转移灶术前桥接转化治疗（基于 PKUPH 阿帕替尼 II 期、SARC024 瑞戈非尼、CABONE 卡博替尼研究） | • **阿帕替尼（Apatinib）** `500 mg QD`（或**安罗替尼** `12 mg d1–14 Q3W` / **瑞戈非尼** `160 mg d1–21 Q4W` / **卡博替尼** `60 mg QD`）；<br>• 联合 **GEMDOX**：吉西他滨 `675–900 mg/m² d1, d8` + 多西他赛 `75 mg/m² d8 Q3W` | 抗 VEGFR2 TKI 常使肺转移结节发生**中心空洞化（Cavitation）或致密钙化缩小**，为胸外科 R0 楔形切除创造窗口；随访关注手足皮肤反应（HFSR）、高血压、蛋白尿、气胸（空洞贴近胸膜时）与甲状腺功能减退 |
| `surgery_lung_metastasectomy` | **胸腔镜（VATS）/ 开胸肺转移灶根治性楔形切除术（Pulmonary Metastasectomy）** | 原发骨病灶已 R0 控制、双肺寡转移结节经全身治疗稳定或缩小且预计可全部完整切除（R0）的 Stage IVA 患者 | 结合术前 1mm 薄层 CT 三维重建与术中手指触诊（检出微小钙化结节），在最大程度保留正常肺实质前提下对所有转移结节施行边缘阴性楔形切除 | **骨肉瘤肺转移实现全部结节 R0 切除是唯一被证实可带来二次长期无瘤生存（Second NED）的局部根治手段**；术后继续全身靶向/辅助巩固并每 3 个月复查薄层胸 CT |

---

## 5. 精准临床试验快照与粗筛入排匹配规则（6 项真实骨肉瘤试验 + 硬性排除红线）

### 5.1 六项代表性骨肉瘤临床试验快照（供 `TRIAL_SAMPLES` 与 SQLite `trial_snapshots` 对齐）

| 序号 | NCT 编号 | 中文标题与英文原题 | 适应症 (`conditions`) | 干预方案 (`interventions`) | 分期与类型 | 中国中心 | 核心入排标准与随访关注点 |
|---:|---|---|---|---|---|---|---|
| **1** | `NCT04690231` | **卡瑞利珠单抗联合阿帕替尼及新辅助 MAP 化疗治疗高危或新辅助反应不佳高级别骨肉瘤的多中心 II 期临床研究**<br>*A Multicenter Phase II Study of Camrelizumab Combined With Apatinib and MAP Chemotherapy in Patients With High-Risk or Poor-Responding High-Grade Osteosarcoma* | `High-Grade Osteosarcoma`、`Extremity Osteosarcoma`、`Poor Histologic Response (Huvos I/II)` | `Apatinib (VEGFR2 TKI)` + `Camrelizumab (Anti-PD-1)` + `MAP Chemotherapy` | `PHASE2` · `INTERVENTIONAL` | **中国多中心（北医人民骨肿瘤团队等）** (`hasChinaSite: true`) | **入组**：10–50 岁组织学确诊经典高级别四肢骨肉瘤（Enneking IIB/III 期）、新辅助化疗后 MRI/病理评估为不良反应（坏死率 `<90%` Huvos I/II 级）或高肿瘤负荷（高 ALP/LDH），ECOG 0–1，`LVEF ≥55%` |
| **2** | `NCT05691478` | **安罗替尼（Anlotinib）联合吉西他滨与多西他赛（GEMDOX）用于骨肉瘤术后病理坏死率 `<90%` 或寡肺转移围术期转化的前瞻性 II 期研究**<br>*Phase II Trial of Anlotinib Plus Gemcitabine and Docetaxel (GEMDOX) in Osteosarcoma With Poor Neoadjuvant Necrosis (<90%) or Resectable Pulmonary Metastases* | `Osteosarcoma`、`Osteosarcoma With Lung Metastases`、`Huvos Grade I/II Osteosarcoma` | `Anlotinib 12 mg d1-14` + `Gemcitabine + Docetaxel (GEMDOX) Q3W` ± `Pulmonary Metastasectomy` | `PHASE2` · `INTERVENTIONAL` | **中国多中心** (`hasChinaSite: true`) | **入组**：经标准 MAP 新辅助化疗及保肢手术后病理证实坏死率 `<90%`（Huvos I/II 级），或随访期出现可评估肺转移结节（目标促进肺结节缩小钙化并桥接胸腔镜 R0 楔形切除，追踪 2 年 EFS） |
| **3** | `NCT04661852` | **卡博替尼（Cabozantinib / XL184）联合一线 MAP 化疗及外科保肢手术治疗初诊高级别骨肉瘤儿童与青年患者的 COG 随机研究（AOST2032）**<br>*A Randomized Phase 2/3 Study of Cabozantinib in Combination With Cisplatin, Doxorubicin, and High-Dose Methotrexate (MAP) in Newly Diagnosed Osteosarcoma (COG AOST2032)* | `Newly Diagnosed High-Grade Osteosarcoma`、`Localized or Metastatic Osteosarcoma` | `MAP (HD-MTX 12g/m² + Doxorubicin + Cisplatin)` + `Cabozantinib` vs `MAP Alone` | `PHASE2` / `PHASE3` · `INTERVENTIONAL` | 国际儿童肿瘤协作组 (`hasChinaSite: false`) | **入组**：≤39 岁初诊高级别骨肉瘤（含局限期 Enneking IIA/IIB 及首诊转移 Stage III），要求肾功能 `eGFR ≥70 mL/min/1.73m²`、`LVEF ≥55%`、无未愈合病理骨折；注意保肢围术期需暂停卡博替尼防切口愈合延迟 |
| **4** | `NCT02389244` | **瑞戈非尼（Regorafenib）对比安慰剂治疗一线化疗失败的转移性或不可切除高级别骨肉瘤的随机双盲 II 期研究（REGOBONE / SARC024）**<br>*A Randomized, Double-Blind, Placebo-Controlled Phase II Study of Regorafenib in Patients With Metastatic Bone Sarcomas (Osteosarcoma Cohort - REGOBONE)* | `Metastatic Osteosarcoma`、`Relapsed or Refractory High-Grade Osteosarcoma` | `Regorafenib 160 mg QD (d1-21 Q28d)` vs `Placebo`（进展后允许交叉至瑞戈非尼组） | `PHASE2` · `INTERVENTIONAL` | 国际多中心 (`hasChinaSite: false`) | **入组**：≥10 岁经组织学确认的高级别骨肉瘤、既往接受过含顺铂+多柔比星+HD-MTX/异环磷酰胺方案后进展、至少 1 处 RECIST v1.1 可测量肺或骨病灶（`≥10 mm`） |
| **5** | `NCT05830123` | **靶向 B7-H3（CD276）抗体偶联药物 HS-20093（GSK5764227）治疗复发或难治性骨肉瘤及软组织肉瘤的开放标签 II 期临床研究（ARTEMIS-002）**<br>*A Phase 2, Open-Label, Multi-Center Study of HS-20093 (B7-H3 Directed ADC) in Patients With Relapsed or Refractory Osteosarcoma and Other Sarcomas (ARTEMIS-002)* | `Relapsed or Refractory Osteosarcoma`、`B7-H3 Positive Bone Sarcoma`、`Pulmonary Metastatic Osteosarcoma` | `HS-20093 (B7-H3 ADC) 8.0 or 12.0 mg/kg IV Q3W` | `PHASE2` · `INTERVENTIONAL` | **中国牵头多中心（北医人民谢璐/郭卫教授团队领衔）** (`hasChinaSite: true`) | **入组**：既往标准 MAP 及至少一线系统治疗后进展的晚期/肺转移骨肉瘤患者，肿瘤组织 B7-H3 表达评估，良好的骨髓造血（`ANC ≥1.5×10⁹/L`、`PLT ≥100×10⁹/L`）与肝肾心功能 |
| **6** | `NCT04539366` | **靶向 GD2 或 B7-H3 嵌合抗原受体 T 细胞（CAR-T）联合淋巴细胞清除治疗复发/肺转移儿童及青年骨肉瘤的 I/II 期临床试验**<br>*Phase I/II Study of GD2 / B7-H3 Specific CAR-T Cells in Pediatric and Young Adult Patients With Relapsed or Refractory Osteosarcoma* | `Pediatric and Young Adult Osteosarcoma`、`GD2+ or B7-H3+ Relapsed Osteosarcoma` | `Fludarabine + Cyclophosphamide` 清淋后回输 `GD2 / B7-H3 CAR-T Cells` | `PHASE1` / `PHASE2` · `INTERVENTIONAL` | 国际及国内细胞治疗中心 (`hasChinaSite: true`) | **入组**：4–35 岁复发难治或多次肺转移切除后复发的骨肉瘤患者，免疫组化证实 `GD2` 或 `B7-H3` 阳性，无活动性中枢神经转移，基线氧饱和度 `≥94%` 且 `ECHO_LVEF ≥55%` |

---

### 5.2 临床试验粗筛纯函数规范（`public/trial-match.js` & `prototypes/v0.1/trial-match.js`）

`@osteo-builder` 实现 `trial-match.js` 时，必须挂载到 `globalThis.TRIAL_MATCH`（并同时兼容 `globalThis.OsteoTrialMatch`），严格满足以下 **6 条硬性规则**（供 `test/trial-match.test.mjs` ESM `import '../public/trial-match.js'` 断言校验）：

1. **骨肉瘤（Osteosarcoma）疾病相关性正则（硬性条件 `hard: true`）**：
   ```js
   var RELEVANT = /osteosarcoma|osteogenic\s+sarcoma|bone\s+sarcoma|telangiectatic\s+osteosarcoma|parosteal\s+osteosarcoma|periosteal\s+osteosarcoma|chondroblastic\s+osteosarcoma|osteoblastic\s+osteosarcoma|huvos|enneking|mifamurtide|l[-\s]?mtp[-\s]?pe|hd[-\s]?mtx|high[-\s]?dose\s+methotrexate|map\s+chemotherapy|aost2032|regobone|artemis[-\s]?002|hs[-\s]?20093|b7[-\s]?h3|骨肉瘤|成骨肉瘤|毛细血管扩张型骨肉瘤|骨旁骨肉瘤|骨膜骨肉瘤/i
   ```
   若 `!facts.isOsteoSpecific && !RELEVANT.test(haystack)`，该硬性条目判 `state: '✕', hard: true`。
2. **受试人群红线（健康志愿者 / 预防性疫苗硬性排除 `hard: true`）**：
   - 当 `facts.healthyVolunteers === true`，或标题/适应症命中 `/healthy\s+(volunteer|participant|female|male|adult|child|subject|women|men)s?|健康(人群|志愿者|受试者)/i`，或命中预防性疫苗研究（`/vaccin|疫苗/i` 且含 `/immunogenicity|prophylactic|preventive|phase\s*1\s*healthy|免疫原性|预防性/i` 且不含 `/therapeutic|treatment of|osteosarcoma|bone\s+sarcoma|治疗性/i`）时：
   - 推入硬性失败项 `{ state: '✕', hard: true, label: '受试人群为骨肉瘤患者（非健康人群 / 预防性疫苗试验）', ... }`；
   - **`score()` 必须直接返回 `{ pct: 0, tier: '硬性条件不满足', ... }`**！
3. **研究类型（`prefs.type`）与地区偏好（`prefs.region === 'china'`）**：
   - 对照 `INTERVENTIONAL` / `OBSERVATIONAL` 与 `facts.hasChinaSite`（如 `NCT04690231`、`NCT05691478`、`NCT05830123`、`NCT04539366` 为 `hasChinaSite: true`）。
4. **骨肉瘤临床分期与治疗路径精准偏好（`prefs.subtype`）**：
   - `'osteo_map_neoadjuvant'`：关注初诊或围术期 MAP（HD-MTX + 多柔比星 + 顺铂）新辅助/辅助强化与米伐木肽（`map|hd[-\s]?mtx|methotrexate|doxorubicin|cisplatin|mifamurtide|aost2032|newly\s+diagnosed|neoadjuvant|新辅助|甲氨蝶呤|米伐木肽`）；
   - `'osteo_poor_huvos_tki'`：关注 Huvos I/II 级（坏死率 `<90%`）或抗血管生成 TKI（阿帕替尼/安罗替尼/瑞戈非尼/卡博替尼 + GEMDOX）（`huvos|necrosis|<90%|poor\s+respond|apatinib|anlotinib|regorafenib|cabozantinib|gemdox|regobone|坏死率|阿帕替尼|安罗替尼|瑞戈非尼|卡博替尼`）；
   - `'osteo_lung_met_salvage'`：关注肺转移结节围术期转化、胸腔镜楔形切除或复发难治骨肉瘤挽救（`lung\s+met|pulmonary\s+met|metastasectomy|relapsed|refractory|metastatic|肺转移|楔形切除|复发`）；
   - `'osteo_b7h3_gd2_adc_cart'`：关注靶向 B7-H3 ADC（HS-20093）或 GD2/B7-H3 CAR-T 免疫细胞疗法（`b7[-\s]?h3|hs[-\s]?20093|artemis|gd2|car[-\s]?t|adc|camrelizumab|pd[-\s]?1|抗体偶联`）。
5. **待确认项（`state: '?'`）与分母红线**：
   - 实时招募与具体器官功能（`ECHO_LVEF ≥55%`、`eGFR ≥70`、Huvos 坏死率病理报告）入排资格始终推入 `state: '?'`（不进已对照分母 `checked`，按 0 符合计）；
   - 若无硬性失败但已对照项 `checked < 2`，返回 `pct: null, tier: '需补充信息'`；
   - 登记状态文案统一附带 `（登记状态，未核实 · 快照 2026-11-27）`。
6. **`score` 双签名兼容**：
   - `score(itemListOrFacts, prefs)` 自动判断首参是否为 `Array`，同时支持 `TRIAL_MATCH.score(facts, prefs)` 与 `TRIAL_MATCH.score(TRIAL_MATCH.items(facts, prefs))`，统一返回 `{ items, pct, tier, ok, matched, m, checked, unknown, reason, note }`。

---

## 6. 双演示患者档案与推荐 SQLite 专属临床表结构（供 Builder 一键落地）

### 6.1 双演示患者档案全景设定

1. **档案 A：`profile-a` · 林浩宇（15 岁男性 · 模拟档案 A）**
   - **侧栏标签 (`tag` / `meta`)**：`15岁男性 · 左股骨远端经典成骨型骨肉瘤 Enneking IIB期 · 保肢术后 Huvos III级（95%坏死）· MAP+米伐木肽结疗`
   - **全景客观摘要 (`headline`)**：`左股骨远端干骺端经典高级别成骨细胞型骨肉瘤（Enneking Stage IIB / AJCC cT1N0M0 IIA，NGS 示体细胞 TP53 内含子 1 重排 + RB1 缺失，胚系 TP53 阴性排除 Li-Fraumeni），完成 2 大周期 EURAMOS-1 标准 MAP（HD-MTX 12 g/m² + 多柔比星 + 顺铂）新辅助化疗后施行左股骨远端广泛瘤段切除（R0）+ 组配式肿瘤型人工膝关节假体保肢重建；术后 42 块蜡块全剖面病理原话证实肿瘤坏死率 95%（Huvos Grade III 级，≥90% 良好病理反应 Good Responder）；术后顺利完成辅助 MAP 联合米伐木肽（Mifamurtide）巩固，48h/72h MTX 血药浓度均安全解救达标，LVEF 64%，双肺薄层 CT 持续 0 结节，左膝主动屈曲 ROM 恢复至 124°，MSTS 保肢功能评分达 28/30 分（优）。`
   - **随访锚点 (`anchorDate` / `anchorLabel`)**：`2026-03-10` · `左股骨远端骨肉瘤启动 MAP 新辅助与保肢全周期随访起点`
   - **看板 4 张快捷 3D 翻转卡 (`dashKeys`)**：`['TUMOR_NECROSIS_PCT', 'MTX_48H_CONC', 'MSTS_SCORE', 'HUVOS_GRADE']`（同时展示坏死率连续曲线、48h MTX 药代解救曲线、MSTS 保肢功能提升曲线与 Huvos 离散散点！）
   - **主诊医嘱原话 (`actionPlan`)**：`【骨与软组织肿瘤 MDT 医嘱原话】1）已完成全部 6 大周期 MAP 化疗，继续米伐木肽（2 mg/m² QW）巩固至满 36 周；2）结疗后前 2 年每 3 个月复查胸部 1mm 薄层平扫 CT（排查肺微转移）及左股骨全长正侧位 X 线 + 假体超声/去金属伪影 MRI；3）每 6 个月复查双下肢全长站立位 X 线监测双下肢不等长（目前 LLD 0.6 cm 无需干预）及超声心动图 LVEF + 纯音测听；4）严禁跑跳、篮球等高冲击剧烈运动以防假体柄松动，推荐游泳、平地骑行与股四头肌直腿抬高训练。`

2. **档案 B：`profile-b` · 陈星瑶（19 岁女性 · 模拟档案 B）**
   - **侧栏标签 (`tag` / `meta`)**：`19岁女性 · 右胫骨近端成软骨型骨肉瘤 · 术后 Huvos II级（74%坏死）· 右肺孤立转移经阿帕替尼+GEMDOX缩瘤后胸腔镜 R0 切除达二次 NED`
   - **全景客观摘要 (`headline`)**：`右胫骨近端高级别成软骨细胞型骨肉瘤（Enneking Stage IIB / AJCC cT2N0M0 IIB，初诊长径 84 mm，体细胞 TP53 R248Q 突变，胚系 TP53 阴性），新辅助 MAP 期间第 3 次 HD-MTX 曾现 48h 浓度 2.40 μmol/L 排泄延迟经高剂量亚叶酸钙（150 mg/m² Q6H）安全解救复常；2026 年 7 月行右胫骨近端广泛瘤段切除 + 肿瘤膝假体 + 髌韧带钛缆补片重建 + 腓肠肌内侧头肌瓣覆盖术（R0），全剖面大病理原话示肿瘤坏死率 74%（Huvos Grade II 级，<90% 不良病理反应 Poor Responder）；术后薄层胸 CT 检出右肺下叶背段 11.5 mm 单发成骨性转移结节，即刻转入阿帕替尼（500 mg QD）联合 GEMDOX 方案治疗 2 周期缩瘤至 6.2 mm（PR 且无新发），10 月成功施行胸腔镜（VATS）右肺下叶转移灶 R0 楔形切除，现双肺完全清零达成二次无瘤状态（Second NED），右膝假体 MSTS 评分 26/30 分，屈曲 ROM 116°。`
   - **随访锚点 (`anchorDate` / `anchorLabel`)**：`2026-03-15` · `右胫骨近端成软骨型骨肉瘤新辅助、保肢及肺转移转化切除随访起点`
   - **看板 4 张快捷 3D 翻转卡 (`dashKeys`)**：`['LUNG_NODULE_MM', 'SERUM_ALP', 'LIMB_FLEX_ROM', 'OTOTOX_GRADE']`
   - **主诊医嘱原话 (`actionPlan`)**：`【骨肿瘤科与胸外科联合 MDT 医嘱原话】1）右肺下叶孤立转移结节已行胸腔镜 R0 楔形切除（病理见 >85% 治疗后玻璃样坏死，切缘阴性），术后继续阿帕替尼 500 mg QD 口服维持治疗并监控血压、尿蛋白与手足皮肤反应；2）每 8–12 周严格复查胸部 1mm 薄层 CT 及血清 ALP/LDH；3）右胫骨近端假体髌韧带重建处愈合稳固（无伸膝迟滞），继续弹力带抗阻伸膝与平衡训练。`

### 6.2 推荐骨肉瘤专属 SQLite 业务表清单（替代前任模板专属表，严守 0 判读列）

供 `@osteo-builder` 在 `schema/0001_initial.sql`、`schema/schema.sql`、`schema/freeze-contract.md` 与 `lib/db.mjs` 中建模：
1. `osteo_pathology_staging`：原发骨解剖部位（`primary_bone_site`：左股骨远端/右胫骨近端/肱骨近端等）、WHO 组织学亚型原话（`histology_subtype_verbatim`：经典高级别成骨型/成软骨型/毛细血管扩张型/骨旁型等）、Enneking 与 AJCC 第 8 版分期原话（`staging_text_verbatim`）、`TP53`（含胚系 Li-Fraumeni 筛查）与 `RB1` 分子状态原话（`molecular_tp53_rb1_text`）、新辅助化疗后大标本全剖面 Huvos/Rosen 坏死率病理报告原话（`huvos_necrosis_verbatim`）。
2. `hdmtx_pk_rescue_logs`：大剂量甲氨蝶呤（HD-MTX 8–12 g/m²）药代血药浓度与亚叶酸钙解救日志（`infused_on`、`cycle_label`、`mtx_dose_g_m2`、`conc_24h_umol`、`conc_48h_umol`、`conc_72h_umol`、`urine_ph_val`、`leucovorin_rescue_verbatim`）。
3. `treatment_courses`：MAP 新辅助/辅助化疗、广泛瘤段切除+肿瘤假体保肢重建术、米伐木肽免疫巩固、阿帕替尼/安罗替尼+GEMDOX 靶向化疗及胸腔镜肺转移灶楔形切除术疗程记录。
4. `organ_toxicity_surveillance`：顺铂肾小管/血镁、高频听力 SIOP 分级与多柔比星心脏超声随访日志（`recorded_on`、`serum_creatinine_umol`、`egfr_val`、`serum_mg_mmol`、`echo_lvef_pct`、`ctni_ng_ml`、`siop_ototox_grade`、`mucositis_grade`、`toxicity_note_verbatim`）。
5. `limb_prosthesis_lung_logs`：保肢假体 MSTS 功能、关节活动度、双下肢不等长与胸部薄层 CT 肺结节随访记录（`assessed_on`、`msts_total_score`、`limb_flex_rom_deg`、`lld_cm`、`lung_nodule_max_mm`、`imaging_rehab_note_verbatim`）。
6. 标准家族公共表：`subjects`、`section_titles`、`metric_defs`、`metric_group_titles`、`lab_results`、`medications`、`visit_prep_items`、`feelings_logs`（`is_private` 默认为 `1`，经 `filterPublicRecords()` 三出口强制隔离）、`reports`、`raw_documents`、`care_teams`、`trial_snapshots`、`saved_trials`、`schema_migrations`。
