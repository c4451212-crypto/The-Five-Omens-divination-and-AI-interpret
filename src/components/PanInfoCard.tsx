import { useMemo } from 'react';

import { Lunar } from 'lunar-javascript';

import { JieQiDisplay } from './JieQiDisplay';
import type { SiZhi, WuXing } from '../types/wuzhao';

export interface PanInfoCardProps {
  name: string;
  question: string;
  date: Date;
  siZhi: SiZhi;
  numbers: number[];
  /** 兆五行（由起卦数计算） */
  zhao: WuXing;
  isCollapsed?: boolean;
  onToggle?: () => void;
}

function formatDateCN(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}年${pad(date.getMonth() + 1)}月${pad(date.getDate())}日 ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function formatLunarCN(date: Date): string {
  const lunar = Lunar.fromDate(date);
  const yearText = lunar.getYearInChinese();
  const monthText = lunar.getMonthInChinese();
  const dayText = lunar.getDayInChinese();
  return `${yearText}年${monthText}月${dayText}`;
}

export function PanInfoCard({
  name,
  question,
  date,
  siZhi,
  numbers,
  zhao,
  isCollapsed,
  onToggle
}: PanInfoCardProps) {
  const gregorianText = useMemo(() => formatDateCN(date), [date]);
  const lunarText = useMemo(() => formatLunarCN(date), [date]);

  const xunKong = siZhi.xunKong?.length ? `[${siZhi.xunKong.join('') }空]` : '';
  const numbersText = numbers.length ? numbers.join(', ') : '—';

  return (
    <div className="w-full min-w-0 rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <div className="truncate font-serif text-lg font-bold text-stone-900">
            事主【{name}】占【{question}】
          </div>

          <div className="mt-2 space-y-1 text-sm text-stone-600">
            <div>公历：{gregorianText}</div>
            <div>农历：{lunarText}</div>
            <div className="font-mono font-semibold text-stone-800">
              四值：{siZhi.year} {siZhi.month} {siZhi.day} {siZhi.hour}{' '}
              {xunKong ? <span className="text-red-600">{xunKong}</span> : null}
            </div>
            <div className="text-sm font-semibold text-stone-800">兆：{zhao}</div>
            <JieQiDisplay date={date} />
            <div className="text-xs text-stone-500">起卦数：{numbersText}</div>
          </div>
        </div>

        {onToggle ? (
          <div className="md:pl-4">
            <button
              type="button"
              className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm shadow-sm hover:shadow-md md:w-auto"
              onClick={onToggle}
            >
              {isCollapsed ? '展开五兆盘' : '收起五兆盘'}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

