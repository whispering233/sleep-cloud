import { useEffect } from 'react';
import type { RefObject } from 'react';

/**
 * 整屏页的 `Esc` 出口（入场层没有：它必须走表单提交）。
 *
 * 三个整屏页（说明 / 求签 / 游戏）各写一遍同一个 `window` 监听器——每处都要记得在清理里摘掉，
 * 漏一次就是"按 Esc 关了一个已经卸载的页面"。`onEscape` 必须是稳定引用（`useCallback`）：
 * 它在依赖里，内联箭头会每次渲染都重挂监听。
 */
export function useEscapeKey(onEscape: () => void): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') onEscape();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onEscape]);
}

/**
 * 整屏页的初始焦点。**必须带 `preventScroll`**：`.entry-overlay` 自己可滚（长公告 / 长签文），
 * 默认的聚焦会一次性把页面跳到最下面，读者从中间开始看（`docs/design/90-about-panel.md` §5）。
 *
 * `when` 为 `false` 时先不抓：求签页的出口要等摇签结束才出现，那时才有可聚焦的节点。
 */
export function useInitialFocus(
  ref: RefObject<HTMLElement | null>,
  options: { when?: boolean } = {},
): void {
  const when = options.when ?? true;
  useEffect(() => {
    if (!when) return;
    ref.current?.focus({ preventScroll: true });
  }, [ref, when]);
}
