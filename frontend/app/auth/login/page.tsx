'use client';
// app/auth/login/page.tsx — Trang đăng nhập
import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [form, setForm]         = useState({ email: '', phone: '' });
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(form.email, form.phone);
      router.push('/'); // Chuyển về trang chủ sau khi login
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-6 relative">
      {/* Background grid */}
      <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: `linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)`, backgroundSize: '48px 48px' }} />

      <div className="relative w-full max-w-md z-10">
        {/* Logo */}
        <div className="text-center mb-10">
          <Link href="/" className="inline-block font-bold text-2xl tracking-tight text-white">
            <span className="text-[#a855f7]">G</span>VC
          </Link>
        </div>

        {/* Card */}
        <div className="rounded-[2rem] bg-[#111]/80 backdrop-blur-xl border border-white/10 p-8 sm:p-10 shadow-2xl">
          <h1 className="text-3xl font-medium text-white mb-2 tracking-tight">Đăng nhập</h1>
          <p className="text-sm text-[#888] mb-8">Nhập thông tin của bạn để tiếp tục.</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-[#888] uppercase tracking-widest mb-2">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                className="w-full rounded-2xl bg-white/5 border border-white/10 focus:border-white/30 text-base text-white placeholder:text-[#555] px-5 py-4 outline-none transition-colors"
              />
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="phone" className="block text-xs font-semibold text-[#888] uppercase tracking-widest mb-2">Số điện thoại</label>
              <input
                id="phone"
                type="tel"
                autoComplete="tel"
                required
                placeholder="0912345678"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="w-full rounded-2xl bg-white/5 border border-white/10 focus:border-white/30 text-base text-white placeholder:text-[#555] px-5 py-4 outline-none transition-colors"
              />
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-2xl bg-red-500/10 border border-red-500/20 px-5 py-4 mt-2">
                <p className="text-sm text-red-400 font-medium">{error}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 font-semibold text-[#050505] bg-white hover:bg-neutral-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-full transition-all active:scale-[0.98] text-base mt-4"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" /></svg>
                  Đang đăng nhập...
                </span>
              ) : 'Đăng nhập'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-[#888] mt-8">
          Chưa có tài khoản?{' '}
          <Link href="/auth/register" className="text-white hover:underline underline-offset-4 transition-colors font-medium">
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </main>
  );
}
