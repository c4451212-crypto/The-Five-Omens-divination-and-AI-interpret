import type { WuXiang, WuZhaoPan as WuZhaoPanType, XiangData } from '../types/wuzhao';
import { getYongShenByDayGan } from '../utils/wuxing';

export interface WuZhaoPanProps {
  pan: WuZhaoPanType;
  onXiangClick?: (xiang: WuXiang) => void;
}

type XiangSlot = 'north' | 'east' | 'west' | 'earth' | 'water';

const SLOT_BY_XIANG: Record<WuXiang, XiangSlot> = {
  火: 'north',
  木: 'east',
  金: 'west',
  土: 'earth',
  水: 'water'
};

/** 支五行：圆内填色 */
function zhiWuXingBgClass(z: XiangData['zhi']): string {
  switch (z) {
    case '木':
      return 'bg-[#2E5C4F] text-white';
    case '火':
      return 'bg-[#C9372C] text-white';
    case '土':
      return 'bg-[#8B6914] text-white';
    case '金':
      return 'bg-[#C0C0C0] text-black';
    case '水':
      return 'bg-[#1E3A5F] text-white';
  }
}

/** 乡五行：外框颜色（方位固定木火土金水） */
function xiangBorderClass(xiang: WuXiang): string {
  switch (xiang) {
    case '木':
      return 'border-[#2E5C4F]';
    case '火':
      return 'border-[#C9372C]';
    case '土':
      return 'border-[#8B6914]';
    case '金':
      return 'border-[#A8A8A8]';
    case '水':
      return 'border-[#1E3A5F]';
  }
}

function xiangLabel(xiang: WuXiang): string {
  switch (xiang) {
    case '木':
      return '木乡';
    case '火':
      return '火乡';
    case '土':
      return '土乡';
    case '金':
      return '金乡';
    case '水':
      return '水乡';
  }
}

function relationTagClass(rel?: XiangData['relation']): string {
  if (!rel) return 'bg-stone-100 text-stone-700';
  switch (rel.type) {
    case '扶':
      return 'bg-green-100 text-green-800';
    case '抑':
    case '在家':
      return 'bg-gray-100 text-gray-800';
    case '相刑':
    case '自刑':
    case '化官':
    case '进鬼':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-stone-100 text-stone-700';
  }
}

function WuXiangCell({
  data,
  onClick
}: {
  data: XiangData;
  onClick?: () => void;
}) {
  const rel = data.relation;
  const border = xiangBorderClass(data.xiang);
  const zhiBg = zhiWuXingBgClass(data.zhi);

  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'group relative flex h-32 w-28 flex-col items-center justify-center rounded-2xl border-2 bg-white/95',
        border,
        'shadow-sm hover:shadow-md hover:ring-2 hover:ring-[#C9372C]/40',
        'transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9372C]'
      ].join(' ')}
    >
      <div className="absolute left-2 top-2 text-[10px] font-medium text-stone-500">{xiangLabel(data.xiang)}</div>
      <div
        className={[
          'mt-3 flex h-11 w-11 items-center justify-center rounded-full text-xl font-semibold',
          zhiBg
        ].join(' ')}
      >
        {data.zhi}
      </div>
      <div className="mt-1 text-xs font-medium text-stone-800">{data.liuQin}</div>
      <div className="mt-0.5 text-center text-[10px] leading-tight text-stone-500">
        {data.fuShen ? `伏${data.fuShen}` : null}
        {data.fuShen && data.xingShen ? ' ' : null}
        {data.xingShen ? `行${data.xingShen}` : null}
      </div>
      <div className="mt-1">
        <span
          className={[
            'rounded-full px-2 py-0.5 text-[10px] font-medium',
            relationTagClass(rel)
          ].join(' ')}
        >
          {rel?.type ?? '—'}
          {rel?.jiXiong ? `·${rel.jiXiong}` : ''}
        </span>
      </div>
      {rel?.description ? (
        <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden w-44 -translate-x-1/2 rounded-md border border-stone-200 bg-ink px-2 py-1 text-left text-[10px] text-paper shadow-md group-hover:block">
          {rel.description}
        </div>
      ) : null}
    </button>
  );
}

export function WuZhaoPan({ pan, onXiangClick }: WuZhaoPanProps) {
  const XIANG_ORDER: WuXiang[] = ['木', '火', '土', '金', '水'];
  const xiangByXiang = XIANG_ORDER.reduce((acc, xiang) => {
    const found = pan.xiangData?.find((x) => x.xiang === xiang);
    acc[xiang] =
      found ??
      ({
        xiang,
        zhi: pan.zhao,
        liuQin: '兄弟'
      } satisfies XiangData);
    return acc;
  }, {} as Record<WuXiang, XiangData>);

  const fu = pan.fuLiuShen?.zhaoShen ?? '青龙';
  const xing = pan.xingLiuShen?.[pan.zhao] ?? '朱雀';
  const yongShen = getYongShenByDayGan(pan.siZhi?.dayGan);

  const centerClasses =
    'relative flex h-40 w-40 flex-col items-center justify-center rounded-full border-4 border-gold bg-[#1A1A1A] text-paper shadow-lg px-1 pb-1 pt-2';

  return (
    <div className="relative mx-auto max-w-2xl rounded-3xl border border-stone-200 bg-[#F5F0E8] p-6 shadow-sm dark:bg-ink">
      <div className="relative mx-auto flex max-w-md flex-col items-center gap-4">
        {/* Top: 火乡 */}
        <div className="flex justify-center">
          <WuXiangCell
            data={xiangByXiang['火']}
            onClick={onXiangClick ? () => onXiangClick('火') : undefined}
          />
        </div>

        {/* Middle: 木 — 兆 — 金 */}
        <div className="flex items-center justify-center gap-4 md:gap-6">
          <WuXiangCell
            data={xiangByXiang['木']}
            onClick={onXiangClick ? () => onXiangClick('木') : undefined}
          />

          <div className={centerClasses}>
            <div className="text-[10px] text-stone-400">中宫</div>
            <div className="mt-1 font-serif text-4xl font-semibold text-gold">{pan.zhao}</div>
            <div className="mt-1 text-[10px] text-stone-200">
              伏{fu} 行{xing}
            </div>
            <div className="mt-1.5 text-center text-[10px] leading-tight text-stone-200">
              用神{yongShen}
            </div>
            <div className="pointer-events-none absolute right-2 top-2 rounded-full border border-gold bg-[#C9372C] px-2 py-0.5 text-[10px] font-serif text-paper shadow-sm">
              兆
            </div>
          </div>

          <WuXiangCell
            data={xiangByXiang['金']}
            onClick={onXiangClick ? () => onXiangClick('金') : undefined}
          />
        </div>

        {/* Bottom: 土 水 */}
        <div className="mt-1 flex items-center justify-center gap-4 md:gap-6">
          <WuXiangCell
            data={xiangByXiang['土']}
            onClick={onXiangClick ? () => onXiangClick('土') : undefined}
          />
          <WuXiangCell
            data={xiangByXiang['水']}
            onClick={onXiangClick ? () => onXiangClick('水') : undefined}
          />
        </div>

        {/* SVG: 中宫 → 各乡 */}
        <svg
          className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
          viewBox="0 0 200 200"
        >
          {XIANG_ORDER.map((xiang, idx) => {
            const rel = xiangByXiang[xiang].relation;
            if (!rel) return null;
            const slot = SLOT_BY_XIANG[xiang];
            let x2 = 100;
            let y2 = 100;
            if (slot === 'north') {
              x2 = 100;
              y2 = 28;
            } else if (slot === 'east') {
              x2 = 35;
              y2 = 100;
            } else if (slot === 'west') {
              x2 = 165;
              y2 = 100;
            } else if (slot === 'earth') {
              x2 = 72;
              y2 = 172;
            } else if (slot === 'water') {
              x2 = 128;
              y2 = 172;
            }

            let stroke = '#9CA3AF';
            if (rel.type === '扶') stroke = '#16A34A';
            if (rel.type === '抑' || rel.type === '在家') stroke = '#9CA3AF';
            if (rel.type === '相刑' || rel.type === '自刑' || rel.type === '化官' || rel.type === '进鬼') {
              stroke = '#DC2626';
            }

            return (
              <line
                key={xiang}
                x1={100}
                y1={100}
                x2={x2}
                y2={y2}
                stroke={stroke}
                strokeWidth={2}
                strokeLinecap="round"
                opacity={0.85}
              >
                <animate
                  attributeName="stroke-dasharray"
                  from="0, 200"
                  to="200, 0"
                  dur="0.5s"
                  begin={`${idx * 0.1}s`}
                  fill="freeze"
                />
              </line>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
