// app/layout.tsx
import type { Metadata } from 'next';
import { Inter, Cormorant_Garamond, Cinzel_Decorative } from 'next/font/google';
import { AuthProvider } from '@/context/AuthContext';
import './globals.css';

const inter = Inter({ variable: '--font-inter', subsets: ['latin', 'vietnamese'] });
const cormorant = Cormorant_Garamond({ 
  variable: '--font-cormorant', 
  weight: ['300', '400', '500', '600', '700'],
  subsets: ['latin', 'vietnamese'] 
});
const cinzel = Cinzel_Decorative({
  variable: '--font-deco',
  weight: ['400', '700', '900'],
  subsets: ['latin']
});

export const metadata: Metadata = {
  title: 'GVC — Câu lạc bộ Guitar Bách Khoa',
  description: 'Trang đặt vé chính thức cho các sự kiện và show thường niên của Câu lạc bộ Âm nhạc GVC - Đại học Bách Khoa Hà Nội.',
  keywords: ['gvc', 'guitar bách khoa', 'vé show gvc', 'mặt nạ', 'show 12'],
  openGraph: {
    title: 'GVC — Câu lạc bộ Guitar Bách Khoa',
    description: 'Trang đặt vé chính thức cho các show của GVC',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className="dark">
      <body className={`${inter.variable} ${cormorant.variable} ${cinzel.variable} antialiased font-sans bg-transparent min-h-screen selection:bg-white selection:text-[#0B1021] text-[#E5E7EB]`}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
