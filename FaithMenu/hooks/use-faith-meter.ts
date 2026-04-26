"use client";

import { useEffect, useMemo, useState } from "react";

import { getBrowserSupabaseClient } from "@/lib/supabase-browser";
import { mapFaithMeterRow } from "@/lib/transformers";
import type { FaithMeterRecord } from "@/lib/types";

interface UseFaithMeterResult {
  meter: FaithMeterRecord | null;
  isLoading: boolean;
  error: string | null;
}

export function useFaithMeter(channelId: string) {
  const [state, setState] = useState<UseFaithMeterResult>({
    meter: null,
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
          meter: null,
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

    async function loadMeter() {
      const { data, error } = await client
        .from("faith_meter")
        .select("*")
        .eq("channel_id", channelId)
        .maybeSingle();

      if (!isActive) {
        return;
      }

      if (error) {
        setState({
          meter: null,
          isLoading: false,
          error: error.message
        });
        return;
      }

      setState({
        meter: data ? mapFaithMeterRow(data) : null,
        isLoading: false,
        error: null
      });
    }

    void loadMeter();

    const channel = client
      .channel(`faith-meter:${channelId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "faith_meter",
          filter: `channel_id=eq.${channelId}`
        },
        () => {
          void loadMeter();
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
