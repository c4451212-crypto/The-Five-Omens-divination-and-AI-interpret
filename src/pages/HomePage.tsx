import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { HistoryCard } from '../components/HistoryCard';
import type { WuZhaoPan } from '../types/wuzhao';
import { generatePiYu, type WuZhaoPanWithoutPiYu } from '../utils/piyu';
import type { WuXiang, WuXing } from '../types/wuzhao';
import { getSiZhi } from '../utils/calendar';
import { formatJieQiPlain, getJieQiInfo } from '../utils/jieqi';
import { getFuLiuShen, getLiuQin, getXiangZhiRelation, getXingLiuShen, numToWuXing } from '../utils/wuxing';
import { migrateHistoryStorage } from '../utils/panMigration';
import { getRandomQuote } from '../utils/bottomQuotes';

type TimeMode = 'now' | 'custom';

const HISTORY_KEY = 'wuzhao.history.v1';

const XIANG_ORDER: WuXiang[] = ['木', '火', '土', '金', '水'];

function loadHistory(): WuZhaoPan[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as WuZhaoPan[];
  } catch {
    return [];
  }
}

function saveHistory(records: WuZhaoPan[]) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(records));
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function HomePage() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [question, setQuestion] = useState('');

  const [timeMode, setTimeMode] = useState<TimeMode>('now');
  const [customDateTime, setCustomDateTime] = useState<string>('');

  const [nums, setNums] = useState<string[]>(() => Array.from({ length: 6 }, () => ''));
  const [error, setError] = useState<string>('');

  const [history, setHistory] = useState<WuZhaoPan[]>(() => []);
  // 每次打开 / 刷新首页换一句；若需「当日固定」见 bottomQuotes.getDailyQuote
  const [footerQuote] = useState(() => getRandomQuote());

  const rollingRef = useRef<number | null>(null);

  useEffect(() => {
    migrateHistoryStorage(HISTORY_KEY);
    setHistory(loadHistory());
  }, []);

  useEffect(() => {
    return () => {
      if (rollingRef.current !== null) window.clearInterval(rollingRef.current);
    };
  }, []);

  const recent5 = useMemo(() => history.slice(0, 5), [history]);

  function validate(): { ok: true; numbers: number[]; timestampMs: number } | { ok: false; message: string } {
    const n = name.trim();
    const q = question.trim();
    if (!n) return { ok: false, message: '请填写事主姓名。' };
    if (!q) return { ok: false, message: '请填写占问。' };

    const numbers: number[] = [];
    for (let i = 0; i < nums.length; i++) {
      const v = nums[i]?.trim() ?? '';
      if (!v) return { ok: false, message: '请填写 6 个起卦数。' };
      const num = Number(v);
      if (!Number.isFinite(num)) return { ok: false, message: '起卦数必须是数字。' };
      if (!Number.isInteger(num)) return { ok: false, message: '起卦数必须是整数。' };
      if (num < 1 || num > 100) return { ok: false, message: '起卦数范围为 1-100。' };
      numbers.push(num);
    }

    const timestampMs =
      timeMode === 'now'
        ? Date.now()
        : (() => {
            if (!customDateTime) return NaN;
            const ms = new Date(customDateTime).getTime();
            return ms;
          })();

    if (!Number.isFinite(timestampMs)) {
      return { ok: false, message: '请选择有效的起卦时间。' };
    }

    return { ok: true, numbers, timestampMs };
  }

  function handleRandomRoll() {
    setError('');
    if (rollingRef.current !== null) window.clearInterval(rollingRef.current);

    const start = Date.now();
    const durationMs = 650;
    const intervalMs = 60;

    rollingRef.current = window.setInterval(() => {
      const next = Array.from({ length: 6 }, () => String(randomInt(1, 100)));
      setNums(next);

      if (Date.now() - start >= durationMs) {
        if (rollingRef.current !== null) window.clearInterval(rollingRef.current);
        rollingRef.current = null;
      }
    }, intervalMs);
  }

  function handleDelete(id: string) {
    const next = history.filter((r) => r.id !== id);
    setHistory(next);
    saveHistory(next);
  }

  function handleSubmit() {
    const res = validate();
    if (!res.ok) {
      setError(res.message);
      return;
    }

    const id = globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `local-${Date.now()}`;

    // 起卦数（六数）
    const nums = res.numbers as [number, number, number, number, number, number];
    const timestamp = Math.floor(res.timestampMs / 1000);
    const date = new Date(res.timestampMs);

    // ---------- 计算五兆盘核心字段 ----------
    // 兆：第 1 个数；五乡支五行：后 5 个数
    const zhao = numToWuXing(nums[0]);
    const zhiList = nums.slice(1).map(numToWuXing) as WuXing[];

    // 四值干支
    const siZhi = getSiZhi(date);

    // 六神：伏（日干）、行（月支）
    const fu = getFuLiuShen(siZhi.dayGan ?? '甲');
    const xing = getXingLiuShen(siZhi.monthZhi ?? '子');

    // 各乡：六亲 + 关系 + 伏/行
    const xiangData = XIANG_ORDER.map((xiang, idx) => {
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

    // 节气提示文本
    const jieqiHint = formatJieQiPlain(getJieQiInfo(date));

    // 先组装“不含 piYu 的排盘快照”，再由生成器算出 piYu
    const baseNoPiYu: WuZhaoPanWithoutPiYu = {
      id,
      name: name.trim(),
      question: question.trim(),
      timestamp,
      zhao,
      numbers: nums,
      zhiList,
      fuLiuShen: { zhaoShen: fu.zhaoShen, xiangShen: fu.xiangShen },
      xingLiuShen: xing,
      xiangData,
      siZhi,
      jieqiHint
    };

    // ---------- 计算结构化批语 ----------
    const piYu = generatePiYu(baseNoPiYu);

    const pan: WuZhaoPan = { ...baseNoPiYu, piYu };

    // ---------- 每次起卦自动保存（localStorage） ----------
    // 记录结构按需求包含 pan 与 piYu 两个字段。
    const record = { ...pan, pan, piYu };

    const nextHistory = [record, ...history];
    setHistory(nextHistory);
    saveHistory(nextHistory);

    navigate(`/result/${record.id}`, { state: { record } });
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <section className="rounded-2xl border border-stone-200 bg-[#F5F0E8] p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="font-serif text-3xl font-semibold tracking-wide text-[#C9372C]">AI五兆排盘</div>
            <div className="mt-1 text-sm text-stone-500">敦煌遗珍</div>
          </div>
          <div
            className="grid h-10 w-10 place-items-center rounded-full border border-stone-300 bg-white/70 font-serif text-sm text-[#C9372C]"
            aria-hidden="true"
            title="印章"
          >
            兆
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-stone-300" />
          <div className="text-xs text-stone-400">• • •</div>
          <div className="h-px flex-1 bg-stone-300" />
        </div>
      </section>

      {/* Core divination form */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm hover:shadow-md">
        <div className="grid gap-5">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2 font-sans">
              <span className="text-sm font-medium text-stone-700">事主</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="您的姓名"
                className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#C9372C]"
              />
            </label>

            <label className="grid gap-2 font-sans">
              <span className="text-sm font-medium text-stone-700">占问</span>
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="如：问升职、问姻缘..."
                className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#C9372C]"
              />
            </label>
          </div>

          <div className="grid gap-3">
            <div className="text-sm font-medium text-stone-700">时间选择</div>
            <div className="inline-flex w-full overflow-hidden rounded-lg border border-stone-200 bg-stone-50 p-1 md:w-fit">
              <button
                type="button"
                className={[
                  'px-3 py-1.5 text-sm transition-colors rounded-md',
                  timeMode === 'now' ? 'bg-white shadow-sm text-stone-900' : 'text-stone-600 hover:text-stone-900'
                ].join(' ')}
                onClick={() => setTimeMode('now')}
              >
                当前时间
              </button>
              <button
                type="button"
                className={[
                  'px-3 py-1.5 text-sm transition-colors rounded-md',
                  timeMode === 'custom'
                    ? 'bg-white shadow-sm text-stone-900'
                    : 'text-stone-600 hover:text-stone-900'
                ].join(' ')}
                onClick={() => setTimeMode('custom')}
              >
                选择时间
              </button>
            </div>

            {timeMode === 'custom' ? (
              <div className="grid gap-2">
                <div className="text-xs text-stone-500">选择年月日时</div>
                <input
                  type="datetime-local"
                  value={customDateTime}
                  onChange={(e) => setCustomDateTime(e.target.value)}
                  className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#C9372C] md:max-w-sm"
                />
              </div>
            ) : null}
          </div>

          <div className="grid gap-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 flex-wrap items-baseline gap-2">
                <span className="text-sm font-medium text-stone-700">起卦数</span>
                <span className="text-xs text-stone-500">（1~99）</span>
              </div>
              <button
                type="button"
                className="rounded-lg bg-[#D4AF37] px-3 py-2 text-sm font-medium text-ink shadow-sm hover:opacity-95"
                onClick={handleRandomRoll}
              >
                随机摇卦
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {nums.map((v, idx) => (
                <input
                  key={idx}
                  inputMode="numeric"
                  value={v}
                  onChange={(e) => {
                    setNums((prev) => {
                      const next = [...prev];
                      next[idx] = e.target.value.replace(/[^\d]/g, '').slice(0, 3);
                      return next;
                    });
                  }}
                  className="w-12 rounded-lg border border-stone-200 bg-white px-2 py-2 text-center text-sm outline-none focus:border-[#C9372C]"
                  aria-label={`起卦数 ${idx + 1}`}
                />
              ))}
            </div>
          </div>

          {error ? <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}

          <div className="pt-1">
            <button
              type="button"
              className={[
                'w-full md:w-80',
                'rounded-lg bg-[#C9372C] px-4 py-3',
                'text-base font-semibold text-white',
                'shadow-sm hover:opacity-95'
              ].join(' ')}
              onClick={handleSubmit}
            >
              开始排盘
            </button>
          </div>
        </div>
      </section>

      {/* History */}
      <section className="space-y-4">
        <div className="border-l-4 border-[#C9372C] pl-3 font-serif text-lg font-semibold text-stone-800">
          最近占验
        </div>

        {recent5.length === 0 ? (
          <div className="rounded-lg border border-stone-200 bg-white p-6 text-center text-sm text-stone-600 shadow-sm">
            暂无记录，请起新卦
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {recent5.map((r) => (
              <HistoryCard key={r.id} record={r} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </section>

      {/* 底部随机文案：两侧伸缩线 + 点 + 文案（随文案长短自动平衡） */}
      <section className="rounded-2xl border border-stone-200 bg-[#F5F0E8]/90 p-5 shadow-sm sm:p-6">
        <div
          className="home-quote-fade-in flex w-full items-center gap-2 sm:gap-2.5"
          role="status"
          aria-live="polite"
        >
          <span className="h-px min-w-6 flex-1 bg-stone-300/75" aria-hidden />
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-stone-400/80" aria-hidden />
          <p className="max-w-[min(26rem,calc(100%-3.5rem))] shrink-0 text-balance text-center text-xs leading-relaxed text-stone-500/90 sm:text-[13px]">
            {footerQuote}
          </p>
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-stone-400/80" aria-hidden />
          <span className="h-px min-w-6 flex-1 bg-stone-300/75" aria-hidden />
        </div>
      </section>
    </div>
  );
}

