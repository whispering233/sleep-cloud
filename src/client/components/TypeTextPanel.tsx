import { useLayoutEffect, useState } from 'react';

import { keepFocus } from '../focus';
import type { ReadProgress } from '../prefs';
import { drawReadItem, ensureReadItem, replayRead } from '../store';
import { paragraphsOf, poolSize, TYPE_TEXT_CATEGORIES } from '../type-texts';
import type { TypeTextCategory, TypeTextItem } from '../type-texts';
import { PillButton } from './PillButton';

/**
 * 插槽面板的第二个内容：类型文本（`docs/design/50-slot-panel.md` §附）。
 *
 * - 正文在编译期就在包里（`TYPE_TEXT_CATEGORIES`），所以**没有加载态、没有错误态**；
 * - 打开时**有当前条就原样显示**（收起 / 刷新回来还是它），没有才抽一条；
 * - 正文顶对齐、自己滚；按钮钉在右下角，抽干后同一位置换成「再看一遍」；
 * - 没有标签行：分类名只作这一块的 `aria-label`。
 */
export function TypeTextPanel({ progress }: { progress: ReadProgress }) {
  const category: TypeTextCategory | undefined = TYPE_TEXT_CATEGORIES[0];
  const [current, setCurrent] = useState<TypeTextItem | null>(null);

  // 打开面板时确保有一个当前条。`ensureReadItem` 有副作用（没有当前条时抽一条并写 store），
  // 所以只能在这里跑一次——挪到渲染期就是渲染中写状态。用 `useLayoutEffect` 而不是
  // `useEffect`（后者在绘制之后）：正文编译期就在包里，没理由先空一帧再填上。
  useLayoutEffect(() => {
    if (category === undefined) return;
    setCurrent(ensureReadItem(category.id, category.items));
  }, [category]);

  const currentId = category === undefined ? undefined : progress.current[category.id];
  // 抽干 = 池里一条不剩（当前条多数时候已在 `seen` 里，池自然不含它）
  const canDraw =
    category !== undefined && poolSize(category.items, progress.seen[category.id] ?? [], currentId) > 0;
  const draw = (): void => {
    if (!category) return;
    const next = canDraw ? drawReadItem(category.id, category.items) : replayRead(category.id, category.items);
    if (next) setCurrent(next);
  };

  /** 动作区（互斥）：有分类才能抽；池空时同一位置换成「再看一遍」。用 if 链而不是嵌套三元：
      后者每加一个条件就多一层缩进（`docs/design/50-slot-panel.md` §附） */
  const actions = (() => {
    if (category === undefined) return null;
    if (canDraw) {
      return (
        <PillButton square aria-label="随机一条" onPointerDown={keepFocus} onClick={draw}>
          <svg
            className="hud-icon-glyph"
            viewBox="0 0 20 20"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <path d="M16 10a6 6 0 1 1-2.2-4.65" />
            <path d="M14.1 2.2l.3 3.3-3.3.3" />
          </svg>
        </PillButton>
      );
    }
    return (
      <PillButton onPointerDown={keepFocus} onClick={draw}>
        再看一遍
      </PillButton>
    );
  })();

  return (
    <fieldset className="type-text" aria-label={category?.label ?? '类型文本'}>
      <div className="type-text-body">
        {current
          ? paragraphsOf(current.text).map((paragraph, index) => <p key={index}>{paragraph}</p>)
          : null}
      </div>
      <div className="type-text-actions">{actions}</div>
    </fieldset>
  );
}
