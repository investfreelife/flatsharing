export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

// ─── Enums ────────────────────────────────────────────────────────────────────

export type UserRole = 'user' | 'admin' | 'moderator'
export type PropertyStatus = 'draft' | 'active' | 'paused' | 'archived'
export type CalendarPlatform = 'avito' | 'airbnb' | 'booking' | 'ostrovok' | 'manual' | string
export type SyncStatus = 'pending' | 'syncing' | 'success' | 'error'
export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'checked_out'
  | 'cancelled'
  | 'rejected'
export type PaymentStatus = 'pending' | 'partial' | 'paid' | 'refunded' | 'failed'
export type BlockedDateSource = 'booking' | 'avito' | 'airbnb' | 'booking.com' | 'manual' | string

// ─── Row types (what you get from SELECT) ────────────────────────────────────

export interface UserRow {
  id: string
  phone: string
  email: string | null
  full_name: string | null
  avatar_url: string | null
  is_phone_verified: boolean
  is_passport_verified: boolean
  role: UserRole
  created_at: string
  updated_at: string
}

export interface PropertyRow {
  id: string
  owner_id: string | null
  title: string
  description: string | null
  address: string
  city: string
  photos: string[]
  amenities: Json
  base_price: number
  min_stay_nights: number
  check_in_time: string
  check_out_time: string
  status: PropertyStatus
  avito_url: string | null
  created_at: string
  updated_at: string
}

export interface CalendarChannelRow {
  id: string
  property_id: string | null
  platform: CalendarPlatform
  ical_import_url: string | null
  ical_export_token: string | null
  external_markup_percent: number
  last_sync_at: string | null
  sync_status: SyncStatus
  created_at: string
}

export interface BlockedDateRow {
  id: string
  property_id: string | null
  date: string
  source: BlockedDateSource
  booking_id: string | null
}

export interface BookingRow {
  id: string
  property_id: string | null
  tenant_id: string | null
  check_in: string
  check_out: string
  nights: number
  price_per_night: number
  total_amount: number
  platform_fee: number
  deposit_amount: number
  status: BookingStatus
  payment_status: PaymentStatus
  access_code_encrypted: string | null
  created_at: string
  updated_at: string
}

export interface ConversationRow {
  id: string
  booking_id: string | null
  property_id: string | null
  owner_id: string | null
  tenant_id: string | null
  last_message_at: string | null
  created_at: string
}

export interface MessageRow {
  id: string
  conversation_id: string | null
  sender_id: string | null
  content: string
  is_read: boolean
  created_at: string
}

export interface ContractRow {
  id: string
  booking_id: string | null
  pdf_url: string | null
  owner_signed_at: string | null
  tenant_signed_at: string | null
  legal_hash: string | null
  created_at: string
}

// ─── Insert types (what you pass to INSERT) ───────────────────────────────────

export interface UserInsert {
  id?: string
  phone: string
  email?: string | null
  full_name?: string | null
  avatar_url?: string | null
  is_phone_verified?: boolean
  is_passport_verified?: boolean
  role?: UserRole
  created_at?: string
  updated_at?: string
}

export interface PropertyInsert {
  id?: string
  owner_id?: string | null
  title: string
  description?: string | null
  address: string
  city: string
  photos?: string[]
  amenities?: Json
  base_price: number
  min_stay_nights?: number
  check_in_time?: string
  check_out_time?: string
  status?: PropertyStatus
  avito_url?: string | null
  created_at?: string
  updated_at?: string
}

export interface CalendarChannelInsert {
  id?: string
  property_id?: string | null
  platform: CalendarPlatform
  ical_import_url?: string | null
  ical_export_token?: string | null
  external_markup_percent?: number
  last_sync_at?: string | null
  sync_status?: SyncStatus
  created_at?: string
}

export interface BlockedDateInsert {
  id?: string
  property_id?: string | null
  date: string
  source: BlockedDateSource
  booking_id?: string | null
}

export interface BookingInsert {
  id?: string
  property_id?: string | null
  tenant_id?: string | null
  check_in: string
  check_out: string
  nights: number
  price_per_night: number
  total_amount: number
  platform_fee?: number
  deposit_amount?: number
  status?: BookingStatus
  payment_status?: PaymentStatus
  access_code_encrypted?: string | null
  created_at?: string
  updated_at?: string
}

export interface ConversationInsert {
  id?: string
  booking_id?: string | null
  property_id?: string | null
  owner_id?: string | null
  tenant_id?: string | null
  last_message_at?: string | null
  created_at?: string
}

export interface MessageInsert {
  id?: string
  conversation_id?: string | null
  sender_id?: string | null
  content: string
  is_read?: boolean
  created_at?: string
}

export interface ContractInsert {
  id?: string
  booking_id?: string | null
  pdf_url?: string | null
  owner_signed_at?: string | null
  tenant_signed_at?: string | null
  legal_hash?: string | null
  created_at?: string
}

// ─── OTP codes ────────────────────────────────────────────────────────────────

export interface OtpCodeRow {
  id: string
  phone: string
  code: string
  expires_at: string
  used: boolean
  created_at: string
}

export interface OtpCodeInsert {
  id?: string
  phone: string
  code: string
  expires_at: string
  used?: boolean
  created_at?: string
}

export type OtpCodeUpdate = Partial<OtpCodeInsert>

// ─── Update types (what you pass to UPDATE — all fields optional) ──────────────

export type UserUpdate = Partial<UserInsert>
export type PropertyUpdate = Partial<PropertyInsert>
export type CalendarChannelUpdate = Partial<CalendarChannelInsert>
export type BlockedDateUpdate = Partial<BlockedDateInsert>
export type BookingUpdate = Partial<BookingInsert>
export type ConversationUpdate = Partial<ConversationInsert>
export type MessageUpdate = Partial<MessageInsert>
export type ContractUpdate = Partial<ContractInsert>

// ─── Supabase Database schema (used by createClient<Database>()) ──────────────
//
// Matches the format produced by `supabase gen types typescript`.
// Every table must have Relationships: [] inline (not via intersection)
// so postgrest-js v2 can correctly resolve Row/Insert/Update types.

export type Database = {
  public: {
    Tables: {
      users: {
        Row: UserRow
        Insert: UserInsert
        Update: UserUpdate
        Relationships: []
      }
      properties: {
        Row: PropertyRow
        Insert: PropertyInsert
        Update: PropertyUpdate
        Relationships: []
      }
      calendar_channels: {
        Row: CalendarChannelRow
        Insert: CalendarChannelInsert
        Update: CalendarChannelUpdate
        Relationships: []
      }
      blocked_dates: {
        Row: BlockedDateRow
        Insert: BlockedDateInsert
        Update: BlockedDateUpdate
        Relationships: []
      }
      bookings: {
        Row: BookingRow
        Insert: BookingInsert
        Update: BookingUpdate
        Relationships: []
      }
      conversations: {
        Row: ConversationRow
        Insert: ConversationInsert
        Update: ConversationUpdate
        Relationships: []
      }
      messages: {
        Row: MessageRow
        Insert: MessageInsert
        Update: MessageUpdate
        Relationships: []
      }
      contracts: {
        Row: ContractRow
        Insert: ContractInsert
        Update: ContractUpdate
        Relationships: []
      }
      otp_codes: {
        Row: OtpCodeRow
        Insert: OtpCodeInsert
        Update: OtpCodeUpdate
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      user_role: UserRole
      property_status: PropertyStatus
      booking_status: BookingStatus
      payment_status: PaymentStatus
      sync_status: SyncStatus
    }
    CompositeTypes: Record<string, never>
  }
}

// ─── Joined / enriched types for UI use ───────────────────────────────────────

export interface PropertyWithOwner extends PropertyRow {
  owner: UserRow | null
}

export interface BookingWithRelations extends BookingRow {
  property: PropertyRow | null
  tenant: UserRow | null
}

export interface ConversationWithRelations extends ConversationRow {
  booking: BookingRow | null
  property: PropertyRow | null
  owner: UserRow | null
  tenant: UserRow | null
  messages?: MessageRow[]
}

export interface MessageWithSender extends MessageRow {
  sender: UserRow | null
}
