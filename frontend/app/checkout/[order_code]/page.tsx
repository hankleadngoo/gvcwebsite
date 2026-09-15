'use client';
// app/checkout/[order_code]/page.tsx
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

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

    if (selected.type.startsWith('image/')) {
      const url = URL.createObjectURL(selected);
      setPreview(url);
    } else {
      setPreview('');
    }
  };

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
      formData.append('bill_image', file);

      if (!order) return;
      await api.post(`/orders/${order.order_id}/upload-bill`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      router.push(`/orders/${orderCode}`);
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : 'Upload thất bại. Vui lòng thử lại.');
    } finally {
      setUploading(false);
    }
  };

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const vietQRUrl = order ? `https://img.vietqr.io/image/TCB-19012345678901-compact2.jpg?amount=${order.total_amount}&addInfo=${encodeURIComponent(order.order_code)}&accountName=${encodeURIComponent('HankbocuaGVC')}` : '';

  return (
    <main className="starry-bg min-h-screen pt-32 pb-24 text-[#E5E7EB] selection:bg-white/30 selection:text-white">
      <Navbar />

      <div className="max-w-5xl mx-auto px-6">
        <div className="mb-12 text-center md:text-left border-b border-white/10 pb-6">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-serif uppercase tracking-[0.2em] text-gray-400 hover:text-white transition-colors mb-6">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Quay lại
          </Link>
          <h1 className="font-serif text-4xl md:text-5xl text-white tracking-widest uppercase">Thanh Toán</h1>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <span className="flex items-center gap-2 text-gray-400 font-serif text-lg tracking-widest">
              <svg className="animate-spin w-5 h-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" /></svg>
              ĐANG TẢI ĐƠN HÀNG...
            </span>
          </div>
        ) : error || !order ? (
          <div className="flex justify-center py-20">
            <p className="text-red-400 font-serif text-xl tracking-widest">{error || 'KHÔNG TÌM THẤY ĐƠN HÀNG'}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-8 items-start">
            
            {/* Left: Order summary */}
            <div className="glass-panel rounded-xl p-8">
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/10">
                <h2 className="font-serif text-2xl text-white tracking-widest">TÓM TẮT ĐƠN HÀNG</h2>
                <StatusBadge status={order.status} showDot />
              </div>

              <div className="rounded border border-white/10 bg-black/20 p-5 mb-8">
                <p className="text-xs font-serif text-gray-400 uppercase tracking-widest mb-3">Mã đơn hàng</p>
                <div className="flex items-center justify-between gap-4">
                  <p className="text-xl font-bold text-white font-mono tracking-widest">{order.order_code}</p>
                  <button
                    onClick={() => copyText(order.order_code)}
                    className="text-xs font-serif text-white bg-white/10 hover:bg-white/20 px-4 py-2 rounded transition-all uppercase tracking-widest border border-white/10"
                  >
                    {copied ? '✓ Đã chép' : 'Sao chép'}
                  </button>
                </div>
              </div>

              <div className="space-y-4 mb-8">
                <div className="flex justify-between items-center text-sm pb-4 border-b border-white/5">
                  <span className="text-gray-400 font-serif tracking-wider">Sự kiện</span>
                  <span className="text-white font-serif text-lg text-right max-w-[60%] tracking-wide">{order.event.title}</span>
                </div>
                <div className="flex justify-between items-center text-sm pb-4 border-b border-white/5">
                  <span className="text-gray-400 font-serif tracking-wider">Loại vé</span>
                  <span className="text-white font-serif text-lg tracking-wide">{order.ticket.name}</span>
                </div>
                <div className="flex justify-between items-center text-sm pb-4 border-b border-white/5">
                  <span className="text-gray-400 font-serif tracking-wider">Số lượng</span>
                  <span className="text-white font-serif text-lg tracking-wide">{order.ticket.quantity} vé</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400 font-serif tracking-wider">Đơn giá</span>
                  <span className="text-white font-serif text-lg tracking-wide">{formatCurrency(order.ticket.price)}</span>
                </div>
              </div>

              <div className="border-t border-white/10 pt-6">
                <div className="flex justify-between items-end">
                  <span className="text-sm font-serif text-gray-300 tracking-wider">Tổng thanh toán</span>
                  <span className="text-3xl font-serif text-white tracking-widest">{formatCurrency(order.total_amount)}</span>
                </div>
              </div>

              {countdown > 0 ? (
                <div className="mt-8 rounded border border-amber-500/30 bg-amber-900/20 px-5 py-4 flex items-center justify-between">
                  <p className="text-xs font-serif text-amber-500/80 uppercase tracking-widest">Thời gian còn lại</p>
                  <p className={`text-lg font-serif tracking-widest ${countdown < 300 ? 'text-red-400' : 'text-amber-400'}`}>
                    {formatCountdown(countdown)}
                  </p>
                </div>
              ) : (
                <div className="mt-8 rounded border border-red-500/30 bg-red-900/20 px-5 py-4">
                  <p className="text-sm text-red-400 font-serif tracking-wider text-center">Đơn hàng đã hết hạn. Vui lòng tạo đơn mới.</p>
                </div>
              )}
            </div>

            {/* Right: QR + Upload */}
            <div className="space-y-6">
              
              {/* QR Payment card */}
              <div className="parchment-panel rounded-xl p-8">
                <div className="text-center mb-6">
                  <h2 className="font-serif text-2xl font-bold tracking-widest uppercase mb-2">Chuyển Khoản</h2>
                  <div className="h-px w-16 bg-[#d1cbb8] mx-auto"></div>
                </div>

                <div className="space-y-3 mb-8 text-[#2a2a3e] font-serif">
                  {[
                    { label: 'Ngân hàng',    value: 'Techcombank' },
                    { label: 'Số tài khoản', value: '19012345678901', copy: true },
                    { label: 'Tên tài khoản', value: 'HankbocuaGVC' },
                    { label: 'Số tiền',       value: formatCurrency(order.total_amount) },
                    { label: 'Nội dung',   value: order.order_code, copy: true },
                  ].map((row) => (
                    <div key={row.label} className="flex justify-between items-center gap-4 pb-3 border-b border-[#d1cbb8]/30 last:border-0 last:pb-0">
                      <span className="text-sm tracking-wider">{row.label}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold tracking-wide">
                          {row.value}
                        </span>
                        {row.copy && (
                          <button onClick={() => copyText(row.value)} className="text-[#666] hover:text-[#000] transition-colors p-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col items-center">
                  <div className="rounded p-3 mb-4 border border-[#d1cbb8] bg-white shadow-lg">
                    <Image
                      src={vietQRUrl}
                      alt="VietQR Payment Code"
                      width={160}
                      height={160}
                      className="rounded"
                      unoptimized
                    />
                  </div>
                  <p className="text-[10px] font-serif text-[#666] uppercase tracking-[0.2em] text-center">
                    Quét mã QR bằng ứng dụng ngân hàng
                  </p>
                </div>
              </div>

              {/* Upload receipt card */}
              <div className="glass-panel rounded-xl p-8">
                <div className="border-b border-white/10 pb-4 mb-6">
                  <h2 className="font-serif text-xl text-white tracking-widest uppercase">Tải Lên Biên Lai</h2>
                </div>

                <div
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative rounded border border-dashed cursor-pointer transition-all duration-300 ${
                    file ? 'border-white/40 bg-white/5' : 'border-white/20 hover:border-white/40 bg-black/20'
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
                      <img src={preview} alt="Preview" className="max-h-32 rounded object-contain border border-white/20 shadow-lg" />
                      <p className="text-sm font-serif text-white">{file?.name}</p>
                    </div>
                  ) : file ? (
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center mb-2">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                        </svg>
                      </div>
                      <p className="text-sm font-serif text-white">{file.name}</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-4 py-4">
                      <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center group-hover:border-white/30 transition-colors">
                        <svg className="w-6 h-6 text-gray-400 group-hover:text-white transition-colors" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-serif tracking-wider text-white">Click hoặc kéo thả ảnh</p>
                      </div>
                    </div>
                  )}
                </div>

                {uploadError && (
                  <div className="mb-6 rounded border border-red-500/30 bg-red-900/20 px-4 py-3">
                    <p className="text-sm text-red-400 font-serif tracking-wider text-center">{uploadError}</p>
                  </div>
                )}

                <button
                  onClick={handleSubmit}
                  disabled={uploading || !file || countdown === 0}
                  className="w-full py-4 font-serif font-bold tracking-[0.2em] uppercase text-[#0B1021] bg-white hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded transition-all text-sm"
                >
                  {uploading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      ĐANG TẢI...
                    </span>
                  ) : (
                    'HOÀN TẤT THANH TOÁN'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
