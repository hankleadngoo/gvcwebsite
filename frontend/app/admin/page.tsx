'use client';
// app/admin/page.tsx — Admin Dashboard: quản lý đơn hàng chờ duyệt
import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import StatusBadge from '@/components/StatusBadge';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { AdminOrder } from '@/lib/types';
import api from '@/lib/axios';

// Mock data
const MOCK_ORDERS: AdminOrder[] = [
  {
    order_id: 'uuid-1', order_code: 'TICKET-A3K9P2', status: 'PENDING_VERIFICATION',
    total_amount: 1600000, expires_at: '', vietqr_url: '',
    event: { title: 'BLACKPINK WORLD TOUR HANOI', date: '2026-08-15T19:00:00+07:00' },
    ticket: { name: 'VIP - Hạng B', quantity: 2, price: 800000 },
    buyer_name: 'Nguyễn Thị Lan', buyer_email: 'lan.nguyen@gmail.com', buyer_phone: '0901234567',
    event_title: 'BLACKPINK WORLD TOUR HANOI', event_date: '2026-08-15T19:00:00+07:00',
    venue_name: 'Sân vận động Mỹ Đình',
    items: [{ ticket_type_name: 'VIP - Hạng B', quantity: 2, unit_price: 800000, subtotal: 1600000 }],
    proof_image_url: 'https://picsum.photos/seed/receipt1/400/300',
    proof_uploaded_at: '2026-07-16T14:30:00+07:00',
  },
  {
    order_id: 'uuid-2', order_code: 'TICKET-B7MK91', status: 'PENDING_VERIFICATION',
    total_amount: 700000, expires_at: '', vietqr_url: '',
    event: { title: 'HORIZON FESTIVAL 2026', date: '2026-09-05T17:00:00+07:00' },
    ticket: { name: 'GA', quantity: 2, price: 350000 },
    buyer_name: 'Trần Minh Hùng', buyer_email: 'hung.tran@gmail.com', buyer_phone: '0912345678',
    event_title: 'HORIZON FESTIVAL 2026', event_date: '2026-09-05T17:00:00+07:00',
    venue_name: 'Phú Thọ Indoor Stadium',
    items: [{ ticket_type_name: 'GA', quantity: 2, unit_price: 350000, subtotal: 700000 }],
    proof_image_url: 'https://picsum.photos/seed/receipt2/400/300',
    proof_uploaded_at: '2026-07-16T15:10:00+07:00',
  },
  {
    order_id: 'uuid-3', order_code: 'TICKET-C2XQ45', status: 'PENDING_VERIFICATION',
    total_amount: 2500000, expires_at: '', vietqr_url: '',
    event: { title: 'BLACKPINK WORLD TOUR HANOI', date: '2026-08-15T19:00:00+07:00' },
    ticket: { name: 'VIP - Hạng A (Pit)', quantity: 1, price: 2500000 },
    buyer_name: 'Lê Thị Hương', buyer_email: 'huong.le@gmail.com', buyer_phone: '0934567890',
    event_title: 'BLACKPINK WORLD TOUR HANOI', event_date: '2026-08-15T19:00:00+07:00',
    venue_name: 'Sân vận động Mỹ Đình',
    items: [{ ticket_type_name: 'VIP - Hạng A (Pit)', quantity: 1, unit_price: 2500000, subtotal: 2500000 }],
    proof_image_url: 'https://picsum.photos/seed/receipt3/400/300',
    proof_uploaded_at: '2026-07-16T15:45:00+07:00',
  },
];

const ADMIN_ID = 'admin-user-uuid-here';

type ActiveTab = 'pending' | 'all';

export default function AdminDashboardPage() {
  const [orders, setOrders]               = useState<AdminOrder[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [action, setAction]               = useState<'APPROVE' | 'REJECT' | null>(null);
  const [rejectReason, setRejectReason]   = useState('');
  const [processing, setProcessing]       = useState(false);
  const [toast, setToast]                 = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [activeTab, setActiveTab]         = useState<ActiveTab>('pending');

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const pendingCount = orders.filter((o) => o.status === 'PENDING_VERIFICATION').length;

  // Fetch orders
  const fetchOrders = useCallback(async () => {
    try {
      const res = await api.get('/admin/orders/pending');
      if (res.data?.data?.orders) {
        setOrders(res.data.data.orders);
      }
    } catch {
      showToast('Lỗi tải danh sách đơn', 'error');
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  // Approve or Reject
  const handleVerify = async () => {
    if (!selectedOrder || !action) return;
    if (action === 'REJECT' && !rejectReason.trim()) {
      showToast('Vui lòng nhập lý do từ chối', 'error');
      return;
    }

    setProcessing(true);
    try {
      await api.post(`/admin/orders/${selectedOrder.order_id}/verify`, {
        action,
        admin_id: ADMIN_ID,
        ...(action === 'REJECT' && { rejection_reason: rejectReason }),
      });

      // Cập nhật local state
      setOrders((prev) =>
        prev.map((o) =>
          o.order_id === selectedOrder.order_id
            ? { ...o, status: action === 'APPROVE' ? 'SUCCESS' : 'FAILED' }
            : o
        )
      );

      showToast(
        action === 'APPROVE' ? `✅ Đã duyệt đơn ${selectedOrder.order_code}` : `❌ Đã từ chối đơn ${selectedOrder.order_code}`
      );

      setSelectedOrder(null);
      setAction(null);
      setRejectReason('');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Lỗi xử lý đơn hàng', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const displayedOrders = activeTab === 'pending'
    ? orders.filter((o) => o.status === 'PENDING_VERIFICATION')
    : orders;

  return (
    <div className="min-h-screen flex bg-[#050505]">

      {/* ======================== SIDEBAR ======================== */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-white/10 bg-[#111]/50 backdrop-blur-xl shrink-0">
        <div className="h-20 flex items-center px-6 border-b border-white/10">
          <span className="font-bold text-white text-xl tracking-tight">
            VTICKET
            <span className="text-xs font-medium text-[#888] ml-2 uppercase tracking-widest">Admin</span>
          </span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {[
            { label: 'Đơn hàng', active: true, badge: pendingCount },
            { label: 'Sự kiện',  active: false },
            { label: 'Người dùng', active: false },
            { label: 'Cài đặt', active: false },
          ].map((item) => (
            <button
              key={item.label}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm transition-all ${
                item.active
                  ? 'bg-white text-[#050505] font-semibold'
                  : 'text-[#888] hover:text-white hover:bg-white/5 font-medium'
              }`}
            >
              <span>{item.label}</span>
              {item.badge ? (
                <span className={`text-xs rounded-full w-5 h-5 flex items-center justify-center font-mono ${item.active ? 'bg-[#050505] text-white' : 'bg-white/20 text-white'}`}>
                  {item.badge}
                </span>
              ) : null}
            </button>
          ))}
        </nav>
      </aside>

      {/* ======================== MAIN ======================== */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Top bar */}
        <header className="h-20 flex items-center justify-between px-8 border-b border-white/10 bg-[#050505] shrink-0">
          <h1 className="text-2xl font-medium text-white tracking-tight">Quản lý đơn hàng</h1>
          <div className="flex items-center gap-4">
            <button
              onClick={fetchOrders}
              className="text-xs font-semibold text-white uppercase tracking-widest bg-white/5 hover:bg-white/10 border border-white/10 px-5 py-2.5 rounded-full transition-all"
            >
              Làm mới
            </button>
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden">

          {/* Order list */}
          <div className="flex-1 overflow-y-auto p-8">

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[
                { label: 'Chờ duyệt',  value: pendingCount,                         color: 'text-amber-400' },
                { label: 'Tổng đơn',   value: orders.length,                        color: 'text-white'   },
                { label: 'Thành công', value: orders.filter((o) => o.status === 'SUCCESS').length, color: 'text-emerald-400' },
                { label: 'Từ chối',    value: orders.filter((o) => o.status === 'FAILED').length,  color: 'text-red-400'  },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl bg-[#111]/50 backdrop-blur-xl border border-white/10 p-6 shadow-xl">
                  <p className={`text-4xl font-bold font-mono tracking-tighter mb-2 ${s.color}`}>{s.value}</p>
                  <p className="text-xs font-semibold text-[#888] uppercase tracking-widest">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div className="flex gap-3 mb-6">
              {(['pending', 'all'] as ActiveTab[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`text-xs font-semibold px-6 py-2.5 rounded-full border transition-all uppercase tracking-widest ${
                    activeTab === tab
                      ? 'bg-white text-[#050505] border-white'
                      : 'text-[#888] border-white/10 bg-transparent hover:border-white/30 hover:text-white'
                  }`}
                >
                  {tab === 'pending' ? `Chờ duyệt (${pendingCount})` : 'Tất cả'}
                </button>
              ))}
            </div>

            {/* Orders table */}
            <div className="rounded-2xl border border-white/10 bg-[#111]/50 backdrop-blur-xl overflow-hidden shadow-xl">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5">
                    {['Order ID', 'Khách hàng', 'Sự kiện', 'Số vé', 'Tổng tiền', 'Trạng thái', 'Thời gian', ''].map((h) => (
                      <th key={h} className="text-left px-6 py-4 text-xs font-semibold text-[#888] uppercase tracking-widest whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {displayedOrders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-16 text-sm font-medium text-[#888]">
                        Không có đơn hàng nào
                      </td>
                    </tr>
                  ) : displayedOrders.map((order) => (
                    <tr
                      key={order.order_id}
                      onClick={() => setSelectedOrder(order)}
                      className={`border-b border-white/5 cursor-pointer transition-all ${
                        selectedOrder?.order_id === order.order_id
                          ? 'bg-white/10'
                          : 'hover:bg-white/5'
                      }`}
                    >
                      <td className="px-6 py-4">
                        <span className="font-mono text-sm font-bold text-white tracking-widest">{order.order_code}</span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-white text-sm font-medium mb-1">{order.buyer_name}</p>
                        <p className="text-[#888] text-xs">{order.buyer_email}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-white text-sm font-medium max-w-[180px] truncate">{order.event_title}</p>
                      </td>
                      <td className="px-6 py-4 font-mono text-sm font-bold text-white text-center">
                        {order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0}
                      </td>
                      <td className="px-6 py-4 font-mono text-sm font-bold text-white">
                        {formatCurrency(order.total_amount)}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={order.status} showDot />
                      </td>
                      <td className="px-6 py-4 text-xs text-[#888] whitespace-nowrap font-medium">
                        {formatDateTime(order.proof_uploaded_at)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <svg className="w-5 h-5 text-[#666] inline-block" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ======================== DETAIL PANEL ======================== */}
          {selectedOrder && (
            <aside className="w-[400px] border-l border-white/10 bg-[#111]/80 backdrop-blur-2xl overflow-y-auto flex flex-col shrink-0 shadow-2xl z-20">
              {/* Header */}
              <div className="flex items-center justify-between px-8 py-6 border-b border-white/10 shrink-0">
                <div>
                  <p className="text-xs font-semibold text-[#888] uppercase tracking-widest mb-2">Chi tiết đơn</p>
                  <p className="font-mono text-xl font-bold text-white tracking-widest">{selectedOrder.order_code}</p>
                </div>
                <button
                  onClick={() => { setSelectedOrder(null); setAction(null); setRejectReason(''); }}
                  className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-[#888] hover:text-white transition-all"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-8">
                {/* Buyer info */}
                <section>
                  <p className="text-xs font-semibold text-white uppercase tracking-widest mb-4">Khách hàng</p>
                  <div className="space-y-4">
                    {[
                      { label: 'Họ tên', value: selectedOrder.buyer_name },
                      { label: 'Email',  value: selectedOrder.buyer_email },
                      { label: 'SĐT',    value: selectedOrder.buyer_phone },
                    ].map((row) => (
                      <div key={row.label} className="flex justify-between items-center gap-4 pb-3 border-b border-white/5 text-sm">
                        <span className="text-[#888] font-medium">{row.label}</span>
                        <span className="text-white font-medium text-right">{row.value}</span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Order info */}
                <section>
                  <p className="text-xs font-semibold text-white uppercase tracking-widest mb-4">Đơn hàng</p>
                  <div className="space-y-4">
                    {[
                      { label: 'Sự kiện',  value: selectedOrder.event_title },
                      { label: 'Loại vé',  value: selectedOrder.items?.[0]?.ticket_type_name || 'N/A' },
                      { label: 'Số lượng', value: `${selectedOrder.items?.reduce((sum, item) => sum + item.quantity, 0) || 0} vé`, mono: true },
                      { label: 'Tổng tiền', value: formatCurrency(selectedOrder.total_amount), accent: true },
                      { label: 'Upload lúc', value: formatDateTime(selectedOrder.proof_uploaded_at) },
                    ].map((row) => (
                      <div key={row.label} className="flex justify-between items-center gap-4 pb-3 border-b border-white/5 text-sm">
                        <span className="text-[#888] font-medium shrink-0">{row.label}</span>
                        <span className={`text-right font-medium ${row.accent ? 'text-white font-bold font-mono text-lg' : 'text-white'} ${row.mono ? 'font-mono' : ''}`}>{row.value}</span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Receipt image */}
                {selectedOrder.proof_image_url && (
                  <section>
                    <p className="text-xs font-semibold text-white uppercase tracking-widest mb-4">Biên lai</p>
                    <div className="rounded-xl overflow-hidden ring-1 ring-white/10 bg-white/5 p-2">
                      <img
                        src={selectedOrder.proof_image_url}
                        alt="Biên lai"
                        className="w-full object-contain max-h-72 cursor-zoom-in rounded-lg"
                        onClick={() => window.open(selectedOrder.proof_image_url, '_blank')}
                      />
                    </div>
                    <p className="text-xs text-[#666] mt-3 text-center font-medium">
                      Click vào ảnh để xem kích thước gốc
                    </p>
                  </section>
                )}

                {/* Action buttons */}
                {selectedOrder.status === 'PENDING_VERIFICATION' && (
                  <section className="pt-4 border-t border-white/10">
                    {action === 'REJECT' && (
                      <div className="mb-4">
                        <label className="text-xs font-semibold text-white uppercase tracking-widest mb-2 block">Lý do từ chối *</label>
                        <textarea
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="VD: Ảnh mờ, số tiền không khớp..."
                          rows={3}
                          className="w-full rounded-xl bg-white/5 border border-white/20 focus:border-red-500/50 text-sm text-white placeholder:text-[#555] px-4 py-3 resize-none outline-none transition-colors"
                        />
                      </div>
                    )}

                    <div className="flex flex-col gap-3">
                      <button
                        onClick={() => {
                          if (action === 'APPROVE') {
                            handleVerify();
                          } else {
                            setAction('APPROVE');
                          }
                        }}
                        disabled={processing}
                        className={`w-full py-4 text-sm font-semibold rounded-full transition-all active:scale-[0.98] ${
                          action === 'APPROVE'
                            ? 'bg-emerald-500 text-white hover:bg-emerald-400'
                            : 'bg-white text-[#050505] hover:bg-neutral-200'
                        } disabled:opacity-50`}
                      >
                        {processing && action === 'APPROVE' ? 'Đang xử lý...' :
                         action === 'APPROVE' ? 'Xác nhận duyệt đơn' : 'Duyệt đơn hàng'}
                      </button>

                      <button
                        onClick={() => {
                          if (action === 'REJECT') {
                            handleVerify();
                          } else {
                            setAction('REJECT');
                          }
                        }}
                        disabled={processing}
                        className={`w-full py-4 text-sm font-semibold rounded-full transition-all active:scale-[0.98] ${
                          action === 'REJECT'
                            ? 'bg-red-500 text-white hover:bg-red-400 border-transparent'
                            : 'bg-transparent text-red-400 border border-red-500/30 hover:bg-red-500/10'
                        } disabled:opacity-50`}
                      >
                        {processing && action === 'REJECT' ? 'Đang xử lý...' :
                         action === 'REJECT' ? 'Xác nhận từ chối' : 'Từ chối'}
                      </button>
                    </div>

                    {action && (
                      <button
                        onClick={() => { setAction(null); setRejectReason(''); }}
                        className="w-full mt-4 py-2 text-xs font-semibold text-[#888] uppercase tracking-widest hover:text-white transition-colors"
                      >
                        Huỷ thao tác
                      </button>
                    )}
                  </section>
                )}
              </div>
            </aside>
          )}
        </div>
      </div>

      {/* Toast notification */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 rounded-xl px-5 py-3.5 text-sm font-medium text-white shadow-xl transition-all animate-fade-in-up ${
          toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
        }`}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}
