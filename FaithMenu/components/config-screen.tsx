"use client";

import { useMemo, useState } from "react";

import { ModQueueCard } from "@/components/mod-queue-card";
import { Shell } from "@/components/shell";
import { StatusBanner } from "@/components/status-banner";
import { useModQueue } from "@/hooks/use-mod-queue";
import { useTwitchExtension } from "@/hooks/use-twitch-extension";

export function ConfigScreen() {
  const twitch = useTwitchExtension();
  const modQueue = useModQueue(twitch.channelId, twitch.token);
  const [actionId, setActionId] = useState<string | null>(null);
  const [saveBusy, setSaveBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const isReadOnly = useMemo(() => !twitch.isInsideTwitch || !twitch.token, [twitch]);

  function getErrorMessage(error: unknown) {
    return error instanceof Error ? error.message : "Unexpected error.";
  }

  async function handleModerate(
    prayerId: string,
    action: "approve" | "reject" | "anoint"
  ) {
    if (!twitch.token) {
      return;
    }

    setActionId(prayerId);
    setFeedback(null);

    try {
      await modQueue.moderatePrayer(prayerId, action);
      setFeedback({
        tone: "success",
        message: `Prayer ${action === "reject" ? "rejected" : "updated"} successfully.`
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: getErrorMessage(error)
      });
    } finally {
      setActionId(null);
    }
  }

  async function handleSaveSettings(values: {
    threshold: number;
    autoApproveCategories: string[];
    duplicateWindowSeconds: number;
    blockedTerms: string[];
  }) {
    if (!twitch.token) {
      return;
    }

    setSaveBusy(true);
    setFeedback(null);

    try {
      await modQueue.saveSettings(values);
      setFeedback({
        tone: "success",
        message: "Channel settings saved."
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: getErrorMessage(error)
      });
    } finally {
      setSaveBusy(false);
    }
  }

  return (
    <Shell
      eyebrow="Broadcaster surface"
      title="Mod queue + live config"
      description="Approve, reject, and anoint new prayers. Tune the miracle threshold without leaving Twitch."
    >
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-3">
          <StatusBanner
            label="Config mode"
            value={isReadOnly ? "Read-only preview" : "Broadcaster session"}
            tone={isReadOnly ? "warn" : "good"}
          />
          <StatusBanner label="Channel" value={twitch.channelId || "Unknown"} />
          <StatusBanner label="Role" value={twitch.role || "viewer"} />
        </div>

        {feedback ? (
          <div
            className={`rounded-2xl border px-4 py-3 text-sm ${
              feedback.tone === "success"
                ? "border-emerald-300/30 bg-emerald-500/10 text-emerald-100"
                : "border-rose-300/30 bg-rose-500/10 text-rose-100"
            }`}
          >
            {feedback.message}
          </div>
        ) : null}

        <ModQueueCard
          pendingPrayers={modQueue.pendingPrayers}
          settings={modQueue.settings}
          isLoading={modQueue.isLoading}
          error={modQueue.error}
          isReadOnly={isReadOnly}
          actionId={actionId}
          saveBusy={saveBusy}
          onModerate={handleModerate}
          onSaveSettings={handleSaveSettings}
        />
      </div>
    </Shell>
  );
}
