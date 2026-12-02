import { setState } from '../store';
import type { ClientState, Notice } from '../store';
import { useStoreSlice } from '../use-store-slice';

/** 提示条只认 `notice`，且**按 id 比**：同一段文案再弹一次是新提示（`key` 换了动画才重播）。 */
const selectNotice = (state: ClientState): Notice | undefined => state.notice;
const sameNotice = (a: Notice | undefined, b: Notice | undefined): boolean => a?.id === b?.id;

/**
 * 可恢复错误的提示条（`docs/ui/DESIGN.md` 的 `toast-recoverable`）。
 *
 * 只显示 `notice`：文案层已经筛过静默类错误，这里不再判码。
 * **自清靠 CSS 动画的 `animationend`，不挂 `setTimeout`**——内存定时器会让页面无法休眠（见 `AGENTS.md` 硬纪律 6）。
 */
export function Toast() {
  const notice = useStoreSlice(selectNotice, sameNotice);

  return (
    // 空壳常驻：`role="status"` 的节点与文本同一帧插入时，部分读屏器不会播报（与 ChatPanel 的常驻 aria-live 一致）
    <div className="toast-host" role="status" aria-live="polite">
      {notice ? (
        <p
          // key 换了就重新挂载：新提示的动画从头播（也就是靠它把 id 用起来）
          key={notice.id}
          className="toast-recoverable"
          onAnimationEnd={() => setState({ notice: undefined })}
        >
          {notice.text}
        </p>
      ) : null}
    </div>
  );
}