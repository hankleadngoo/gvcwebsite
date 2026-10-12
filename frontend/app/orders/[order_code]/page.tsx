'use client';
// app/orders/[order_code]/page.tsx — Trang trạng thái đơn hàng
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import StatusBadge from '@/components/StatusBadge';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { Order } from '@/lib/types';
import api from '@/lib/axios';

// Mock data
const MOCK_ORDER: Order = {
  order_id:   'uuid-1234',
  order_code: 'TICKET-A3K9P2',
  status:     'PENDING_VERIFICATION',
  total_amount: 1600000,
  expires_at:   new Date(Date.now() + 5 * 60 * 1000).toISOString(),
  vietqr_url:   '',
  event:        { title: 'BLACKPINK WORLD TOUR HANOI', date: '2026-08-15T19:00:00+07:00' },
  ticket:       { name: 'VIP - Hạng B', quantity: 2, price: 800000 },
  proof_image_url: 'https://picsum.photos/seed/receipt/400/300',
};

const STATUS_STEPS = [
  { key: 'PENDING',              label: 'Tạo đơn',        desc: 'Đơn hàng đã được tạo thành công' },
  { key: 'PENDING_VERIFICATION', label: 'Chờ xác minh',   desc: 'Biên lai đã được gửi, Admin đang xem xét' },
  { key: 'SUCCESS',              label: 'Hoàn thành',      desc: 'Đơn hàng đã được xác nhận, combo đã gửi email' },
];

export default function OrderStatusPage() {
  const params = useParams();
  const orderCode = params.order_code as string;
  const [order, setOrder] = useState<Order | null>(null);
  const [polling, setPolling] = useState(true);
  const [error, setError] = useState('');

  // Lần đầu fetch luôn
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await api.get(`/orders/${orderCode}`);
        if (res.data?.data) {
          setOrder(res.data.data);
        } else {
          setError('Không tìm thấy đơn hàng');
        }
      } catch (err) {
        console.error('Lỗi tải đơn hàng:', err);
        setError('Có lỗi xảy ra khi tải đơn hàng');
      }
    };
    if (orderCode) fetchOrder();
  }, [orderCode]);

  // Poll trạng thái đơn mỗi 15 giây
  useEffect(() => {
    if (!polling || !order) return;
    if (order.status === 'SUCCESS' || order.status === 'FAILED' || order.status === 'CANCELLED') {
      setPolling(false);
      return;
    }

    const interval = setInterval(async () => {
      try {
        const res = await api.get(`/orders/${orderCode}`);
        if (res.data?.data) {
          setOrder(res.data.data);
        }
      } catch (err) {
        console.error('[Polling] Lỗi:', err);
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [order?.status, polling, orderCode]);

  if (error) {
    return (
      <main className="bg-[#050505] min-h-screen pt-24 pb-12 flex items-center justify-center">
        <p className="text-red-400 font-serif tracking-widest uppercase">{error}</p>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="bg-[#050505] min-h-screen pt-24 pb-12 flex items-center justify-center">
        <p className="text-white font-serif tracking-widest animate-pulse">ĐANG TẢI ĐƠN HÀNG...</p>
      </main>
    );
  }

  // Tính step hiện tại
  const currentStepIndex = order.status === 'FAILED'
    ? -1
    : STATUS_STEPS.findIndex((s) => s.key === order.status);

  return (
    <main className="bg-[#050505] min-h-screen pt-24 pb-12 relative">
      <Navbar />

      <div className="max-w-2xl mx-auto px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-12">
          {order.status === 'SUCCESS' ? (
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6 ring-1 ring-emerald-500/10 shadow-[0_0_40px_rgba(16,185,129,0.1)]">
              <svg className="w-10 h-10 text-emerald-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          ) : order.status === 'FAILED' ? (
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-500/10 border border-red-500/20 mb-6 ring-1 ring-red-500/10 shadow-[0_0_40px_rgba(239,68,68,0.1)]">
              <svg className="w-10 h-10 text-red-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
          ) : (
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-amber-500/10 border border-amber-500/20 mb-6 ring-1 ring-amber-500/10 shadow-[0_0_40px_rgba(245,158,11,0.1)]">
              <svg className="animate-spin w-10 h-10 text-amber-400" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            </div>
          )}

          <h1 className="text-3xl font-medium text-white tracking-tight mb-3">
            {order.status === 'SUCCESS'   ? 'Thanh toán thành công' :
             order.status === 'FAILED'    ? 'Thanh toán thất bại' :
             'Đang xác minh thanh toán'}
          </h1>
          <p className="text-sm font-medium text-[#888] uppercase tracking-widest">
            Mã đơn: <span className="font-mono text-white font-bold tracking-widest ml-1">{order.order_code}</span>
          </p>
        </div>

        {/* Progress steps */}
        {order.status !== 'FAILED' && (
          <div className="rounded-[2rem] bg-[#111]/80 backdrop-blur-xl border border-white/10 p-8 shadow-2xl mb-8">
            <div className="relative pl-2">
              {/* Connecting line */}
              <div className="absolute left-[19px] top-6 bottom-6 w-px bg-white/10" />

              <div className="space-y-8">
                {STATUS_STEPS.map((step, i) => {
                  const done    = i < currentStepIndex;
                  const current = i === currentStepIndex;
                  return (
                    <div key={step.key} className="relative flex gap-6">
                      {/* Circle */}
                      <div className={`relative z-10 w-10 h-10 rounded-full border flex items-center justify-center shrink-0 transition-colors duration-500 ${
                        done    ? 'bg-emerald-500/20 border-emerald-500/50' :
                        current ? 'bg-amber-500/20 border-amber-500/50' :
                                  'bg-white/5 border-white/10'
                      }`}>
                        {done ? (
                          <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        ) : current ? (
                          <span className="w-2.5 h-2.5 bg-amber-400 rounded-full pulse-dot" />
                        ) : (
                          <span className="w-2.5 h-2.5 bg-white/20 rounded-full" />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 pt-2">
                        <p className={`text-base font-medium ${
                          done || current ? 'text-white' : 'text-[#666]'
                        }`}>{step.label}</p>
                        <p className={`text-sm mt-1 ${done || current ? 'text-[#888]' : 'text-[#555]'}`}>{step.desc}</p>
                      </div>

                      <div className="pt-2">
                        <StatusBadge status={step.key} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Rejection notice */}
        {order.status === 'FAILED' && (
          <div className="rounded-[2rem] bg-red-500/10 border border-red-500/20 p-8 shadow-2xl mb-8">
            <p className="text-base font-medium text-red-400 mb-3">Lý do từ chối</p>
            <p className="text-sm text-[#888] leading-relaxed">
              {order.rejection_reason || 'Ảnh biên lai không rõ nét hoặc số tiền chuyển khoản không khớp với giá trị đơn hàng.'}
            </p>
            <Link href={`/checkout/${order.order_code}`} className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-white bg-white/10 hover:bg-white/20 px-5 py-2.5 rounded-full transition-all mt-6">
              Tải lại biên lai
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
            </Link>
          </div>
        )}

        {/* Order details card */}
        <div className="rounded-[2rem] bg-[#111]/80 backdrop-blur-xl border border-white/10 p-8 shadow-2xl mb-8">
          <h2 className="text-xl font-medium text-white tracking-tight mb-6">Chi tiết đơn hàng</h2>
          <div className="space-y-4">
            {[
              { label: 'Sự kiện',    value: order.event.title },
              { label: 'Dresscode',  value: 'Đỏ, đen, trắng, vàng gold' },
              { label: 'Ngày diễn', value: '18h30 30/09/2026' },
              { label: 'Loại combo',   value: order.ticket.name },
              { label: 'Số lượng',  value: `${order.ticket.quantity} combo`, mono: true },
              { label: 'Tổng chi phí', value: formatCurrency(order.total_amount), accent: true },
            ].map((row) => (
              <div key={row.label} className="flex justify-between items-center gap-4 pb-4 border-b border-white/5 last:border-0 last:pb-0">
                <span className="text-xs font-semibold text-[#888] uppercase tracking-widest">{row.label}</span>
                <span className={`text-sm font-medium text-right ${row.accent ? 'text-white font-bold font-mono text-lg' : 'text-white'} ${row.mono ? 'font-mono' : ''}`}>
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </div>



        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 mt-12">
          <Link href="/events" className="flex-1 py-4 text-sm font-medium text-white border border-white/20 hover:bg-white/10 rounded-full text-center transition-all">
            Xem sự kiện khác
          </Link>
          {order.status === 'SUCCESS' && (
            <button className="flex-1 py-4 text-sm font-semibold text-[#050505] bg-white hover:bg-neutral-200 rounded-full transition-all active:scale-[0.98]">
              Tải vé điện tử (PDF)
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
