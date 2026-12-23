# 开发任务卡片清单（临时）

> 规则：按端到端垂直切片，一张卡必须能独立提交、独立验证、独立回滚；**完成后从本文件删除**（它不是历史记录）。
> 派活的硬约束、验收基线（`npm test` / `npm run typecheck` / `npm run lint:design`）与「一次只做一张卡」见 `../../AGENTS.md`「开发流程（本项目）」，发版顺序见 `build.md` §4.3。
> 契约与预算的唯一权威是 `config.md` 与 `../ui/DESIGN.md`：卡片里出现的参数名、数值、闸门都必须与它们逐字一致，不一致就改代码不改文档。

**派 subagent 一律带上这三条**：一条命令一步，**不要管道 / 重定向 / `&&` / 多行内联脚本**（输出工具自己会截断，不要 `tail` / `grep` 过滤）；只做卡片里写的事，别顺手改别的；工具不可用就如实写「未能验证」并退出，不要硬凑结论。

---

## 本轮

### T01 床头圣诞树装饰
- **目标**：齿轮 → 装饰 → 床头 多出「圣诞树」可选；选中后我拥有的床头显示圣诞树，躺下 / 睡着时亮组柔和闪烁，起身 / 漫游切灭帧且树不消失；与篝火、南瓜灯同块互斥，切回或无装饰时当场切换。
- **改动范围**：`src/client/decor.ts`、`src/client/world/views.ts`、`src/client/world/tests/atlas.test.ts`、`src/shared/layout.ts`（仅注释）、`tools/art/build-sprites.mjs`、`tools/art/masters/cat-all-sprites-atlas.json`、`tools/art/masters/christmas-tree-sheet.svg`、`tools/art/masters/christmas-tree-sheet.png`、`src/client/assets/sprites/atlas.png`、`src/client/assets/sprites/atlas.json`、`public/sprites/LICENSE-cat-fire.txt`（`npm run art` 产物）；不改服务端、协议、数据库与 `prefs.ts` 形状
- **依赖**：无
- **验收**：
  1. 执行 `npm run art` 后 `atlas.json` 含 `christmas-tree` 组（6 亮帧 + 1 灭帧，`6fps`、循环）且 7 帧共框、锚点 `{x:0.5,y:1}`、墨迹世界尺寸宽 ≤52 / 高 56–62；`npm test`、`npm run typecheck`、`npm run lint:design` 全绿
  2. 宿主 Android 模拟器：齿轮 → 装饰 → 床头 出现「圣诞树」；选中后床头立刻显示；躺下 / 睡着播亮组循环，起身 / 漫游切灭帧且树仍在；切回篝火 / 南瓜灯 / 无装饰 当场切换；刷新后选择保留；无额外上行请求
  3. 宿主 Android 模拟器：圣诞树向上溢出仍在上一行 56px 走道内、不压上一行床；齿轮装饰二级视图在 393×852 下高度不超浮层预算（≈720px）
- **回滚**：`git revert <sha>`；无数据迁移（`sc.decor` 形状未变，回滚后未知值 `christmas-tree` 由既有逐块白名单回默认）
- **参考**：`docs/design/80-reserve-decor.md` §2.5 / §4.4、`docs/ui/DESIGN.md` 的「构建期要产出的变体」与 `world-christmas-tree` 行、`docs/design/build.md` 的「美术素材」
