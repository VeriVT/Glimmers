"use client";

import { useEffect, useMemo, useState } from "react";

import { getDefaultChannelId } from "@/lib/env";

interface TwitchAuthPayload {
  channelId: string;
  clientId: string;
  token: string;
  helixToken?: string;
  userId: string;
}

interface TwitchContextPayload {
  theme?: "light" | "dark";
}

interface TwitchExtensionState {
  channelId: string;
  token: string | null;
  role: string;
  theme: "light" | "dark";
  isInsideTwitch: boolean;
}

declare global {
  interface Window {
    Twitch?: {
      ext?: {
        onAuthorized: (callback: (auth: TwitchAuthPayload) => void) => void;
        onContext: (
          callback: (
            context: TwitchContextPayload,
            changed: string[]
          ) => void
        ) => void;
      };
    };
  }
}

function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padding = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  return atob(`${normalized}${padding}`);
}

function parseRoleFromToken(token: string | null): string {
  if (!token) {
    return "viewer";
  }

  try {
    const payload = token.split(".")[1];

    if (!payload) {
      return "viewer";
    }

    const parsed = JSON.parse(decodeBase64Url(payload));
    return parsed.role ?? "viewer";
  } catch {
    return "viewer";
  }
}

export function useTwitchExtension() {
  const [state, setState] = useState<TwitchExtensionState>({
    channelId: getDefaultChannelId(),
    token: null,
    role: "viewer",
    theme: "dark",
    isInsideTwitch: false
  });

  useEffect(() => {
    const helper = window.Twitch?.ext;

    if (!helper) {
      return;
    }

    helper.onAuthorized((auth) => {
      setState((current) => ({
        ...current,
        channelId: auth.channelId || current.channelId,
        token: auth.token,
        role: parseRoleFromToken(auth.token),
        isInsideTwitch: true
      }));
    });

    helper.onContext((context) => {
      setState((current) => ({
        ...current,
        theme: context.theme ?? current.theme
      }));
    });
  }, []);

  return useMemo(() => state, [state]);
}
