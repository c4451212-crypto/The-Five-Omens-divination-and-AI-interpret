import type { WuXiang, WuXing, WuZhaoPan } from '../types/wuzhao';
import { numToWuXing } from './wuxing';

const XIANG_ORDER: WuXiang[] = ['木', '火', '土', '金', '水'];

/**
 * 在 1–100 内取最小整数 n，使 `numToWuXing(n) === w`（用于旧数据补全六数）。
 */
export function smallestNumberForWuXing(w: WuXing): number {
  for (let n = 1; n <= 100; n++) {
    if (numToWuXing(n) === w) return n;
  }
  return 1;
}

function extractZhiList(record: WuZhaoPan): WuXing[] {
  if (record.zhiList && record.zhiList.length >= 5) {
    return record.zhiList.slice(0, 5);
  }
  if (record.xiangData && record.xiangData.length > 0) {
    return XIANG_ORDER.map((xiang) => {
      const row = record.xiangData!.find((x) => x.xiang === xiang);
      return row?.zhi ?? record.zhao;
    });
  }
  return XIANG_ORDER.map(() => record.zhao);
}

/**
 * 为缺少 `numbers` 或与 `zhao` 不一致的旧记录补全六数，不改变已保存的兆与各乡支语义。
 */
export function ensureRecordNumbers(record: WuZhaoPan): WuZhaoPan {
  // 如果已有完整的 6 个起卦数，则优先信任用户原始输入，仅在缺少 `zhiList` 时从数字反推。
  if (record.numbers && record.numbers.length === 6) {
    const nums = record.numbers;
    const derivedZhiList = nums.slice(1).map((n) => numToWuXing(n)) as WuXing[];
    const existingZhiList = record.zhiList && record.zhiList.length >= 5 ? record.zhiList.slice(0, 5) : undefined;

    return {
      ...record,
      zhiList: existingZhiList ?? derivedZhiList
    };
  }

  const zhao = record.zhao;
  const zhiList = extractZhiList(record);

  const n0 = smallestNumberForWuXing(zhao);
  const n1 = smallestNumberForWuXing(zhiList[0]!);
  const n2 = smallestNumberForWuXing(zhiList[1]!);
  const n3 = smallestNumberForWuXing(zhiList[2]!);
  const n4 = smallestNumberForWuXing(zhiList[3]!);
  const n5 = smallestNumberForWuXing(zhiList[4]!);
  const numbers: [number, number, number, number, number, number] = [n0, n1, n2, n3, n4, n5];

  return {
    ...record,
    zhiList,
    numbers
  };
}

/**
 * 批量迁移 localStorage 中的历史记录：补全 `numbers` / 对齐 `zhiList`。
 * @returns 是否有写入
 */
export function migrateHistoryStorage(storageKey: string): boolean {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return false;

    let changed = false;
    const next = parsed.map((item) => {
      const r = item as WuZhaoPan;
      const ensured = ensureRecordNumbers(r);
      if (JSON.stringify(ensured.numbers) !== JSON.stringify(r.numbers)) {
        changed = true;
      }
      return ensured;
    });

    if (changed) {
      localStorage.setItem(storageKey, JSON.stringify(next));
    }
    return changed;
  } catch {
    return false;
  }
}

/**
 * 将单条记录写回历史列表（按 id 替换）。
 */
export function upsertWuZhaoPanInStorage(storageKey: string, record: WuZhaoPan): void {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return;
    const list = parsed as WuZhaoPan[];
    const idx = list.findIndex((r) => r.id === record.id);
    if (idx === -1) return;
    const next = [...list];
    next[idx] = record;
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    // ignore
  }
}
