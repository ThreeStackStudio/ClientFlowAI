export type Role = "platform_owner" | "business_admin" | "staff" | "customer";
export type BusinessType = "restaurant" | "salon" | "gym" | "service";
export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled" | "no_show";
export type ConversationStatus = "open" | "closed" | "escalated";

export interface Business {
  id: string;
  name: string;
  slug: string;
  type: BusinessType;
  timezone: string;
  brand_primary: string;
  brand_secondary: string;
  logo_url: string | null;
  cancellation_policy: string | null;
  suspended: boolean;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  business_id: string;
  name: string;
  description: string | null;
  duration_min: number;
  price_cents: number;
  buffer_min: number;
  active: boolean;
}

export interface Staff {
  id: string;
  business_id: string;
  profile_id: string | null;
  full_name: string;
  email: string;
  role_title: string;
  active: boolean;
}

export interface Booking {
  id: string;
  business_id: string;
  service_id: string;
  staff_id: string | null;
  customer_id: string;
  starts_at: string;
  ends_at: string;
  status: BookingStatus;
  notes: string | null;
  total_cents: number;
}

export interface Customer {
  id: string;
  business_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  tags: string[];
  notes: string | null;
  total_spend_cents: number;
  total_visits: number;
}

export interface FAQ {
  id: string;
  business_id: string;
  question: string;
  answer: string;
}

export interface AISettings {
  business_id: string;
  tone: "friendly" | "professional" | "concise";
  greeting: string;
  escalation_threshold: number;
  allowed_actions: string[];
}
