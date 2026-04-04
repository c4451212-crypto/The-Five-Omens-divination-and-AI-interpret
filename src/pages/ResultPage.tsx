import { Link, useLocation, useParams } from 'react-router-dom';
import type { WuZhaoPan } from '../types/wuzhao';

export function ResultPage() {
  const { id } = useParams();
  const location = useLocation();

  const state = location.state as undefined | { recordId?: string; record?: WuZhaoPan };
  const recordId = id ?? state?.recordId;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">排盘结果</h1>
        <Link
          to="/"
          className="rounded-lg border border-ink/15 bg-paper px-3 py-2 text-sm hover:bg-ink/5"
        >
          再起一卦
        </Link>
      </div>

      {recordId ? (
        <div className="rounded-xl border border-ink/10 bg-paper p-3 text-sm text-ink/70">
          记录ID：<span className="font-mono text-ink">{recordId}</span>
        </div>
      ) : null}

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-ink/10 bg-white/60 p-6">
          <div className="text-sm text-ink/70">盘象（占位）</div>
          <div className="mt-3 grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-wuxing-wood/10 p-4">木乡</div>
            <div className="rounded-xl bg-wuxing-fire/10 p-4">火乡</div>
            <div className="rounded-xl bg-wuxing-metal/10 p-4">金乡</div>
            <div className="col-span-3 rounded-xl bg-paper p-4">
              <div className="text-sm text-ink/70">中宫兆（占位）</div>
              <div className="mt-1 text-lg font-semibold">兆</div>
            </div>
            <div className="rounded-xl bg-wuxing-earth/10 p-4">土乡</div>
            <div className="rounded-xl bg-wuxing-water/10 p-4">水乡</div>
          </div>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-white/60 p-6">
          <div className="text-sm text-ink/70">批语（占位）</div>
          <div className="mt-3 space-y-3">
            <div className="rounded-xl border border-ink/10 bg-paper p-4">
              <div className="text-sm font-medium">大势</div>
              <div className="mt-1 text-sm text-ink/70">待接入规则引擎与AI解读。</div>
            </div>
            <div className="rounded-xl border border-ink/10 bg-paper p-4">
              <div className="text-sm font-medium">五乡详批</div>
              <div className="mt-1 text-sm text-ink/70">待接入。</div>
            </div>
          </div>
        </div>
      </section>

      <footer className="text-xs text-ink/60">
        五兆卜法为传统文化研究，非科学预测；仅供娱乐参考。
      </footer>
    </div>
  );
}

