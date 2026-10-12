'use client';
// app/events/[slug]/page.tsx — Trang chi tiết sự kiện + chọn vé
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { formatDate, formatCurrency, getCategoryMeta } from '@/lib/utils';
import { Event, TicketType, CartItem } from '@/lib/types';
import api from '@/lib/axios';

// Mock data — thay bằng API fetch thật (params.slug)
const MOCK_EVENT: Event = {
  id: '1',
  slug: 'blackpink-world-tour-hanoi',
  title: 'BLACKPINK WORLD TOUR HANOI',
  description: `BLACKPINK trở lại Việt Nam với Born Pink World Tour — chuyến lưu diễn thế giới đình đám nhất năm 2026. Đây là lần đầu tiên nhóm nhạc K-pop hàng đầu thế giới biểu diễn tại Sân vận động Mỹ Đình với quy mô sản xuất khổng lồ, màn hình LED 360°, và setlist hơn 25 bài hit.

Khán giả sẽ được thưởng thức các bài hit nổi tiếng như "Pink Venom", "Shut Down", "How You Like That", "DDU-DU DDU-DU" và nhiều ca khúc đặc biệt chưa từng được biểu diễn tại Việt Nam.

Đây là sự kiện âm nhạc không thể bỏ lỡ trong năm 2026. Hãy đặt vé ngay trước khi hết!`,
  category: 'concert',
  venue_name: 'Sân vận động Mỹ Đình',
  venue_address: 'Đường Lê Đức Thọ, Nam Từ Liêm, Hà Nội',
  city: 'Hà Nội',
  event_date: '2026-08-15T19:00:00+07:00',
  cover_image_url: 'https://picsum.photos/seed/blackpink-concert/1400/500',
  status: 'published',
  is_featured: true,
  ticket_types: [
    { id: 'tt-vip-a', event_id: '1', name: 'VIP - Hạng A (Pit)', description: 'Khu vực đứng gần sân khấu nhất', price: 2500000, total_quantity: 200, sold_quantity: 180, max_per_order: 4, available_quantity: 20 },
    { id: 'tt-vip-b', event_id: '1', name: 'VIP - Hạng B',       description: 'Khán đài gần sân khấu, góc nhìn tốt', price: 1500000, total_quantity: 500, sold_quantity: 266, max_per_order: 4, available_quantity: 234 },
    { id: 'tt-normal', event_id: '1', name: 'Thường',             description: 'Khán đài tiêu chuẩn', price: 800000,  total_quantity: 2000, sold_quantity: 1200, max_per_order: 8, available_quantity: 800 },
  ],
};

import { useAuth } from '@/context/AuthContext';

export default function EventDetailPage() {
  const router = useRouter();
  const { user } = useAuth();
  const event = MOCK_EVENT;
  const category = getCategoryMeta(event.category);

  // State: số lượng vé cho mỗi ticket_type
  const [quantities, setQuantities] = useState<Record<string, number>>(
    Object.fromEntries(event.ticket_types.map((t) => [t.id, 0]))
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const changeQty = (ticketTypeId: string, delta: number) => {
    const tt = event.ticket_types.find((t) => t.id === ticketTypeId)!;
    const current = quantities[ticketTypeId];
    const next = Math.max(0, Math.min(tt.max_per_order, current + delta));
    // Không vượt quá số vé còn lại
    if (delta > 0 && current >= tt.available_quantity) return;
    setQuantities((prev) => ({ ...prev, [ticketTypeId]: next }));
  };

  // Tính tổng tiền
  const cartItems: CartItem[] = event.ticket_types
    .filter((t) => quantities[t.id] > 0)
    .map((t) => ({
      ticket_type_id:   t.id,
      ticket_type_name: t.name,
      price:            t.price,
      quantity:         quantities[t.id],
    }));

  const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalQty    = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // Xử lý đặt vé
  const handleBooking = async () => {
    if (cartItems.length === 0) {
      setError('Vui lòng chọn ít nhất 1 loại vé');
      return;
    }
    // Hiện tại chỉ hỗ trợ 1 ticket_type/order — lấy item đầu tiên
    const firstItem = cartItems[0];
    setLoading(true);
    setError('');

    if (!user) {
      setError('Vui lòng đăng nhập để tiếp tục đặt vé.');
      setLoading(false);
      return;
    }

    try {
      const res = await api.post('/orders', {
        user_id:         user.id,
        event_id:        event.id,
        ticket_type_id:  firstItem.ticket_type_id,
        ticket_quantity: firstItem.quantity,
        total_price:     firstItem.price * firstItem.quantity,
      });

      const { order_code } = res.data.data;
      // Chuyển sang trang thanh toán
      router.push(`/checkout/${order_code}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Đã có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="bg-[#050505] min-h-screen">
      <Navbar />

      {/* Hero image - Cinematic */}
      <div className="relative w-full h-[50vh] min-h-[400px]">
        <Image
          src={event.cover_image_url}
          alt={event.title}
          fill
          className="object-cover opacity-80"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-transparent to-transparent opacity-80" />

        {/* Breadcrumb */}
        <div className="absolute top-24 left-6 sm:left-12 flex items-center gap-2 text-xs font-medium text-white/70 tracking-widest uppercase z-10">
          <Link href="/" className="hover:text-white transition-colors">Trang chủ</Link>
          <span className="text-white/30">/</span>
          <Link href="/events" className="hover:text-white transition-colors">Sự kiện</Link>
          <span className="text-white/30">/</span>
          <span className="text-white truncate max-w-[200px]">{event.title}</span>
        </div>
      </div>

      {/* Main content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 -mt-32 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-12 lg:gap-16 items-start">

          {/* Left: Event info */}
          <div>
            <div className="flex gap-3 mb-6">
              <span className={`text-[10px] font-bold px-3 py-1.5 rounded-full ring-1 uppercase tracking-widest ${category.color}`}>
                {category.label}
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-medium text-white leading-[1.1] mb-8 tracking-tight">
              {event.title}
            </h1>

            <div className="flex flex-col sm:flex-row gap-6 mb-12">
              <div className="flex items-center gap-3 text-sm text-[#a1a1aa] bg-white/5 border border-white/10 px-5 py-3 rounded-2xl">
                <svg className="w-5 h-5 shrink-0 text-white" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span className="font-medium text-white">{formatDate(event.event_date)} · 19:00</span>
              </div>

              <div className="flex items-center gap-3 text-sm text-[#a1a1aa] bg-white/5 border border-white/10 px-5 py-3 rounded-2xl">
                <svg className="w-5 h-5 shrink-0 text-white" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="font-medium text-white">{event.venue_name}, {event.city}</span>
              </div>
            </div>

            <h2 className="text-xl font-medium text-white mb-6 tracking-tight">Giới thiệu</h2>
            <div className="text-base text-[#888] leading-relaxed space-y-6 whitespace-pre-line">
              {event.description}
            </div>

            {/* Venue info */}
            <div className="mt-16">
              <h2 className="text-xl font-medium text-white mb-6 tracking-tight">Địa điểm</h2>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div>
                  <p className="text-lg font-medium text-white mb-1">{event.venue_name}</p>
                  <p className="text-sm text-[#888]">{event.venue_address}</p>
                </div>
                <Link href={`https://maps.google.com/?q=${event.venue_name}`} target="_blank" className="px-5 py-2.5 rounded-full bg-white text-black text-sm font-medium hover:bg-neutral-200 transition-colors">
                  Xem bản đồ
                </Link>
              </div>
            </div>
          </div>

          {/* Right: Ticket selection (sticky) */}
          <div className="lg:sticky lg:top-24 h-fit">
            <div className="rounded-[2rem] bg-[#111]/80 backdrop-blur-xl border border-white/10 p-6 sm:p-8 shadow-2xl">
              <h2 className="text-2xl font-medium text-white mb-8 tracking-tight">Mua vé</h2>

              {/* Ticket type rows */}
              <div className="space-y-4 mb-8">
                {event.ticket_types.map((tt: TicketType) => {
                  const qty = quantities[tt.id];
                  const isSoldOut = tt.available_quantity === 0;

                  return (
                    <div
                      key={tt.id}
                      className={`rounded-2xl border p-5 transition-all duration-300 ${
                        qty > 0
                          ? 'border-white bg-white/5'
                          : 'border-white/10 hover:border-white/30 bg-black/20'
                      } ${isSoldOut ? 'opacity-40 cursor-not-allowed grayscale' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-white text-base">{tt.name}</p>
                          {tt.description && (
                            <p className="text-xs text-[#888] mt-1">{tt.description}</p>
                          )}
                          <p className="text-lg font-bold text-white font-mono mt-2 tracking-tight">
                            {formatCurrency(tt.price)}
                          </p>
                          <p className={`text-[10px] mt-2 font-mono uppercase tracking-widest ${
                            tt.available_quantity < 50 ? 'text-orange-400' : 'text-emerald-400'
                          }`}>
                            {isSoldOut ? 'Hết vé' : `Còn ${tt.available_quantity.toLocaleString('vi-VN')} vé`}
                          </p>
                        </div>

                        {/* Quantity selector */}
                        <div className="flex items-center gap-3 shrink-0 bg-white/5 rounded-full p-1 border border-white/10">
                          <button
                            onClick={() => changeQty(tt.id, -1)}
                            disabled={qty === 0 || isSoldOut}
                            className="w-8 h-8 rounded-full text-[#888] hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-all flex items-center justify-center text-lg leading-none"
                          >
                            −
                          </button>
                          <span className="w-4 text-center font-mono font-bold text-white text-sm">
                            {qty}
                          </span>
                          <button
                            onClick={() => changeQty(tt.id, 1)}
                            disabled={isSoldOut || qty >= Math.min(tt.max_per_order, tt.available_quantity)}
                            className="w-8 h-8 rounded-full text-[#888] hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-all flex items-center justify-center text-lg leading-none"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Subtotal */}
              <div className="border-t border-white/10 pt-6 mb-8">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-[#888]">Số lượng</span>
                  <span className="text-sm font-medium text-white font-mono">{totalQty} vé</span>
                </div>
                <div className="flex items-end justify-between">
                  <span className="text-base text-white">Tổng cộng</span>
                  <span className="text-3xl font-bold text-white font-mono tracking-tighter">
                    {totalAmount > 0 ? formatCurrency(totalAmount) : '0đ'}
                  </span>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="mb-6 rounded-2xl bg-red-500/10 border border-red-500/20 px-5 py-4">
                  <p className="text-sm text-red-400 font-medium">{error}</p>
                </div>
              )}

              {/* CTA */}
              <button
                onClick={handleBooking}
                disabled={loading || totalQty === 0}
                className="w-full py-5 font-semibold text-[#050505] bg-white hover:bg-neutral-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-full transition-all active:scale-[0.98] text-base"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Đang xử lý...
                  </span>
                ) : (
                  'Thanh toán ngay'
                )}
              </button>

              <div className="flex items-center justify-center gap-2 mt-6">
                <svg className="w-4 h-4 text-[#666]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                <p className="text-xs font-medium text-[#666] uppercase tracking-widest">
                  Thanh toán QR an toàn
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
