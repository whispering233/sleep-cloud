# 开发任务卡片清单（临时）

> 规则：按端到端垂直切片，一张卡必须能独立提交、独立验证、独立回滚；**完成后从本文件删除**（它不是历史记录）。
> 派活的硬约束、验收基线（`npm test` / `npm run typecheck` / `npm run lint:design`）与「一次只做一张卡」见 `../../AGENTS.md`「开发流程（本项目）」，发版顺序见 `build.md` §4.3。
> 契约与预算的唯一权威是 `config.md` 与 `../ui/DESIGN.md`：卡片里出现的参数名、数值、闸门都必须与它们逐字一致，不一致就改代码不改文档。

**派 subagent 一律带上这三条**：一条命令一步，**不要管道 / 重定向 / `&&` / 多行内联脚本**（输出工具自己会截断，不要 `tail` / `grep` 过滤）；只做卡片里写的事，别顺手改别的；工具不可用就如实写「未能验证」并退出，不要硬凑结论。

---

## 本轮

> 执行顺序按编号：T04–T06 是纯结构（不改变渲染结果）；T07 只动 `app.css`。

### T08 `app.css` 的 4 类重复声明合并
- **目标**：`app.css` 里 4 类重复声明各收成一处（≈ −53 行），**渲染结果不变**：①`display:flex; align-items:center; gap:spacing.sm`（9 块）②label 档排版四件套 `font-family/size/line-height/tracking`（9 块 + 4 块缺 line-height 的变体）③1px `claimed` 描边 + `radius-md` 容器（7 块）④muted 小字三件套（4 块）。
- **改动范围**：`src/client/styles/app.css` 一个文件。**不碰**生成物（`tokens.css` / `tokens.json` / `frames.css`）、不碰 `DESIGN.md`。
- **依赖**：无
- **验收**：
  1. 393×852 与桌面两档逐屏复核：HUD、动作行、门控行、私聊行、连接条、输入行、插槽面板、齿轮浮层三页、入场层、求签页、游戏列表
  2. `npm run build` 产物 CSS 体积不增加；类级死代码仍为 0（审计脚本）
  3. `npm test` / `npm run typecheck` 干净
- **回滚**：`git revert <sha>`；无迁移
- **参考**：本次审计的重复清单（4 类的代表选择器与行号在 git log 的 B 类建卡 commit 里）

> **已核对、**不**删的两条**：`.chat-panel` 的 `border-block-end: 0` 与 `.emote-item` 的 `border: 0` **不是**死声明——前者压掉 `border` 简写刚设的下边框（面板接缝只画一条线），后者压掉 `.hud-action` 的 1px 描边（emoji 要无边框）。审计报告把它们当成 preflight 冗余是错的。

> **执行前提**：`node_modules` 与生成物 `src/client/styles/tokens.*` 必须存在；缺了先 `npm install`、`npm run tokens`（`typecheck` / `test` 依赖生成物）。
