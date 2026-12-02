import { Fragment } from 'react';

import { keepFocus } from '../focus';
import { PillButton } from './PillButton';

/** 齿轮浮层二级里的一个候选。**选中态由调用方算好**——缩放的档位比较与装饰的每块单选不是同一种判据。 */
export interface OptionEntry {
  id: string;
  label: string;
  selected: boolean;
  onPick(): void;
}

/**
 * 一组候选。`title` 有值时才带上 `.decor-block` 那层（装饰按块分组，每组一个纯文字标题）；
 * 缩放与天气是平铺的一组，多包一层 div 会把 `.decor-block` 的 `gap` 带进来、观感就变了。
 */
export interface OptionGroup {
  key: string;
  title?: string;
  options: readonly OptionEntry[];
}

/**
 * 齿轮浮层二级视图的**唯一**列表原语（`docs/ui/DESIGN.md` 的 `zoom-picker` / `weather-picker` /
 * `decor-picker` 行）：竖排 44px 胶囊 + 选中态「实心 + `✓`」+ 一行「返回」。
 *
 * 三个二级此前各写一遍同一串三元与前缀（改一处选中态要改三处，漏一处的症状是"某页点完没有反馈"）。
 * 收成这里之后，调用点只提供**数据**：哪几组、谁选中、点了做什么；外观只在这里定义。
 */
export function OptionList({ groups, onBack }: { groups: readonly OptionGroup[]; onBack(): void }) {
  return (
    <div className="hud-menu-group">
      {groups.map((group) => {
        const options = group.options.map((option) => (
          <PillButton
            key={option.id}
            className={option.selected ? 'hud-menu-action menu-option-selected' : 'hud-menu-action'}
            pressed={option.selected}
            onPointerDown={keepFocus}
            onClick={option.onPick}
          >
            {option.selected ? `✓ ${option.label}` : option.label}
          </PillButton>
        ));
        if (group.title === undefined) return <Fragment key={group.key}>{options}</Fragment>;
        return (
          <div className="decor-block" key={group.key}>
            <p className="decor-block-title">{group.title}</p>
            {options}
          </div>
        );
      })}
      {/* 返回根：与上面每一项同一套外观（都是 44px 胶囊），不另造一种「次级按钮」 */}
      <PillButton className="hud-menu-action" onPointerDown={keepFocus} onClick={onBack}>
        返回
      </PillButton>
    </div>
  );
}
