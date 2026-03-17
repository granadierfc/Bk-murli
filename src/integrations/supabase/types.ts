export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      murli_content: {
        Row: {
          created_at: string
          id: string
          is_published: boolean
          murli_date: string
          pages: Json
          quick_pages: Json
          subtitle: string | null
          title: string
          updated_at: string
          uploaded_by: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          is_published?: boolean
          murli_date: string
          pages?: Json
          quick_pages?: Json
          subtitle?: string | null
          title: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_published?: boolean
          murli_date?: string
          pages?: Json
          quick_pages?: Json
          subtitle?: string | null
          title?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      murli_metadata: {
        Row: {
          created_at: string
          id: string
          key_quotes: string[] | null
          keywords: string[] | null
          murli_id: string
          reading_time_minutes: number | null
          summary: string | null
          themes: string[] | null
        }
        Insert: {
          created_at?: string
          id?: string
          key_quotes?: string[] | null
          keywords?: string[] | null
          murli_id: string
          reading_time_minutes?: number | null
          summary?: string | null
          themes?: string[] | null
        }
        Update: {
          created_at?: string
          id?: string
          key_quotes?: string[] | null
          keywords?: string[] | null
          murli_id?: string
          reading_time_minutes?: number | null
          summary?: string | null
          themes?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "murli_metadata_murli_id_fkey"
            columns: ["murli_id"]
            isOneToOne: true
            referencedRelation: "murlis"
            referencedColumns: ["id"]
          },
        ]
      }
      murli_sections: {
        Row: {
          concept_tag: string | null
          created_at: string
          id: string
          is_quick_read: boolean
          murli_id: string
          section_number: number
          section_text: string
          title: string
        }
        Insert: {
          concept_tag?: string | null
          created_at?: string
          id?: string
          is_quick_read?: boolean
          murli_id: string
          section_number: number
          section_text: string
          title: string
        }
        Update: {
          concept_tag?: string | null
          created_at?: string
          id?: string
          is_quick_read?: boolean
          murli_id?: string
          section_number?: number
          section_text?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "murli_sections_murli_id_fkey"
            columns: ["murli_id"]
            isOneToOne: false
            referencedRelation: "murlis"
            referencedColumns: ["id"]
          },
        ]
      }
      murli_summaries: {
        Row: {
          content: string
          created_at: string
          created_by: string
          id: string
          is_published: boolean
          key_themes: string[] | null
          period_end: string
          period_start: string
          period_type: string
          title: string
          updated_at: string
        }
        Insert: {
          content: string
          created_at?: string
          created_by: string
          id?: string
          is_published?: boolean
          key_themes?: string[] | null
          period_end: string
          period_start: string
          period_type?: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          created_by?: string
          id?: string
          is_published?: boolean
          key_themes?: string[] | null
          period_end?: string
          period_start?: string
          period_type?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      murli_teachings: {
        Row: {
          concept_tags: string[] | null
          created_at: string
          extracted_teachings: string[] | null
          id: string
          murli_id: string
          question_prompts: string[] | null
        }
        Insert: {
          concept_tags?: string[] | null
          created_at?: string
          extracted_teachings?: string[] | null
          id?: string
          murli_id: string
          question_prompts?: string[] | null
        }
        Update: {
          concept_tags?: string[] | null
          created_at?: string
          extracted_teachings?: string[] | null
          id?: string
          murli_id?: string
          question_prompts?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "murli_teachings_murli_id_fkey"
            columns: ["murli_id"]
            isOneToOne: true
            referencedRelation: "murlis"
            referencedColumns: ["id"]
          },
        ]
      }
      murlis: {
        Row: {
          created_at: string
          full_text: string | null
          id: string
          is_published: boolean
          language: string
          murli_date: string
          title: string
          updated_at: string
          uploaded_by: string | null
        }
        Insert: {
          created_at?: string
          full_text?: string | null
          id?: string
          is_published?: boolean
          language?: string
          murli_date: string
          title: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          full_text?: string | null
          id?: string
          is_published?: boolean
          language?: string
          murli_date?: string
          title?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      qa_submissions: {
        Row: {
          admin_answer: string | null
          admin_edited_content: string | null
          content: string
          context_type: string
          created_at: string
          id: string
          likes: number
          murli_date: string | null
          murli_id: string | null
          parent_id: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          tapasya_day_number: number | null
          tapasya_series_id: string | null
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_answer?: string | null
          admin_edited_content?: string | null
          content: string
          context_type?: string
          created_at?: string
          id?: string
          likes?: number
          murli_date?: string | null
          murli_id?: string | null
          parent_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          tapasya_day_number?: number | null
          tapasya_series_id?: string | null
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_answer?: string | null
          admin_edited_content?: string | null
          content?: string
          context_type?: string
          created_at?: string
          id?: string
          likes?: number
          murli_date?: string | null
          murli_id?: string | null
          parent_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          tapasya_day_number?: number | null
          tapasya_series_id?: string | null
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "qa_submissions_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "qa_submissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qa_submissions_murli_id_fkey"
            columns: ["murli_id"]
            isOneToOne: false
            referencedRelation: "murlis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qa_submissions_tapasya_series_id_fkey"
            columns: ["tapasya_series_id"]
            isOneToOne: false
            referencedRelation: "tapasya_series"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_attempts: {
        Row: {
          answers: Json
          completed_at: string
          id: string
          quiz_id: string
          score: number
          total_questions: number
          user_id: string
        }
        Insert: {
          answers?: Json
          completed_at?: string
          id?: string
          quiz_id: string
          score?: number
          total_questions?: number
          user_id: string
        }
        Update: {
          answers?: Json
          completed_at?: string
          id?: string
          quiz_id?: string
          score?: number
          total_questions?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_questions: {
        Row: {
          created_at: string
          explanation: string | null
          id: string
          options: Json
          question_text: string
          question_type: string
          quiz_id: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          explanation?: string | null
          id?: string
          options?: Json
          question_text: string
          question_type?: string
          quiz_id: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          explanation?: string | null
          id?: string
          options?: Json
          question_text?: string
          question_type?: string
          quiz_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "quiz_questions_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quizzes: {
        Row: {
          created_at: string
          created_by: string
          id: string
          is_published: boolean
          murli_id: string
          source: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          is_published?: boolean
          murli_id: string
          source?: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          is_published?: boolean
          murli_id?: string
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quizzes_murli_id_fkey"
            columns: ["murli_id"]
            isOneToOne: false
            referencedRelation: "murlis"
            referencedColumns: ["id"]
          },
        ]
      }
      reading_progress: {
        Row: {
          completed: boolean
          created_at: string
          id: string
          last_page: number
          murli_date: string
          pages_read: number[]
          reading_mode: string
          session_count: number
          time_spent_seconds: number
          total_pages: number
          updated_at: string
          user_id: string
        }
        Insert: {
          completed?: boolean
          created_at?: string
          id?: string
          last_page?: number
          murli_date: string
          pages_read?: number[]
          reading_mode?: string
          session_count?: number
          time_spent_seconds?: number
          total_pages?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          id?: string
          last_page?: number
          murli_date?: string
          pages_read?: number[]
          reading_mode?: string
          session_count?: number
          time_spent_seconds?: number
          total_pages?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      tapasya_days: {
        Row: {
          created_at: string
          day_number: number
          discussion_points: string[]
          id: string
          media_type: string | null
          media_url: string | null
          practice_task: string | null
          reading_content: string | null
          series_id: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          day_number: number
          discussion_points?: string[]
          id?: string
          media_type?: string | null
          media_url?: string | null
          practice_task?: string | null
          reading_content?: string | null
          series_id: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          day_number?: number
          discussion_points?: string[]
          id?: string
          media_type?: string | null
          media_url?: string | null
          practice_task?: string | null
          reading_content?: string | null
          series_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tapasya_days_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "tapasya_series"
            referencedColumns: ["id"]
          },
        ]
      }
      tapasya_progress: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          day_number: number
          id: string
          journal_entry: string | null
          series_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          day_number: number
          id?: string
          journal_entry?: string | null
          series_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          day_number?: number
          id?: string
          journal_entry?: string | null
          series_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tapasya_progress_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "tapasya_series"
            referencedColumns: ["id"]
          },
        ]
      }
      tapasya_series: {
        Row: {
          cover_image_url: string | null
          created_at: string
          created_by: string
          description: string
          duration_days: number
          id: string
          is_published: boolean
          status: string
          title: string
          topic: string
          updated_at: string
        }
        Insert: {
          cover_image_url?: string | null
          created_at?: string
          created_by: string
          description?: string
          duration_days?: number
          id?: string
          is_published?: boolean
          status?: string
          title: string
          topic: string
          updated_at?: string
        }
        Update: {
          cover_image_url?: string | null
          created_at?: string
          created_by?: string
          description?: string
          duration_days?: number
          id?: string
          is_published?: boolean
          status?: string
          title?: string
          topic?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          achievement_type: string
          created_at: string
          id: string
          unlocked_at: string
          user_id: string
        }
        Insert: {
          achievement_type: string
          created_at?: string
          id?: string
          unlocked_at?: string
          user_id: string
        }
        Update: {
          achievement_type?: string
          created_at?: string
          id?: string
          unlocked_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_notes: {
        Row: {
          content: string
          created_at: string
          id: string
          murli_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          content?: string
          created_at?: string
          id?: string
          murli_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          murli_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_notes_murli_id_fkey"
            columns: ["murli_id"]
            isOneToOne: false
            referencedRelation: "murlis"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      quiz_leaderboard: {
        Row: {
          avatar_url: string | null
          avg_percentage: number | null
          display_name: string | null
          quizzes_taken: number | null
          total_questions: number | null
          total_score: number | null
          user_id: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_any_role: {
        Args: {
          _roles: Database["public"]["Enums"]["app_role"][]
          _user_id: string
        }
        Returns: boolean
      }
      get_user_permissions: {
        Args: {
          _user_id?: string
        }
        Returns: Json
      }
      get_user_roles: {
        Args: {
          _user_id?: string
        }
        Returns: Database["public"]["Enums"]["app_role"][]
      }
      admin_user_directory: {
        Args: Record<PropertyKey, never>
        Returns: {
          display_name: string | null
          email: string | null
          roles: Database["public"]["Enums"]["app_role"][]
          user_id: string
        }[]
      }
    }
    Enums: {
      app_role:
        | "owner"
        | "admin"
        | "moderator"
        | "user"
        | "murli_editor"
        | "tapasya_editor"
        | "discussion_moderator"
        | "quiz_editor"
        | "summary_editor"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "owner",
        "admin",
        "moderator",
        "user",
        "murli_editor",
        "tapasya_editor",
        "discussion_moderator",
        "quiz_editor",
        "summary_editor",
      ],
    },
  },
} as const
