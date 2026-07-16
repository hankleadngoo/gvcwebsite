import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import EventCard from '@/components/EventCard';
import { Event } from '@/lib/types';

// Mock data
const MOCK_EVENTS: Event[] = [
  {
    id: '1', slug: 'blackpink-world-tour-hanoi', title: 'BLACKPINK WORLD TOUR HANOI',
    description: 'Concert đẳng cấp thế giới', category: 'concert',
    venue_name: 'Sân vận động Mỹ Đình', venue_address: 'Đường Lê Đức Thọ, Nam Từ Liêm',
    city: 'Hà Nội', event_date: '2026-08-15T19:00:00+07:00',
    cover_image_url: 'https://picsum.photos/seed/blackpink-concert/800/450',
    status: 'published', is_featured: true,
    ticket_types: [{ id: 'tt1', event_id: '1', name: 'VIP', description: '', price: 800000, total_quantity: 500, sold_quantity: 266, max_per_order: 4, available_quantity: 234 }],
  },
  {
    id: '2', slug: 'horizon-festival-2026', title: 'HORIZON FESTIVAL 2026',
    description: 'Festival âm nhạc điện tử lớn nhất', category: 'festival',
    venue_name: 'Phú Thọ Indoor Stadium', venue_address: '1 Lữ Gia, Q.11',
    city: 'TP.HCM', event_date: '2026-09-05T17:00:00+07:00',
    cover_image_url: 'https://picsum.photos/seed/festival-2026/800/450',
    status: 'published', is_featured: false,
    ticket_types: [{ id: 'tt2', event_id: '2', name: 'GA', description: '', price: 350000, total_quantity: 2000, sold_quantity: 800, max_per_order: 8, available_quantity: 1200 }],
  },
  {
    id: '3', slug: 'vn-gp-2026', title: 'FORMULA 1 VIỆT NAM GP 2026',
    description: 'Giải đua F1 đầu tiên tại Việt Nam', category: 'sports',
    venue_name: 'Đường đua Hà Nội', venue_address: 'Mỹ Đình, Hà Nội',
    city: 'Hà Nội', event_date: '2026-10-20T14:00:00+07:00',
    cover_image_url: 'https://picsum.photos/seed/f1-vietnam/800/450',
    status: 'published', is_featured: false,
    ticket_types: [{ id: 'tt3', event_id: '3', name: 'Tribune', description: '', price: 1200000, total_quantity: 800, sold_quantity: 200, max_per_order: 4, available_quantity: 600 }],
  },
  {
    id: '4', slug: 'son-tung-mtp-sky-tour', title: 'SƠN TÙNG M-TP - SKY TOUR',
    description: 'Đêm nhạc Sơn Tùng MTP', category: 'concert',
    venue_name: 'Nhà thi đấu Quân khu 7', venue_address: 'Quận Tân Bình',
    city: 'TP.HCM', event_date: '2026-11-01T20:00:00+07:00',
    cover_image_url: 'https://picsum.photos/seed/sontung-concert/800/450',
    status: 'published', is_featured: false,
    ticket_types: [{ id: 'tt4', event_id: '4', name: 'Thường', description: '', price: 500000, total_quantity: 3000, sold_quantity: 1200, max_per_order: 6, available_quantity: 1800 }],
  },
  {
    id: '5', slug: 'techfest-vietnam-2026', title: 'TECHFEST VIETNAM 2026',
    description: 'Hội nghị công nghệ lớn nhất Việt Nam', category: 'conference',
    venue_name: 'GEM Center', venue_address: '8 Nguyễn Bỉnh Khiêm, Q.1',
    city: 'TP.HCM', event_date: '2026-12-10T09:00:00+07:00',
    cover_image_url: 'https://picsum.photos/seed/techfest-vn/800/450',
    status: 'published', is_featured: false,
    ticket_types: [{ id: 'tt5', event_id: '5', name: 'Standard', description: '', price: 200000, total_quantity: 1000, sold_quantity: 300, max_per_order: 2, available_quantity: 700 }],
  },
];

const STATS = [
  { value: '12K+', label: 'Sự kiện' },
  { value: '500K+', label: 'Khách mua' },
  { value: '98%', label: 'Hài lòng' },
];

export default function HomePage() {
  const featured = MOCK_EVENTS.find((e) => e.is_featured)!;
  const others = MOCK_EVENTS.filter((e) => !e.is_featured);

  return (
    <main className="bg-[#050505] min-h-screen selection:bg-white selection:text-black text-[#a1a1aa]">
      <Navbar />

      {/* HERO SECTION - Premium Editorial Style */}
      <section className="relative pt-32 pb-24 overflow-hidden border-b border-white/[0.04]">
        {/* Subtle grid background */}
        <div className="absolute inset-0 bg-[url('https://res.cloudinary.com/dcbpjtd1r/image/upload/v1728449784/my-assets/grid-bg.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] opacity-20 pointer-events-none" />

        <div className="relative w-full max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left: Typographic copy */}
          <div className="lg:col-span-7 flex flex-col items-start z-10 pr-0 lg:pr-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-white mb-8">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Nền tảng vé sự kiện #1 Việt Nam
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-medium tracking-tight text-white leading-[1.05] mb-6 lg:mb-8">
              Mua vé.<br />
              Không rắc rối.
            </h1>

            <p className="text-base lg:text-lg leading-relaxed max-w-md mb-10 text-[#888]">
              Đặt vé concert, festival và sự kiện thể thao với trải nghiệm thanh toán QR tức thì. Không cần tài khoản, xác nhận trong vài giây.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto mb-16">
              <Link
                href="/events"
                className="px-8 py-4 font-medium text-[#050505] bg-white hover:bg-neutral-200 rounded-full transition-all active:scale-[0.98] text-center text-sm"
              >
                Khám phá sự kiện
              </Link>
              <Link
                href="#how-it-works"
                className="px-8 py-4 font-medium text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition-all text-center text-sm backdrop-blur-sm"
              >
                Cách hoạt động
              </Link>
            </div>

            <div className="flex gap-10 border-t border-white/10 pt-8 w-full max-w-md">
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl lg:text-3xl font-semibold text-white tracking-tight">{stat.value}</p>
                  <p className="text-xs text-[#666] mt-1 uppercase tracking-widest">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Premium editorial featured card */}
          <div className="lg:col-span-5 relative z-10 mt-8 lg:mt-0">
            <Link 
              href={`/events/${featured.slug}`}
              className="group block relative w-full aspect-square md:aspect-[4/3] lg:aspect-[4/5] max-w-md mx-auto rounded-[2rem] overflow-hidden bg-[#111] border border-white/10"
            >
              <Image
                src={featured.cover_image_url}
                alt={featured.title}
                fill 
                className="object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/20 to-transparent" />
              
              <div className="absolute bottom-0 left-0 right-0 p-8 sm:p-10 flex flex-col justify-end">
                <div className="flex gap-2 mb-4">
                  <span className="text-[10px] font-medium px-3 py-1 rounded-full bg-white text-black uppercase tracking-wider">
                    Sự kiện nổi bật
                  </span>
                  <span className="text-[10px] font-medium px-3 py-1 rounded-full bg-white/10 text-white backdrop-blur-md uppercase tracking-wider border border-white/10">
                    {featured.city}
                  </span>
                </div>
                <h2 className="font-medium text-white text-3xl sm:text-4xl leading-tight mb-3 tracking-tight">
                  {featured.title}
                </h2>
                <div className="flex items-end justify-between mt-2">
                  <div>
                    <p className="text-sm text-[#888] font-mono">15 THÁNG 8, 2026</p>
                    <p className="text-sm text-white mt-1">{featured.venue_name}</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 group-hover:bg-white group-hover:text-black transition-colors duration-300">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* FEATURED EVENTS GRID */}
      <section className="py-32 w-full max-w-7xl mx-auto px-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-16 gap-6">
          <div>
            <h2 className="text-4xl font-medium text-white tracking-tight">Sự kiện sắp tới</h2>
            <p className="text-[#888] mt-3 max-w-md">Những trải nghiệm không thể bỏ lỡ đang chờ đón bạn.</p>
          </div>
          <Link
            href="/events"
            className="group inline-flex items-center gap-2 text-sm font-medium text-white hover:text-[#ccc] transition-colors"
          >
            Xem toàn bộ
            <span className="inline-block group-hover:translate-x-1 transition-transform">→</span>
          </Link>
        </div>

        {/* Bento-ish Asymmetric Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {others.slice(0, 4).map((event, idx) => (
            <div key={event.id} className={idx === 0 || idx === 3 ? "lg:col-span-2" : "lg:col-span-1"}>
              <EventCard event={event} featured={idx === 0 || idx === 3} />
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-32 bg-[#111] border-y border-white/[0.04]">
        <div className="w-full max-w-7xl mx-auto px-6">
          <h2 className="text-3xl md:text-5xl font-medium text-white text-center tracking-tight mb-20">Trải nghiệm đặt vé tối giản</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { step: '01', title: 'Khám phá', desc: 'Lựa chọn sự kiện và hạng vé phù hợp. Giao diện trực quan, không qua nhiều bước trung gian.' },
              { step: '02', title: 'Thanh toán QR', desc: 'Tự động tạo mã VietQR chuẩn xác. Quét mã bằng ứng dụng ngân hàng trong 1 nốt nhạc.' },
              { step: '03', title: 'Nhận vé ngay', desc: 'Vé điện tử an toàn được gửi thẳng vào email. Hệ thống kiểm duyệt nhanh chóng 24/7.' },
            ].map((item) => (
              <div key={item.step} className="group">
                <div className="text-6xl font-light text-white/10 group-hover:text-white/20 transition-colors duration-500 mb-6 font-mono tracking-tighter">
                  {item.step}
                </div>
                <h3 className="text-xl font-medium text-white mb-3">{item.title}</h3>
                <p className="text-sm text-[#888] leading-relaxed max-w-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-12 bg-[#050505]">
        <div className="w-full max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <p className="text-base font-medium text-white tracking-widest uppercase">
            V<span className="text-[#888]">TICKET</span>
          </p>
          <p className="text-xs text-[#666]">
            © {new Date().getFullYear()} VTicket. Thiết kế tối giản.
          </p>
        </div>
      </footer>
    </main>
  );
}
