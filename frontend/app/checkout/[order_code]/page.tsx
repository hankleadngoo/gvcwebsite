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

  const compressImage = async (file: File): Promise<Blob | File> => {
    if (!file.type.startsWith('image/')) return file;
    
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new window.Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let { width, height } = img;
          
          const MAX_DIM = 1200;
          if (width > height && width > MAX_DIM) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else if (height > MAX_DIM) {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
          
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          canvas.toBlob((blob) => {
            if (blob) {
              resolve(new File([blob], file.name, { type: 'image/jpeg', lastModified: Date.now() }));
            } else {
              resolve(file);
            }
          }, 'image/jpeg', 0.6);
        };
        img.onerror = () => resolve(file);
        img.src = e.target?.result as string;
      };
      reader.onerror = () => resolve(file);
      reader.readAsDataURL(file);
    });
  };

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
      const finalFile = await compressImage(file);
      const formData = new FormData();
      formData.append('bill_image', finalFile);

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

  const vietQRUrl = order ? `https://img.vietqr.io/image/TCB-19077113376019-compact2.jpg?amount=${order.total_amount}&addInfo=${encodeURIComponent(order.order_code)}&accountName=${encodeURIComponent('DO XUAN THANH')}` : '';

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
                  <span className="text-gray-400 font-serif tracking-wider">Dresscode</span>
                  <span className="text-white font-serif text-lg text-right max-w-[60%] tracking-wide">Đỏ, đen, trắng, vàng gold</span>
                </div>
                <div className="flex justify-between items-center text-sm pb-4 border-b border-white/5">
                  <span className="text-gray-400 font-serif tracking-wider">Loại combo</span>
                  <span className="text-white font-serif text-lg tracking-wide">{order.ticket.name}</span>
                </div>
                <div className="flex justify-between items-center text-sm pb-4 border-b border-white/5">
                  <span className="text-gray-400 font-serif tracking-wider">Số lượng</span>
                  <span className="text-white font-serif text-lg tracking-wide">{order.ticket.quantity} combo</span>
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
                    { label: 'Số tài khoản', value: '19077113376019', copy: true },
                    { label: 'Tên tài khoản', value: 'DO XUAN THANH' },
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
                  className={`relative rounded-lg border-2 border-dashed cursor-pointer transition-all duration-300 ${
                    file ? 'border-white/50 bg-white/10' : 'border-white/20 hover:border-white/50 bg-black/30'
                  } p-10 text-center mb-6 group overflow-hidden`}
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
                    <div className="space-y-4">
                      <div className="relative w-full h-40 rounded overflow-hidden shadow-[0_0_20px_rgba(255,255,255,0.1)] border border-white/20">
                        <Image src={preview} alt="Receipt preview" fill className="object-contain" />
                      </div>
                      <p className="text-sm font-serif text-white tracking-wider truncate">{file?.name}</p>
                      <p className="text-xs text-gray-400 uppercase tracking-widest hover:text-white transition-colors">Nhấn để tải ảnh khác</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center space-y-4 opacity-70 group-hover:opacity-100 transition-opacity py-4">
                      <svg className="w-12 h-12 text-white/70" fill="none" stroke="currentColor" strokeWidth={1} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" />
                      </svg>
                      <div>
                        <p className="text-white font-serif tracking-widest text-sm mb-1">Click hoặc kéo thả ảnh biên lai vào đây</p>
                        <p className="text-xs text-gray-400 font-light tracking-wider">JPG, PNG (Max 5MB)</p>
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
