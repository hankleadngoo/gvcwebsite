'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import { formatCurrency } from '@/lib/utils';
import { Event, TicketType, CartItem } from '@/lib/types';
import api from '@/lib/axios';
import { useAuth } from '@/context/AuthContext';

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [event, setEvent] = useState<Event | null>(null);
  const [loadingEvent, setLoadingEvent] = useState(true);
  
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await api.get('/events/show-12-mat-na');
        if (res.data?.data) {
          const ev = res.data.data;
          setEvent(ev);
          setQuantities(Object.fromEntries(ev.ticket_types.map((t: TicketType) => [t.id, 0])));
        }
      } catch (err) {
        console.error('Failed to fetch event', err);
      } finally {
        setLoadingEvent(false);
      }
    };
    fetchEvent();
  }, []);

  const changeQty = (ticketTypeId: string, delta: number) => {
    if (!event) return;
    const tt = event.ticket_types.find((t) => t.id === ticketTypeId)!;
    const current = quantities[ticketTypeId] || 0;
    const next = Math.max(0, Math.min(tt.max_per_order, current + delta));
    if (delta > 0 && current >= tt.available_quantity) return;
    setQuantities((prev) => ({ ...prev, [ticketTypeId]: next }));
  };

  const cartItems: CartItem[] = event
    ? event.ticket_types
        .filter((t) => quantities[t.id] > 0)
        .map((t) => ({
          ticket_type_id:   t.id,
          ticket_type_name: t.name,
          price:            t.price,
          quantity:         quantities[t.id],
        }))
    : [];

  const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalQty    = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleBooking = async () => {
    if (!user) {
      router.push('/auth/login');
      return;
    }
    if (cartItems.length === 0) {
      setError('Vui lòng chọn ít nhất 1 loại vé');
      return;
    }
    const firstItem = cartItems[0];
    setLoading(true);
    setError('');

    try {
      const res = await api.post('/orders', {
        user_id:         user.id,
        event_id:        event!.id,
        ticket_type_id:  firstItem.ticket_type_id,
        ticket_quantity: firstItem.quantity,
        total_price:     firstItem.price * firstItem.quantity,
      });

      const { order_code } = res.data.data;
      router.push(`/checkout/${order_code}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Đã có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="bg-[#000] min-h-screen text-[#ededed] font-sans selection:bg-[#a855f7]/30 selection:text-white">
      <Navbar />

      <div className="w-full max-w-[1040px] mx-auto px-6 pt-28 pb-24">
        {loadingEvent ? (
          <div className="animate-pulse space-y-8">
            <div className="h-10 bg-[#27272a] rounded w-1/3"></div>
            <div className="flex flex-col md:flex-row gap-8">
              <div className="flex-1 h-96 bg-[#27272a] rounded-lg"></div>
              <div className="w-full md:w-[380px] h-96 bg-[#27272a] rounded-lg"></div>
            </div>
          </div>
        ) : !event ? (
          <p className="text-red-400">Không tìm thấy sự kiện.</p>
        ) : (
          <>
            <motion.h2 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="text-3xl font-semibold tracking-tight mb-8"
            >
              Đặt vé tham gia SHOW 12: Mặt Nạ
            </motion.h2>

            <div className="flex flex-col md:flex-row gap-8 items-start">
              
              {/* Left Pane: Ticket Selection (like Import Git Repository) */}
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
                className="flex-1 w-full rounded-lg border border-[#27272a] bg-[#0a0a0a] overflow-hidden"
              >
                <div className="p-6 border-b border-[#27272a] bg-[#000]">
                  <h3 className="text-xl font-semibold tracking-tight text-[#ededed]">Chọn hạng vé</h3>
                  <p className="text-sm text-[#888] mt-1">Lựa chọn hạng vé phù hợp để tham gia sự kiện.</p>
                </div>
                
                <motion.div 
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: { opacity: 0 },
                    visible: {
                      opacity: 1,
                      transition: { staggerChildren: 0.1 }
                    }
                  }}
                  className="flex flex-col"
                >
                  {event.ticket_types.map((tt: TicketType) => {
                    const qty = quantities[tt.id];
                    const isSoldOut = tt.available_quantity === 0;

                    return (
                      <motion.div 
                        variants={{
                          hidden: { opacity: 0, y: 10 },
                          visible: { opacity: 1, y: 0 }
                        }}
                        key={tt.id} 
                        className="p-6 border-b border-[#27272a] last:border-b-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0a0a0a] hover:bg-[#111] transition-colors"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3">
                            <h4 className="font-semibold text-base text-[#ededed]">{tt.name}</h4>
                            {isSoldOut ? (
                              <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-red-500/10 text-red-500 border border-red-500/20">Hết vé</span>
                            ) : (
                              <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">Còn {tt.available_quantity} vé</span>
                            )}
                          </div>
                          <p className="text-sm text-[#888] mt-1 line-clamp-1">{tt.description}</p>
                          <p className="text-base font-medium text-[#ededed] mt-2 font-mono tracking-tight">
                            {formatCurrency(tt.price)}
                          </p>
                        </div>
                        
                        <div className="flex items-center gap-3 shrink-0">
                          <button 
                            onClick={() => changeQty(tt.id, -1)} 
                            disabled={qty === 0 || isSoldOut} 
                            className="w-8 h-8 rounded-md border border-[#27272a] bg-[#000] hover:bg-[#27272a] hover:border-[#3f3f46] text-[#ededed] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg>
                          </button>
                          
                          <span className="w-6 text-center font-mono font-medium text-[#ededed]">{qty}</span>
                          
                          <button 
                            onClick={() => changeQty(tt.id, 1)} 
                            disabled={isSoldOut || qty >= Math.min(tt.max_per_order, tt.available_quantity)} 
                            className="w-8 h-8 rounded-md border border-[#27272a] bg-[#000] hover:bg-[#27272a] hover:border-[#3f3f46] text-[#ededed] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              </motion.div>

              {/* Right Pane: Event Info & Summary (like Clone Template) */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
                className="w-full md:w-[380px] flex flex-col gap-6 shrink-0"
              >
                
                {/* Template-like Card */}
                <div className="rounded-lg border border-[#27272a] bg-[#0a0a0a] overflow-hidden shadow-[0_5px_10px_rgba(0,0,0,0.12)]">
                  <div className="relative w-full aspect-[16/9] border-b border-[#27272a]">
                    <Image
                      src={event.cover_image_url || "https://picsum.photos/seed/gvc-show-12/800/450"}
                      alt={event.title}
                      fill 
                      className="object-cover"
                      priority
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="font-semibold text-[16px] text-[#ededed] mb-2">Thông tin sự kiện</h3>
                    <p className="text-[14px] text-[#888] leading-[1.6] line-clamp-3 mb-4">
                      {event.description}
                    </p>
                    <div className="space-y-3 pt-4 border-t border-[#27272a]">
                      <div className="flex items-start gap-3">
                        <svg className="w-4 h-4 text-[#888] mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        <p className="text-[14px] text-[#ededed] font-mono">{new Date(event.event_date).toLocaleString('vi-VN')}</p>
                      </div>
                      <div className="flex items-start gap-3">
                        <svg className="w-4 h-4 text-[#888] mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                        <p className="text-[14px] text-[#ededed] leading-tight">{event.venue_name}<br/><span className="text-[#888]">{event.venue_address}, {event.city}</span></p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Summary Card */}
                <div className="rounded-lg border border-[#27272a] bg-[#0a0a0a] p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm text-[#888]">Số lượng vé</span>
                    <span className="text-sm font-medium text-[#ededed] font-mono">{totalQty}</span>
                  </div>
                  <div className="flex items-end justify-between mb-6 pb-6 border-b border-[#27272a]">
                    <span className="text-base text-[#ededed] font-medium">Tổng cộng</span>
                    <span className="text-2xl font-bold text-[#ededed] font-mono tracking-tight">
                      {totalAmount > 0 ? formatCurrency(totalAmount) : '0 ₫'}
                    </span>
                  </div>
                  
                  {error && (
                    <div className="mb-4 p-3 rounded-md bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                      {error}
                    </div>
                  )}

                  <button
                    onClick={handleBooking}
                    disabled={loading || totalQty === 0}
                    className="w-full h-10 rounded-md bg-[#ededed] text-[#000] hover:bg-[#fff] disabled:opacity-50 disabled:bg-[#333] disabled:text-[#888] disabled:cursor-not-allowed font-medium transition-colors text-sm flex items-center justify-center"
                  >
                    {loading ? (
                       <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" /></svg>
                    ) : user ? 'Thanh toán ngay' : 'Đăng nhập để Mua Vé'}
                  </button>
                </div>

              </motion.div>
            </div>
          </>
        )}
      </div>

      <footer className="py-8 border-t border-[#27272a] bg-[#000]">
        <div className="w-full max-w-[1040px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[13px] font-semibold text-[#ededed] tracking-wider uppercase">GheVaiCut</p>
          <p className="text-[13px] text-[#888]">© {new Date().getFullYear()} Câu lạc bộ Guitar Bách Khoa.</p>
        </div>
      </footer>
    </main>
  );
}
