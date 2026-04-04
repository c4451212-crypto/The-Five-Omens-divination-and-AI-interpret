import { useEffect, useMemo, useState } from 'react';

import type { WuXiang, XiangData, PiYu } from '../types/wuzhao';

type XiangBrief = NonNullable<PiYu['xiangDetail']>[number];

export interface XiangDetailProps {
  xiang: WuXiang;
  title: string;
  data?: XiangData;
  brief?: XiangBrief;
  isOpen: boolean;
  onToggle: () => void;

  /** 新增：AI解读内容 */
  aiInterpretation?: string;
  /** 新增：请求 AI 解读回调 */
  onRequestAI?: () => void | Promise<void>;
}

function relationBadgeClass(type?: string): string {
  if (!type) return 'bg-gray-100 text-gray-800';
  if (type === '扶') return 'bg-green-100 text-green-800';
  if (type === '抑' || type === '在家') return 'bg-gray-100 text-gray-800';
  return 'bg-red-100 text-red-800';
}

function firstSentence(text: string): string {
  const t = text.trim();
  if (!t) return '空';
  const i = t.search(/[。！？]/);
  if (i >= 0) return t.slice(0, i + 1);
  return t.length > 18 ? `${t.slice(0, 18)}…` : t;
}

export function XiangDetail({
  title,
  data,
  brief,
  isOpen,
  onToggle,
  aiInterpretation,
  onRequestAI
}: XiangDetailProps) {
  const relationType = data?.relation?.type;
  const originalPi = useMemo(() => (brief?.originalPi?.trim().length ? brief.originalPi.trim() : '空'), [brief?.originalPi]);
  const summary = useMemo(() => firstSentence(originalPi), [originalPi]);

  const [aiLoading, setAiLoading] = useState(false);

  // 展开时自动请求 AI 详批（仅在尚无解读时触发一次）
  useEffect(() => {
    if (!isOpen) return;
    if (!onRequestAI) return;
    if (aiInterpretation) return;
    let cancelled = false;
    const run = async () => {
      try {
        setAiLoading(true);
        const maybePromise = onRequestAI();
        if (maybePromise && typeof (maybePromise as Promise<unknown>).then === 'function') {
          await maybePromise;
        }
      } finally {
        if (!cancelled) setAiLoading(false);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [aiInterpretation, isOpen, onRequestAI]);

  return (
    <div className="py-3">
      <button type="button" className="flex w-full items-center justify-between gap-3 text-left" onClick={onToggle}>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <div className="font-medium text-stone-900">{title}</div>
            <span className="text-sm text-stone-500">{data?.zhi ? `${data.zhi}` : '—'}</span>
            <span
              className={['rounded-full px-2 py-0.5 text-xs font-medium', relationBadgeClass(relationType)].join(' ')}
            >
              {relationType ?? '—'}
            </span>
          </div>
          {!isOpen ? <div className="mt-1 truncate text-sm text-stone-600">{summary}</div> : null}
        </div>
        <div className="text-sm text-stone-500">{isOpen ? '收起' : '展开'}</div>
      </button>

      {isOpen ? (
        <div className="mt-3 space-y-3">
          <div className="rounded-xl bg-[#F5F0E8] p-3 text-sm text-stone-700">
            <div className="grid gap-1">
              <div>六亲：{data?.liuQin ?? '—'}</div>
              <div>
                六神：{data?.fuShen ? `伏${data.fuShen}` : '—'}
                {data?.fuShen && data?.xingShen ? '；' : null}
                {data?.xingShen ? `行${data.xingShen}` : null}
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#F5F0E8] p-3 text-sm text-stone-700">
            <div className="border-l-4 border-[#C9372C] pl-3">
              <div className="text-[#C9372C] font-bold">【原批】</div>
              <div className="mt-1 whitespace-pre-wrap leading-relaxed">{originalPi}</div>
            </div>
          </div>

          <div className="rounded-xl border border-stone-200 bg-white p-3">
            <div className="font-bold text-stone-900">【AI详批】</div>
            {aiInterpretation ? (
              <div className="mt-2 rounded-lg bg-blue-50 p-3 text-sm leading-relaxed text-stone-700">
                {aiInterpretation}
              </div>
            ) : (
              <div className="mt-2">
                <div className="text-sm text-stone-600">
                  {aiLoading ? 'AI解读加载中...' : '点击展开各乡时自动获取AI深度解读'}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

