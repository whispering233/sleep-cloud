# 开发任务卡片清单（临时）

> 规则：按端到端垂直切片，一张卡必须能独立提交、独立验证、独立回滚；**完成后从本文件删除**（它不是历史记录）。
> 派活的硬约束、验收基线（`npm test` / `npm run typecheck` / `npm run lint:design`）与「一次只做一张卡」见 `../../AGENTS.md`「开发流程（本项目）」，发版顺序见 `build.md` §4.3。
> 契约与预算的唯一权威是 `config.md` 与 `../ui/DESIGN.md`：卡片里出现的参数名、数值、闸门都必须与它们逐字一致，不一致就改代码不改文档。

**派 subagent 一律带上这三条**：一条命令一步，**不要管道 / 重定向 / `&&` / 多行内联脚本**（输出工具自己会截断，不要 `tail` / `grep` 过滤）；只做卡片里写的事，别顺手改别的；工具不可用就如实写「未能验证」并退出，不要硬凑结论。

---

## 本轮

> 执行顺序按编号：先"说错了"（T01）、再"写重了"（T02、T03）、最后才是纯结构（T04–T07）。前四张零行为变化；T05/T06 会动 React 组件的内部结构（不改变渲染结果），T07 只动 `app.css`。

### T01 注释与文档口径：把说反的、指错的改回来
- **目标**：代码注释与设计文档不再自相矛盾——①固定档位表里真正低于 `ZOOM_TEXT_MIN` 的是 `全厅`（0.175），不是 0.5；②每日唤醒是"归属释放 + 缩级评估 + 留存清理"三件事，不是两件；③章节号指向真的章节；④提到文件名的注释指对文件。
- **改动范围**：`src/shared/constants.ts`（`ZOOM_TIERS` 注释）、`AGENTS.md` 硬纪律 19 的同一处矛盾说法、`src/hall/daily.ts`、`docs/design/config.md` 的 `DAILY_WAKE_UTC_HOUR` 行、`docs/design/10-hall-runtime.md` §7 与 `### 10.1 举报` 的编号及引用它的 4 处（同文件 §11、`src/hall/hall.ts`、`docs/api/20-api-ws.md`、`docs/db/schema.md`）、`src/hall/rate-limit.ts`、`src/hall/chat.ts`、`src/shared/content-filter.ts` 的章节号、`src/client/bubble-fit.ts`（两处：`truncateToLines` 在 `world/rules.ts`；几何常量并非"只改一处"）、`docs/ui/DESIGN.md` 的 `chat-bubble` 行（`CHAT_BUBBLE_MAX_PX` 在 `bubble-fit.ts`）、`src/shared/log.ts`（两处 `shortcut:` 的"再引入定时器"与硬纪律 5–7 冲突）、`src/hall/hall.ts` 的重复 `/**`、`src/client/world/world.ts` 的 `*/function` 少换行。**不动任何行为**。
- **依赖**：无
- **验收**：
  1. `npm test` 与 `npm run typecheck` 与改动前一致（全绿；本卡不加测试）
  2. `grep -rn "§10.1"` 零命中；`grep -rn "两件事" docs/design/{10-hall-runtime,config}.md` 零命中；`grep -n "最小一档 0.5" src/shared/constants.ts` 零命中
  3. `npm run lint:design` 仍是 0 error / 0 warning（本卡改了 `DESIGN.md`）
- **回滚**：`git revert <sha>`；纯文档与注释
- **参考**：`docs/design/10-hall-runtime.md` §7 / §11.1、`docs/design/70-privacy-risk.md` §7（六个清理动作的真实出处）

### T02 常量：一天与一分钟
- **目标**：`DAY_MS` / `MINUTE_MS` 各只有一个来源——"一天"不再有 10 份（含 `MS_PER_DAY` 与 `DAY_MS` 两个同义异名），"一分钟"不再有 3 份。
- **改动范围**：`src/shared/constants.ts`（新增两个常量）、`src/hall/daily.ts`、`src/hall/feedback.ts`、`src/shared/log.ts`、`src/client/error-text.ts`、`src/worker/admin.ts` 里对应的字面量/局部常量。**同值不同义不合并**（`CHAT_MAX_LEN = 200` 与 `CHAT_BUBBLE_MAX_PX = 200`、`prefs.ts` 的两个 32 都保持原样）。不改协议、不改任何数值。
- **依赖**：无
- **验收**：
  1. `npm test` 全绿；`src/shared/tests/constants.test.ts` 的文档比对仍然绿
  2. `grep -rn "24 \* 60 \* 60 \* 1000" src | grep -v constants.ts` 零命中；`grep -rn "MS_PER_DAY\|DAY_MS" src` 只剩 `constants.ts` 的定义与引用
  3. `npm run typecheck` 干净
- **回滚**：`git revert <sha>`；数值不变，无迁移
- **参考**：`docs/design/config.md` §2

### T03 服务端三处同判定收口
- **目标**：三处"同一判定写了两三份、且已经漂了"的地方各只剩一份实现，服务端行为一字不变：①`checkLie` 的 8 字段入参（`handleIntent` 的 `lie` 分支 vs `lieDown`，前者带 `Number.isInteger` 守卫、后者没有）；②`bed-store` 里的归属过期谓词（6 份 SQL 片段）；③宽限到期时刻 `lastSeenAt + GRACE_MS`（`hall.ts` 4 处 + `grace.ts` 1 处）。
- **改动范围**：`src/hall/hall.ts`、`src/hall/bed-store.ts`、`src/hall/grace.ts`。不改协议、不碰错误码、不碰 SQL 语义（`countOwnedBeds` 少一个 `IS NOT NULL` 也要原样保留等价性）。
- **依赖**：无
- **验收**：
  1. `npm test` 全绿（重点看 `bed-store` / `bed-hop` / `bed-switch` / `movement` / `grace` / `resume` / `snapshot` / `daily` / `storage-migration` 九个文件）
  2. `src/hall/bed-store.ts` 里“归属是否过期”的 SQL 片段只剩**一处定义**（一个常量/片段函数，各查询拼接它）；`src/hall` 里 `lastSeenAt + GRACE_MS` 的加法点从 5 降到 1（`grace.ts` 的 `graceDeadlineOf`）
  3. `npm run typecheck` 干净
- **回滚**：`git revert <sha>`；无迁移
- **参考**：`docs/design/10-hall-runtime.md` §4.4 / §6、`docs/db/schema.md` 的归属过期说明

### T04 抽取 `OptionList`：齿轮浮层三个二级
- **目标**：齿轮浮层的缩放 / 装饰 / 天气三个二级视图不再各写一遍"选中三元 + `✓` 前缀 + 返回胶囊"，改为同一个列表原语；外观与交互逐像素不变。
- **改动范围**：`src/client/components/ActionRow.tsx`（新增内部组件或新文件 `OptionList.tsx`）、如有必要同步 `docs/ui/DESIGN.md` 的 `zoom-picker` / `gift-tray` 行（只补一句"三个二级共用同一个列表原语"，不改规格）。不改状态、不发上行。
- **依赖**：无
- **验收**：
  1. `npm test` / `npm run typecheck` 干净（`.test.tsx` 为 0，本卡不产生新单测）
  2. 真实页面：齿轮 → 缩放（5 档 + 返回）、装饰（两块标题 + 候选 + 返回）、天气（3 项 + 返回）三页逐项点一遍，选中态仍是"实心 + ✓"，点完不关浮层，返回回 root
  3. `git diff --stat` 显示 `ActionRow.tsx` 净减 ≥ 40 行
- **回滚**：`git revert <sha>`；无迁移
- **参考**：`docs/ui/DESIGN.md` 的 `zoom-picker` 行

### T05 抽取 `useStoreSlice(select, equal)`
- **目标**：6 个组件里手写的"`useState(() => viewOf(getState()))` + `subscribe` + 同值不换"收成一个 hook，`decor` / `readProgress` 这类"按引用比"的隐式契约变成有名字的参数。
- **改动范围**：新增一个 hook 模块（`src/client/use-store-slice.ts`）、`App.tsx`、`components/{Hud,Toast,ConnectionBanner,ChatPanel}.tsx`、`hud-view.ts`（如需要）。不改任何组件渲染结果。
- **依赖**：无
- **验收**：
  1. `npm test` 全绿（`hud.test.ts` / `store.test.ts` / `chat` 相关用例不许红）
  2. 真实页面：HUD 的在线/空床/延迟/缩放随消息刷新；提示条出现与消失；连接条在断网时出现；聊天面板的私聊行与弱提示随状态变化
  3. `npm run typecheck` 干净
- **回滚**：`git revert <sha>`；无迁移
- **参考**：`docs/design/60-interaction-shell.md` §2（状态住 store、DOM 焦点只是入口）

### T06 抽取 `FullScreenPage` + `useInitialFocus`
- **目标**：四个整屏页（入场 / 说明 / 求签 / 游戏）共用一套"整屏壳 + `Esc` 退场 + 初始聚焦"的纪律；`Esc` 清单器与 `focus({preventScroll})` 各只剩一处。
- **改动范围**：新增 `src/client/components/FullScreenPage.tsx`（或同目录模块）、`components/{EntryOverlay,AboutOverlay,LotOverlay,GamesOverlay}.tsx`、必要时补充 `src/client/tests/covered.test.ts` 的整屏页清单。**不许改各页的内容与焦点时机**（求签要等摇签结束才聚焦）。
- **依赖**：无
- **验收**：
  1. `npm test` 全绿（尤其 `covered.test.ts`：新增整屏页必须同步 `coversWorld`）
  2. 真实页面：四页各自能进、能退（`Esc` / 页内出口各试一次），进页时世界停帧、退页后恢复；求签页的聚焦仍只在出签之后
  3. `npm run typecheck` 干净
- **回滚**：`git revert <sha>`；无迁移
- **参考**：`docs/design/60-interaction-shell.md` §5.2、`docs/design/140-games-page.md` §2

### T07 CSS 合并与死声明
- **目标**：`app.css` 里 4 类重复声明各收成一处（≈ −53 行），并删掉 7 处永不生效的声明；**渲染结果不变**。
- **改动范围**：`src/client/styles/app.css` 一个文件。**不碰** `tokens.css` / `tokens.json` / `frames.css`（生成物）、不碰 `DESIGN.md`（本卡没有设计变更）。
- **依赖**：无
- **验收**：
  1. 393×852 与桌面两档下逐屏复核：HUD、动作行、门控行、私聊行、连接条、输入行、插槽面板、齿轮浮层（三页）、入场层、求签页、游戏列表
  2. `npm run build` 产物 CSS 体积不增加；`node` 侧的类名/选择器对照表（本次审计用的脚本）仍报"类级死代码 = 0"
  3. `npm test` / `npm run typecheck` 干净
- **回滚**：`git revert <sha>`；无迁移
- **参考**：`docs/ui/DESIGN.md`（各组件行的规格）

> **执行前提**：`node_modules` 与生成物 `src/client/styles/tokens.*` 必须存在；缺了先 `npm install`、`npm run tokens`（`typecheck` / `test` 依赖生成物）。
