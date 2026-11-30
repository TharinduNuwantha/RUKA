export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type UserRole =
  | "owner" | "admin" | "manager" | "receptionist" | "barber" | "staff" | "customer";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "in_service"
  | "completed"
  | "cancelled"
  | "no_show";

export type BookingChannel =
  | "online_guest"
  | "online_member"
  | "walkin"
  | "phone_admin";

export type NotificationChannel = "email" | "sms" | "whatsapp_link";

export type NotificationType =
  | "booking_confirmed"
  | "booking_rescheduled"
  | "booking_cancelled"
  | "booking_reminder"
  | "membership_activated"
  | "payment_received"
  | "marketing_promo";

export type NotificationStatus =
  | "pending"
  | "processing"
  | "sent"
  | "failed"
  | "opted_out"
  | "not_configured";

export type MembershipStatus = "pending" | "active" | "expired" | "cancelled";
export type MembershipCycleStatus = "active" | "completed" | "expired" | "cancelled";
export type LedgerEntryType = "grant" | "reserve" | "redeem" | "release" | "expire" | "adjustment";

export type PaymentIntentStatus =
  | "pending"
  | "processing"
  | "successful"
  | "failed"
  | "cancelled"
  | "expired";
export type PaymentStatus = "successful" | "failed" | "refunded" | "chargeback";
export type PaymentPurpose = "membership_purchase" | "booking_deposit" | "booking_full";

export type PosPaymentMethod = "cash" | "card_pos" | "lanka_qr" | "bank_transfer" | "payhere";
export type PosReceiptStatus = "issued" | "voided" | "refunded" | "partially_refunded";
export type VerificationStatus = "pending_verification" | "verified" | "rejected";
export type RefundStatus = "requested" | "approved" | "processed" | "rejected";
export type RefundMethod = "cash" | "card_reversal" | "bank_transfer" | "store_credit";
export type QueueEntryStatus = "waiting" | "called" | "serving" | "completed" | "cancelled" | "no_show";
export type PhotoAccessAction = "upload" | "signed_url_issued" | "revoked" | "deleted";
export type CmsStatus = "draft" | "published";
export type ReviewModerationStatus = "pending" | "approved" | "rejected";

export type Customer = Database["public"]["Tables"]["customers"]["Row"];
export type Booking = Database["public"]["Tables"]["bookings"]["Row"];
export type BookingItem = Database["public"]["Tables"]["booking_items"]["Row"];
export type BookingEvent = Database["public"]["Tables"]["booking_events"]["Row"];
export type NotificationOutbox = Database["public"]["Tables"]["notification_outbox"]["Row"];
export type NotificationAttempt = Database["public"]["Tables"]["notification_attempts"]["Row"];
export type Staff = Database["public"]["Tables"]["staff"]["Row"];
export type Service = Database["public"]["Tables"]["services"]["Row"];
export type ServiceCategory = Database["public"]["Tables"]["service_categories"]["Row"];
export type BusinessHour = Database["public"]["Tables"]["business_hours"]["Row"];
export type StaffSchedule = Database["public"]["Tables"]["staff_schedules"]["Row"];
export type StaffBreak = Database["public"]["Tables"]["staff_breaks"]["Row"];
export type BusinessClosure = Database["public"]["Tables"]["business_closures"]["Row"];
export type MembershipPlan = Database["public"]["Tables"]["membership_plans"]["Row"];
export type MembershipEntitlement = Database["public"]["Tables"]["membership_entitlements"]["Row"];
export type CustomerMembership = Database["public"]["Tables"]["customer_memberships"]["Row"];
export type MembershipCycle = Database["public"]["Tables"]["membership_cycles"]["Row"];
export type MembershipCreditLedger = Database["public"]["Tables"]["membership_credit_ledger"]["Row"];
export type PaymentIntent = Database["public"]["Tables"]["payment_intents"]["Row"];
export type Payment = Database["public"]["Tables"]["payments"]["Row"];
export type PaymentEvent = Database["public"]["Tables"]["payment_events"]["Row"];
export type PosReceipt = Database["public"]["Tables"]["pos_receipts"]["Row"];
export type PosPaymentEntry = Database["public"]["Tables"]["pos_payment_entries"]["Row"];
export type RefundRecord = Database["public"]["Tables"]["refund_records"]["Row"];
export type QueueConfig = Database["public"]["Tables"]["queue_config"]["Row"];
export type WalkinQueueEntry = Database["public"]["Tables"]["walkin_queue_entries"]["Row"];
export type WalkinQueueEvent = Database["public"]["Tables"]["walkin_queue_events"]["Row"];
export type CustomerStyleProfile = Database["public"]["Tables"]["customer_style_profiles"]["Row"];
export type CustomerReferencePhoto = Database["public"]["Tables"]["customer_reference_photos"]["Row"];
export type PhotoAccessLog = Database["public"]["Tables"]["photo_access_logs"]["Row"];
export type CmsSection = Database["public"]["Tables"]["cms_sections"]["Row"];
export type GalleryItem = Database["public"]["Tables"]["gallery_items"]["Row"];
export type Promotion = Database["public"]["Tables"]["promotions"]["Row"];
export type CustomerReview = Database["public"]["Tables"]["customer_reviews"]["Row"];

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
      bookings: {
        Row: {
          id: string;
          booking_reference: string;
          customer_id: string;
          staff_id: string;
          status: BookingStatus;
          channel: BookingChannel;
          start_time: string;
          end_time: string;
          total_price_lkr: number;
          total_duration_minutes: number;
          notes: string | null;
          cancellation_reason: string | null;
          cancelled_at: string | null;
          policy_snapshot: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          booking_reference: string;
          customer_id: string;
          staff_id: string;
          status?: BookingStatus;
          channel?: BookingChannel;
          start_time: string;
          end_time: string;
          total_price_lkr: number;
          total_duration_minutes: number;
          notes?: string | null;
          cancellation_reason?: string | null;
          cancelled_at?: string | null;
          policy_snapshot?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          booking_reference?: string;
          customer_id?: string;
          staff_id?: string;
          status?: BookingStatus;
          channel?: BookingChannel;
          start_time?: string;
          end_time?: string;
          total_price_lkr?: number;
          total_duration_minutes?: number;
          notes?: string | null;
          cancellation_reason?: string | null;
          cancelled_at?: string | null;
          policy_snapshot?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
      booking_items: {
        Row: {
          id: string;
          booking_id: string;
          service_id: string;
          service_name_en: string;
          service_name_si: string;
          service_price_lkr: number;
          service_duration_minutes: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          booking_id: string;
          service_id: string;
          service_name_en: string;
          service_name_si: string;
          service_price_lkr: number;
          service_duration_minutes: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          booking_id?: string;
          service_id?: string;
          service_name_en?: string;
          service_name_si?: string;
          service_price_lkr?: number;
          service_duration_minutes?: number;
          created_at?: string;
        };
      };
      booking_events: {
        Row: {
          id: string;
          booking_id: string;
          from_status: BookingStatus | null;
          to_status: BookingStatus;
          actor_id: string | null;
          actor_type: "customer" | "staff" | "system" | "admin";
          reason: string | null;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          booking_id: string;
          from_status?: BookingStatus | null;
          to_status: BookingStatus;
          actor_id?: string | null;
          actor_type?: "customer" | "staff" | "system" | "admin";
          reason?: string | null;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          booking_id?: string;
          from_status?: BookingStatus | null;
          to_status?: BookingStatus;
          actor_id?: string | null;
          actor_type?: "customer" | "staff" | "system" | "admin";
          reason?: string | null;
          metadata?: Json;
          created_at?: string;
        };
      };
      notification_outbox: {
        Row: {
          id: string;
          idempotency_key: string;
          recipient_phone: string | null;
          recipient_email: string | null;
          recipient_name: string;
          channel: NotificationChannel;
          notification_type: NotificationType;
          locale: string;
          is_marketing: boolean;
          status: NotificationStatus;
          payload: Json;
          rendered_subject: string | null;
          rendered_content: string;
          booking_id: string | null;
          retry_count: number;
          max_retries: number;
          last_error: string | null;
          sent_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          idempotency_key: string;
          recipient_phone?: string | null;
          recipient_email?: string | null;
          recipient_name: string;
          channel: NotificationChannel;
          notification_type: NotificationType;
          locale?: string;
          is_marketing?: boolean;
          status?: NotificationStatus;
          payload?: Json;
          rendered_subject?: string | null;
          rendered_content: string;
          booking_id?: string | null;
          retry_count?: number;
          max_retries?: number;
          last_error?: string | null;
          sent_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          idempotency_key?: string;
          recipient_phone?: string | null;
          recipient_email?: string | null;
          recipient_name?: string;
          channel?: NotificationChannel;
          notification_type?: NotificationType;
          locale?: string;
          is_marketing?: boolean;
          status?: NotificationStatus;
          payload?: Json;
          rendered_subject?: string | null;
          rendered_content?: string;
          booking_id?: string | null;
          retry_count?: number;
          max_retries?: number;
          last_error?: string | null;
          sent_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      notification_attempts: {
        Row: {
          id: string;
          outbox_id: string;
          provider: string;
          status: NotificationStatus;
          response_code: string | null;
          response_summary: string | null;
          attempted_at: string;
        };
        Insert: {
          id?: string;
          outbox_id: string;
          provider: string;
          status: NotificationStatus;
          response_code?: string | null;
          response_summary?: string | null;
          attempted_at?: string;
        };
        Update: {
          id?: string;
          outbox_id?: string;
          provider?: string;
          status?: NotificationStatus;
          response_code?: string | null;
          response_summary?: string | null;
          attempted_at?: string;
        };
      };
      membership_plans: {
        Row: {
          id: string;
          code: string;
          name_en: string;
          name_si: string;
          description_en: string | null;
          description_si: string | null;
          price_lkr: number;
          currency: "LKR";
          cycle_days: number;
          is_active: boolean;
          is_published: boolean;
          display_order: number;
          terms_en: string | null;
          terms_si: string | null;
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
          price_lkr: number;
          currency?: "LKR";
          cycle_days?: number;
          is_active?: boolean;
          is_published?: boolean;
          display_order?: number;
          terms_en?: string | null;
          terms_si?: string | null;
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
          price_lkr?: number;
          currency?: "LKR";
          cycle_days?: number;
          is_active?: boolean;
          is_published?: boolean;
          display_order?: number;
          terms_en?: string | null;
          terms_si?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      membership_entitlements: {
        Row: {
          id: string;
          plan_id: string;
          service_id: string | null;
          category_id: string | null;
          title_en: string;
          title_si: string;
          credit_quantity: number;
          discount_percentage: number;
          is_discount_eligible: boolean;
          preferred_barber_access: boolean;
          early_booking_access: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          plan_id: string;
          service_id?: string | null;
          category_id?: string | null;
          title_en: string;
          title_si: string;
          credit_quantity?: number;
          discount_percentage?: number;
          is_discount_eligible?: boolean;
          preferred_barber_access?: boolean;
          early_booking_access?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          plan_id?: string;
          service_id?: string | null;
          category_id?: string | null;
          title_en?: string;
          title_si?: string;
          credit_quantity?: number;
          discount_percentage?: number;
          is_discount_eligible?: boolean;
          preferred_barber_access?: boolean;
          early_booking_access?: boolean;
          created_at?: string;
        };
      };
      customer_memberships: {
        Row: {
          id: string;
          customer_id: string;
          plan_id: string;
          membership_number: string;
          status: MembershipStatus;
          plan_snapshot: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          customer_id: string;
          plan_id: string;
          membership_number: string;
          status?: MembershipStatus;
          plan_snapshot: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          customer_id?: string;
          plan_id?: string;
          membership_number?: string;
          status?: MembershipStatus;
          plan_snapshot?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
      membership_cycles: {
        Row: {
          id: string;
          membership_id: string;
          cycle_number: number;
          start_at: string;
          end_at: string;
          status: MembershipCycleStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          membership_id: string;
          cycle_number?: number;
          start_at: string;
          end_at: string;
          status?: MembershipCycleStatus;
          created_at?: string;
        };
        Update: {
          id?: string;
          membership_id?: string;
          cycle_number?: number;
          start_at?: string;
          end_at?: string;
          status?: MembershipCycleStatus;
          created_at?: string;
        };
      };
      membership_credit_ledger: {
        Row: {
          id: string;
          membership_id: string;
          cycle_id: string;
          entry_type: LedgerEntryType;
          service_id: string | null;
          category_id: string | null;
          quantity: number;
          booking_id: string | null;
          booking_item_id: string | null;
          notes: string | null;
          actor_id: string | null;
          idempotency_key: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          membership_id: string;
          cycle_id: string;
          entry_type: LedgerEntryType;
          service_id?: string | null;
          category_id?: string | null;
          quantity: number;
          booking_id?: string | null;
          booking_item_id?: string | null;
          notes?: string | null;
          actor_id?: string | null;
          idempotency_key?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          membership_id?: string;
          cycle_id?: string;
          entry_type?: LedgerEntryType;
          service_id?: string | null;
          category_id?: string | null;
          quantity?: number;
          booking_id?: string | null;
          booking_item_id?: string | null;
          notes?: string | null;
          actor_id?: string | null;
          idempotency_key?: string | null;
          created_at?: string;
        };
      };
      payment_intents: {
        Row: {
          id: string;
          order_id: string;
          purpose: PaymentPurpose;
          customer_id: string | null;
          booking_id: string | null;
          plan_id: string | null;
          expected_amount_lkr: number;
          currency: "LKR";
          provider: string;
          provider_mode: "sandbox" | "live";
          status: PaymentIntentStatus;
          expires_at: string;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          purpose: PaymentPurpose;
          customer_id?: string | null;
          booking_id?: string | null;
          plan_id?: string | null;
          expected_amount_lkr: number;
          currency?: "LKR";
          provider?: string;
          provider_mode?: "sandbox" | "live";
          status?: PaymentIntentStatus;
          expires_at: string;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          purpose?: PaymentPurpose;
          customer_id?: string | null;
          booking_id?: string | null;
          plan_id?: string | null;
          expected_amount_lkr?: number;
          currency?: "LKR";
          provider?: string;
          provider_mode?: "sandbox" | "live";
          status?: PaymentIntentStatus;
          expires_at?: string;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
      payments: {
        Row: {
          id: string;
          payment_intent_id: string;
          order_id: string;
          provider: string;
          provider_payment_id: string | null;
          amount_lkr: number;
          currency: "LKR";
          payment_method: string | null;
          status: PaymentStatus;
          settled_at: string | null;
          raw_response: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          payment_intent_id: string;
          order_id: string;
          provider?: string;
          provider_payment_id?: string | null;
          amount_lkr: number;
          currency?: "LKR";
          payment_method?: string | null;
          status: PaymentStatus;
          settled_at?: string | null;
          raw_response?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          payment_intent_id?: string;
          order_id?: string;
          provider?: string;
          provider_payment_id?: string | null;
          amount_lkr?: number;
          currency?: "LKR";
          payment_method?: string | null;
          status?: PaymentStatus;
          settled_at?: string | null;
          raw_response?: Json;
          created_at?: string;
        };
      };
      payment_events: {
        Row: {
          id: string;
          order_id: string;
          provider: string;
          provider_event_id: string | null;
          signature_valid: boolean;
          status_code: number | null;
          sanitized_payload: Json;
          ip_address: string | null;
          idempotency_key: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          provider?: string;
          provider_event_id?: string | null;
          signature_valid: boolean;
          status_code?: number | null;
          sanitized_payload: Json;
          ip_address?: string | null;
          idempotency_key?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          provider?: string;
          provider_event_id?: string | null;
          signature_valid?: boolean;
          status_code?: number | null;
          sanitized_payload?: Json;
          ip_address?: string | null;
          idempotency_key?: string | null;
          created_at?: string;
        };
      };
      pos_receipts: {
        Row: {
          id: string;
          receipt_number: string;
          booking_id: string | null;
          customer_id: string | null;
          membership_id: string | null;
          staff_id: string | null;
          staff_name: string;
          total_due_lkr: number;
          total_tendered_lkr: number;
          change_returned_lkr: number;
          status: PosReceiptStatus;
          items_breakdown: Json;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          receipt_number: string;
          booking_id?: string | null;
          customer_id?: string | null;
          membership_id?: string | null;
          staff_id?: string | null;
          staff_name: string;
          total_due_lkr: number;
          total_tendered_lkr: number;
          change_returned_lkr?: number;
          status?: PosReceiptStatus;
          items_breakdown?: Json;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          receipt_number?: string;
          booking_id?: string | null;
          customer_id?: string | null;
          membership_id?: string | null;
          staff_id?: string | null;
          staff_name?: string;
          total_due_lkr?: number;
          total_tendered_lkr?: number;
          change_returned_lkr?: number;
          status?: PosReceiptStatus;
          items_breakdown?: Json;
          notes?: string | null;
          created_at?: string;
        };
      };
      pos_payment_entries: {
        Row: {
          id: string;
          receipt_id: string;
          payment_method: PosPaymentMethod;
          amount_lkr: number;
          reference_note: string | null;
          verification_status: VerificationStatus;
          verified_by: string | null;
          verified_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          receipt_id: string;
          payment_method: PosPaymentMethod;
          amount_lkr: number;
          reference_note?: string | null;
          verification_status?: VerificationStatus;
          verified_by?: string | null;
          verified_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          receipt_id?: string;
          payment_method?: PosPaymentMethod;
          amount_lkr?: number;
          reference_note?: string | null;
          verification_status?: VerificationStatus;
          verified_by?: string | null;
          verified_at?: string | null;
          created_at?: string;
        };
      };
      refund_records: {
        Row: {
          id: string;
          receipt_id: string | null;
          booking_id: string | null;
          refund_number: string;
          amount_lkr: number;
          reason: string;
          refund_method: RefundMethod;
          status: RefundStatus;
          requested_by: string | null;
          approved_by: string | null;
          processed_by: string | null;
          processed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          receipt_id?: string | null;
          booking_id?: string | null;
          refund_number: string;
          amount_lkr: number;
          reason: string;
          refund_method: RefundMethod;
          status?: RefundStatus;
          requested_by?: string | null;
          approved_by?: string | null;
          processed_by?: string | null;
          processed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          receipt_id?: string | null;
          booking_id?: string | null;
          refund_number?: string;
          amount_lkr?: number;
          reason?: string;
          refund_method?: RefundMethod;
          status?: RefundStatus;
          requested_by?: string | null;
          approved_by?: string | null;
          processed_by?: string | null;
          processed_at?: string | null;
          created_at?: string;
        };
      };
      queue_config: {
        Row: {
          id: string;
          is_enabled: boolean;
          is_paused: boolean;
          max_queue_size: number;
          qr_token: string;
          open_time: string;
          close_time: string;
          eligible_service_ids: Json;
          eligible_staff_ids: Json;
          updated_at: string;
        };
        Insert: {
          id?: string;
          is_enabled?: boolean;
          is_paused?: boolean;
          max_queue_size?: number;
          qr_token: string;
          open_time?: string;
          close_time?: string;
          eligible_service_ids?: Json;
          eligible_staff_ids?: Json;
          updated_at?: string;
        };
        Update: {
          id?: string;
          is_enabled?: boolean;
          is_paused?: boolean;
          max_queue_size?: number;
          qr_token?: string;
          open_time?: string;
          close_time?: string;
          eligible_service_ids?: Json;
          eligible_staff_ids?: Json;
          updated_at?: string;
        };
      };
      walkin_queue_entries: {
        Row: {
          id: string;
          queue_date: string;
          token_number: string;
          position: number;
          customer_id: string | null;
          customer_name: string;
          customer_phone: string;
          service_id: string;
          service_name_en: string;
          preferred_staff_id: string | null;
          assigned_staff_id: string | null;
          status: QueueEntryStatus;
          estimated_wait_minutes: number | null;
          check_in_token: string;
          notes: string | null;
          joined_at: string;
          called_at: string | null;
          serving_at: string | null;
          completed_at: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          queue_date: string;
          token_number: string;
          position: number;
          customer_id?: string | null;
          customer_name: string;
          customer_phone: string;
          service_id: string;
          service_name_en: string;
          preferred_staff_id?: string | null;
          assigned_staff_id?: string | null;
          status?: QueueEntryStatus;
          estimated_wait_minutes?: number | null;
          check_in_token: string;
          notes?: string | null;
          joined_at?: string;
          called_at?: string | null;
          serving_at?: string | null;
          completed_at?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          queue_date?: string;
          token_number?: string;
          position?: number;
          customer_id?: string | null;
          customer_name?: string;
          customer_phone?: string;
          service_id?: string;
          service_name_en?: string;
          preferred_staff_id?: string | null;
          assigned_staff_id?: string | null;
          status?: QueueEntryStatus;
          estimated_wait_minutes?: number | null;
          check_in_token?: string;
          notes?: string | null;
          joined_at?: string;
          called_at?: string | null;
          serving_at?: string | null;
          completed_at?: string | null;
          updated_at?: string;
        };
      };
      walkin_queue_events: {
        Row: {
          id: string;
          entry_id: string;
          event_type: string;
          from_status: string | null;
          to_status: string | null;
          actor_id: string | null;
          actor_name: string | null;
          reason: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          entry_id: string;
          event_type: string;
          from_status?: string | null;
          to_status?: string | null;
          actor_id?: string | null;
          actor_name?: string | null;
          reason?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          entry_id?: string;
          event_type?: string;
          from_status?: string | null;
          to_status?: string | null;
          actor_id?: string | null;
          actor_name?: string | null;
          reason?: string | null;
          created_at?: string;
        };
      };
      customer_style_profiles: {
        Row: {
          id: string;
          customer_id: string;
          haircut_name: string | null;
          fade_type: string | null;
          guard_number: string | null;
          top_length: string | null;
          beard_style: string | null;
          preferred_staff_id: string | null;
          products_used: string | null;
          quiet_appointment: boolean;
          customer_notes: string | null;
          internal_staff_notes: string | null;
          photo_consent_granted: boolean;
          photo_consent_updated_at: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          customer_id: string;
          haircut_name?: string | null;
          fade_type?: string | null;
          guard_number?: string | null;
          top_length?: string | null;
          beard_style?: string | null;
          preferred_staff_id?: string | null;
          products_used?: string | null;
          quiet_appointment?: boolean;
          customer_notes?: string | null;
          internal_staff_notes?: string | null;
          photo_consent_granted?: boolean;
          photo_consent_updated_at?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          customer_id?: string;
          haircut_name?: string | null;
          fade_type?: string | null;
          guard_number?: string | null;
          top_length?: string | null;
          beard_style?: string | null;
          preferred_staff_id?: string | null;
          products_used?: string | null;
          quiet_appointment?: boolean;
          customer_notes?: string | null;
          internal_staff_notes?: string | null;
          photo_consent_granted?: boolean;
          photo_consent_updated_at?: string | null;
          updated_at?: string;
        };
      };
      customer_reference_photos: {
        Row: {
          id: string;
          customer_id: string;
          storage_path: string;
          mime_type: "image/jpeg" | "image/png" | "image/webp";
          file_size_bytes: number;
          is_active: boolean;
          consent_recorded_at: string;
          revoked_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          customer_id: string;
          storage_path: string;
          mime_type: "image/jpeg" | "image/png" | "image/webp";
          file_size_bytes: number;
          is_active?: boolean;
          consent_recorded_at: string;
          revoked_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          customer_id?: string;
          storage_path?: string;
          mime_type?: "image/jpeg" | "image/png" | "image/webp";
          file_size_bytes?: number;
          is_active?: boolean;
          consent_recorded_at?: string;
          revoked_at?: string | null;
          created_at?: string;
        };
      };
      photo_access_logs: {
        Row: {
          id: string;
          photo_id: string;
          customer_id: string;
          actor_id: string | null;
          actor_role: string;
          action: PhotoAccessAction;
          created_at: string;
        };
        Insert: {
          id?: string;
          photo_id: string;
          customer_id: string;
          actor_id?: string | null;
          actor_role: string;
          action: PhotoAccessAction;
          created_at?: string;
        };
        Update: {
          id?: string;
          photo_id?: string;
          customer_id?: string;
          actor_id?: string | null;
          actor_role?: string;
          action?: PhotoAccessAction;
          created_at?: string;
        };
      };
      cms_sections: {
        Row: {
          id: string;
          section_key: string;
          title_en: string;
          title_si: string;
          body_en: string;
          body_si: string;
          seo_title_en: string | null;
          seo_title_si: string | null;
          seo_desc_en: string | null;
          seo_desc_si: string | null;
          status: CmsStatus;
          updated_by: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          section_key: string;
          title_en: string;
          title_si: string;
          body_en: string;
          body_si: string;
          seo_title_en?: string | null;
          seo_title_si?: string | null;
          seo_desc_en?: string | null;
          seo_desc_si?: string | null;
          status?: CmsStatus;
          updated_by?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          section_key?: string;
          title_en?: string;
          title_si?: string;
          body_en?: string;
          body_si?: string;
          seo_title_en?: string | null;
          seo_title_si?: string | null;
          seo_desc_en?: string | null;
          seo_desc_si?: string | null;
          status?: CmsStatus;
          updated_by?: string | null;
          updated_at?: string;
        };
      };
      gallery_items: {
        Row: {
          id: string;
          image_url: string;
          caption_en: string;
          caption_si: string;
          alt_text_en: string;
          alt_text_si: string;
          display_order: number;
          is_published: boolean;
          rights_source: string;
          model_consent_recorded: boolean;
          updated_at: string;
        };
        Insert: {
          id?: string;
          image_url: string;
          caption_en: string;
          caption_si: string;
          alt_text_en: string;
          alt_text_si: string;
          display_order?: number;
          is_published?: boolean;
          rights_source: string;
          model_consent_recorded?: boolean;
          updated_at?: string;
        };
        Update: {
          id?: string;
          image_url?: string;
          caption_en?: string;
          caption_si?: string;
          alt_text_en?: string;
          alt_text_si?: string;
          display_order?: number;
          is_published?: boolean;
          rights_source?: string;
          model_consent_recorded?: boolean;
          updated_at?: string;
        };
      };
      promotions: {
        Row: {
          id: string;
          code: string;
          title_en: string;
          title_si: string;
          description_en: string;
          description_si: string;
          discount_percent: number;
          eligible_service_ids: Json;
          starts_at: string;
          ends_at: string;
          terms_en: string;
          terms_si: string;
          is_published: boolean;
          is_active: boolean;
          updated_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          title_en: string;
          title_si: string;
          description_en: string;
          description_si: string;
          discount_percent: number;
          eligible_service_ids?: Json;
          starts_at: string;
          ends_at: string;
          terms_en: string;
          terms_si: string;
          is_published?: boolean;
          is_active?: boolean;
          updated_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          title_en?: string;
          title_si?: string;
          description_en?: string;
          description_si?: string;
          discount_percent?: number;
          eligible_service_ids?: Json;
          starts_at?: string;
          ends_at?: string;
          terms_en?: string;
          terms_si?: string;
          is_published?: boolean;
          is_active?: boolean;
          updated_at?: string;
        };
      };
      customer_reviews: {
        Row: {
          id: string;
          customer_name: string;
          rating: number;
          comment_en: string;
          comment_si: string | null;
          booking_reference: string | null;
          is_verified_visit: boolean;
          status: ReviewModerationStatus;
          moderated_by: string | null;
          moderated_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          customer_name: string;
          rating: number;
          comment_en: string;
          comment_si?: string | null;
          booking_reference?: string | null;
          is_verified_visit?: boolean;
          status?: ReviewModerationStatus;
          moderated_by?: string | null;
          moderated_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          customer_name?: string;
          rating?: number;
          comment_en?: string;
          comment_si?: string | null;
          booking_reference?: string | null;
          is_verified_visit?: boolean;
          status?: ReviewModerationStatus;
          moderated_by?: string | null;
          moderated_at?: string | null;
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
      booking_status: BookingStatus;
      booking_channel: BookingChannel;
    };
  };
}
