/**
 * 动作行的 `GO` 那一行输入 → `hop` 的 `bedNo`（纯函数，可单测）。
 *
 * 输入的是**显示床号**（1 起，见 `layout.ts` 的 `displayBedNoOf`），返回**内部床号**（显示值 − 1）。
 * 为什么在客户端先拦一道：服务端对越界只回静默类的 `3001`，而可点击的界面不能静默失败
 * （见 `docs/design/10-hall-runtime.md` §5.1）。
 */
export function parseJumpTarget(raw: string, bedCount: number): { bedNo: number } | { error: string } {
  const text = raw.trim();
  // 只认纯数字：`Number('')` / `Number('  ')` 是 0，`Number('1.5')` 是小数，都得挡在这里
  const display = Number(text);
  if (!/^\d+$/.test(text) || display < 1 || display > bedCount) return { error: `床号要在 1~${bedCount} 之间` };
  return { bedNo: display - 1 };
}

/** `GO` 门控行「躺下」的判定结果（纯函数，可单测）。 */
export type LieIntent =
  | { kind: 'lie'; bedNo: number }
  /** 正躺着的就是这张：服务端回**静默**的 `3004`，本地连一次上行都不发，也不弹提示（硬纪律 13） */
  | { kind: 'same-bed' }
  /** 我已有别的床：换床只能走显式模式，这里只给提示、不发上行（硬纪律 30 的同一理由） */
  | { kind: 'has-bed' }
  /** 床号不合法：文案复用 `hop` 那条，两处说同一句话 */
  | { kind: 'range'; error: string };

/**
 * `GO` 门控行「躺下」→ `lie` 的 `bedNo`。**只判三条**（`docs/ui/DESIGN.md` 的 `action-row` 行）。
 *
 * 与点床那条（`tapTargetFor` 的 `occupied` / `other-owned`）**刻意不同**：门控行是打出来的号，
 * 没有「点到谁」的歧义，占用与别人的床交给服务端的 `3002` / `3003`（都是可见文案），客户端不抢在它前面猜。
 * 这里只挡两件服务端挡不住、或不该由它挡的事：①已有别的床（服务端把它当换床，旧床归属当场释放）；
 * ②正躺着的这张（服务端静默 `3004`，本地不必为一次注定失败的动作用一次上行）。
 */
export function lieIntentOf(input: {
  raw: string;
  bedCount: number;
  /** 我有主的那张床（内部号，`me.ownedBedNo`）：它有值时输入别的床就是换床 */
  myBedNo?: number;
  /** 我正在床上（`me.state !== 'roaming'`） */
  inBed: boolean;
}): LieIntent {
  const target = parseJumpTarget(input.raw, input.bedCount);
  if ('error' in target) return { kind: 'range', error: target.error };
  if (input.inBed && input.myBedNo === target.bedNo) return { kind: 'same-bed' };
  if (input.myBedNo !== undefined && input.myBedNo !== target.bedNo) return { kind: 'has-bed' };
  return { kind: 'lie', bedNo: target.bedNo };
}