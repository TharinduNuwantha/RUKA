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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      booking_events: {
        Row: {
          actor_id: string | null
          actor_type: string
          booking_id: string
          created_at: string
          from_status: Database["public"]["Enums"]["booking_status"] | null
          id: string
          metadata: Json
          reason: string | null
          to_status: Database["public"]["Enums"]["booking_status"]
        }
        Insert: {
          actor_id?: string | null
          actor_type?: string
          booking_id: string
          created_at?: string
          from_status?: Database["public"]["Enums"]["booking_status"] | null
          id?: string
          metadata?: Json
          reason?: string | null
          to_status: Database["public"]["Enums"]["booking_status"]
        }
        Update: {
          actor_id?: string | null
          actor_type?: string
          booking_id?: string
          created_at?: string
          from_status?: Database["public"]["Enums"]["booking_status"] | null
          id?: string
          metadata?: Json
          reason?: string | null
          to_status?: Database["public"]["Enums"]["booking_status"]
        }
        Relationships: [
          {
            foreignKeyName: "booking_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_events_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_items: {
        Row: {
          booking_id: string
          created_at: string
          id: string
          service_duration_minutes: number
          service_id: string
          service_name_en: string
          service_name_si: string
          service_price_lkr: number
        }
        Insert: {
          booking_id: string
          created_at?: string
          id?: string
          service_duration_minutes: number
          service_id: string
          service_name_en: string
          service_name_si: string
          service_price_lkr: number
        }
        Update: {
          booking_id?: string
          created_at?: string
          id?: string
          service_duration_minutes?: number
          service_id?: string
          service_name_en?: string
          service_name_si?: string
          service_price_lkr?: number
        }
        Relationships: [
          {
            foreignKeyName: "booking_items_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_items_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          booking_reference: string
          cancellation_reason: string | null
          cancelled_at: string | null
          channel: Database["public"]["Enums"]["booking_channel"]
          created_at: string
          customer_id: string
          end_time: string
          id: string
          notes: string | null
          policy_snapshot: Json
          staff_id: string
          start_time: string
          status: Database["public"]["Enums"]["booking_status"]
          total_duration_minutes: number
          total_price_lkr: number
          updated_at: string
        }
        Insert: {
          booking_reference: string
          cancellation_reason?: string | null
          cancelled_at?: string | null
          channel?: Database["public"]["Enums"]["booking_channel"]
          created_at?: string
          customer_id: string
          end_time: string
          id?: string
          notes?: string | null
          policy_snapshot?: Json
          staff_id: string
          start_time: string
          status?: Database["public"]["Enums"]["booking_status"]
          total_duration_minutes: number
          total_price_lkr: number
          updated_at?: string
        }
        Update: {
          booking_reference?: string
          cancellation_reason?: string | null
          cancelled_at?: string | null
          channel?: Database["public"]["Enums"]["booking_channel"]
          created_at?: string
          customer_id?: string
          end_time?: string
          id?: string
          notes?: string | null
          policy_snapshot?: Json
          staff_id?: string
          start_time?: string
          status?: Database["public"]["Enums"]["booking_status"]
          total_duration_minutes?: number
          total_price_lkr?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      business_closures: {
        Row: {
          created_at: string
          end_date: string
          id: string
          reason: string | null
          start_date: string
          title: string
        }
        Insert: {
          created_at?: string
          end_date: string
          id?: string
          reason?: string | null
          start_date: string
          title: string
        }
        Update: {
          created_at?: string
          end_date?: string
          id?: string
          reason?: string | null
          start_date?: string
          title?: string
        }
        Relationships: []
      }
      business_hours: {
        Row: {
          close_time: string
          created_at: string
          day_of_week: number
          id: string
          is_closed: boolean
          open_time: string
        }
        Insert: {
          close_time: string
          created_at?: string
          day_of_week: number
          id?: string
          is_closed?: boolean
          open_time: string
        }
        Update: {
          close_time?: string
          created_at?: string
          day_of_week?: number
          id?: string
          is_closed?: boolean
          open_time?: string
        }
        Relationships: []
      }
      cms_sections: {
        Row: {
          body_en: string
          body_si: string
          id: string
          section_key: string
          seo_desc_en: string | null
          seo_desc_si: string | null
          seo_title_en: string | null
          seo_title_si: string | null
          status: string
          title_en: string
          title_si: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          body_en: string
          body_si: string
          id?: string
          section_key: string
          seo_desc_en?: string | null
          seo_desc_si?: string | null
          seo_title_en?: string | null
          seo_title_si?: string | null
          status?: string
          title_en: string
          title_si: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          body_en?: string
          body_si?: string
          id?: string
          section_key?: string
          seo_desc_en?: string | null
          seo_desc_si?: string | null
          seo_title_en?: string | null
          seo_title_si?: string | null
          status?: string
          title_en?: string
          title_si?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cms_sections_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_memberships: {
        Row: {
          created_at: string
          customer_id: string
          id: string
          membership_number: string
          plan_id: string
          plan_snapshot: Json
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          customer_id: string
          id?: string
          membership_number: string
          plan_id: string
          plan_snapshot: Json
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          id?: string
          membership_number?: string
          plan_id?: string
          plan_snapshot?: Json
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_memberships_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_memberships_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "membership_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_reference_photos: {
        Row: {
          consent_recorded_at: string
          created_at: string
          customer_id: string
          file_size_bytes: number
          id: string
          is_active: boolean
          mime_type: string
          revoked_at: string | null
          storage_path: string
        }
        Insert: {
          consent_recorded_at: string
          created_at?: string
          customer_id: string
          file_size_bytes: number
          id?: string
          is_active?: boolean
          mime_type: string
          revoked_at?: string | null
          storage_path: string
        }
        Update: {
          consent_recorded_at?: string
          created_at?: string
          customer_id?: string
          file_size_bytes?: number
          id?: string
          is_active?: boolean
          mime_type?: string
          revoked_at?: string | null
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_reference_photos_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_reviews: {
        Row: {
          booking_reference: string | null
          comment_en: string
          comment_si: string | null
          created_at: string
          customer_name: string
          id: string
          is_verified_visit: boolean
          moderated_at: string | null
          moderated_by: string | null
          rating: number
          status: string
        }
        Insert: {
          booking_reference?: string | null
          comment_en: string
          comment_si?: string | null
          created_at?: string
          customer_name: string
          id?: string
          is_verified_visit?: boolean
          moderated_at?: string | null
          moderated_by?: string | null
          rating: number
          status?: string
        }
        Update: {
          booking_reference?: string | null
          comment_en?: string
          comment_si?: string | null
          created_at?: string
          customer_name?: string
          id?: string
          is_verified_visit?: boolean
          moderated_at?: string | null
          moderated_by?: string | null
          rating?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_reviews_moderated_by_fkey"
            columns: ["moderated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_style_profiles: {
        Row: {
          beard_style: string | null
          customer_id: string
          customer_notes: string | null
          fade_type: string | null
          guard_number: string | null
          haircut_name: string | null
          id: string
          internal_staff_notes: string | null
          photo_consent_granted: boolean
          photo_consent_updated_at: string | null
          preferred_staff_id: string | null
          products_used: string | null
          quiet_appointment: boolean
          top_length: string | null
          updated_at: string
        }
        Insert: {
          beard_style?: string | null
          customer_id: string
          customer_notes?: string | null
          fade_type?: string | null
          guard_number?: string | null
          haircut_name?: string | null
          id?: string
          internal_staff_notes?: string | null
          photo_consent_granted?: boolean
          photo_consent_updated_at?: string | null
          preferred_staff_id?: string | null
          products_used?: string | null
          quiet_appointment?: boolean
          top_length?: string | null
          updated_at?: string
        }
        Update: {
          beard_style?: string | null
          customer_id?: string
          customer_notes?: string | null
          fade_type?: string | null
          guard_number?: string | null
          haircut_name?: string | null
          id?: string
          internal_staff_notes?: string | null
          photo_consent_granted?: boolean
          photo_consent_updated_at?: string | null
          preferred_staff_id?: string | null
          products_used?: string | null
          quiet_appointment?: boolean
          top_length?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_style_profiles_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: true
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_style_profiles_preferred_staff_id_fkey"
            columns: ["preferred_staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          created_at: string
          email: string | null
          full_name: string
          id: string
          notes: string | null
          phone: string
          profile_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          notes?: string | null
          phone: string
          profile_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          notes?: string | null
          phone?: string
          profile_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customers_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      gallery_items: {
        Row: {
          alt_text_en: string
          alt_text_si: string
          caption_en: string
          caption_si: string
          display_order: number
          id: string
          image_url: string
          is_published: boolean
          model_consent_recorded: boolean
          rights_source: string
          updated_at: string
        }
        Insert: {
          alt_text_en: string
          alt_text_si: string
          caption_en: string
          caption_si: string
          display_order?: number
          id?: string
          image_url: string
          is_published?: boolean
          model_consent_recorded?: boolean
          rights_source: string
          updated_at?: string
        }
        Update: {
          alt_text_en?: string
          alt_text_si?: string
          caption_en?: string
          caption_si?: string
          display_order?: number
          id?: string
          image_url?: string
          is_published?: boolean
          model_consent_recorded?: boolean
          rights_source?: string
          updated_at?: string
        }
        Relationships: []
      }
      membership_credit_ledger: {
        Row: {
          actor_id: string | null
          booking_id: string | null
          booking_item_id: string | null
          category_id: string | null
          created_at: string
          cycle_id: string
          entry_type: string
          id: string
          idempotency_key: string | null
          membership_id: string
          notes: string | null
          quantity: number
          service_id: string | null
        }
        Insert: {
          actor_id?: string | null
          booking_id?: string | null
          booking_item_id?: string | null
          category_id?: string | null
          created_at?: string
          cycle_id: string
          entry_type: string
          id?: string
          idempotency_key?: string | null
          membership_id: string
          notes?: string | null
          quantity: number
          service_id?: string | null
        }
        Update: {
          actor_id?: string | null
          booking_id?: string | null
          booking_item_id?: string | null
          category_id?: string | null
          created_at?: string
          cycle_id?: string
          entry_type?: string
          id?: string
          idempotency_key?: string | null
          membership_id?: string
          notes?: string | null
          quantity?: number
          service_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "membership_credit_ledger_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "membership_credit_ledger_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "membership_credit_ledger_booking_item_id_fkey"
            columns: ["booking_item_id"]
            isOneToOne: false
            referencedRelation: "booking_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "membership_credit_ledger_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "membership_credit_ledger_cycle_id_fkey"
            columns: ["cycle_id"]
            isOneToOne: false
            referencedRelation: "membership_cycles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "membership_credit_ledger_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "customer_memberships"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "membership_credit_ledger_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_cycles: {
        Row: {
          created_at: string
          cycle_number: number
          end_at: string
          id: string
          membership_id: string
          start_at: string
          status: string
        }
        Insert: {
          created_at?: string
          cycle_number?: number
          end_at: string
          id?: string
          membership_id: string
          start_at: string
          status?: string
        }
        Update: {
          created_at?: string
          cycle_number?: number
          end_at?: string
          id?: string
          membership_id?: string
          start_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_cycles_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "customer_memberships"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_entitlements: {
        Row: {
          category_id: string | null
          created_at: string
          credit_quantity: number
          discount_percentage: number
          early_booking_access: boolean
          id: string
          is_discount_eligible: boolean
          plan_id: string
          preferred_barber_access: boolean
          service_id: string | null
          title_en: string
          title_si: string
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          credit_quantity?: number
          discount_percentage?: number
          early_booking_access?: boolean
          id?: string
          is_discount_eligible?: boolean
          plan_id: string
          preferred_barber_access?: boolean
          service_id?: string | null
          title_en: string
          title_si: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          credit_quantity?: number
          discount_percentage?: number
          early_booking_access?: boolean
          id?: string
          is_discount_eligible?: boolean
          plan_id?: string
          preferred_barber_access?: boolean
          service_id?: string | null
          title_en?: string
          title_si?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_entitlements_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "membership_entitlements_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "membership_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "membership_entitlements_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_plans: {
        Row: {
          code: string
          created_at: string
          currency: string
          cycle_days: number
          description_en: string | null
          description_si: string | null
          display_order: number
          id: string
          is_active: boolean
          is_published: boolean
          name_en: string
          name_si: string
          price_lkr: number
          terms_en: string | null
          terms_si: string | null
          updated_at: string
        }
        Insert: {
          code: string
          created_at?: string
          currency?: string
          cycle_days?: number
          description_en?: string | null
          description_si?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          is_published?: boolean
          name_en: string
          name_si: string
          price_lkr: number
          terms_en?: string | null
          terms_si?: string | null
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          currency?: string
          cycle_days?: number
          description_en?: string | null
          description_si?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          is_published?: boolean
          name_en?: string
          name_si?: string
          price_lkr?: number
          terms_en?: string | null
          terms_si?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      notification_attempts: {
        Row: {
          attempted_at: string
          id: string
          outbox_id: string
          provider: string
          response_code: string | null
          response_summary: string | null
          status: Database["public"]["Enums"]["notification_status"]
        }
        Insert: {
          attempted_at?: string
          id?: string
          outbox_id: string
          provider: string
          response_code?: string | null
          response_summary?: string | null
          status: Database["public"]["Enums"]["notification_status"]
        }
        Update: {
          attempted_at?: string
          id?: string
          outbox_id?: string
          provider?: string
          response_code?: string | null
          response_summary?: string | null
          status?: Database["public"]["Enums"]["notification_status"]
        }
        Relationships: [
          {
            foreignKeyName: "notification_attempts_outbox_id_fkey"
            columns: ["outbox_id"]
            isOneToOne: false
            referencedRelation: "notification_outbox"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_outbox: {
        Row: {
          booking_id: string | null
          channel: Database["public"]["Enums"]["notification_channel"]
          created_at: string
          id: string
          idempotency_key: string
          is_marketing: boolean
          last_error: string | null
          locale: string
          max_retries: number
          notification_type: Database["public"]["Enums"]["notification_type"]
          payload: Json
          recipient_email: string | null
          recipient_name: string
          recipient_phone: string | null
          rendered_content: string
          rendered_subject: string | null
          retry_count: number
          sent_at: string | null
          status: Database["public"]["Enums"]["notification_status"]
          updated_at: string
        }
        Insert: {
          booking_id?: string | null
          channel: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          id?: string
          idempotency_key: string
          is_marketing?: boolean
          last_error?: string | null
          locale?: string
          max_retries?: number
          notification_type: Database["public"]["Enums"]["notification_type"]
          payload?: Json
          recipient_email?: string | null
          recipient_name: string
          recipient_phone?: string | null
          rendered_content: string
          rendered_subject?: string | null
          retry_count?: number
          sent_at?: string | null
          status?: Database["public"]["Enums"]["notification_status"]
          updated_at?: string
        }
        Update: {
          booking_id?: string | null
          channel?: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          id?: string
          idempotency_key?: string
          is_marketing?: boolean
          last_error?: string | null
          locale?: string
          max_retries?: number
          notification_type?: Database["public"]["Enums"]["notification_type"]
          payload?: Json
          recipient_email?: string | null
          recipient_name?: string
          recipient_phone?: string | null
          rendered_content?: string
          rendered_subject?: string | null
          retry_count?: number
          sent_at?: string | null
          status?: Database["public"]["Enums"]["notification_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_outbox_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_events: {
        Row: {
          created_at: string
          id: string
          idempotency_key: string | null
          ip_address: string | null
          order_id: string
          provider: string
          provider_event_id: string | null
          sanitized_payload: Json
          signature_valid: boolean
          status_code: number | null
        }
        Insert: {
          created_at?: string
          id?: string
          idempotency_key?: string | null
          ip_address?: string | null
          order_id: string
          provider?: string
          provider_event_id?: string | null
          sanitized_payload: Json
          signature_valid: boolean
          status_code?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          idempotency_key?: string | null
          ip_address?: string | null
          order_id?: string
          provider?: string
          provider_event_id?: string | null
          sanitized_payload?: Json
          signature_valid?: boolean
          status_code?: number | null
        }
        Relationships: []
      }
      payment_intents: {
        Row: {
          booking_id: string | null
          created_at: string
          currency: string
          customer_id: string | null
          expected_amount_lkr: number
          expires_at: string
          id: string
          metadata: Json | null
          order_id: string
          plan_id: string | null
          provider: string
          provider_mode: string
          purpose: string
          status: string
          updated_at: string
        }
        Insert: {
          booking_id?: string | null
          created_at?: string
          currency?: string
          customer_id?: string | null
          expected_amount_lkr: number
          expires_at: string
          id?: string
          metadata?: Json | null
          order_id: string
          plan_id?: string | null
          provider?: string
          provider_mode?: string
          purpose: string
          status?: string
          updated_at?: string
        }
        Update: {
          booking_id?: string | null
          created_at?: string
          currency?: string
          customer_id?: string | null
          expected_amount_lkr?: number
          expires_at?: string
          id?: string
          metadata?: Json | null
          order_id?: string
          plan_id?: string | null
          provider?: string
          provider_mode?: string
          purpose?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_intents_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_intents_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_intents_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "membership_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount_lkr: number
          created_at: string
          currency: string
          id: string
          order_id: string
          payment_intent_id: string
          payment_method: string | null
          provider: string
          provider_payment_id: string | null
          raw_response: Json | null
          settled_at: string | null
          status: string
        }
        Insert: {
          amount_lkr: number
          created_at?: string
          currency?: string
          id?: string
          order_id: string
          payment_intent_id: string
          payment_method?: string | null
          provider?: string
          provider_payment_id?: string | null
          raw_response?: Json | null
          settled_at?: string | null
          status: string
        }
        Update: {
          amount_lkr?: number
          created_at?: string
          currency?: string
          id?: string
          order_id?: string
          payment_intent_id?: string
          payment_method?: string | null
          provider?: string
          provider_payment_id?: string | null
          raw_response?: Json | null
          settled_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_payment_intent_id_fkey"
            columns: ["payment_intent_id"]
            isOneToOne: false
            referencedRelation: "payment_intents"
            referencedColumns: ["id"]
          },
        ]
      }
      photo_access_logs: {
        Row: {
          action: string
          actor_id: string | null
          actor_role: string
          created_at: string
          customer_id: string
          id: string
          photo_id: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          actor_role: string
          created_at?: string
          customer_id: string
          id?: string
          photo_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_role?: string
          created_at?: string
          customer_id?: string
          id?: string
          photo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "photo_access_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "photo_access_logs_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "photo_access_logs_photo_id_fkey"
            columns: ["photo_id"]
            isOneToOne: false
            referencedRelation: "customer_reference_photos"
            referencedColumns: ["id"]
          },
        ]
      }
      pos_payment_entries: {
        Row: {
          amount_lkr: number
          created_at: string
          id: string
          payment_method: string
          receipt_id: string
          reference_note: string | null
          verification_status: string
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          amount_lkr: number
          created_at?: string
          id?: string
          payment_method: string
          receipt_id: string
          reference_note?: string | null
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          amount_lkr?: number
          created_at?: string
          id?: string
          payment_method?: string
          receipt_id?: string
          reference_note?: string | null
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pos_payment_entries_receipt_id_fkey"
            columns: ["receipt_id"]
            isOneToOne: false
            referencedRelation: "pos_receipts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pos_payment_entries_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pos_receipts: {
        Row: {
          booking_id: string | null
          change_returned_lkr: number
          created_at: string
          customer_id: string | null
          id: string
          items_breakdown: Json
          membership_id: string | null
          notes: string | null
          receipt_number: string
          staff_id: string | null
          staff_name: string
          status: string
          total_due_lkr: number
          total_tendered_lkr: number
        }
        Insert: {
          booking_id?: string | null
          change_returned_lkr?: number
          created_at?: string
          customer_id?: string | null
          id?: string
          items_breakdown?: Json
          membership_id?: string | null
          notes?: string | null
          receipt_number: string
          staff_id?: string | null
          staff_name: string
          status?: string
          total_due_lkr: number
          total_tendered_lkr: number
        }
        Update: {
          booking_id?: string | null
          change_returned_lkr?: number
          created_at?: string
          customer_id?: string | null
          id?: string
          items_breakdown?: Json
          membership_id?: string | null
          notes?: string | null
          receipt_number?: string
          staff_id?: string | null
          staff_name?: string
          status?: string
          total_due_lkr?: number
          total_tendered_lkr?: number
        }
        Relationships: [
          {
            foreignKeyName: "pos_receipts_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pos_receipts_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pos_receipts_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "customer_memberships"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pos_receipts_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          id: string
          phone: string | null
          preferred_locale: string
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_name: string
          id: string
          phone?: string | null
          preferred_locale?: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          phone?: string | null
          preferred_locale?: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: []
      }
      promotions: {
        Row: {
          code: string
          description_en: string
          description_si: string
          discount_percent: number
          eligible_service_ids: Json
          ends_at: string
          id: string
          is_active: boolean
          is_published: boolean
          starts_at: string
          terms_en: string
          terms_si: string
          title_en: string
          title_si: string
          updated_at: string
        }
        Insert: {
          code: string
          description_en: string
          description_si: string
          discount_percent: number
          eligible_service_ids?: Json
          ends_at: string
          id?: string
          is_active?: boolean
          is_published?: boolean
          starts_at: string
          terms_en: string
          terms_si: string
          title_en: string
          title_si: string
          updated_at?: string
        }
        Update: {
          code?: string
          description_en?: string
          description_si?: string
          discount_percent?: number
          eligible_service_ids?: Json
          ends_at?: string
          id?: string
          is_active?: boolean
          is_published?: boolean
          starts_at?: string
          terms_en?: string
          terms_si?: string
          title_en?: string
          title_si?: string
          updated_at?: string
        }
        Relationships: []
      }
      queue_config: {
        Row: {
          close_time: string
          eligible_service_ids: Json
          eligible_staff_ids: Json
          id: string
          is_enabled: boolean
          is_paused: boolean
          max_queue_size: number
          open_time: string
          qr_token: string
          updated_at: string
        }
        Insert: {
          close_time?: string
          eligible_service_ids?: Json
          eligible_staff_ids?: Json
          id?: string
          is_enabled?: boolean
          is_paused?: boolean
          max_queue_size?: number
          open_time?: string
          qr_token: string
          updated_at?: string
        }
        Update: {
          close_time?: string
          eligible_service_ids?: Json
          eligible_staff_ids?: Json
          id?: string
          is_enabled?: boolean
          is_paused?: boolean
          max_queue_size?: number
          open_time?: string
          qr_token?: string
          updated_at?: string
        }
        Relationships: []
      }
      refund_records: {
        Row: {
          amount_lkr: number
          approved_by: string | null
          booking_id: string | null
          created_at: string
          id: string
          processed_at: string | null
          processed_by: string | null
          reason: string
          receipt_id: string | null
          refund_method: string
          refund_number: string
          requested_by: string | null
          status: string
        }
        Insert: {
          amount_lkr: number
          approved_by?: string | null
          booking_id?: string | null
          created_at?: string
          id?: string
          processed_at?: string | null
          processed_by?: string | null
          reason: string
          receipt_id?: string | null
          refund_method: string
          refund_number: string
          requested_by?: string | null
          status?: string
        }
        Update: {
          amount_lkr?: number
          approved_by?: string | null
          booking_id?: string | null
          created_at?: string
          id?: string
          processed_at?: string | null
          processed_by?: string | null
          reason?: string
          receipt_id?: string | null
          refund_method?: string
          refund_number?: string
          requested_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "refund_records_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refund_records_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refund_records_processed_by_fkey"
            columns: ["processed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refund_records_receipt_id_fkey"
            columns: ["receipt_id"]
            isOneToOne: false
            referencedRelation: "pos_receipts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refund_records_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      service_categories: {
        Row: {
          code: string
          created_at: string
          description_en: string | null
          description_si: string | null
          display_order: number
          id: string
          is_active: boolean
          name_en: string
          name_si: string
          updated_at: string
        }
        Insert: {
          code: string
          created_at?: string
          description_en?: string | null
          description_si?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          name_en: string
          name_si: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          description_en?: string | null
          description_si?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          name_en?: string
          name_si?: string
          updated_at?: string
        }
        Relationships: []
      }
      services: {
        Row: {
          buffer_minutes: number
          category_id: string
          code: string
          created_at: string
          description_en: string | null
          description_si: string | null
          display_order: number
          duration_minutes: number
          id: string
          is_active: boolean
          is_quote_required: boolean
          name_en: string
          name_si: string
          price_lkr: number
          updated_at: string
        }
        Insert: {
          buffer_minutes?: number
          category_id: string
          code: string
          created_at?: string
          description_en?: string | null
          description_si?: string | null
          display_order?: number
          duration_minutes: number
          id?: string
          is_active?: boolean
          is_quote_required?: boolean
          name_en: string
          name_si: string
          price_lkr: number
          updated_at?: string
        }
        Update: {
          buffer_minutes?: number
          category_id?: string
          code?: string
          created_at?: string
          description_en?: string | null
          description_si?: string | null
          display_order?: number
          duration_minutes?: number
          id?: string
          is_active?: boolean
          is_quote_required?: boolean
          name_en?: string
          name_si?: string
          price_lkr?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "services_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      staff: {
        Row: {
          avatar_url: string | null
          bio_en: string | null
          bio_si: string | null
          created_at: string
          display_order: number
          full_name: string
          id: string
          is_active: boolean
          nickname: string | null
          profile_id: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          bio_en?: string | null
          bio_si?: string | null
          created_at?: string
          display_order?: number
          full_name: string
          id?: string
          is_active?: boolean
          nickname?: string | null
          profile_id?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          bio_en?: string | null
          bio_si?: string | null
          created_at?: string
          display_order?: number
          full_name?: string
          id?: string
          is_active?: boolean
          nickname?: string | null
          profile_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_breaks: {
        Row: {
          break_name: string
          created_at: string
          day_of_week: number | null
          end_time: string
          id: string
          specific_date: string | null
          staff_id: string
          start_time: string
        }
        Insert: {
          break_name: string
          created_at?: string
          day_of_week?: number | null
          end_time: string
          id?: string
          specific_date?: string | null
          staff_id: string
          start_time: string
        }
        Update: {
          break_name?: string
          created_at?: string
          day_of_week?: number | null
          end_time?: string
          id?: string
          specific_date?: string | null
          staff_id?: string
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_breaks_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_schedules: {
        Row: {
          created_at: string
          day_of_week: number
          id: string
          is_day_off: boolean
          shift_end: string
          shift_start: string
          staff_id: string
        }
        Insert: {
          created_at?: string
          day_of_week: number
          id?: string
          is_day_off?: boolean
          shift_end: string
          shift_start: string
          staff_id: string
        }
        Update: {
          created_at?: string
          day_of_week?: number
          id?: string
          is_day_off?: boolean
          shift_end?: string
          shift_start?: string
          staff_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_schedules_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_services: {
        Row: {
          created_at: string
          service_id: string
          staff_id: string
        }
        Insert: {
          created_at?: string
          service_id: string
          staff_id: string
        }
        Update: {
          created_at?: string
          service_id?: string
          staff_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_services_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      walkin_queue_entries: {
        Row: {
          assigned_staff_id: string | null
          called_at: string | null
          check_in_token: string
          completed_at: string | null
          customer_id: string | null
          customer_name: string
          customer_phone: string
          estimated_wait_minutes: number | null
          id: string
          joined_at: string
          notes: string | null
          position: number
          preferred_staff_id: string | null
          queue_date: string
          service_id: string
          service_name_en: string
          serving_at: string | null
          status: string
          token_number: string
          updated_at: string
        }
        Insert: {
          assigned_staff_id?: string | null
          called_at?: string | null
          check_in_token: string
          completed_at?: string | null
          customer_id?: string | null
          customer_name: string
          customer_phone: string
          estimated_wait_minutes?: number | null
          id?: string
          joined_at?: string
          notes?: string | null
          position: number
          preferred_staff_id?: string | null
          queue_date: string
          service_id: string
          service_name_en: string
          serving_at?: string | null
          status?: string
          token_number: string
          updated_at?: string
        }
        Update: {
          assigned_staff_id?: string | null
          called_at?: string | null
          check_in_token?: string
          completed_at?: string | null
          customer_id?: string | null
          customer_name?: string
          customer_phone?: string
          estimated_wait_minutes?: number | null
          id?: string
          joined_at?: string
          notes?: string | null
          position?: number
          preferred_staff_id?: string | null
          queue_date?: string
          service_id?: string
          service_name_en?: string
          serving_at?: string | null
          status?: string
          token_number?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "walkin_queue_entries_assigned_staff_id_fkey"
            columns: ["assigned_staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "walkin_queue_entries_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "walkin_queue_entries_preferred_staff_id_fkey"
            columns: ["preferred_staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "walkin_queue_entries_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      walkin_queue_events: {
        Row: {
          actor_id: string | null
          actor_name: string | null
          created_at: string
          entry_id: string
          event_type: string
          from_status: string | null
          id: string
          reason: string | null
          to_status: string | null
        }
        Insert: {
          actor_id?: string | null
          actor_name?: string | null
          created_at?: string
          entry_id: string
          event_type: string
          from_status?: string | null
          id?: string
          reason?: string | null
          to_status?: string | null
        }
        Update: {
          actor_id?: string | null
          actor_name?: string | null
          created_at?: string
          entry_id?: string
          event_type?: string
          from_status?: string | null
          id?: string
          reason?: string | null
          to_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "walkin_queue_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "walkin_queue_events_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "walkin_queue_entries"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_manager_or_admin: { Args: never; Returns: boolean }
      is_staff_or_admin: { Args: never; Returns: boolean }
    }
    Enums: {
      booking_channel:
        | "online_guest"
        | "online_member"
        | "walkin"
        | "phone_admin"
      booking_status:
        | "pending"
        | "confirmed"
        | "in_service"
        | "completed"
        | "cancelled"
        | "no_show"
      notification_channel: "email" | "sms" | "whatsapp_link"
      notification_status:
        | "pending"
        | "processing"
        | "sent"
        | "failed"
        | "opted_out"
        | "not_configured"
      notification_type:
        | "booking_confirmed"
        | "booking_rescheduled"
        | "booking_cancelled"
        | "booking_reminder"
        | "membership_activated"
        | "payment_received"
        | "marketing_promo"
      user_role:
        | "owner"
        | "admin"
        | "manager"
        | "receptionist"
        | "barber"
        | "staff"
        | "customer"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      booking_channel: [
        "online_guest",
        "online_member",
        "walkin",
        "phone_admin",
      ],
      booking_status: [
        "pending",
        "confirmed",
        "in_service",
        "completed",
        "cancelled",
        "no_show",
      ],
      notification_channel: ["email", "sms", "whatsapp_link"],
      notification_status: [
        "pending",
        "processing",
        "sent",
        "failed",
        "opted_out",
        "not_configured",
      ],
      notification_type: [
        "booking_confirmed",
        "booking_rescheduled",
        "booking_cancelled",
        "booking_reminder",
        "membership_activated",
        "payment_received",
        "marketing_promo",
      ],
      user_role: [
        "owner",
        "admin",
        "manager",
        "receptionist",
        "barber",
        "staff",
        "customer",
      ],
    },
  },
} as const
