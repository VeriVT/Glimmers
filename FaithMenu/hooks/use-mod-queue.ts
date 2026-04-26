"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { createFunctionUrl, getJsonHeaders } from "@/lib/api";
import type {
  ChannelSettingsRecord,
  ModQueueResponse,
  PrayerRecord
} from "@/lib/types";

interface UseModQueueResult {
  pendingPrayers: PrayerRecord[];
  settings: ChannelSettingsRecord | null;
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  moderatePrayer: (
    prayerId: string,
    action: "approve" | "reject" | "anoint"
  ) => Promise<void>;
  saveSettings: (values: {
    threshold: number;
    autoApproveCategories: string[];
    duplicateWindowSeconds: number;
    blockedTerms: string[];
  }) => Promise<void>;
}

async function getResponseErrorMessage(response: Response) {
  const text = await response.text();

  if (!text) {
    return "Request failed.";
  }

  try {
    const parsed = JSON.parse(text) as {
      error?: { message?: string } | string;
    };

    if (typeof parsed.error === "string" && parsed.error.trim()) {
      return parsed.error;
    }

    if (
      parsed.error &&
      typeof parsed.error === "object" &&
      typeof parsed.error.message === "string" &&
      parsed.error.message.trim()
    ) {
      return parsed.error.message;
    }
  } catch {
    // no-op: plain text fallback below
  }

  return text;
}

export function useModQueue(channelId: string, token: string | null) {
  const [pendingPrayers, setPendingPrayers] = useState<PrayerRecord[]>([]);
  const [settings, setSettings] = useState<ChannelSettingsRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!channelId || !token) {
      setPendingPrayers([]);
      setSettings(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(createFunctionUrl("get-mod-queue"), {
        method: "POST",
        headers: getJsonHeaders(token),
        body: JSON.stringify({ channelId })
      });

      if (!response.ok) {
        throw new Error(await getResponseErrorMessage(response));
      }

      const data = (await response.json()) as ModQueueResponse;
      setPendingPrayers(data.pendingPrayers);
      setSettings(data.settings);
    } catch (unknownError) {
      setError(
        unknownError instanceof Error
          ? unknownError.message
          : "Unable to load moderation queue."
      );
    } finally {
      setIsLoading(false);
    }
  }, [channelId, token]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const moderatePrayer = useCallback(
    async (prayerId: string, action: "approve" | "reject" | "anoint") => {
      if (!token) {
        return;
      }

      setError(null);

      const response = await fetch(createFunctionUrl("moderate-prayer"), {
        method: "POST",
        headers: getJsonHeaders(token),
        body: JSON.stringify({
          channelId,
          prayerId,
          action
        })
      });

      if (!response.ok) {
        throw new Error(await getResponseErrorMessage(response));
      }

      await refresh();
    },
    [channelId, refresh, token]
  );

  const saveSettings = useCallback(
    async (values: {
      threshold: number;
      autoApproveCategories: string[];
      duplicateWindowSeconds: number;
      blockedTerms: string[];
    }) => {
      if (!token) {
        return;
      }

      setError(null);

      const response = await fetch(createFunctionUrl("update-settings"), {
        method: "POST",
        headers: getJsonHeaders(token),
        body: JSON.stringify({
          channelId,
          threshold: values.threshold,
          autoApproveCategories: values.autoApproveCategories,
          duplicateWindowSeconds: values.duplicateWindowSeconds,
          blockedTerms: values.blockedTerms
        })
      });

      if (!response.ok) {
        throw new Error(await getResponseErrorMessage(response));
      }

      await refresh();
    },
    [channelId, refresh, token]
  );

  return useMemo<UseModQueueResult>(
    () => ({
      pendingPrayers,
      settings,
      isLoading,
      error,
      refresh,
      moderatePrayer,
      saveSettings
    }),
    [pendingPrayers, settings, isLoading, error, refresh, moderatePrayer, saveSettings]
  );
}
