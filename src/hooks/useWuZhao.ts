import { useMemo } from 'react';

import type { PiYu, WuXiang, WuXing, WuZhaoPan } from '../types/wuzhao';
import { getSiZhi } from '../utils/calendar';
import { formatJieQiPlain, getJieQiInfo } from '../utils/jieqi';
import type { WuZhaoPanWithoutPiYu } from '../utils/piyu';
import { generatePiYu } from '../utils/piyu';
import { getFuLiuShen, getLiuQin, getXiangZhiRelation, getXingLiuShen, numToWuXing } from '../utils/wuxing';

/** 五乡顺序：木火土金水，与起卦数第 2～6 位一一对应 */
const XIANG_ORDER = ['木', '火', '土', '金', '水'] as const;

/**
 * 五兆排盘 Hook 的返回结构。
 * - `pan`：完整盘面（含 `piYu`）
 * - `piYu`：与 `pan.piYu` 相同，便于 Result 解构
 * - `isLoading`：当前为同步计算，恒为 `false`（预留异步历法/批语时使用）
 * - `error`：输入非法或计算异常时的说明（扩展字段，便于 UI）
 */
export interface UseWuZhaoResult {
  pan: WuZhaoPan | null;
  piYu: PiYu | null;
  isLoading: boolean;
  error: string | null;
}

/**
 * 五兆排盘核心整合：输入六数 + 公历时间 → 计算完整 `WuZhaoPan` 与规则批语 `PiYu`。
 *
 * 数据流：起卦数 → 兆/五支五行 → 四值干支 → 伏神/行神 → 五乡六亲与支乡关系 → 节气摘要 → 批语。
 * 盘面与批语均来自上述模块的计算结果，不在此写死卦象。
 */
export function useWuZhao(numbers: number[], date: Date, meta?: { id?: string; name?: string; question?: string }) {
  return useMemo<UseWuZhaoResult>(() => {
    try {
      // ---------- 步骤 1：校验输入（必须为 6 个 1～100 的整数）----------
      if (numbers.length !== 6) {
        return { pan: null, piYu: null, isLoading: false, error: '起卦数必须为 6 个。' };
      }
      const cleanNums = numbers.map((n) => Math.trunc(Number(n)));
      if (cleanNums.some((n) => !Number.isFinite(n))) {
        return { pan: null, piYu: null, isLoading: false, error: '起卦数必须为数字。' };
      }
      if (cleanNums.some((n) => n < 1 || n > 100)) {
        return { pan: null, piYu: null, isLoading: false, error: '起卦数范围为 1-100。' };
      }

      const tuple6 = cleanNums as [number, number, number, number, number, number];

      // ---------- 步骤 2：余数定五行 —— numToWuXing（第 1 数为兆，后 5 数为五乡之支）----------
      const zhao = numToWuXing(tuple6[0]);
      const zhiList = [tuple6[1], tuple6[2], tuple6[3], tuple6[4], tuple6[5]].map(numToWuXing) as [
        WuXing,
        WuXing,
        WuXing,
        WuXing,
        WuXing
      ];

      // 开发环境可开调试：localStorage.setItem('wuzhao.debug','1')
      if (import.meta.env.DEV && globalThis.localStorage?.getItem('wuzhao.debug') === '1') {
        // eslint-disable-next-line no-console
        console.log('[useWuZhao] 原始六数:', tuple6);
        // eslint-disable-next-line no-console
        console.log('[useWuZhao] 余数(0–4):', tuple6.map((n) => ((n % 5) + 5) % 5));
        // eslint-disable-next-line no-console
        console.log('[useWuZhao] 兆 + 五支五行:', [zhao, ...zhiList]);
      }

      // ---------- 步骤 3：四值干支 —— getSiZhi(date)----------
      const siZhi = getSiZhi(date);

      // ---------- 步骤 4：六神 —— getFuLiuShen(日干)、getXingLiuShen(月支)----------
      const fu = getFuLiuShen(siZhi.dayGan ?? '甲');
      const xing = getXingLiuShen(siZhi.monthZhi ?? '子');

      // ---------- 步骤 5：五乡逐格 —— getLiuQin + getXiangZhiRelation + 伏/行神----------
      const xiangData = (XIANG_ORDER as readonly WuXiang[]).map((xiang, idx) => {
        const zhi = zhiList[idx]!;
        const liuQin = getLiuQin(zhao, zhi);
        const relation = getXiangZhiRelation(xiang, zhi, zhao);
        return {
          xiang,
          zhi,
          liuQin,
          fuShen: fu.xiangShen[xiang],
          xingShen: xing[xiang],
          relation
        };
      });

      // ---------- 步骤 6：节气文本（历法侧，供展示/存盘）----------
      const jieqiHint = formatJieQiPlain(getJieQiInfo(date));

      // ---------- 步骤 7：组装「不含批语」的排盘快照（类型上不含占位 piYu）----------
      const panWithoutPiYu: WuZhaoPanWithoutPiYu = {
        id: meta?.id ?? (globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `local-${Date.now()}`),
        name: meta?.name ?? '未知',
        question: meta?.question ?? '',
        timestamp: Math.floor(date.getTime() / 1000),
        zhao,
        numbers: tuple6,
        zhiList,
        fuLiuShen: { zhaoShen: fu.zhaoShen, xiangShen: fu.xiangShen },
        xingLiuShen: xing,
        xiangData,
        siZhi,
        jieqiHint
      };

      // ---------- 步骤 8：规则批语 —— generatePiYu（仅依赖盘面字段，不依赖占位 piYu）----------
      const piYu = generatePiYu(panWithoutPiYu);

      // ---------- 步骤 9：合并为完整 WuZhaoPan（pan.piYu 与返回值 piYu 一致）----------
      const pan: WuZhaoPan = { ...panWithoutPiYu, piYu };

      return { pan, piYu, isLoading: false, error: null };
    } catch (e) {
      const message = e instanceof Error ? e.message : '排盘计算失败';
      return { pan: null, piYu: null, isLoading: false, error: message };
    }
  }, [numbers, date, meta?.id, meta?.name, meta?.question]);
}
