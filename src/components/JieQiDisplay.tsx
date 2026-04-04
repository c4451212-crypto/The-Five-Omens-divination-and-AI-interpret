import { useMemo, type ReactNode } from 'react';

import { formatJieQiPlain, getJieQiInfo } from '../utils/jieqi';

export interface JieQiDisplayProps {
  date: Date;
  /** 是否显示行首「节气」标签 */
  showLabel?: boolean;
}

function TermPill({
  children,
  pulse
}: {
  children: ReactNode;
  pulse?: boolean;
}) {
  return (
    <span
      className={[
        'inline-flex max-w-full shrink-0 rounded-full bg-green-50 px-2 py-0.5 font-bold text-green-600',
        'dark:bg-green-950/40 dark:text-green-400',
        pulse ? 'motion-safe:animate-pulse motion-reduce:animate-none' : ''
      ].join(' ')}
    >
      {children}
    </span>
  );
}

export function JieQiDisplay({ date, showLabel = true }: JieQiDisplayProps) {
  const info = useMemo(() => getJieQiInfo(date), [date]);

  if (info.current === '—') {
    return (
      <div className="mt-1 min-w-0 text-sm text-stone-500">
        {showLabel ? '节气：' : null}
        历法节气数据暂不可用
      </div>
    );
  }

  return (
    <div
      className="mt-2 min-w-0 text-sm text-stone-600"
      title={formatJieQiPlain(info)}
    >
      {showLabel ? <span className="text-stone-500">节气</span> : null}
      {showLabel ? <span className="mx-1 text-stone-400">·</span> : null}
      <span aria-hidden className="mr-1 inline-block shrink-0">
        🌿
      </span>
      <span className="inline-flex min-w-0 flex-wrap items-center gap-x-1 gap-y-1 align-middle">
        <TermPill pulse={info.isToday}>{info.current}</TermPill>
        {info.isToday ? (
          <>
            <span>今日</span>
            <span>，</span>
            <span>距离</span>
            <TermPill>{info.next}</TermPill>
            <span className="font-bold text-stone-800">{info.remainingDays}</span>
            <span>天</span>
          </>
        ) : (
          <>
            <span>后</span>
            <span className="font-bold text-stone-800">{info.passedDays}</span>
            <span>天</span>
            <span>，</span>
            <span>距离</span>
            <TermPill>{info.next}</TermPill>
            <span className="font-bold text-stone-800">{info.remainingDays}</span>
            <span>天</span>
          </>
        )}
      </span>
    </div>
  );
}
