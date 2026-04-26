import { Heart, Pin } from "lucide-react";

import { formatRelativeTime } from "@/lib/format";
import { categoryLabelMap } from "@/lib/moderation";
import type { PrayerRecord } from "@/lib/types";

interface PrayerWallCardProps {
  prayers: PrayerRecord[];
  isLoading: boolean;
  error: string | null;
}

export function PrayerWallCard({
  prayers,
  isLoading,
  error
}: PrayerWallCardProps) {
  if (error) {
    return (
      <div className="glass-panel rounded-3xl p-4 text-sm text-rose-200">
        Could not load the prayer wall. {error}
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="glass-panel rounded-3xl p-4">
            <div className="h-4 w-40 animate-pulse rounded-full bg-white/10" />
            <div className="mt-3 h-4 w-full animate-pulse rounded-full bg-white/10" />
            <div className="mt-2 h-4 w-3/4 animate-pulse rounded-full bg-white/10" />
          </div>
        ))}
      </div>
    );
  }

  if (!prayers.length) {
    return (
      <div className="glass-panel rounded-3xl p-6 text-sm leading-6 text-slate-300">
        Nothing here yet, but it is extremely reverent.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {prayers.map((prayer) => (
        <article
          key={prayer.id}
          className={`glass-panel rounded-3xl p-4 transition duration-300 ${
            prayer.isAnointed ? "border-faith/25 bg-faith/10" : ""
          }`}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.25em] text-slate-300">
              {categoryLabelMap[prayer.category] ?? prayer.category}
            </span>
            {prayer.isAnointed ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-gold/25 bg-gold/10 px-3 py-1 text-[11px] uppercase tracking-[0.25em] text-gold">
                <Pin className="h-3.5 w-3.5" />
                Anointed
              </span>
            ) : null}
          </div>

          <p className="mt-4 text-sm leading-6 text-white sm:text-[15px]">
            {prayer.message}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <span className="inline-flex items-center gap-2">
              <Heart className="h-4 w-4 text-faith" />
              {prayer.displayName}
            </span>
            <span>{formatRelativeTime(prayer.createdAt)}</span>
          </div>
        </article>
      ))}
    </div>
  );
}
