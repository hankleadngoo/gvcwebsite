// lib/types.ts
// Định nghĩa TypeScript interfaces cho toàn bộ app

export interface Event {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: 'concert' | 'festival' | 'sports' | 'conference' | 'other';
  venue_name: string;
  venue_address: string;
  city: string;
  event_date: string;
  cover_image_url: string;
  status: string;
  is_featured: boolean;
  ticket_types: TicketType[];
}

export interface TicketType {
  id: string;
  event_id: string;
  name: string;
  description?: string;
  price: number;
  total_quantity: number;
  sold_quantity: number;
  max_per_order: number;
  available_quantity: number;
}

export type OrderStatus =
  | 'PENDING'
  | 'PENDING_VERIFICATION'
  | 'SUCCESS'
  | 'FAILED'
  | 'CANCELLED';

export interface Order {
  order_id: string;
  order_code: string;
  status: OrderStatus;
  total_amount: number;
  expires_at: string;
  vietqr_url: string;
  event: { title: string; date: string };
  ticket: { name: string; quantity: number; price: number };
  proof_image_url?: string;
  buyer_name?: string;
  buyer_email?: string;
  buyer_phone?: string;
  rejection_reason?: string;
  reviewed_at?: string;
}

export interface AdminOrder extends Order {
  buyer_name: string;
  buyer_email: string;
  buyer_phone: string;
  event_title: string;
  event_date: string;
  venue_name: string;
  items: Array<{
    ticket_type_name: string;
    quantity: number;
    unit_price: number;
    subtotal: number;
  }>;
  proof_uploaded_at: string;
}

export interface CartItem {
  ticket_type_id: string;
  ticket_type_name: string;
  price: number;
  quantity: number;
}
