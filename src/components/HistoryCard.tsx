import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import type { JiXiong, WuXing, WuZhaoPan } from '../types/wuzhao';

export interface HistoryCardProps {
  record: WuZhaoPan;
  onDelete: (id: WuZhaoPan['id']) => void;
}

function formatTimestamp(ts: number): string {
  const ms = ts < 1_000_000_000_000 ? ts * 1000 : ts;
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}`;
}

function getZhaoDotClass(zhao: WuXing): string {
  switch (zhao) {
    case '木':
      return 'bg-wuxing-wood';
    case '火':
      return 'bg-wuxing-fire';
    case '土':
      return 'bg-wuxing-earth';
    case '金':
      return 'bg-wuxing-metal';
    case '水':
      return 'bg-wuxing-water';
  }
}

function getDaShiTagClass(level: JiXiong): string {
  switch (level) {
    case '吉':
      return 'bg-green-100 text-green-800';
    case '凶':
      return 'bg-red-100 text-red-800';
    case '平':
      return 'bg-gray-100 text-gray-800';
  }
}

export function HistoryCard({ record, onDelete }: HistoryCardProps) {
  const navigate = useNavigate();

  const timeText = useMemo(() => formatTimestamp(record.timestamp), [record.timestamp]);
  const zhaoDotClass = useMemo(() => getZhaoDotClass(record.zhao), [record.zhao]);
  const daShiLevel = record.piYu.daShi.level;
  const daShiTagClass = useMemo(() => getDaShiTagClass(daShiLevel), [daShiLevel]);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => navigate(`/result/${record.id}`)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') navigate(`/result/${record.id}`);
      }}
      className={[
        'relative w-full md:w-80 cursor-pointer select-none',
        'rounded-2xl border border-stone-300',
        'bg-[#F5F0E8] p-4',
        'transition-all duration-200',
        'hover:-translate-y-1 hover:shadow-lg hover:border-cinnabar'
      ].join(' ')}
    >
      <button
        type="button"
        aria-label="删除记录"
        className={[
          'absolute right-3 top-3',
          'rounded-md p-1 text-ink/60',
          'hover:bg-white/60 hover:text-ink'
        ].join(' ')}
        onClick={(e) => {
          e.stopPropagation();
          onDelete(record.id);
        }}
      >
        <span className="text-base leading-none">×</span>
      </button>

      <div className="flex items-start gap-2 pr-8">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <div className="font-serif text-base font-semibold text-ink">{record.name}</div>
            <div className="min-w-0 truncate text-sm text-ink/70">{record.question}</div>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="text-xs text-ink/70">{timeText}</div>
        <div className="flex items-center gap-2 text-sm text-ink">
          <span className={`h-2.5 w-2.5 rounded-full ${zhaoDotClass}`} aria-hidden="true" />
          <span className="font-medium">{record.zhao}兆</span>
        </div>
      </div>

      <div className="mt-3">
        <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${daShiTagClass}`}>
          {record.piYu.daShi.level}
        </span>
      </div>
    </div>
  );
}

