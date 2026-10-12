'use client';
// components/StatusBadge.tsx — Hiển thị trạng thái đơn hàng
import { getStatusMeta } from '@/lib/utils';

interface StatusBadgeProps {
  status: string;
  showDot?: boolean;
}

export default function StatusBadge({ status, showDot = false }: StatusBadgeProps) {
  const meta = getStatusMeta(status);
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ring-1 ${meta.color}`}>
      {showDot && (
        <span className={`w-1.5 h-1.5 rounded-full bg-current ${status === 'PENDING_VERIFICATION' ? 'pulse-dot' : ''}`} />
      )}
      {meta.label}
    </span>
  );
}
