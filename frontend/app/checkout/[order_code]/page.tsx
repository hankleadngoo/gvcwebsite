'use client';
// app/checkout/[order_code]/page.tsx — Trang thanh toán QR + upload biên lai
import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import StatusBadge from '@/components/StatusBadge';
import { formatCurrency, formatCountdown, getSecondsRemaining } from '@/lib/utils';
import api from '@/lib/axios';
import { Order } from '@/lib/types';

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const orderCode = params.order_code as string;

  const [order, setOrder]         = useState<Order | null>(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [countdown, setCountdown] = useState(0);
  const [file, setFile]           = useState<File | null>(null);
  const [preview, setPreview]     = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [copied, setCopied]       = useState(false);
  const fileInputRef              = useRef<HTMLInputElement>(null);

  // Fetch order data
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await api.get(`/orders/${orderCode}`);
        if (res.data?.data) {
          const fetchedOrder = res.data.data;
          setOrder(fetchedOrder);
          setCountdown(getSecondsRemaining(fetchedOrder.expires_at));
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Không tìm thấy đơn hàng');
      } finally {
        setLoading(false);
      }
    };
    if (orderCode) {
      fetchOrder();
    }
  }, [orderCode]);

  // Countdown timer
  useEffect(() => {
    if (countdown <= 0 || !order) return;
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) { clearInterval(interval); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [countdown, order]);

  // Xử lý chọn file
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    // Validate phía client
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!allowed.includes(selected.type)) {
      setUploadError('Chỉ chấp nhận file JPG, PNG, WebP hoặc PDF');
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      setUploadError('File tối đa 10MB');
      return;
    }

    setFile(selected);
    setUploadError('');

    // Tạo preview URL (chỉ cho ảnh, không phải PDF)
    if (selected.type.startsWith('image/')) {
      const url = URL.createObjectURL(selected);
      setPreview(url);
    } else {
      setPreview('');
    }
  };

  // Drag & drop
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files[0];
    if (dropped && fileInputRef.current) {
      const dt = new DataTransfer();
      dt.items.add(dropped);
      fileInputRef.current.files = dt.files;
      fileInputRef.current.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }, []);

  // Submit upload
  const handleSubmit = async () => {
    if (!file) {
      setUploadError('Vui lòng chọn ảnh biên lai trước khi xác nhận');
      return;
    }
    if (countdown === 0) {
      setUploadError('Đơn hàng đã hết thời gian thanh toán');
      return;
    }

    setUploading(true);
    setUploadError('');

    try {
      const formData = new FormData();
      formData.append('bill_image', file); // field name phải khớp với Multer backend

      await api.post(`/orders/${order.order_id}/upload-bill`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // Chuyển sang trang trạng thái đơn hàng
      router.push(`/orders/${orderCode}`);
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : 'Upload thất bại. Vui lòng thử lại.');
    } finally {
      setUploading(false);
    }
  };

  // Copy to clipboard
  const copyText = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // VietQR URL
  const vietQRUrl = order ? `https://img.vietqr.io/image/TCB-19012345678901-compact2.jpg?amount=${order.total_amount}&addInfo=${encodeURIComponent(order.order_code)}&accountName=${encodeURIComponent('HankbocuaGVC')}` : '';

  return (
    <main className="bg-[#000] min-h-screen pt-24 pb-12 font-sans selection:bg-[#a855f7]/30 selection:text-white">
      <Navbar />

      <div className="max-w-5xl mx-auto px-6">
        {/* Page header */}
        <div className="mb-10">
          <Link href="/events" className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#888] hover:text-white transition-colors mb-6">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Quay lại
          </Link>
          <h1 className="text-3xl font-medium text-white tracking-tight">Thanh toán đơn hàng</h1>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <span className="flex items-center gap-2 text-[#888]">
              <svg className="animate-spin w-5 h-5 text-[#a855f7]" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" /></svg>
              Đang tải đơn hàng...
            </span>
          </div>
        ) : error || !order ? (
          <div className="flex justify-center py-20">
            <p className="text-red-400 font-medium">{error || 'Không tìm thấy đơn hàng'}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-8 items-start">
            {/* Left: Order summary */}
            <div className="rounded-[1rem] bg-[#0a0a0a] border border-[#27272a] p-8 shadow-[0_5px_10px_rgba(0,0,0,0.12)]">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-medium text-white tracking-tight">Tóm tắt đơn hàng</h2>
              <StatusBadge status={order.status} showDot />
            </div>

            {/* Order code */}
            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 mb-8">
              <p className="text-xs font-semibold text-[#888] uppercase tracking-widest mb-3">Mã đơn hàng</p>
              <div className="flex items-center justify-between gap-4">
                <p className="text-xl font-bold text-white font-mono tracking-widest">{order.order_code}</p>
                <button
                  onClick={() => copyText(order.order_code)}
                  className="text-xs font-medium text-white bg-white/10 hover:bg-white/20 px-4 py-2 rounded-full transition-all"
                >
                  {copied ? '✓ Đã chép' : 'Sao chép'}
                </button>
              </div>
            </div>

            {/* Event info */}
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center text-sm pb-4 border-b border-white/5">
                <span className="text-[#888]">Sự kiện</span>
                <span className="text-white font-medium text-right max-w-[60%]">{order.event.title}</span>
              </div>
              <div className="flex justify-between items-center text-sm pb-4 border-b border-white/5">
                <span className="text-[#888]">Loại vé</span>
                <span className="text-white font-medium">{order.ticket.name}</span>
              </div>
              <div className="flex justify-between items-center text-sm pb-4 border-b border-white/5">
                <span className="text-[#888]">Số lượng</span>
                <span className="text-white font-medium font-mono">{order.ticket.quantity} vé</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#888]">Đơn giá</span>
                <span className="text-white font-medium font-mono">{formatCurrency(order.ticket.price)}</span>
              </div>
            </div>

            <div className="border-t border-white/10 pt-6">
              <div className="flex justify-between items-end">
                <span className="text-sm font-medium text-white">Tổng thanh toán</span>
                <span className="text-3xl font-bold text-white font-mono tracking-tighter">{formatCurrency(order.total_amount)}</span>
              </div>
            </div>

            {/* Countdown */}
            {countdown > 0 ? (
              <div className="mt-8 rounded-2xl bg-amber-500/10 border border-amber-500/20 px-5 py-4 flex items-center justify-between">
                <p className="text-xs font-semibold text-amber-500/80 uppercase tracking-widest">Thời gian còn lại</p>
                <p className={`text-base font-mono font-bold ${countdown < 300 ? 'text-red-400' : 'text-amber-400'}`}>
                  {formatCountdown(countdown)}
                </p>
              </div>
            ) : (
              <div className="mt-8 rounded-2xl bg-red-500/10 border border-red-500/20 px-5 py-4">
                <p className="text-sm text-red-400 font-medium text-center">Đơn hàng đã hết hạn. Vui lòng tạo đơn mới.</p>
              </div>
            )}
          </div>

          {/* Right: QR + Upload */}
          <div className="space-y-6">
            {/* QR Payment card */}
            <div className="rounded-[1rem] bg-[#0a0a0a] border border-[#27272a] p-8 shadow-[0_5px_10px_rgba(0,0,0,0.12)]">
              <h2 className="text-xl font-medium text-white tracking-tight mb-6">Chuyển khoản</h2>

              {/* Bank info table */}
              <div className="space-y-4 mb-8">
                {[
                  { label: 'Ngân hàng',    value: 'Techcombank' },
                  { label: 'Số tài khoản', value: '19012345678901', mono: true, copy: true },
                  { label: 'Tên tài khoản', value: 'HankbocuaGVC' },
                  { label: 'Số tiền',       value: formatCurrency(order.total_amount), mono: true, accent: true },
                  { label: 'Nội dung',   value: order.order_code, mono: true, copy: true, accent: true },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between items-center gap-4 pb-4 border-b border-white/5 last:border-0 last:pb-0">
                    <span className="text-xs font-medium text-[#888]">{row.label}</span>
                    <div className="flex items-center gap-3">
                      <span className={`text-sm font-medium text-right ${row.accent ? 'text-white font-bold' : 'text-white/90'} ${row.mono ? 'font-mono' : ''}`}>
                        {row.value}
                      </span>
                      {row.copy && (
                        <button onClick={() => copyText(row.value)} className="text-[#888] hover:text-white transition-colors bg-white/5 p-1.5 rounded-md">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* QR Code */}
              <div className="flex flex-col items-center">
                <div className="rounded-3xl bg-white p-4 mb-4 ring-1 ring-white/20 shadow-xl">
                  <Image
                    src={vietQRUrl}
                    alt="VietQR Payment Code"
                    width={180}
                    height={180}
                    className="rounded-xl"
                    unoptimized
                  />
                </div>
                <p className="text-xs font-medium text-[#888] uppercase tracking-widest text-center">
                  Quét mã QR bằng ứng dụng ngân hàng
                </p>
              </div>
            </div>

            {/* Upload receipt card */}
            <div className="rounded-[1rem] bg-[#0a0a0a] border border-[#27272a] p-8 shadow-[0_5px_10px_rgba(0,0,0,0.12)]">
              <h2 className="text-xl font-medium text-white tracking-tight mb-2">Tải lên biên lai</h2>
              <p className="text-sm text-[#888] mb-6">Chụp ảnh màn hình giao dịch thành công để tải lên.</p>

              {/* Drop zone */}
              <div
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => fileInputRef.current?.click()}
                className={`relative rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-300 ${
                  file ? 'border-white/40 bg-white/5' : 'border-white/10 hover:border-white/30 bg-black/20'
                } p-8 text-center mb-6 group`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                  id="bill_image"
                />

                {preview ? (
                  <div className="flex flex-col items-center gap-3">
                    <img src={preview} alt="Preview" className="max-h-32 rounded-xl object-contain ring-1 ring-white/10 shadow-lg" />
                    <p className="text-sm font-medium text-white">{file?.name}</p>
                    <p className="text-xs text-[#888] group-hover:text-white transition-colors">Click để thay đổi ảnh</p>
                  </div>
                ) : file ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center mb-2">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                      </svg>
                    </div>
                    <p className="text-sm font-medium text-white">{file.name}</p>
                    <p className="text-xs text-[#888] group-hover:text-white transition-colors">Click để thay đổi</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-4 py-4">
                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                      <svg className="w-8 h-8 text-[#666] group-hover:text-white transition-colors" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-base font-medium text-white">Kéo thả hoặc click để chọn file</p>
                      <p className="text-xs text-[#666] mt-2">JPG, PNG, WebP, PDF · Tối đa 10MB</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Upload error */}
              {uploadError && (
                <div className="mb-6 rounded-2xl bg-red-500/10 border border-red-500/20 px-5 py-4">
                  <p className="text-sm text-red-400 font-medium">{uploadError}</p>
                </div>
              )}

              {/* Submit button */}
              <button
                onClick={handleSubmit}
                disabled={uploading || !file || countdown === 0}
                className="w-full py-5 font-semibold text-[#050505] bg-white hover:bg-neutral-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-full transition-all active:scale-[0.98] text-base"
              >
                {uploading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Đang tải lên...
                  </span>
                ) : (
                  'Hoàn tất thanh toán'
                )}
              </button>

              <div className="flex items-center justify-center gap-2 mt-6">
                <svg className="w-4 h-4 text-[#666]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-xs font-medium text-[#666] uppercase tracking-widest">
                  Xác nhận trong 15-30 phút
                </p>
              </div>
            </div>
          </div>
        </div>
        )}
      </div>
    </main>
  );
}
