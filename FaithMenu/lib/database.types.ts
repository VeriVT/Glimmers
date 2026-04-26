export interface Database {
  public: {
    Tables: {
      prayers: {
        Row: {
          id: string;
          channel_id: string;
          twitch_user_id: string | null;
          display_name: string;
          category: string;
          message: string;
          status: string;
          is_anointed: boolean;
          source: string;
          created_at: string;
          moderated_at: string | null;
          moderated_by: string | null;
        };
        Insert: {
          id?: string;
          channel_id: string;
          twitch_user_id?: string | null;
          display_name: string;
          category: string;
          message: string;
          status?: string;
          is_anointed?: boolean;
          source?: string;
          created_at?: string;
          moderated_at?: string | null;
          moderated_by?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["prayers"]["Insert"]>;
      };
      faith_meter: {
        Row: {
          channel_id: string;
          total_points: number;
          threshold: number;
          updated_at: string;
        };
        Insert: {
          channel_id: string;
          total_points?: number;
          threshold?: number;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["faith_meter"]["Insert"]>;
      };
      channel_settings: {
        Row: {
          channel_id: string;
          threshold: number;
          auto_approve_categories: string[];
          duplicate_window_seconds: number;
          blocked_terms: string[];
          updated_at: string;
        };
        Insert: {
          channel_id: string;
          threshold?: number;
          auto_approve_categories?: string[];
          duplicate_window_seconds?: number;
          blocked_terms?: string[];
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["channel_settings"]["Insert"]>;
      };
      redeem_events: {
        Row: {
          id: string;
          channel_id: string;
          redemption_type: string;
          payload: Record<string, unknown>;
          processed_at: string;
        };
        Insert: {
          id: string;
          channel_id: string;
          redemption_type: string;
          payload: Record<string, unknown>;
          processed_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["redeem_events"]["Insert"]>;
      };
      faith_events: {
        Row: {
          id: string;
          channel_id: string;
          delta: number;
          event_type: string;
          actor_name: string;
          source: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          channel_id: string;
          delta: number;
          event_type: string;
          actor_name: string;
          source?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["faith_events"]["Insert"]>;
      };
    };
  };
}
