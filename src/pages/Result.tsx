import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';

import { PanInfoCard } from '../components/PanInfoCard';
import { XiangDetail } from '../components/XiangDetail';
import { WuZhaoPan } from '../components/WuZhaoPan';
import { useWuZhao } from '../hooks/useWuZhao';
import type { JiXiong, WuXiang, WuZhaoPan as WuZhaoPanType } from '../types/wuzhao';
import { AI_INTERPRETATION_FALLBACK, aiInterpretation } from '../api/aiInterpretation';
import { buildPanSummary } from '../utils/buildPanSummary';
import { extractFocus } from '../utils/extractFocus';
import { generateXiangAIInterpretation } from '../utils/aiInterpretation';
import { ensureRecordNumbers, upsertWuZhaoPanInStorage } from '../utils/panMigration';

const HISTORY_KEY = 'wuzhao.history.v1';

function loadHistorySafe(): WuZhaoPanType[] | { error: true } {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as WuZhaoPanType[];
  } catch {
    return { error: true };
  }
}

function formatTimestamp(ts: number): string {
  const ms = ts < 1_000_000_000_000 ? ts * 1000 : ts;
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}`;
}

function jixiongBadgeClass(level: JiXiong): string {
  switch (level) {
    case '吉':
      return 'bg-green-100 text-green-800';
    case '凶':
      return 'bg-red-100 text-red-800';
    case '平':
      return 'bg-gray-100 text-gray-800';
  }
}

function getXiangTitle(x: WuXiang): string {
  switch (x) {
    case '木':
      return '木乡（东）';
    case '火':
      return '火乡（南）';
    case '土':
      return '土乡（中）';
    case '金':
      return '金乡（西）';
    case '水':
      return '水乡（北）';
  }
}

type AiPanState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; text: string }
  | { status: 'error' };

export default function Result() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as undefined | { record?: WuZhaoPanType };

  const [status, setStatus] = useState<'loading' | 'ready' | 'notFound' | 'corrupted'>('loading');
  const [record, setRecord] = useState<WuZhaoPanType | null>(null);
  const [isPanCollapsedMobile, setIsPanCollapsedMobile] = useState(false);
  const [openXiang, setOpenXiang] = useState<WuXiang | null>(null);
  const [aiByXiang, setAiByXiang] = useState<Partial<Record<WuXiang, string>>>({});
  const [aiPan, setAiPan] = useState<AiPanState>({ status: 'idle' });

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    setRecord(null);

    const timer = window.setTimeout(() => {
      if (cancelled) return;
      const targetId = id ?? '';
      const fromState = state?.record && state.record.id === targetId ? state.record : undefined;
      if (fromState) {
        setRecord(fromState);
        setStatus('ready');
        return;
      }

      const history = loadHistorySafe();
      if ('error' in history) {
        setStatus('corrupted');
        return;
      }

      const found = history.find((r) => r.id === targetId);
      if (!found) {
        setStatus('notFound');
        return;
      }

      setRecord(found);
      setStatus('ready');
    }, 400);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [id, state?.record]);

  useEffect(() => {
    if (!record) return;
    const ensured = ensureRecordNumbers(record);
    const prev = record.numbers;
    const next = ensured.numbers;
    const same =
      Array.isArray(prev) &&
      prev.length === 6 &&
      Array.isArray(next) &&
      next.length === 6 &&
      prev.every((n, i) => n === next[i]!);
    if (same) return;
    upsertWuZhaoPanInStorage(HISTORY_KEY, ensured);
    setRecord(ensured);
  }, [record]);

  /** 路由 / state 载入后，与 useWuZhao 输入对齐：六数、起卦时刻、事主信息 */
  const normalizedRecord = useMemo(() => (record ? ensureRecordNumbers(record) : null), [record]);

  const numbers = useMemo(() => {
    if (!normalizedRecord?.numbers || normalizedRecord.numbers.length !== 6) return [];
    return [...normalizedRecord.numbers];
  }, [normalizedRecord]);

  const date = useMemo(() => {
    if (!normalizedRecord) return new Date();
    const ts = normalizedRecord.timestamp;
    const ms = ts < 1_000_000_000_000 ? ts * 1000 : ts;
    return new Date(ms);
  }, [normalizedRecord]);

  const hookMeta = useMemo(
    () => ({
      id: normalizedRecord?.id,
      name: normalizedRecord?.name,
      question: normalizedRecord?.question
    }),
    [normalizedRecord?.id, normalizedRecord?.name, normalizedRecord?.question]
  );

  /** 核心：排盘 + 批语（与 record 中的 numbers / timestamp / name / question 一致） */
  const { pan, piYu, error: hookError, isLoading } = useWuZhao(numbers, date, hookMeta);

  useEffect(() => {
    setAiPan({ status: 'idle' });
  }, [normalizedRecord?.id]);

  useEffect(() => {
    if (!pan || !piYu || isLoading) return;
    let cancelled = false;
    setAiPan({ status: 'loading' });
    const focus = extractFocus(pan);
    const summary = buildPanSummary(pan, piYu);
    void aiInterpretation(pan.question, focus, summary)
      .then((text) => {
        if (cancelled) return;
        if (text === AI_INTERPRETATION_FALLBACK) {
          setAiPan({ status: 'error' });
        } else {
          setAiPan({ status: 'success', text });
        }
      })
      .catch(() => {
        if (!cancelled) setAiPan({ status: 'error' });
      });
    return () => {
      cancelled = true;
    };
  }, [pan, piYu, isLoading]);

  const headerSubtitle = useMemo(() => {
    if (!normalizedRecord) return null;
    return `事主【${normalizedRecord.name}】占【${normalizedRecord.question}】`;
  }, [normalizedRecord]);

  const timeText = useMemo(() => (normalizedRecord ? formatTimestamp(normalizedRecord.timestamp) : ''), [normalizedRecord]);

  const xiangOrder: WuXiang[] = ['木', '火', '土', '金', '水'];
  const daShi = pan && piYu ? piYu.daShi : null;

  return (
    <div className="min-h-screen bg-[#F5F0E8] pb-6 sm:pb-8">
      <div className="sticky top-0 z-20 border-b border-stone-200 bg-[#F5F0E8]/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              className="shrink-0 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm shadow-sm hover:shadow-md"
              onClick={() => navigate(-1)}
            >
              ← 返回
            </button>
            <div className="min-w-0">
              <div className="font-serif text-base font-semibold text-stone-900">排盘结果</div>
              {headerSubtitle ? <div className="truncate text-xs text-stone-600">{headerSubtitle}</div> : null}
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Link
              to="/"
              className="rounded-lg bg-[#C9372C] px-3 py-2 text-sm font-medium text-white shadow-sm hover:opacity-95"
            >
              再起一卦
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-4 sm:py-6">
        {status === 'loading' ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <div className="animate-pulse space-y-3">
              <div className="h-4 w-40 rounded bg-stone-200" />
              <div className="h-3 w-64 rounded bg-stone-100" />
              <div className="h-48 rounded bg-stone-100" />
            </div>
            <div className="mt-4 text-sm text-stone-600">排盘计算中...</div>
          </div>
        ) : null}

        {status === 'notFound' ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <div className="font-serif text-lg font-semibold text-stone-900">记录未找到</div>
            <div className="mt-2 text-sm text-stone-600">无效 ID 或本地未保存该记录。</div>
            <Link
              to="/"
              className="mt-4 inline-flex rounded-lg bg-[#C9372C] px-4 py-2 text-sm font-medium text-white hover:opacity-95"
            >
              返回首页
            </Link>
          </div>
        ) : null}

        {status === 'corrupted' ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <div className="font-serif text-lg font-semibold text-stone-900">排盘数据损坏</div>
            <div className="mt-2 text-sm text-stone-600">本地历史记录解析失败，请尝试清空缓存后重试。</div>
            <Link
              to="/"
              className="mt-4 inline-flex rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm shadow-sm hover:shadow-md"
            >
              返回首页
            </Link>
          </div>
        ) : null}

        {status === 'ready' && normalizedRecord ? (
          <div className="flex flex-col gap-4 lg:grid lg:grid-cols-12 lg:gap-6">
            {/* 左侧：基础信息 + 五兆盘（移动端优先单列） */}
            <div className="flex flex-col gap-4 lg:col-span-7">
              {isLoading ? (
                <div className="rounded-2xl border border-stone-200 bg-white p-4 text-sm text-stone-600">排盘计算中...</div>
              ) : hookError ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{hookError}</div>
              ) : pan && piYu ? (
                <>
                  <section aria-label="基础信息" className="w-full">
                    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <PanInfoCard
                        name={pan.name}
                        question={pan.question}
                        date={date}
                        siZhi={pan.siZhi!}
                        numbers={pan.numbers ? [...pan.numbers] : []}
                        zhao={pan.zhao}
                        isCollapsed={isPanCollapsedMobile}
                        onToggle={() => setIsPanCollapsedMobile((v) => !v)}
                      />
                    </div>
                  </section>

                  {!isPanCollapsedMobile ? (
                    <section aria-label="五兆盘">
                      <h2 className="mb-2 font-serif text-sm font-semibold text-stone-900">五兆盘</h2>
                      <div className="rounded-2xl border border-stone-200 bg-white p-3 shadow-sm sm:p-4">
                        <WuZhaoPan pan={pan} onXiangClick={(x) => setOpenXiang(x)} />
                      </div>
                    </section>
                  ) : null}
                </>
              ) : (
                <div className="rounded-2xl border border-stone-200 bg-white p-4 text-sm text-stone-600">排盘数据不可用。</div>
              )}
            </div>

            {/* 右侧：批语（小屏在下，大屏并排） */}
            <div className="flex flex-col gap-4 lg:col-span-5">
              {pan && piYu ? (
                <section aria-label="批语">
                  <div className="rounded-2xl border border-stone-200 bg-white shadow-sm">
                    <div className="border-b border-stone-200 px-4 py-3">
                      <div className="font-serif text-sm font-semibold text-stone-900">批语</div>
                      <div className="mt-0.5 text-xs text-stone-500">{timeText}</div>
                    </div>

                    <div className="max-h-[min(70vh,560px)] space-y-4 overflow-auto p-4">
                      <div className="rounded-2xl border border-stone-200 bg-[#F5F0E8] p-4 shadow-sm">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-medium text-stone-600">大势：</span>
                            <span
                              className={[
                                'inline-flex items-center rounded-lg px-3 py-1 text-sm font-semibold',
                                daShi ? jixiongBadgeClass(daShi.level) : 'bg-gray-100 text-gray-800'
                              ].join(' ')}
                            >
                              {daShi?.level ?? '平'}
                            </span>
                          </div>
                        </div>
                        <div className="mt-3 text-base font-semibold text-stone-900">{daShi?.text ?? ''}</div>
                      </div>

                      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                        <div className="font-serif text-sm font-semibold text-stone-900">五神吉位</div>
                        <div className="mt-2 text-sm text-stone-700">{piYu.wuShen}</div>
                      </div>

                      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                        <div className="font-serif text-sm font-semibold text-stone-900">兆与并</div>
                        <div className="mt-2 text-sm text-stone-700">{piYu.zhaoYuBing}</div>
                      </div>

                      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                        <div className="font-serif text-sm font-semibold text-stone-900">【AI详批】</div>
                        <div className="mt-3 text-sm leading-relaxed">
                          {aiPan.status === 'idle' || aiPan.status === 'loading' ? (
                            <p className="text-stone-500">正在分析中…</p>
                          ) : aiPan.status === 'error' ? (
                            <p className="text-stone-500">暂时无法生成解读</p>
                          ) : (
                            <div className="whitespace-pre-wrap rounded-xl border border-stone-100 bg-[#f0f7ff] p-3 text-stone-800">
                              {aiPan.text}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                        <div className="font-serif text-sm font-semibold text-stone-900">各乡详批</div>
                        <div className="mt-3 divide-y divide-stone-200">
                          {xiangOrder.map((x) => {
                            const xiangData = pan.xiangData?.find((i) => i.xiang === x);
                            const brief = piYu.xiangDetail.find((i) => i.xiang === x);
                            const isOpen = openXiang === x;
                            const aiInterpretation = aiByXiang[x];
                            return (
                              <XiangDetail
                                key={x}
                                xiang={x}
                                title={getXiangTitle(x)}
                                data={xiangData}
                                brief={brief}
                                isOpen={isOpen}
                                onToggle={() => setOpenXiang((prev) => (prev === x ? null : x))}
                                aiInterpretation={aiInterpretation}
                                onRequestAI={async () => {
                                  if (aiByXiang[x]) return;
                                  const originalPi = (brief?.originalPi ?? '').trim();
                                  const text = generateXiangAIInterpretation({
                                    pan,
                                    xiang: x,
                                    xiangData,
                                    originalPi
                                  });
                                  await new Promise((r) => window.setTimeout(r, 450));
                                  setAiByXiang((prev) => (prev[x] ? prev : { ...prev, [x]: text }));
                                }}
                              />
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
