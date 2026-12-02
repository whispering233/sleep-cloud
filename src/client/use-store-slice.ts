import { useEffect, useState } from 'react';

import { getState, subscribe } from './store';
import type { ClientState } from './store';

/**
 * 订阅 store 的一个切片（`docs/design/60-interaction-shell.md` §2：状态住 store，DOM 焦点只是入口之一）。
 *
 * 这一段样板此前在四个组件里各写一遍：「`useState(() => select(getState()))` + `subscribe` + 同值不换」。
 * 手写时**漏比一个字段的症状是静默的**——组件只是不重渲染（`ChatPanel` 的 `decor` / `readProgress`
 * 就踩过这个坑）。收成一处之后，「要比哪些字段」只剩一个地方可审。
 *
 * **`select` / `equal` 必须是模块级常量**（本项目的调用点全部如此）：它们进 effect 依赖，
 * 内联箭头函数会让每次渲染都重新订阅。`equal` 缺省是 `Object.is`，只适合原始值；
 * 返回对象的 `select` 必须配一个逐字段比较的 `equal`。
 */
export function useStoreSlice<T>(
  select: (state: ClientState) => T,
  equal: (a: T, b: T) => boolean = Object.is,
): T {
  const [slice, setSlice] = useState<T>(() => select(getState()));

  useEffect(() => {
    const sync = (): void =>
      setSlice((prev) => {
        const next = select(getState());
        return equal(prev, next) ? prev : next;
      });
    sync();
    return subscribe(sync);
  }, [select, equal]);

  return slice;
}
