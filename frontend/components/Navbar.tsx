'use client';
// components/Navbar.tsx
import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-16 border-b border-[#27272a] bg-[#0a0a0f]/90 backdrop-blur-md">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight text-white">
          <span className="text-[#a855f7]">Ghe</span>VaiCut
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-[#a1a1aa]">
          <Link href="/events" className="hover:text-white transition-colors">Sự kiện</Link>
          <Link href="/events?category=concert" className="hover:text-white transition-colors">Concert</Link>
          <Link href="/events?category=festival" className="hover:text-white transition-colors">Festival</Link>
          <Link href="/events?category=sports" className="hover:text-white transition-colors">Thể thao</Link>
        </div>

        {/* Right actions */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#27272a] hover:border-[#3f3f46] transition-all"
              >
                <div className="w-6 h-6 rounded-full bg-[#a855f7]/20 flex items-center justify-center text-xs font-bold text-[#a855f7]">
                  {user.full_name.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm text-white max-w-[120px] truncate">{user.full_name}</span>
                <svg className={`w-3.5 h-3.5 text-[#a1a1aa] transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Dropdown */}
              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 rounded-xl bg-[#141419] border border-[#27272a] shadow-xl py-1.5 z-50">
                  {isAdmin && (
                    <Link href="/admin" className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#a1a1aa] hover:text-white hover:bg-[#1c1c24] transition-all" onClick={() => setUserMenuOpen(false)}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
                      </svg>
                      Admin Panel
                    </Link>
                  )}
                  <hr className="border-[#27272a] my-1" />
                  <button
                    onClick={() => { logout(); setUserMenuOpen(false); }}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-all"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
                    </svg>
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/auth/login" className="px-4 py-2 text-sm font-medium text-[#a1a1aa] hover:text-white rounded-full border border-[#27272a] hover:border-[#3f3f46] transition-all">
                Đăng nhập
              </Link>
              <Link href="/auth/register" className="px-4 py-2 text-sm font-semibold text-white bg-[#a855f7] hover:bg-[#9333ea] rounded-full transition-all active:scale-95">
                Đăng ký
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden p-2 text-[#a1a1aa] hover:text-white" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          {menuOpen ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-[#27272a] bg-[#0a0a0f] px-4 py-4 flex flex-col gap-3">
          <Link href="/events" className="text-sm text-[#a1a1aa] hover:text-white py-2" onClick={() => setMenuOpen(false)}>Sự kiện</Link>
          <Link href="/events?category=concert" className="text-sm text-[#a1a1aa] hover:text-white py-2" onClick={() => setMenuOpen(false)}>Concert</Link>
          <Link href="/events?category=festival" className="text-sm text-[#a1a1aa] hover:text-white py-2" onClick={() => setMenuOpen(false)}>Festival</Link>
          {user ? (
            <button onClick={() => { logout(); setMenuOpen(false); }} className="text-sm text-red-400 py-2 text-left">Đăng xuất</button>
          ) : (
            <>
              <Link href="/auth/login" className="text-sm text-[#a1a1aa] hover:text-white py-2" onClick={() => setMenuOpen(false)}>Đăng nhập</Link>
              <Link href="/auth/register" className="text-sm font-semibold text-white bg-[#a855f7] px-4 py-2 rounded-full text-center" onClick={() => setMenuOpen(false)}>Đăng ký</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
