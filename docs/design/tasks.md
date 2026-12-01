# 开发任务卡片清单（临时）

> 规则：按端到端垂直切片，一张卡必须能独立提交、独立验证、独立回滚；**完成后从本文件删除**（它不是历史记录）。
> 派活的硬约束、验收基线（`npm test` / `npm run typecheck` / `npm run lint:design`）与「一次只做一张卡」见 `../../AGENTS.md`「开发流程（本项目）」，发版顺序见 `build.md` §4.3。
> 契约与预算的唯一权威是 `config.md` 与 `../ui/DESIGN.md`：卡片里出现的参数名、数值、闸门都必须与它们逐字一致，不一致就改代码不改文档。

**派 subagent 一律带上这三条**：一条命令一步，**不要管道 / 重定向 / `&&` / 多行内联脚本**（输出工具自己会截断，不要 `tail` / `grep` 过滤）；只做卡片里写的事，别顺手改别的；工具不可用就如实写「未能验证」并退出，不要硬凑结论。

---

## 本轮

> 三张卡的文件集合互不重叠（T01 `store.ts` + `ChatPanel.tsx` + 单测 / T02 `ReportForm.tsx` / T03 `ActionRow.tsx` + `bed-jump.ts` + `error-text.ts` + `world.ts` + 单测），技术上可并行；涉及 UI 的两条验收（T02、T03 的 393 宽与焦点）要派 `ui-verifier`，**一次只给它一条**。

### T01 私聊目标离开时的可见提示
- **目标**：我在打字态写私聊时对方离开，输入行上方出现「私聊对象已离开 · 这条会发给全厅」，并且**不**退场、**不**收键盘、草稿还在；发送 / 重新选人 / 取消选中 / 重连之后它消失。对象离开**不硬拦**发送（对象刚好下线是常见情形）。
- **改动范围**：`src/client/store.ts`（新增 `whisperTargetLeft` 标记与它的清除入口；`applyLeave` 只在「离开的人 === `selectedId` 且 `composer === 'typing'`」时置位；`selectPerson` / `clearSelection` / `applySnapshot` 清除）、`src/client/components/ChatPanel.tsx`（`PanelView` + `sameView` 各加一项；渲染时优先于 `chatHint` 且只在 `composer === 'typing'` 时显示；两条发送路径——表单与表情——共用一次清理）、`src/client/tests/store.test.ts`。不改协议、不改样式文件。
- **依赖**：无
- **验收**：
  1. `npm test` 全绿；新增用例覆盖「打字态离开 → 置位」「重新选人 / 发送 / 快照 → 清除」「非打字态离开 → 不置位」
  2. 两个标签页（两个身份）：A 选中 B → A 聚焦输入框打字 → B 关页；A 的输入行上方出现指定文案、键盘不收起、草稿还在；A 点发送后该条进全厅且文案消失
  3. `npm run typecheck` 干净
- **回滚**：`git revert <sha>`；无数据迁移、无协议改动
- **参考**：`docs/design/60-interaction-shell.md` §2、`docs/ui/DESIGN.md` 的 `chat-panel` 行

### T02 举报事由打开即聚焦
- **目标**：点「举报」之后事由框立刻拿到焦点、可以直接打字，表单不会在下一帧被焦点对账退场（与反馈表单同一条纪律）。
- **改动范围**：`src/client/components/ReportForm.tsx`；不动其它文件、不改文档（`60-interaction-shell.md` §2 已写明这条纪律）。
- **依赖**：无
- **验收**：
  1. `npm run typecheck` 与 `npm test` 干净（本仓 `.test.tsx` 为 0，这条不产生新单测）
  2. 宿主 Android 模拟器：选中某人 → 点「举报」→ 面板换到举报表单，事由框有焦点、键盘弹起，可直接输入；点「收起」能退出
  3. 回归：反馈与建议表单打开即聚焦、且不会自己退场
- **回滚**：`git revert <sha>`；无数据迁移
- **参考**：`docs/design/60-interaction-shell.md` §2（焦点对账 / commit 后重聚焦）

### T03 GO 门控行的「躺下」
- **目标**：不点画布也能躺下——`GO` 里输入床号后按「躺下」直接发 `lie`（服务端本来就走过去再躺）。本地**只判三条**：范围越界给范围提示、正躺着的就是这张**静默不发**、我已有别的床只给「已经有一张床 · 换床在设置里」不发；占用与别人的床**不本地预判**，交给服务端 `3002` / `3003`（都是可见文案）。
- **改动范围**：`src/client/components/ActionRow.tsx`（门控行第 4 格；只有「躺下」发出去的那条分支才 `closeGate()` + `exitComposer()`；快照未到、`me` 未到时按 `jump()` 的写法直接返回）、`src/client/bed-jump.ts`（新增纯函数，复用 `parseJumpTarget`）、`src/client/error-text.ts`（新增 `BED_SWITCH_HINT` 常量）、`src/client/world/world.ts`（只把字面量换成该常量）、对应的 `src/client/tests/*.test.ts`。不改协议、不改 `hall`、不改样式。
- **依赖**：无
- **验收**：
  1. `npm test` 全绿；新增用例覆盖 范围越界 / 正躺着这张 / 已有别的床 / 正常躺下 四条
  2. 宿主 Android 模拟器：393×852 下门控行四格单行不换行、三颗胶囊都 ≥44px；键盘操作 `GO` → 输入床号 → Tab 到「躺下」→ 回车，小人走到床脚并躺下；360 宽不溢出
  3. 已有床 + 输入别人的床号 + 「躺下」→ 只出现「已经有一张床 · 换床在设置里」，WS 帧里没有 `lie`
- **回滚**：`git revert <sha>`；无数据迁移、无协议改动
- **参考**：`docs/ui/DESIGN.md` 的 `action-row` 行、`docs/design/60-interaction-shell.md` §2 与 §6 的 I14

> **执行前提**：`node_modules` 与生成物 `src/client/styles/tokens.*` 必须存在；缺了先 `npm install`、`npm run tokens`（`typecheck` / `test` 依赖生成物）。
