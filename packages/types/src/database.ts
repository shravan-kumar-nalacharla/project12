// ============================================================
// STREAKDESK — Shared Database Types
// Maps every Supabase table to TypeScript types.
// NOTE: We use `type` instead of `interface` because Supabase's
// GenericTable requires Row to extend Record<string, unknown>.
// TypeScript interfaces lack implicit index signatures, causing
// the Database generic to resolve to `never`.
// Source of truth: migrations 001–004.
// ============================================================

// ── Profiles (migration 001 + 002 extensions) ──────────────

export type Profile = {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  streak_shields: number;
  notify_daily: boolean;
  notify_milestones: boolean;
  notify_battles: boolean;
  is_profile_public: boolean;
  created_at: string;
  updated_at: string;
}

export type ProfileUpdate = Partial<
  Pick<
    Profile,
    | "username"
    | "display_name"
    | "avatar_url"
    | "bio"
    | "streak_shields"
    | "notify_daily"
    | "notify_milestones"
    | "notify_battles"
    | "is_profile_public"
  >
>;

// ── Habits (migration 002) ─────────────────────────────────

export type Habit = {
  id: string;
  user_id: string;
  name: string;
  icon: string;
  color: string;
  sort_order: number;
  created_at: string;
}

export type HabitInsert = Pick<Habit, "name"> &
  Partial<Pick<Habit, "icon" | "color" | "sort_order">>;

// ── Streak Logs (migration 002) ─────────────────────────────

export type StreakLog = {
  id: string;
  user_id: string;
  habit_id: string;
  logged_date: string; // YYYY-MM-DD
  created_at: string;
}

// ── Tracker Tasks (migration 002) ───────────────────────────

export type TrackerTask = {
  id: string;
  user_id: string;
  habit_id: string | null;
  label: string;
  task_date: string; // YYYY-MM-DD
  done: boolean;
  done_at: string | null;
  created_at: string;
}

export type TrackerTaskInsert = Pick<TrackerTask, "label"> &
  Partial<Pick<TrackerTask, "habit_id" | "task_date">>;

// ── Posts (migration 002) ───────────────────────────────────

export type Post = {
  id: string;
  user_id: string;
  habit_id: string | null;
  content: string;
  image_url: string | null;
  streak_day: number | null;
  created_at: string;
}

// ── Post Likes (migration 002) ──────────────────────────────

export type PostLike = {
  post_id: string;
  user_id: string;
  created_at: string;
}

// ── Post Comments (migration 002) ───────────────────────────

export type PostComment = {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
}

// ── Battles (migration 002) ─────────────────────────────────

export type BattleStatus = "pending" | "active" | "completed" | "declined";

export type Battle = {
  id: string;
  challenger_id: string;
  opponent_id: string;
  habit_id: string | null;
  duration_days: number;
  status: BattleStatus;
  winner_id: string | null;
  started_at: string | null;
  ends_at: string | null;
  created_at: string;
}

// ── Follows (migration 004) ─────────────────────────────────

export type Follow = {
  follower_id: string;
  following_id: string;
  created_at: string;
}

// ── Rooms (migration 004) ───────────────────────────────────

export type Room = {
  id: string;
  name: string;
  description: string | null;
  category: string;
  host_id: string | null;
  max_members: number;
  is_live: boolean;
  starts_at: string | null;
  ended_at: string | null;
  created_at: string;
}

export type RoomInsert = Pick<Room, "name"> &
  Partial<Pick<Room, "description" | "category" | "max_members" | "starts_at">>;

// ── Room Members (migration 004) ────────────────────────────

export type RoomRole = "host" | "moderator" | "member";

export type RoomMember = {
  room_id: string;
  user_id: string;
  role: RoomRole;
  is_active: boolean;
  joined_at: string;
  left_at: string | null;
}

// ── Room Messages (migration 004) ───────────────────────────

export type RoomMessage = {
  id: string;
  room_id: string;
  user_id: string;
  content: string;
  created_at: string;
}

// ── Badges (migration 004) ──────────────────────────────────

export type Badge = {
  id: string;
  user_id: string;
  badge_type: string;
  metadata: Record<string, unknown>;
  earned_at: string;
}

/** Well-known badge types — extend as you add new badges */
export type BadgeType =
  | "streak_10"
  | "streak_30"
  | "streak_50"
  | "streak_100"
  | "streak_365"
  | "first_post"
  | "first_battle_win"
  | "room_host"
  | "early_adopter";

// ── Profile Layouts (migration 004) ─────────────────────────

export type ProfileLayoutWidget = {
  id: string;
  type: "streak_graph" | "dna_card" | "battle_stats" | "top_habits" | "badges" | "bio";
  x: number;
  y: number;
  w: number;
  h: number;
}

export type ProfileLayout = {
  user_id: string;
  layout_json: ProfileLayoutWidget[];
  updated_at: string;
}

// ── Leaderboard Snapshots (migration 004) ───────────────────

export type LeaderboardSnapshot = {
  id: string;
  snapshot_date: string; // YYYY-MM-DD
  user_id: string;
  category: string;
  score: number;
  rank: number | null;
  created_at: string;
}

// ── RPC Return Types ────────────────────────────────────────

export type LogStreakWithProofResult = {
  post_id: string;
  streak_day: number;
  new_logs: number;
}

export type AwardBadgeResult = {
  awarded: boolean;
  badge_id?: string;
  reason?: string;
}

// ── Supabase Database type helper ───────────────────────────
// This is a simplified version. For full generated types, use
// `npx supabase gen types typescript` against your project.

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string };
        Update: ProfileUpdate;
        Relationships: [];
      };
      habits: {
        Row: Habit;
        Insert: { user_id: string } & HabitInsert;
        Update: Partial<Habit>;
        Relationships: [
          {
            foreignKeyName: "habits_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      streak_logs: {
        Row: StreakLog;
        Insert: Pick<StreakLog, "user_id" | "habit_id" | "logged_date">;
        Update: Partial<StreakLog>;
        Relationships: [
          {
            foreignKeyName: "streak_logs_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "streak_logs_habit_id_fkey";
            columns: ["habit_id"];
            isOneToOne: false;
            referencedRelation: "habits";
            referencedColumns: ["id"];
          },
        ];
      };
      tracker_tasks: {
        Row: TrackerTask;
        Insert: { user_id: string } & TrackerTaskInsert;
        Update: Partial<TrackerTask>;
        Relationships: [
          {
            foreignKeyName: "tracker_tasks_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      posts: {
        Row: Post;
        Insert: Pick<Post, "user_id" | "content"> & Partial<Omit<Post, "user_id" | "content">>;
        Update: Partial<Post>;
        Relationships: [
          {
            foreignKeyName: "posts_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      post_likes: {
        Row: PostLike;
        Insert: Pick<PostLike, "post_id" | "user_id">;
        Update: Partial<PostLike>;
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "posts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "post_likes_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      post_comments: {
        Row: PostComment;
        Insert: Pick<PostComment, "post_id" | "user_id" | "content">;
        Update: Partial<PostComment>;
        Relationships: [
          {
            foreignKeyName: "post_comments_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "posts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "post_comments_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      battles: {
        Row: Battle;
        Insert: Pick<Battle, "challenger_id" | "opponent_id"> & Partial<Omit<Battle, "challenger_id" | "opponent_id">>;
        Update: Partial<Battle>;
        Relationships: [
          {
            foreignKeyName: "battles_challenger_id_fkey";
            columns: ["challenger_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "battles_opponent_id_fkey";
            columns: ["opponent_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      follows: {
        Row: Follow;
        Insert: Pick<Follow, "follower_id" | "following_id">;
        Update: Partial<Follow>;
        Relationships: [
          {
            foreignKeyName: "follows_follower_id_fkey";
            columns: ["follower_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "follows_following_id_fkey";
            columns: ["following_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      rooms: {
        Row: Room;
        Insert: Pick<Room, "name"> & RoomInsert & { host_id: string };
        Update: Partial<Room>;
        Relationships: [
          {
            foreignKeyName: "rooms_host_id_fkey";
            columns: ["host_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      room_members: {
        Row: RoomMember;
        Insert: Pick<RoomMember, "room_id" | "user_id">;
        Update: Partial<RoomMember>;
        Relationships: [
          {
            foreignKeyName: "room_members_room_id_fkey";
            columns: ["room_id"];
            isOneToOne: false;
            referencedRelation: "rooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "room_members_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      room_messages: {
        Row: RoomMessage;
        Insert: Pick<RoomMessage, "room_id" | "user_id" | "content">;
        Update: Partial<RoomMessage>;
        Relationships: [
          {
            foreignKeyName: "room_messages_room_id_fkey";
            columns: ["room_id"];
            isOneToOne: false;
            referencedRelation: "rooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "room_messages_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      badges: {
        Row: Badge;
        Insert: Pick<Badge, "user_id" | "badge_type"> & Partial<Pick<Badge, "metadata">>;
        Update: Partial<Badge>;
        Relationships: [
          {
            foreignKeyName: "badges_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profile_layouts: {
        Row: ProfileLayout;
        Insert: Pick<ProfileLayout, "user_id"> & Partial<Pick<ProfileLayout, "layout_json">>;
        Update: Partial<ProfileLayout>;
        Relationships: [
          {
            foreignKeyName: "profile_layouts_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      leaderboard_snapshots: {
        Row: LeaderboardSnapshot;
        Insert: Pick<LeaderboardSnapshot, "user_id" | "score"> & Partial<Omit<LeaderboardSnapshot, "user_id" | "score">>;
        Update: Partial<LeaderboardSnapshot>;
        Relationships: [
          {
            foreignKeyName: "leaderboard_snapshots_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      log_streak_with_proof: {
        Args: {
          p_user_id: string;
          p_habit_ids: string[];
          p_content: string;
          p_image_url?: string | null;
        };
        Returns: LogStreakWithProofResult;
      };
      get_current_streak: {
        Args: { p_user_id: string; p_habit_id: string };
        Returns: number;
      };
      get_best_streak: {
        Args: { p_user_id: string; p_habit_id: string };
        Returns: number;
      };
      award_badge: {
        Args: { p_user_id: string; p_badge_type: string; p_metadata?: Record<string, unknown> };
        Returns: AwardBadgeResult;
      };
      compute_leaderboard_snapshot: {
        Args: { p_category?: string };
        Returns: number;
      };
      get_follower_count: {
        Args: { p_user_id: string };
        Returns: number;
      };
      get_following_count: {
        Args: { p_user_id: string };
        Returns: number;
      };
      delete_user: {
        Args: Record<string, never>;
        Returns: void;
      };
    };
    Enums: {
      [_ in never]: never;
    };
  };
}
