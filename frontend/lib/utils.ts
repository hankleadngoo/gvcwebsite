// lib/utils.ts
// Utility functions dùng chung trong toàn bộ app

/** Format số tiền VNĐ: 800000 → "800.000đ" */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'decimal',
    maximumFractionDigits: 0,
  }).format(amount) + 'đ';
};

/** Format ngày theo kiểu Việt Nam */
export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
};

/** Format ngày + giờ */
export const formatDateTime = (dateStr: string): string => {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat('vi-VN', {
    weekday: 'short',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

/** Map category sang label tiếng Việt + màu Tailwind */
export const getCategoryMeta = (category: string) => {
  const map: Record<string, { label: string; color: string }> = {
    concert:    { label: 'Concert',    color: 'bg-pink-500/20 text-pink-300 ring-pink-500/30' },
    festival:   { label: 'Festival',   color: 'bg-green-500/20 text-green-300 ring-green-500/30' },
    sports:     { label: 'Thể thao',   color: 'bg-orange-500/20 text-orange-300 ring-orange-500/30' },
    conference: { label: 'Hội nghị',   color: 'bg-blue-500/20 text-blue-300 ring-blue-500/30' },
    other:      { label: 'Khác',       color: 'bg-zinc-500/20 text-zinc-300 ring-zinc-500/30' },
  };
  return map[category] ?? map.other;
};

/** Map order status sang label + màu */
export const getStatusMeta = (status: string) => {
  const map: Record<string, { label: string; color: string }> = {
    PENDING:              { label: 'Chờ thanh toán',  color: 'bg-yellow-500/20 text-yellow-300 ring-yellow-500/30' },
    PENDING_VERIFICATION: { label: 'Đang xác minh',  color: 'bg-blue-500/20 text-blue-300 ring-blue-500/30' },
    SUCCESS:              { label: 'Thành công',      color: 'bg-green-500/20 text-green-300 ring-green-500/30' },
    FAILED:               { label: 'Từ chối',         color: 'bg-red-500/20 text-red-300 ring-red-500/30' },
    CANCELLED:            { label: 'Đã huỷ',          color: 'bg-zinc-500/20 text-zinc-300 ring-zinc-500/30' },
  };
  return map[status] ?? map.PENDING;
};

/** Tính thời gian đếm ngược (returns seconds remaining) */
export const getSecondsRemaining = (expiresAt: string): number => {
  const diff = new Date(expiresAt).getTime() - Date.now();
  return Math.max(0, Math.floor(diff / 1000));
};

/** Format seconds thành MM:SS */
export const formatCountdown = (seconds: number): string => {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};
