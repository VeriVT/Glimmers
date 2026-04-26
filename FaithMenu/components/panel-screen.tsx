"use client";

import { FaithMeterCard } from "@/components/faith-meter-card";
import { PrayerWallCard } from "@/components/prayer-wall-card";
import { SectionCard } from "@/components/section-card";
import { Shell } from "@/components/shell";
import { StatusBanner } from "@/components/status-banner";
import { useFaithMeter } from "@/hooks/use-faith-meter";
import { usePrayerFeed } from "@/hooks/use-prayer-feed";
import { useTwitchExtension } from "@/hooks/use-twitch-extension";

export function PanelScreen() {
  const twitch = useTwitchExtension();
  const prayers = usePrayerFeed(twitch.channelId);
  const meter = useFaithMeter(twitch.channelId);

  const authStateLabel =
    twitch.isInsideTwitch && twitch.token ? "Connected to Twitch" : "Demo mode";

  return (
    <Shell
      eyebrow="Viewer surface"
      title="Prayer Wall"
      description="A cozy panel for approved prayers, confessions, gratitude, omens, and community faith progress."
    >
      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4">
          <FaithMeterCard
            meter={meter.meter}
            isLoading={meter.isLoading}
            error={meter.error}
          />

          <SectionCard
            title="Latest prayers"
            description="Approved prayers appear here automatically. Mods can anoint standout entries in the config view."
          >
            <PrayerWallCard
              prayers={prayers.prayers}
              isLoading={prayers.isLoading}
              error={prayers.error}
            />
          </SectionCard>
        </div>

        <div className="space-y-4">
          <StatusBanner
            label="Connection"
            value={authStateLabel}
            tone={twitch.isInsideTwitch ? "good" : "warn"}
          />
          <StatusBanner label="Channel" value={twitch.channelId || "Unknown"} />
          <StatusBanner label="Viewer role" value={twitch.role || "viewer"} />

          <SectionCard
            title="How it flows"
            description="MixItUp redemptions hit the webhook, the backend writes to Supabase, and the panel updates in realtime."
          >
            <ol className="space-y-3 text-sm leading-6 text-slate-300">
              <li>1. Viewer redeems a faith action in chat.</li>
              <li>2. MixItUp posts the event to the edge function.</li>
              <li>3. Approved content lands here without a refresh.</li>
            </ol>
          </SectionCard>

          <SectionCard
            title="Safety defaults"
            description="Pending-only flows are enabled for risky categories so this does not become a regret simulator."
          >
            <ul className="space-y-3 text-sm leading-6 text-slate-300">
              <li>Duplicate window and blocked terms auto-hold new entries.</li>
              <li>Confessions default to manual review.</li>
              <li>Only broadcaster-signed requests can moderate content.</li>
            </ul>
          </SectionCard>
        </div>
      </div>
    </Shell>
  );
}