import { Solar } from 'lunar-javascript';

export interface JieQiInfo {
  /** 当前所处节气（以上一节气的交节日为起点，与 `lunar-javascript` 的「上一节气」一致） */
  current: string;
  next: string;
  passedDays: number;
  remainingDays: number;
  /** 公历当日是否为某一节气日（交节日当天） */
  isToday: boolean;
}

function solarToLocalDate(solar: { getYear(): number; getMonth(): number; getDay(): number }): Date {
  return new Date(solar.getYear(), solar.getMonth() - 1, solar.getDay());
}

/** 公历日序差：later 的日历日 − earlier 的日历日 */
function calendarDaysDiff(later: Date, earlier: Date): number {
  const uL = Date.UTC(later.getFullYear(), later.getMonth(), later.getDate());
  const uE = Date.UTC(earlier.getFullYear(), earlier.getMonth(), earlier.getDate());
  return Math.round((uL - uE) / 86400000);
}

/**
 * 使用 `lunar-javascript` 的 `Solar` → `Lunar`，按公历日计算上一/下一节气与间隔天数。
 */
export function getJieQiInfo(date: Date): JieQiInfo {
  const empty: JieQiInfo = {
    current: '—',
    next: '—',
    passedDays: 0,
    remainingDays: 0,
    isToday: false
  };

  try {
    const solar = Solar.fromDate(date);
    const lunar = solar.getLunar();
    const prev = lunar.getPrevJieQi(true);
    const next = lunar.getNextJieQi(true);
    const currentJq = lunar.getCurrentJieQi();

    if (!prev || !next) {
      return empty;
    }

    const today = solarToLocalDate(solar);
    const prevDay = solarToLocalDate(prev.getSolar());
    const nextDay = solarToLocalDate(next.getSolar());

    const passedDays = Math.max(0, calendarDaysDiff(today, prevDay));
    const remainingDays = Math.max(0, calendarDaysDiff(nextDay, today));
    const isToday = currentJq !== null;

    return {
      current: prev.getName(),
      next: next.getName(),
      passedDays,
      remainingDays,
      isToday
    };
  } catch {
    return { ...empty };
  }
}

/** 纯文本摘要（存盘、无样式场景） */
export function formatJieQiPlain(info: JieQiInfo): string {
  if (info.current === '—') return '历法节气数据暂不可用';
  if (info.isToday) {
    return `${info.current} 今日，距离 ${info.next} ${info.remainingDays}天`;
  }
  return `${info.current} 后${info.passedDays}天，距离 ${info.next} ${info.remainingDays}天`;
}
