# 开发任务卡片清单（临时）

> 规则：按端到端垂直切片，一张卡必须能独立提交、独立验证、独立回滚；**完成后从本文件删除**（它不是历史记录）。
> 派活的硬约束、验收基线（`npm test` / `npm run typecheck` / `npm run lint:design`）与「一次只做一张卡」见 `../../AGENTS.md`「开发流程（本项目）」，发版顺序见 `build.md` §4.3。
> 契约与预算的唯一权威是 `config.md` 与 `../ui/DESIGN.md`：卡片里出现的参数名、数值、闸门都必须与它们逐字一致，不一致就改代码不改文档。

**派 subagent 一律带上这三条**：一条命令一步，**不要管道 / 重定向 / `&&` / 多行内联脚本**（输出工具自己会截断，不要 `tail` / `grep` 过滤）；只做卡片里写的事，别顺手改别的；工具不可用就如实写「未能验证」并退出，不要硬凑结论。

---

## 本轮

> 执行顺序按编号：先"说错了"（T01）、再"写重了"（T02、T03）、最后才是纯结构（T04–T07）。前四张零行为变化；T05/T06 会动 React 组件的内部结构（不改变渲染结果），T07 只动 `app.css`。

### T04 抽取 `OptionList`：齿轮浮层三个二级
- **目标**：齿轮浮层的缩放 / 装饰 / 天气三个二级视图不再各写一遍"选中三元 + `✓` 前缀 + 返回胶囊"，改为同一个列表原语；外观与交互逐像素不变。**同一个文件里**三处 `x !== undefined ? … : null` 的否定式三元翻成守卫式（行为不变），两处嵌套三元随列表原语一起消失——`ActionRow` 是目前唯一被默认 lint 规则挡住的文件，本卡让它清零。
- **改动范围**：`src/client/components/ActionRow.tsx`（新增内部组件或新文件 `OptionList.tsx`）、如有必要同步 `docs/ui/DESIGN.md` 的 `zoom-picker` / `gift-tray` 行（只补一句"三个二级共用同一个列表原语"，不改规格）。不改状态、不发上行。
- **依赖**：无
- **验收**：
  1. `npm test` / `npm run typecheck` 干净（`.test.tsx` 为 0，本卡不产生新单测）
  2. 真实页面：齿轮 → 缩放（5 档 + 返回）、装饰（两块标题 + 候选 + 返回）、天气（3 项 + 返回）三页逐项点一遍，选中态仍是"实心 + ✓"，点完不关浮层，返回回 root
  3. `git diff --stat` 显示 `ActionRow.tsx` 净减 ≥ 40 行
  4. 该文件不再出现 `noNegationElse` / `noNestedTernary` 两类提示（`lens` 对 `ActionRow.tsx` 零 blocking）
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
