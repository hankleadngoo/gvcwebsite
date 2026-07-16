// app/layout.tsx
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { AuthProvider } from '@/context/AuthContext';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'VTicket — Mua vé. Không rắc rối.',
  description: 'Đặt vé concert, festival, thể thao và hội nghị với thanh toán QR tức thì. Nền tảng vé sự kiện #1 Việt Nam.',
  keywords: ['vé concert', 'mua vé online', 'vietqr', 'vé sự kiện', 'ticket'],
  openGraph: {
    title: 'VTicket — Mua vé. Không rắc rối.',
    description: 'Đặt vé concert, festival, thể thao với thanh toán QR',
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
