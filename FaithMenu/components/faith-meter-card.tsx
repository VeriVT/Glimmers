import { Sparkles } from "lucide-react";

import { formatNumber } from "@/lib/format";
import type { FaithMeterRecord } from "@/lib/types";

interface FaithMeterCardProps {
  meter: FaithMeterRecord | null;
  isLoading: boolean;
  error: string | null;
}

export function FaithMeterCard({
  meter,
  isLoading,
  error
}: FaithMeterCardProps) {
  if (error) {
    return (
      <div className="glass-panel rounded-3xl p-4 text-sm text-rose-200">
        Could not load the faith meter. {error}
      </div>
    );
  }

  if (isLoading || !meter) {
    return (
      <div className="glass-panel rounded-3xl p-5">
        <div className="h-5 w-40 animate-pulse rounded-full bg-white/10" />
        <div className="mt-4 h-3 w-full animate-pulse rounded-full bg-white/10" />
        <div className="mt-4 h-4 w-28 animate-pulse rounded-full bg-white/10" />
      </div>
    );
  }

  const progress = Math.min(
    100,
    Math.round((meter.totalPoints / meter.threshold) * 100)
  );
  const remaining = Math.max(0, meter.threshold - meter.totalPoints);

  return (
    <div className="glass-panel rounded-3xl p-5 shadow-glow">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-faith/70">
            Community progress
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-white">
            Faith Meter
          </h2>
        </div>
        <div className="rounded-2xl border border-faith/20 bg-faith/10 p-3 text-faith">
          <Sparkles className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-5 h-4 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-[linear-gradient(90deg,#45b6ff,#75e2ff,#d8b45f)] transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-3xl font-semibold text-white">
            {formatNumber(meter.totalPoints)}
            <span className="ml-2 text-base font-medium text-slate-400">
              / {formatNumber(meter.threshold)}
            </span>
          </p>
          <p className="mt-1 text-sm text-slate-300">
            {remaining > 0
              ? `${formatNumber(remaining)} faith left until the next miracle`
              : "Miracle threshold reached. Feed it again."}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-right">
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
            Progress
          </p>
          <p className="mt-1 text-lg font-medium text-white">{progress}%</p>
        </div>
      </div>
    </div>
  );
}
