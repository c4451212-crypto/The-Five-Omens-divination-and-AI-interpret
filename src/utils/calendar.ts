import { Lunar } from 'lunar-javascript';

import type { DiZhi, SiZhi, TianGan } from '../types/wuzhao';

function toGan(s: string): TianGan {
  return s as TianGan;
}

function toZhi(s: string): DiZhi {
  return s as DiZhi;
}

/**
 * 旬空：基于日柱的旬空。
 * 优先使用 `lunar-javascript` 的 `getDayXunKong()`（返回如"辰巳"），并拆分为地支数组。
 */
export function calculateXunKongFromEightChar(dayXunKong: string): DiZhi[] {
  const chars = Array.from(dayXunKong);
  return chars.filter((c) => c.trim().length > 0).map((c) => toZhi(c));
}

/**
 * 获取四值干支（1900-2100 精度由 lunar-javascript 保证）。
 * 可选：真太阳时校正（暂留接口，后续接入经度校正）。
 */
export function getSiZhi(date: Date, _longitude?: number): SiZhi {
  const lunar = Lunar.fromDate(date);
  const ec = lunar.getEightChar();

  const year = ec.getYear();
  const month = ec.getMonth();
  const day = ec.getDay();
  const hour = ec.getTime();

  const xunKong = calculateXunKongFromEightChar(ec.getDayXunKong());

  return {
    year,
    month,
    day,
    hour,
    xunKong,
    yearGan: toGan(ec.getYearGan()),
    yearZhi: toZhi(ec.getYearZhi()),
    monthGan: toGan(ec.getMonthGan()),
    monthZhi: toZhi(ec.getMonthZhi()),
    dayGan: toGan(ec.getDayGan()),
    dayZhi: toZhi(ec.getDayZhi()),
    hourGan: toGan(ec.getTimeGan()),
    hourZhi: toZhi(ec.getTimeZhi())
  };
}

