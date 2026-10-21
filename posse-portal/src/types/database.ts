export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17";
  };
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: {
          extensions?: Json;
          operationName?: string;
          query?: string;
          variables?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      class_rooms: {
        Row: {
          id: number;
          name: string;
        };
        Insert: {
          id: number;
          name: string;
        };
        Update: {
          id?: number;
          name?: string;
        };
        Relationships: [];
      };
      direct_messages: {
        Row: {
          notice_id: number;
          recipient_id: string;
        };
        Insert: {
          notice_id: number;
          recipient_id: string;
        };
        Update: {
          notice_id?: number;
          recipient_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "direct_messages_notice_id_fkey";
            columns: ["notice_id"];
            isOneToOne: true;
            referencedRelation: "notices";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "direct_messages_recipient_id_fkey";
            columns: ["recipient_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      folders: {
        Row: {
          archived: boolean;
          class_room_id: number | null;
          id: number;
          name: string;
          parent_id: number | null;
          term: Database["public"]["Enums"]["term"] | null;
        };
        Insert: {
          archived?: boolean;
          class_room_id?: number | null;
          id?: number;
          name: string;
          parent_id?: number | null;
          term?: Database["public"]["Enums"]["term"] | null;
        };
        Update: {
          archived?: boolean;
          class_room_id?: number | null;
          id?: number;
          name?: string;
          parent_id?: number | null;
          term?: Database["public"]["Enums"]["term"] | null;
        };
        Relationships: [
          {
            foreignKeyName: "folders_class_room_id_fkey";
            columns: ["class_room_id"];
            isOneToOne: false;
            referencedRelation: "class_rooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "folders_parent_id_fkey";
            columns: ["parent_id"];
            isOneToOne: false;
            referencedRelation: "folders";
            referencedColumns: ["id"];
          },
        ];
      };
      groups: {
        Row: {
          archived: boolean;
          category: Database["public"]["Enums"]["group_category"];
          created_at: string;
          created_by: string | null;
          description: string;
          ends_on: string;
          folder_id: number | null;
          hashtag: string;
          id: number;
          image_path: string | null;
          name: string;
          starts_on: string;
          updated_at: string;
        };
        Insert: {
          archived?: boolean;
          category: Database["public"]["Enums"]["group_category"];
          created_at?: string;
          created_by?: string | null;
          description: string;
          ends_on: string;
          folder_id?: number | null;
          hashtag: string;
          id?: number;
          image_path?: string | null;
          name: string;
          starts_on: string;
          updated_at?: string;
        };
        Update: {
          archived?: boolean;
          category?: Database["public"]["Enums"]["group_category"];
          created_at?: string;
          created_by?: string | null;
          description?: string;
          ends_on?: string;
          folder_id?: number | null;
          hashtag?: string;
          id?: number;
          image_path?: string | null;
          name?: string;
          starts_on?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "groups_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "groups_folder_id_fkey";
            columns: ["folder_id"];
            isOneToOne: false;
            referencedRelation: "folders";
            referencedColumns: ["id"];
          },
        ];
      };
      notice_attachments: {
        Row: {
          file_name: string;
          id: number;
          mime_type: string;
          notice_id: number;
          path: string;
        };
        Insert: {
          file_name: string;
          id?: number;
          mime_type: string;
          notice_id: number;
          path: string;
        };
        Update: {
          file_name?: string;
          id?: number;
          mime_type?: string;
          notice_id?: number;
          path?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notice_attachments_notice_id_fkey";
            columns: ["notice_id"];
            isOneToOne: false;
            referencedRelation: "notices";
            referencedColumns: ["id"];
          },
        ];
      };
      notice_comment_likes: {
        Row: {
          comment_id: number;
          created_at: string;
          user_id: string;
        };
        Insert: {
          comment_id: number;
          created_at?: string;
          user_id: string;
        };
        Update: {
          comment_id?: number;
          created_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notice_comment_likes_comment_id_fkey";
            columns: ["comment_id"];
            isOneToOne: false;
            referencedRelation: "notice_comments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notice_comment_likes_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      notice_comment_reads: {
        Row: {
          notice_id: number;
          seen_at: string;
          user_id: string;
        };
        Insert: {
          notice_id: number;
          seen_at?: string;
          user_id: string;
        };
        Update: {
          notice_id?: number;
          seen_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notice_comment_reads_notice_id_fkey";
            columns: ["notice_id"];
            isOneToOne: false;
            referencedRelation: "notices";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notice_comment_reads_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      notice_comments: {
        Row: {
          author_id: string;
          body: string;
          created_at: string;
          id: number;
          notice_id: number;
          updated_at: string;
        };
        Insert: {
          author_id: string;
          body: string;
          created_at?: string;
          id?: number;
          notice_id: number;
          updated_at?: string;
        };
        Update: {
          author_id?: string;
          body?: string;
          created_at?: string;
          id?: number;
          notice_id?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notice_comments_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notice_comments_notice_id_fkey";
            columns: ["notice_id"];
            isOneToOne: false;
            referencedRelation: "notices";
            referencedColumns: ["id"];
          },
        ];
      };
      notice_favorites: {
        Row: {
          created_at: string;
          notice_id: number;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          notice_id: number;
          user_id: string;
        };
        Update: {
          created_at?: string;
          notice_id?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notice_favorites_notice_id_fkey";
            columns: ["notice_id"];
            isOneToOne: false;
            referencedRelation: "notices";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notice_favorites_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      notice_reads: {
        Row: {
          notice_id: number;
          read_at: string;
          user_id: string;
        };
        Insert: {
          notice_id: number;
          read_at?: string;
          user_id: string;
        };
        Update: {
          notice_id?: number;
          read_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notice_reads_notice_id_fkey";
            columns: ["notice_id"];
            isOneToOne: false;
            referencedRelation: "notices";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notice_reads_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      notices: {
        Row: {
          author_id: string;
          body: string | null;
          created_at: string;
          group_id: number | null;
          id: number;
          recommended_until: string | null;
          role_id: number | null;
          title: string;
          updated_at: string;
        };
        Insert: {
          author_id: string;
          body?: string | null;
          created_at?: string;
          group_id?: number | null;
          id?: number;
          recommended_until?: string | null;
          role_id?: number | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          author_id?: string;
          body?: string | null;
          created_at?: string;
          group_id?: number | null;
          id?: number;
          recommended_until?: string | null;
          role_id?: number | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notices_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notices_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "groups";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notices_role_id_fkey";
            columns: ["role_id"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["id"];
          },
        ];
      };
      periods: {
        Row: {
          period_number: number;
          term: Database["public"]["Enums"]["term"] | null;
        };
        Insert: {
          period_number: number;
          term?: Database["public"]["Enums"]["term"] | null;
        };
        Update: {
          period_number?: number;
          term?: Database["public"]["Enums"]["term"] | null;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          class_room_id: number;
          created_at: string;
          id: string;
          membership_status: Database["public"]["Enums"]["membership_status"];
          name: string;
          period_id: number;
          updated_at: string;
        };
        Insert: {
          class_room_id: number;
          created_at?: string;
          id: string;
          membership_status?: Database["public"]["Enums"]["membership_status"];
          name: string;
          period_id: number;
          updated_at?: string;
        };
        Update: {
          class_room_id?: number;
          created_at?: string;
          id?: string;
          membership_status?: Database["public"]["Enums"]["membership_status"];
          name?: string;
          period_id?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_class_room_id_fkey";
            columns: ["class_room_id"];
            isOneToOne: false;
            referencedRelation: "class_rooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "profiles_period_id_fkey";
            columns: ["period_id"];
            isOneToOne: false;
            referencedRelation: "periods";
            referencedColumns: ["period_number"];
          },
        ];
      };
      roles: {
        Row: {
          id: number;
          name: string;
        };
        Insert: {
          id?: number;
          name: string;
        };
        Update: {
          id?: number;
          name?: string;
        };
        Relationships: [];
      };
      task_submissions: {
        Row: {
          submitted_at: string;
          task_id: number;
          user_id: string;
        };
        Insert: {
          submitted_at?: string;
          task_id: number;
          user_id: string;
        };
        Update: {
          submitted_at?: string;
          task_id?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "task_submissions_task_id_fkey";
            columns: ["task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "task_submissions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      tasks: {
        Row: {
          body: string | null;
          due_at: string;
          form_url: string | null;
          id: number;
          is_required: boolean;
          notice_id: number;
          title: string;
        };
        Insert: {
          body?: string | null;
          due_at: string;
          form_url?: string | null;
          id?: number;
          is_required?: boolean;
          notice_id: number;
          title: string;
        };
        Update: {
          body?: string | null;
          due_at?: string;
          form_url?: string | null;
          id?: number;
          is_required?: boolean;
          notice_id?: number;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tasks_notice_id_fkey";
            columns: ["notice_id"];
            isOneToOne: false;
            referencedRelation: "notices";
            referencedColumns: ["id"];
          },
        ];
      };
      user_groups: {
        Row: {
          can_post: boolean;
          group_id: number;
          user_id: string;
        };
        Insert: {
          can_post?: boolean;
          group_id: number;
          user_id: string;
        };
        Update: {
          can_post?: boolean;
          group_id?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_groups_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "groups";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_groups_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      user_roles: {
        Row: {
          role_id: number;
          user_id: string;
        };
        Insert: {
          role_id: number;
          user_id: string;
        };
        Update: {
          role_id?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_roles_role_id_fkey";
            columns: ["role_id"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_roles_user_id_fkey";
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
      [_ in never]: never;
    };
    Enums: {
      group_category:
        | "mu"
        | "yokomoku_group"
        | "harbors"
        | "savari_group"
        | "posse_group"
        | "temporary_headquarters_group"
        | "temporary_savari_group";
      membership_status: "active" | "on_leave" | "withdrawn" | "graduated";
      term: "necchu" | "kessoku";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      group_category: [
        "mu",
        "yokomoku_group",
        "harbors",
        "savari_group",
        "posse_group",
        "temporary_headquarters_group",
        "temporary_savari_group",
      ],
      membership_status: ["active", "on_leave", "withdrawn", "graduated"],
      term: ["necchu", "kessoku"],
    },
  },
} as const;
