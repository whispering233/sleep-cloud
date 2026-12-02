import { describe, expect, it } from 'vitest';

import { lieIntentOf, parseJumpTarget } from '../bed-jump';

const BED_COUNT = 117; // 第 1 档容量：显示床号 1 ~ 117
const RANGE_ERROR = { error: `床号要在 1~${BED_COUNT} 之间` };

describe('动作行的床号输入（显示床号 → 内部床号）', () => {
  it('合法输入换算成内部值：显示 1 = 内部 0，显示 13 = 内部 12', () => {
    expect(parseJumpTarget('1', BED_COUNT)).toEqual({ bedNo: 0 });
    expect(parseJumpTarget('13', BED_COUNT)).toEqual({ bedNo: 12 });
  });

  it('上边界就是 bedCount 本身：能到；再大一位给可见文案', () => {
    expect(parseJumpTarget(String(BED_COUNT), BED_COUNT)).toEqual({ bedNo: BED_COUNT - 1 });
    expect(parseJumpTarget(String(BED_COUNT + 1), BED_COUNT)).toEqual(RANGE_ERROR);
  });

  it('`0` 与空串都不合法（`Number(\'\')` 是 0，不能让空输入变成 1 号床）', () => {
    expect(parseJumpTarget('0', BED_COUNT)).toEqual(RANGE_ERROR);
    expect(parseJumpTarget('', BED_COUNT)).toEqual(RANGE_ERROR);
  });

  it('非数字不合法', () => {
    expect(parseJumpTarget('abc', BED_COUNT)).toEqual(RANGE_ERROR);
  });

  it('前后空格照常认（粘贴进来的床号会带空格）', () => {
    expect(parseJumpTarget('  13 ', BED_COUNT)).toEqual({ bedNo: 12 });
  });
});

describe('GO 门控行的「躺下」（只判三条）', () => {
  it('没有床、床号合法 → 直接躺（换算成内部号）', () => {
    expect(lieIntentOf({ raw: '13', bedCount: BED_COUNT, inBed: false })).toEqual({ kind: 'lie', bedNo: 12 });
  });

  it('床号越界 / 不是数字 → 与 hop 同一句话', () => {
    expect(lieIntentOf({ raw: '0', bedCount: BED_COUNT, inBed: false })).toEqual({
      kind: 'range',
      error: RANGE_ERROR.error,
    });
  });

  it('正躺着的就是这张 → 静默（服务端 3004 也是静默的，本地连上行都不发）', () => {
    expect(lieIntentOf({ raw: '13', bedCount: BED_COUNT, myBedNo: 12, inBed: true })).toEqual({ kind: 'same-bed' });
  });

  it('已有别的床 → 换床闸门（只在本地提示，不发上行）', () => {
    expect(lieIntentOf({ raw: '20', bedCount: BED_COUNT, myBedNo: 12, inBed: false })).toEqual({ kind: 'has-bed' });
    // 躺着时输入别的床号同样是换床（旧床归属当场释放，代价不能由一次随手操作承担）
    expect(lieIntentOf({ raw: '20', bedCount: BED_COUNT, myBedNo: 12, inBed: true })).toEqual({ kind: 'has-bed' });
  });

  it('有床、输入的就是自己那张、但人不在床上 → 走回去躺下', () => {
    expect(lieIntentOf({ raw: '13', bedCount: BED_COUNT, myBedNo: 12, inBed: false })).toEqual({ kind: 'lie', bedNo: 12 });
  });
});