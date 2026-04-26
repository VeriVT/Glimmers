import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/button";
import { Input } from "@/components/input";
import { SectionCard } from "@/components/section-card";
import { formatRelativeTime } from "@/lib/format";
import { categoryLabelMap, prayerCategories } from "@/lib/moderation";
import type {
  ChannelSettingsRecord,
  PrayerRecord
} from "@/lib/types";

interface ModQueueCardProps {
  pendingPrayers: PrayerRecord[];
  settings: ChannelSettingsRecord | null;
  isLoading: boolean;
  error: string | null;
  isReadOnly: boolean;
  actionId: string | null;
  saveBusy: boolean;
  onModerate: (id: string, action: "approve" | "reject" | "anoint") => void;
  onSaveSettings: (values: {
    threshold: number;
    autoApproveCategories: string[];
    duplicateWindowSeconds: number;
    blockedTerms: string[];
  }) => void;
}

export function ModQueueCard({
  pendingPrayers,
  settings,
  isLoading,
  error,
  isReadOnly,
  actionId,
  saveBusy,
  onModerate,
  onSaveSettings
}: ModQueueCardProps) {
  const defaultAutoApproveCategories = useMemo(
    () => settings?.autoApproveCategories ?? ["gratitude", "blessing"],
    [settings]
  );
  const defaultBlockedTerms = useMemo(() => settings?.blockedTerms ?? [], [settings]);

  return (
    <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
      <SectionCard
        title="Moderation queue"
        description="Approve safe entries, reject cursed nonsense, or anoint the exceptional ones."
      >
        {error ? (
          <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
            {error}
          </div>
        ) : null}

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="glass-panel rounded-3xl p-4">
                <div className="h-4 w-32 animate-pulse rounded-full bg-white/10" />
                <div className="mt-3 h-4 w-full animate-pulse rounded-full bg-white/10" />
              </div>
            ))}
          </div>
        ) : pendingPrayers.length ? (
          <div className="space-y-3">
            {pendingPrayers.map((prayer) => {
              const isBusy = actionId === prayer.id;

              return (
                <article key={prayer.id} className="glass-panel rounded-3xl p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.25em] text-slate-300">
                      {categoryLabelMap[prayer.category] ?? prayer.category}
                    </span>
                    <span className="text-xs text-slate-400">
                      {formatRelativeTime(prayer.createdAt)}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-white">
                    {prayer.message}
                  </p>

                  <div className="mt-4 text-xs text-slate-400">
                    submitted by {prayer.displayName}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button
                      variant="primary"
                      disabled={isReadOnly || isBusy}
                      onClick={() => onModerate(prayer.id, "approve")}
                    >
                      {isBusy ? "Working..." : "Approve"}
                    </Button>
                    <Button
                      disabled={isReadOnly || isBusy}
                      onClick={() => onModerate(prayer.id, "anoint")}
                    >
                      Anoint
                    </Button>
                    <Button
                      variant="danger"
                      disabled={isReadOnly || isBusy}
                      onClick={() => onModerate(prayer.id, "reject")}
                    >
                      Reject
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : isReadOnly ? (
          <div className="rounded-2xl border border-gold/25 bg-gold/10 px-4 py-4 text-sm leading-6 text-gold">
            Read-only preview: open this page in Twitch Config/Live Config as the
            broadcaster to moderate pending prayers.
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-sm leading-6 text-slate-300">
            Queue is clear. New held prayers will appear here automatically.
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="Channel settings"
        description="Tune the miracle threshold and choose categories that can skip the queue."
      >
        <SettingsForm
          defaultThreshold={settings?.threshold ?? 500}
          defaultAutoApproveCategories={defaultAutoApproveCategories}
          defaultDuplicateWindowSeconds={settings?.duplicateWindowSeconds ?? 300}
          defaultBlockedTerms={defaultBlockedTerms}
          isReadOnly={isReadOnly}
          saveBusy={saveBusy}
          onSubmit={onSaveSettings}
        />
      </SectionCard>
    </div>
  );
}

interface SettingsFormProps {
  defaultThreshold: number;
  defaultAutoApproveCategories: string[];
  defaultDuplicateWindowSeconds: number;
  defaultBlockedTerms: string[];
  isReadOnly: boolean;
  saveBusy: boolean;
  onSubmit: (values: {
    threshold: number;
    autoApproveCategories: string[];
    duplicateWindowSeconds: number;
    blockedTerms: string[];
  }) => void;
}

function SettingsForm({
  defaultThreshold,
  defaultAutoApproveCategories,
  defaultDuplicateWindowSeconds,
  defaultBlockedTerms,
  isReadOnly,
  saveBusy,
  onSubmit
}: SettingsFormProps) {
  const [thresholdInput, setThresholdInput] = useState(String(defaultThreshold));
  const [duplicateWindowInput, setDuplicateWindowInput] = useState(
    String(defaultDuplicateWindowSeconds)
  );
  const [blockedTermsInput, setBlockedTermsInput] = useState(
    defaultBlockedTerms.join(", ")
  );
  const [selectedAutoApprove, setSelectedAutoApprove] = useState<string[]>(
    defaultAutoApproveCategories
  );

  useEffect(() => {
    setThresholdInput(String(defaultThreshold));
  }, [defaultThreshold]);

  useEffect(() => {
    setDuplicateWindowInput(String(defaultDuplicateWindowSeconds));
  }, [defaultDuplicateWindowSeconds]);

  useEffect(() => {
    setBlockedTermsInput(defaultBlockedTerms.join(", "));
  }, [defaultBlockedTerms]);

  useEffect(() => {
    setSelectedAutoApprove(defaultAutoApproveCategories);
  }, [defaultAutoApproveCategories]);

  function toggleCategory(category: string) {
    setSelectedAutoApprove((current) => {
      if (current.includes(category)) {
        return current.filter((value) => value !== category);
      }

      return [...current, category];
    });
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();

        const parsedThreshold = Number(thresholdInput);
        const threshold =
          Number.isFinite(parsedThreshold) && parsedThreshold > 0
            ? Math.trunc(parsedThreshold)
            : defaultThreshold;
        const parsedDuplicateWindow = Number(duplicateWindowInput);
        const duplicateWindowSeconds =
          Number.isFinite(parsedDuplicateWindow) && parsedDuplicateWindow >= 0
            ? Math.trunc(parsedDuplicateWindow)
            : defaultDuplicateWindowSeconds;
        const blockedTerms = blockedTermsInput
          .split(",")
          .map((value) => value.trim().toLowerCase())
          .filter(Boolean);

        onSubmit({
          threshold,
          autoApproveCategories: selectedAutoApprove.map((value) =>
            value.trim().toLowerCase()
          ),
          duplicateWindowSeconds,
          blockedTerms
        });
      }}
    >
      <div className="space-y-2">
        <label
          htmlFor="threshold"
          className="block text-sm font-medium text-slate-200"
        >
          Miracle threshold
        </label>
        <Input
          id="threshold"
          name="threshold"
          type="number"
          min={1}
          value={thresholdInput}
          onChange={(event) => setThresholdInput(event.target.value)}
          disabled={isReadOnly || saveBusy}
        />
      </div>

      <div className="space-y-2">
        <p className="block text-sm font-medium text-slate-200">
          Auto-approve categories
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {prayerCategories.map((category) => {
            const checked = selectedAutoApprove.includes(category);

            return (
              <label
                key={category}
                className="inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleCategory(category)}
                  disabled={isReadOnly || saveBusy}
                  className="h-4 w-4 rounded border-white/20 bg-black/30 text-faith focus:ring-faith/60"
                />
                <span>{categoryLabelMap[category] ?? category}</span>
              </label>
            );
          })}
        </div>
        <p className="text-xs leading-5 text-slate-400">
          Choose which categories skip the moderation queue automatically.
        </p>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="duplicateWindowSeconds"
          className="block text-sm font-medium text-slate-200"
        >
          Duplicate window (seconds)
        </label>
        <Input
          id="duplicateWindowSeconds"
          name="duplicateWindowSeconds"
          type="number"
          min={0}
          value={duplicateWindowInput}
          onChange={(event) => setDuplicateWindowInput(event.target.value)}
          disabled={isReadOnly || saveBusy}
        />
        <p className="text-xs leading-5 text-slate-400">
          Prayer submissions with matching message text inside this window are held.
        </p>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="blockedTerms"
          className="block text-sm font-medium text-slate-200"
        >
          Blocked terms
        </label>
        <Input
          id="blockedTerms"
          name="blockedTerms"
          value={blockedTermsInput}
          onChange={(event) => setBlockedTermsInput(event.target.value)}
          placeholder="slur1, phrase2"
          disabled={isReadOnly || saveBusy}
        />
        <p className="text-xs leading-5 text-slate-400">
          Comma-separated terms. Any match will hold prayer submissions for review.
        </p>
      </div>

      <Button type="submit" variant="primary" disabled={isReadOnly || saveBusy}>
        {saveBusy ? "Saving..." : "Save settings"}
      </Button>
    </form>
  );
}
