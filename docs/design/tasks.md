# 开发任务卡片清单（临时）

> 规则：按端到端垂直切片，一张卡必须能独立提交、独立验证、独立回滚；**完成后从本文件删除**（它不是历史记录）。
> 派活的硬约束、验收基线（`npm test` / `npm run typecheck` / `npm run lint:design`）与「一次只做一张卡」见 `../../AGENTS.md`「开发流程（本项目）」，发版顺序见 `build.md` §4.3。
> 契约与预算的唯一权威是 `config.md` 与 `../ui/DESIGN.md`：卡片里出现的参数名、数值、闸门都必须与它们逐字一致，不一致就改代码不改文档。

**派 subagent 一律带上这三条**：一条命令一步，**不要管道 / 重定向 / `&&` / 多行内联脚本**（输出工具自己会截断，不要 `tail` / `grep` 过滤）；只做卡片里写的事，别顺手改别的；工具不可用就如实写「未能验证」并退出，不要硬凑结论。

---

## 本轮

> **执行前提**：当前工作树没有 `node_modules`；先 `npm install`，再 `npm run tokens`（`typecheck` / `test` 依赖生成物）。

### T01 求签页未求签时的可见出口
- **目标**：当天还没求签时打开求签页，首屏就有一条可见出口；点它回大厅且不消耗当天那次抽签。`shaking` 期间不显示出口，`revealed` 保持实心主按钮。
- **改动范围**：`src/client/components/LotOverlay.tsx`、`src/client/styles/app.css`（只改 `lot-overlay` 那条注释）、`CHANGELOG.md`；`docs/design/110-lot.md` 与 `docs/ui/DESIGN.md` 已在本轮文档提交中改好。不改状态机、`lots.ts`、协议。
- **依赖**：无
- **验收**：
  1. 393×852、当天未求：首屏同时看到实心「求签」与 44px 描边胶囊「收起来」；点「收起来」回大厅，`sc.lot` 没有写入今天日期。
  2. 点「求签」后的 1.2 s 内看不到「收起来」；动画结束或点任意处进入 `revealed` 后，出口是实心主按钮。
  3. `Esc` 在 `idle` / `shaking` / `revealed` 三态都能关页；`idle` 打开时不抢焦点（保持现状），`revealed` 仍把焦点给主按钮。
- **回滚**：`git revert <sha>`；无数据迁移
- **参考**：`docs/design/110-lot.md` §1/§2/§10、`docs/ui/DESIGN.md` 的 `lot-panel` 行

### T02 非空闲态按钮保焦点与显式退场
- **目标**：打字 / 举报 / 反馈态下点动作按钮，动作生效且面板不在手指底下换位；导航、跳床、起身、睡觉之后回到空闲态，取消私聊与取消换床保持原态。
- **改动范围**：`src/client/focus.ts`（导出 `keepFocus`）、`src/client/components/ActionRow.tsx`、`src/client/components/ChatPanel.tsx`、`src/client/components/TypeTextPanel.tsx`（删本地 helper 改引）、`CHANGELOG.md`。不改 CSS、不改 `composer` 状态机。
- **依赖**：无
- **验收**：
  1. 在 `typing` 态逐颗点 8 处：床号、`GO` 开、`GO` 确定、`GO` 取消、起身、睡了、私聊 `×`、取消换床。每次动作都生效；整次手势里面板不换位。
  2. 床号、`GO` 确定、`GO` 取消、起身、睡了这五处结束后 `data-composer="idle"` 且面板回底部；`GO` 开、`×`、取消换床这三处仍是 `typing`。
  3. `npm test` 与 `npm run typecheck` 全绿；`TypeTextPanel.tsx` 不再有本地 `keepFocus` 定义。
- **回滚**：`git revert <sha>`；无数据迁移
- **参考**：`docs/design/60-interaction-shell.md` §2 / I14 / §10.8、`AGENTS.md` 硬纪律 35

### T03 描边胶囊的单一实现
- **目标**：描边胶囊只有一条 CSS 基底与一个 React 入口；20 处胶囊的宽高、描边、圆角、焦点环不变；齿轮与礼物两个浮层的锚点定位不变。
- **改动范围**：`src/client/styles/app.css`、新增 `src/client/components/PillButton.tsx`、`src/client/components/{ActionRow,ChatPanel,ConnectionBanner,QuickPhrases,GamesOverlay,TypeTextPanel}.tsx`、`docs/ui/DESIGN.md`（`emote-panel` 行措辞）。`.hud-settings-button` 保留为 `anchor-name` 载体；`.action-primary` 与 `.emote-item` 不进本族。不改行为、不改几何数值。
- **依赖**：T02
- **验收**：
  1. `.emote-toggle` / `.conn-banner-retry` / `.whisper-target-report` / `.whisper-target-clear` / `.hud-settings-button` 的规则里不再重复 `font-family` / `font-size` / `line-height` / `border` / `border-radius` 五项，只留各自差异（墨色、宽度、锚点、字号、间距）。
  2. 393 / 360 / 320 三档逐颗目视：`GO`、收起、床号、礼物、齿轮、菜单 11 项、托盘 4 项、快捷用语、游戏列表、随机阅读、举报、`×`、连接重试、`emoji` 切换——宽高、描边、圆角、焦点环与改前一致（允许 ≤1px 的 letter-spacing 变化）；床号胶囊仍横排。
  3. 齿轮浮层与礼物托盘仍锚在动作行右端；没有 anchor 支持时的固定位置兜底不变。
  4. `npm test` / `npm run typecheck` 全绿。
- **回滚**：`git revert <sha>`；无数据迁移
- **参考**：`docs/ui/DESIGN.md` 的 `hud-action` / `action-row` / `gift-tray` / `hud-menu` 行、`docs/design/60-interaction-shell.md` §4

### T04 三颗「取消」并入描边胶囊
- **目标**：`GO` 行、换床提示行、反馈表单里的「取消」都是 44px 描边胶囊，与同屏其它可点控件同一套外观；`gate-cancel` / `feedback-cancel` 不再存在。
- **改动范围**：`src/client/components/ActionRow.tsx`、`src/client/components/FeedbackForm.tsx`、`src/client/styles/app.css`（删两个类与焦点名单项）、`docs/ui/DESIGN.md`（`action-row` / `bed-switch-mode` 行若需微调）、`CHANGELOG.md`。不改交互语义。
- **依赖**：T03
- **验收**：
  1. 393 / 360 / 320 三档：`GO` 行（输入框 + 确定 + 取消）与换床提示行（提示 + 取消）单行、无横向滚动；反馈表单的「取消 / 发送反馈」同排右对齐。
  2. 三颗都有 1px `claimed` 描边、`radius-full`、44px 触摸目标；Tab 到它们时焦点环可见。
  3. 点击分别生效：`GO` 取消收起门控行、换床取消退出模式、反馈取消退场。
  4. `grep -rn "gate-cancel\|feedback-cancel" src` 零命中。
- **回滚**：`git revert <sha>`；无数据迁移
- **参考**：`docs/ui/DESIGN.md` 的 `action-row` / `bed-switch-mode` 行、`docs/design/50-slot-panel.md` §4/§11、`docs/design/130-feedback.md` §2/§3/§10、`AGENTS.md` 硬纪律 26

### T05 令牌与冗余收尾
- **目标**：`reading` 行高只有一个令牌来源；焦点名单不再漏项；三条空操作声明删除；DESIGN 组件 YAML 与实现一致；`PrimaryAction` 覆盖三处裸类名。
- **改动范围**：`src/client/styles/app.css`（含 `@theme` 与 `app.css` 里那条「tokens.css 没导出 line-height」的过时注释）、`docs/ui/DESIGN.md`、`src/client/components/ActionRow.tsx`、`src/client/components/ChatPanel.tsx`。不改视觉（字重、色值、间距都不动）。
- **依赖**：T04
- **验收**：
  1. `@theme` 有 `--text-reading--line-height: 1.7`；`.type-text-body` 的 `line-height` 与段间距、`.lot-poem` / `.lot-reading` 全部吃它（段间距用 `calc(var(--text-reading--line-height) * 1em)`）；除 `@theme` 那一行外，`app.css` 的代码里不再有 `1.7` / `1.7em` 字面值（相关注释同步去掉「行高写死 1.7」）。
  2. `hud-menu-version` 的 `white-space`、`quick-phrase` 的 `width`、`emote-item` 的 `border-radius` 三条删除后，视觉不变（逐屏比对）。
  3. `npm run tokens` 后 `npm run lint:design` 0 error / 0 warning；`npm test` / `npm run typecheck` 全绿。
  4. `grep -rn 'className="action-primary"' src/client/components` 零命中（全部走 `PrimaryAction`）。
- **回滚**：`git revert <sha>`；无数据迁移
- **参考**：`docs/ui/DESIGN.md` 的 Components 总则与 Typography、`docs/design/build.md` 的设计令牌段

---

## 暂不做

- **游戏代码搬 `public/`**：游戏 chunk 已在 `/assets/` 下、缓存策略相同；途中的另一个动机（加游戏不用碰 TS）已由「文件夹即注册」解决。今天没有需求方。
- `/audio/*` 搬进构建：已 immutable，搬过去缓存收益为零，只换来「删掉人工 `vN` 纪律」——理由与触发条件见 `backlog.md`。
