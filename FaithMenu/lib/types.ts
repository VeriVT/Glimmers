export interface PrayerRecord {
  id: string;
  channelId: string;
  displayName: string;
  category: string;
  message: string;
  status: string;
  isAnointed: boolean;
  createdAt: string;
}

export interface FaithMeterRecord {
  channelId: string;
  totalPoints: number;
  threshold: number;
  updatedAt: string;
}

export interface ChannelSettingsRecord {
  channelId: string;
  autoApproveCategories: string[];
  threshold: number;
  duplicateWindowSeconds: number;
  blockedTerms: string[];
}

export interface ModQueueResponse {
  pendingPrayers: PrayerRecord[];
  settings: ChannelSettingsRecord | null;
}
