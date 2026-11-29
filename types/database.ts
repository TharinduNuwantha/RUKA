export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole =
  | "owner"
  | "admin"
  | "manager"
  | "receptionist"
  | "barber"
  | "staff"
  | "customer";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          phone: string | null;
          preferred_locale: "en" | "si";
          role: UserRole;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name: string;
          phone?: string | null;
          preferred_locale?: "en" | "si";
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string;
          phone?: string | null;
          preferred_locale?: "en" | "si";
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
      };
      customers: {
        Row: {
          id: string;
          profile_id: string | null;
          full_name: string;
          phone: string;
          email: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          profile_id?: string | null;
          full_name: string;
          phone: string;
          email?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string | null;
          full_name?: string;
          phone?: string;
          email?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      service_categories: {
        Row: {
          id: string;
          code: string;
          name_en: string;
          name_si: string;
          description_en: string | null;
          description_si: string | null;
          display_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          name_en: string;
          name_si: string;
          description_en?: string | null;
          description_si?: string | null;
          display_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          name_en?: string;
          name_si?: string;
          description_en?: string | null;
          description_si?: string | null;
          display_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      services: {
        Row: {
          id: string;
          category_id: string;
          code: string;
          name_en: string;
          name_si: string;
          description_en: string | null;
          description_si: string | null;
          price_lkr: number;
          duration_minutes: number;
          buffer_minutes: number;
          is_quote_required: boolean;
          is_active: boolean;
          display_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          category_id: string;
          code: string;
          name_en: string;
          name_si: string;
          description_en?: string | null;
          description_si?: string | null;
          price_lkr: number;
          duration_minutes: number;
          buffer_minutes?: number;
          is_quote_required?: boolean;
          is_active?: boolean;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          category_id?: string;
          code?: string;
          name_en?: string;
          name_si?: string;
          description_en?: string | null;
          description_si?: string | null;
          price_lkr?: number;
          duration_minutes?: number;
          buffer_minutes?: number;
          is_quote_required?: boolean;
          is_active?: boolean;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      staff: {
        Row: {
          id: string;
          profile_id: string | null;
          full_name: string;
          nickname: string | null;
          bio_en: string | null;
          bio_si: string | null;
          avatar_url: string | null;
          is_active: boolean;
          display_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          profile_id?: string | null;
          full_name: string;
          nickname?: string | null;
          bio_en?: string | null;
          bio_si?: string | null;
          avatar_url?: string | null;
          is_active?: boolean;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string | null;
          full_name?: string;
          nickname?: string | null;
          bio_en?: string | null;
          bio_si?: string | null;
          avatar_url?: string | null;
          is_active?: boolean;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      staff_services: {
        Row: {
          staff_id: string;
          service_id: string;
          created_at: string;
        };
        Insert: {
          staff_id: string;
          service_id: string;
          created_at?: string;
        };
        Update: {
          staff_id?: string;
          service_id?: string;
          created_at?: string;
        };
      };
      business_hours: {
        Row: {
          id: string;
          day_of_week: number; // 0=Sunday, 6=Saturday
          open_time: string; // HH:mm:ss
          close_time: string; // HH:mm:ss
          is_closed: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          day_of_week: number;
          open_time: string;
          close_time: string;
          is_closed?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          day_of_week?: number;
          open_time?: string;
          close_time?: string;
          is_closed?: boolean;
          created_at?: string;
        };
      };
      staff_schedules: {
        Row: {
          id: string;
          staff_id: string;
          day_of_week: number;
          shift_start: string;
          shift_end: string;
          is_day_off: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          staff_id: string;
          day_of_week: number;
          shift_start: string;
          shift_end: string;
          is_day_off?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          staff_id?: string;
          day_of_week?: number;
          shift_start?: string;
          shift_end?: string;
          is_day_off?: boolean;
          created_at?: string;
        };
      };
      staff_breaks: {
        Row: {
          id: string;
          staff_id: string;
          break_name: string;
          start_time: string;
          end_time: string;
          day_of_week: number | null; // null for specific date overrides or recurring if set
          specific_date: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          staff_id: string;
          break_name: string;
          start_time: string;
          end_time: string;
          day_of_week?: number | null;
          specific_date?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          staff_id?: string;
          break_name?: string;
          start_time?: string;
          end_time?: string;
          day_of_week?: number | null;
          specific_date?: string | null;
          created_at?: string;
        };
      };
      business_closures: {
        Row: {
          id: string;
          title: string;
          start_date: string;
          end_date: string;
          reason: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          start_date: string;
          end_date: string;
          reason?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          start_date?: string;
          end_date?: string;
          reason?: string | null;
          created_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      user_role: UserRole;
    };
  };
}
