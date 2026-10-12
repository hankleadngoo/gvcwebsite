'use client';
// app/auth/register/page.tsx — Trang đăng ký tài khoản
import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [form, setForm] = useState({
    full_name: '',
    email:     '',
    phone:     '',
  });
  const [loading,  setLoading]  = useState(false);
  const [errors,   setErrors]   = useState<Record<string, string>>({});

  // Client-side validation trước khi gọi API
  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (form.full_name.trim().length < 2) newErrors.full_name = 'Họ tên tối thiểu 2 ký tự';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) newErrors.email = 'Email không hợp lệ';
    if (form.phone && !/^(0|\+84)[0-9]{8,9}$/.test(form.phone)) newErrors.phone = 'SĐT không hợp lệ';
    return newErrors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      await register(form.full_name, form.email, form.phone);
      router.push('/');
    } catch (err: unknown) {
      setErrors({ general: err instanceof Error ? err.message : 'Đăng ký thất bại' });
    } finally {
      setLoading(false);
    }
  };

  const field = (key: keyof typeof form, label: string, type = 'text', placeholder = '') => (
    <div>
      <label htmlFor={key} className="block text-xs font-semibold text-[#888] uppercase tracking-widest mb-2">{label}</label>
      <input
        id={key}
        type={type}
        placeholder={placeholder}
        value={form[key]}
        onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
        className={`w-full rounded-2xl bg-white/5 border text-base text-white placeholder:text-[#555] px-5 py-4 outline-none transition-colors ${
          errors[key] ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-white/30'
        }`}
      />
      {errors[key] && <p className="text-xs text-red-400 mt-2">{errors[key]}</p>}
    </div>
  );

  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-12 relative">
      <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: `linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)`, backgroundSize: '48px 48px' }} />

      <div className="relative w-full max-w-md z-10">
        <div className="text-center mb-10">
          <Link href="/" className="inline-block font-bold text-2xl tracking-tight text-white">
            <span className="text-white">GVC</span>
          </Link>
        </div>

        <div className="rounded-[2rem] bg-[#111]/80 backdrop-blur-xl border border-white/10 p-8 sm:p-10 shadow-2xl">
          <h1 className="text-3xl font-medium text-white mb-2 tracking-tight">Tạo tài khoản</h1>
          <p className="text-sm text-[#888] mb-8">Đăng ký để đặt vé dễ dàng và quản lý vé.</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {field('full_name', 'Họ và tên', 'text', 'Nguyễn Văn A')}
            {field('email', 'Email', 'email', 'you@example.com')}
            {field('phone', 'Số điện thoại', 'tel', '0901234567')}

            {/* General error */}
            {errors.general && (
              <div className="rounded-2xl bg-red-500/10 border border-red-500/20 px-5 py-4 mt-2">
                <p className="text-sm text-red-400 font-medium">{errors.general}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 font-semibold text-[#050505] bg-white hover:bg-neutral-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-full transition-all active:scale-[0.98] text-base mt-4"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" /></svg>
                  Đang tạo tài khoản...
                </span>
              ) : 'Tạo tài khoản'}
            </button>

            <p className="text-center text-xs text-[#888] mt-4">
              Bằng cách đăng ký, bạn đồng ý với{' '}
              <Link href="/terms" className="text-white hover:underline underline-offset-4 transition-colors">Điều khoản sử dụng</Link>
            </p>
          </form>
        </div>

        <p className="text-center text-sm text-[#888] mt-8">
          Đã có tài khoản?{' '}
          <Link href="/auth/login" className="text-white hover:underline underline-offset-4 transition-colors font-medium">
            Đăng nhập
          </Link>
        </p>
      </div>
    </main>
  );
}
