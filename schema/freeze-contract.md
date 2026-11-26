# Schema 冻结契约（小骨肉宝 OsteoPal · 罕见病 #57）

- 冻结迁移文件：`schema/0001_initial.sql`
- 全量镜像文件：`schema/schema.sql`
- SHA-256：`8b90bb2cf81f96e80324684bdc81731a6e1404e275d1a4b2d8bec627995fcc10`
- 冻结日期：`2026-11-27`

## 不可变契约

1. `0001_initial.sql` 冻结后禁止原地修改，后续变更只能新增 `0002_*.sql` 增量迁移。
2. `schema/schema.sql` 必须与 `schema/0001_initial.sql` 保持逐字节一致。
3. 全库 23 张表严禁出现任何判读类、分期推算类、手术指征推算类、因果归属类或入选资格类列名；WHO 组织学亚型、Enneking/AJCC 分期、TP53/RB1 分子检测与保肢大标本 Huvos 坏死率仅原话照录。
4. 所有私密敏感表均带 `is_private` 字段（`feelings_logs` 缺省为 `1`），看板摘要 / 复诊导出 / AI 对话上下文三出口共享 `lib/privacy.mjs` 强制隔离。
