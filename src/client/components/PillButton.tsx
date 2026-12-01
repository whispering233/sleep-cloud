import type { ComponentPropsWithRef } from 'react';

type PillButtonProps = Omit<ComponentPropsWithRef<'button'>, 'type'> & {
  /** 44×44 方胶囊（只有图标 / 单字符）：加 `hud-icon` 修饰 */
  square?: boolean;
  /** 真开关的按下态；导航项不传，DOM 上就不会出现 `aria-pressed` */
  pressed?: boolean;
};

/**
 * 描边胶囊（`hud-action` 家族）的唯一 React 入口（`docs/ui/DESIGN.md` 的 `hud-action` 行）：
 * 固定 `type="button"` 与 `hud-action` 前缀，修饰类（`hud-icon` / `hud-bed` / `hud-menu-action` / …）
 * 由调用点用 `className` 透传。
 *
 * **不默认吞 `pointerdown`**：保焦点是调用点的选择（`docs/design/60-interaction-shell.md` §2），
 * popover 触发源与插槽内按钮的时序不一样。`pressed` 只给真开关，导航项不传——
 * 于是导航项 DOM 上根本不会出现 `aria-pressed`（`docs/ui/DESIGN.md` 的 `zoom-picker` / `weather-picker` 行）。
 */
export function PillButton({ square = false, pressed, className = '', children, ...rest }: PillButtonProps) {
  return (
    <button
      {...rest}
      type="button"
      aria-pressed={pressed}
      className={`hud-action${square ? ' hud-icon' : ''}${className ? ` ${className}` : ''}`}
    >
      {children}
    </button>
  );
}
