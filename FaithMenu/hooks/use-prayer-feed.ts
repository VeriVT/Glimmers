"use client";

import { useEffect, useMemo, useState } from "react";

import { getBrowserSupabaseClient } from "@/lib/supabase-browser";
import { mapPrayerRow } from "@/lib/transformers";
import type { PrayerRecord } from "@/lib/types";

interface UsePrayerFeedResult {
  prayers: PrayerRecord[];
  isLoading: boolean;
  error: string | null;
}

export function usePrayerFeed(channelId: string) {
  const [state, setState] = useState<UsePrayerFeedResult>({
    prayers: [],
    isLoading: true,
    error: null
  });

  useEffect(() => {
    if (!channelId) {
      return;
    }

    const supabase = (() => {
      try {
        return getBrowserSupabaseClient();
      } catch (error) {
        setState({
          prayers: [],
          isLoading: false,
          error: error instanceof Error ? error.message : "Unable to initialize Supabase."
        });
        return null;
      }
    })();

    if (!supabase) {
      return;
    }

    const client = supabase;
    let isActive = true;

    async function loadInitialPrayers() {
      const { data, error } = await client
        .from("prayers")
        .select("*")
        .eq("channel_id", channelId)
        .eq("status", "approved")
        .order("is_anointed", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(25);

      if (!isActive) {
        return;
      }

      if (error) {
        setState({
          prayers: [],
          isLoading: false,
          error: error.message
        });
        return;
      }

      setState({
        prayers: (data ?? []).map(mapPrayerRow),
        isLoading: false,
        error: null
      });
    }

    void loadInitialPrayers();

    const channel = client
      .channel(`prayers:${channelId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "prayers",
          filter: `channel_id=eq.${channelId}`
        },
        () => {
          void loadInitialPrayers();
        }
      )
      .subscribe();

    return () => {
      isActive = false;
      void client.removeChannel(channel);
    };
  }, [channelId]);

  return useMemo(() => state, [state]);
}
