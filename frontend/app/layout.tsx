// app/layout.tsx
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { AuthProvider } from '@/context/AuthContext';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'GheVaiCut — Câu lạc bộ Guitar Bách Khoa',
  description: 'Trang đặt vé chính thức cho các sự kiện và show thường niên của Câu lạc bộ Âm nhạc GVC - Đại học Bách Khoa Hà Nội.',
  keywords: ['gvc', 'guitar bách khoa', 'vé show gvc', 'mặt nạ', 'show 12'],
  openGraph: {
    title: 'GheVaiCut — Câu lạc bộ Guitar Bách Khoa',
    description: 'Trang đặt vé chính thức cho các show của GVC',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className="dark">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#050505] min-h-screen selection:bg-white selection:text-black text-[#a1a1aa]`}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
