import type { Database } from "@/lib/database.types";
import type {
  ChannelSettingsRecord,
  FaithMeterRecord,
  PrayerRecord
} from "@/lib/types";

type PrayerRow = Database["public"]["Tables"]["prayers"]["Row"];
type FaithMeterRow = Database["public"]["Tables"]["faith_meter"]["Row"];
type ChannelSettingsRow = Database["public"]["Tables"]["channel_settings"]["Row"];

export function mapPrayerRow(row: PrayerRow): PrayerRecord {
  return {
    id: row.id,
    channelId: row.channel_id,
    displayName: row.display_name,
    category: row.category,
    message: row.message,
    status: row.status,
    isAnointed: row.is_anointed,
    createdAt: row.created_at
  };
}

export function mapFaithMeterRow(row: FaithMeterRow): FaithMeterRecord {
  return {
    channelId: row.channel_id,
    totalPoints: row.total_points,
    threshold: row.threshold,
    updatedAt: row.updated_at
  };
}

export function mapChannelSettingsRow(
  row: ChannelSettingsRow
): ChannelSettingsRecord {
  return {
    channelId: row.channel_id,
    autoApproveCategories: row.auto_approve_categories,
    threshold: row.threshold,
    duplicateWindowSeconds: row.duplicate_window_seconds,
    blockedTerms: row.blocked_terms
  };
}
