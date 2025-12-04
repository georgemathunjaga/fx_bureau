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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      bureau_currency_accounts: {
        Row: {
          available_balance: number
          balance: number
          bureau_id: string
          created_at: string
          currency: Database["public"]["Enums"]["currency_code"]
          id: string
          maximum_threshold: number | null
          minimum_threshold: number | null
          updated_at: string
        }
        Insert: {
          available_balance?: number
          balance?: number
          bureau_id: string
          created_at?: string
          currency: Database["public"]["Enums"]["currency_code"]
          id?: string
          maximum_threshold?: number | null
          minimum_threshold?: number | null
          updated_at?: string
        }
        Update: {
          available_balance?: number
          balance?: number
          bureau_id?: string
          created_at?: string
          currency?: Database["public"]["Enums"]["currency_code"]
          id?: string
          maximum_threshold?: number | null
          minimum_threshold?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      daily_currency_summaries: {
        Row: {
          bureau_id: string
          closing_balance: number
          created_at: string
          currency: Database["public"]["Enums"]["currency_code"]
          id: string
          opening_balance: number
          purchase_count: number
          sale_count: number
          summary_date: string
          total_purchases: number
          total_sales: number
          updated_at: string
        }
        Insert: {
          bureau_id: string
          closing_balance?: number
          created_at?: string
          currency: Database["public"]["Enums"]["currency_code"]
          id?: string
          opening_balance?: number
          purchase_count?: number
          sale_count?: number
          summary_date?: string
          total_purchases?: number
          total_sales?: number
          updated_at?: string
        }
        Update: {
          bureau_id?: string
          closing_balance?: number
          created_at?: string
          currency?: Database["public"]["Enums"]["currency_code"]
          id?: string
          opening_balance?: number
          purchase_count?: number
          sale_count?: number
          summary_date?: string
          total_purchases?: number
          total_sales?: number
          updated_at?: string
        }
        Relationships: []
      }
      fx_transactions: {
        Row: {
          bureau_id: string
          completed_at: string | null
          created_at: string
          customer_verification_status: string | null
          exchange_rate: number
          from_amount: number
          from_currency: Database["public"]["Enums"]["currency_code"]
          gps_latitude: number | null
          gps_longitude: number | null
          id: string
          location_verified: boolean | null
          notes: string | null
          operator_id: string | null
          status: Database["public"]["Enums"]["transaction_status"]
          to_amount: number
          to_currency: Database["public"]["Enums"]["currency_code"]
          transaction_id: string
          transaction_type: Database["public"]["Enums"]["transaction_type"]
        }
        Insert: {
          bureau_id: string
          completed_at?: string | null
          created_at?: string
          customer_verification_status?: string | null
          exchange_rate: number
          from_amount: number
          from_currency: Database["public"]["Enums"]["currency_code"]
          gps_latitude?: number | null
          gps_longitude?: number | null
          id?: string
          location_verified?: boolean | null
          notes?: string | null
          operator_id?: string | null
          status?: Database["public"]["Enums"]["transaction_status"]
          to_amount: number
          to_currency: Database["public"]["Enums"]["currency_code"]
          transaction_id: string
          transaction_type: Database["public"]["Enums"]["transaction_type"]
        }
        Update: {
          bureau_id?: string
          completed_at?: string | null
          created_at?: string
          customer_verification_status?: string | null
          exchange_rate?: number
          from_amount?: number
          from_currency?: Database["public"]["Enums"]["currency_code"]
          gps_latitude?: number | null
          gps_longitude?: number | null
          id?: string
          location_verified?: boolean | null
          notes?: string | null
          operator_id?: string | null
          status?: Database["public"]["Enums"]["transaction_status"]
          to_amount?: number
          to_currency?: Database["public"]["Enums"]["currency_code"]
          transaction_id?: string
          transaction_type?: Database["public"]["Enums"]["transaction_type"]
        }
        Relationships: []
      }
      liquidity_alerts: {
        Row: {
          alert_type: string
          bureau_id: string
          created_at: string
          currency: Database["public"]["Enums"]["currency_code"]
          current_balance: number | null
          id: string
          is_resolved: boolean | null
          message: string
          resolved_at: string | null
          resolved_by: string | null
          severity: string
          threshold_value: number | null
        }
        Insert: {
          alert_type: string
          bureau_id: string
          created_at?: string
          currency: Database["public"]["Enums"]["currency_code"]
          current_balance?: number | null
          id?: string
          is_resolved?: boolean | null
          message: string
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
          threshold_value?: number | null
        }
        Update: {
          alert_type?: string
          bureau_id?: string
          created_at?: string
          currency?: Database["public"]["Enums"]["currency_code"]
          current_balance?: number | null
          id?: string
          is_resolved?: boolean | null
          message?: string
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
          threshold_value?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_liquidity_thresholds: {
        Args: {
          p_bureau_id: string
          p_currency: Database["public"]["Enums"]["currency_code"]
        }
        Returns: undefined
      }
      process_fx_transaction: {
        Args: {
          p_bureau_id: string
          p_exchange_rate: number
          p_from_amount: number
          p_from_currency: Database["public"]["Enums"]["currency_code"]
          p_gps_latitude?: number
          p_gps_longitude?: number
          p_operator_id?: string
          p_to_amount: number
          p_to_currency: Database["public"]["Enums"]["currency_code"]
          p_transaction_id: string
          p_transaction_type: Database["public"]["Enums"]["transaction_type"]
        }
        Returns: Json
      }
    }
    Enums: {
      currency_code: "USD" | "EUR" | "GBP" | "LRD"
      transaction_status: "pending" | "completed" | "failed" | "flagged"
      transaction_type: "buy" | "sell"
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
      currency_code: ["USD", "EUR", "GBP", "LRD"],
      transaction_status: ["pending", "completed", "failed", "flagged"],
      transaction_type: ["buy", "sell"],
    },
  },
} as const
