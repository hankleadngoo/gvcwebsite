'use client';
// app/events/page.tsx — Danh sách sự kiện với bộ lọc
import { Suspense } from 'react';
import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import EventCard from '@/components/EventCard';
import { Event } from '@/lib/types';
import api from '@/lib/axios';

const MOCK_EVENTS: Event[] = [
  { id: '1', slug: 'blackpink-world-tour-hanoi', title: 'BLACKPINK WORLD TOUR HANOI', description: 'Concert K-pop đình đám', category: 'concert', venue_name: 'Sân vận động Mỹ Đình', venue_address: '', city: 'Hà Nội', event_date: '2026-08-15T19:00:00+07:00', cover_image_url: 'https://picsum.photos/seed/blackpink/800/450', status: 'published', is_featured: true, ticket_types: [{ id: 'tt1', event_id: '1', name: 'VIP', description: '', price: 800000, total_quantity: 500, sold_quantity: 266, max_per_order: 4, available_quantity: 234 }] },
  { id: '2', slug: 'horizon-festival-2026', title: 'HORIZON FESTIVAL 2026', description: 'Festival điện tử lớn nhất năm', category: 'festival', venue_name: 'Phú Thọ Indoor Stadium', venue_address: '', city: 'TP.HCM', event_date: '2026-09-05T17:00:00+07:00', cover_image_url: 'https://picsum.photos/seed/horizon/800/450', status: 'published', is_featured: false, ticket_types: [{ id: 'tt2', event_id: '2', name: 'GA', description: '', price: 350000, total_quantity: 2000, sold_quantity: 800, max_per_order: 8, available_quantity: 1200 }] },
  { id: '3', slug: 'vn-gp-2026', title: 'FORMULA 1 VIỆT NAM GP 2026', description: 'Giải đua F1 đầu tiên tại VN', category: 'sports', venue_name: 'Đường đua Hà Nội', venue_address: '', city: 'Hà Nội', event_date: '2026-10-20T14:00:00+07:00', cover_image_url: 'https://picsum.photos/seed/f1vn/800/450', status: 'published', is_featured: false, ticket_types: [{ id: 'tt3', event_id: '3', name: 'Tribune', description: '', price: 1200000, total_quantity: 800, sold_quantity: 200, max_per_order: 4, available_quantity: 600 }] },
  { id: '4', slug: 'son-tung-sky-tour', title: 'SƠN TÙNG M-TP – SKY TOUR', description: 'Đêm nhạc Sơn Tùng', category: 'concert', venue_name: 'Nhà thi đấu Q7', venue_address: '', city: 'TP.HCM', event_date: '2026-11-01T20:00:00+07:00', cover_image_url: 'https://picsum.photos/seed/sontung/800/450', status: 'published', is_featured: false, ticket_types: [{ id: 'tt4', event_id: '4', name: 'Thường', description: '', price: 500000, total_quantity: 3000, sold_quantity: 1200, max_per_order: 6, available_quantity: 1800 }] },
  { id: '5', slug: 'techfest-2026', title: 'TECHFEST VIETNAM 2026', description: 'Hội nghị công nghệ', category: 'conference', venue_name: 'GEM Center', venue_address: '', city: 'TP.HCM', event_date: '2026-12-10T09:00:00+07:00', cover_image_url: 'https://picsum.photos/seed/techfest/800/450', status: 'published', is_featured: false, ticket_types: [{ id: 'tt5', event_id: '5', name: 'Standard', description: '', price: 200000, total_quantity: 1000, sold_quantity: 300, max_per_order: 2, available_quantity: 700 }] },
  { id: '6', slug: 'mono-tour-2026', title: 'MONO – SENSE TOUR 2026', description: 'Đêm nhạc MONO', category: 'concert', venue_name: 'Nhà hát Hoà Bình', venue_address: '', city: 'TP.HCM', event_date: '2026-08-30T19:30:00+07:00', cover_image_url: 'https://picsum.photos/seed/mono/800/450', status: 'published', is_featured: false, ticket_types: [{ id: 'tt6', event_id: '6', name: 'VIP', description: '', price: 900000, total_quantity: 600, sold_quantity: 400, max_per_order: 4, available_quantity: 200 }] },
];

const CATEGORIES = [
  { value: '', label: 'Tất cả' },
  { value: 'concert', label: '🎤 Concert' },
  { value: 'festival', label: '🎪 Festival' },
  { value: 'sports', label: '⚽ Thể thao' },
  { value: 'conference', label: '💼 Hội nghị' },
];

const CITIES = ['', 'Hà Nội', 'TP.HCM', 'Đà Nẵng', 'Cần Thơ'];
const SORTS  = [
  { value: 'date_asc',  label: 'Ngày gần nhất' },
  { value: 'price_asc', label: 'Giá thấp nhất' },
  { value: 'price_desc',label: 'Giá cao nhất' },
];

const SkeletonCard = () => (
  <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
    <div className="skeleton h-48 w-full" />
    <div className="p-4 space-y-3">
      <div className="skeleton h-4 w-3/4" />
      <div className="skeleton h-3 w-1/2" />
      <div className="skeleton h-8 w-full mt-4" />
    </div>
  </div>
);

// Inner component phải nằm trong Suspense (vì dùng useSearchParams)
function EventsContent() {
  const searchParams = useSearchParams();

  const [events,     setEvents]     = useState<Event[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [total,      setTotal]      = useState(0);
  const [page,       setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search,     setSearch]     = useState(searchParams.get('q') || '');
  const [category,   setCategory]   = useState(searchParams.get('category') || '');
  const [city,       setCity]       = useState(searchParams.get('city') || '');
  const [sort,       setSort]       = useState('date_asc');

  const fetchEvents = useCallback(async (pg = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search)   params.set('q', search);
      if (category) params.set('category', category);
      if (city)     params.set('city', city);
      params.set('page', String(pg));
      params.set('limit', '12');
      const res = await api.get(`/events?${params.toString()}`);
      setEvents(res.data.data.events);
      setTotal(res.data.data.pagination.total);
      setTotalPages(res.data.data.pagination.total_pages);
      setPage(pg);
    } catch {
      let filtered = MOCK_EVENTS;
      if (category) filtered = filtered.filter((e) => e.category === category);
      if (city)     filtered = filtered.filter((e) => e.city.toLowerCase().includes(city.toLowerCase()));
      if (search)   filtered = filtered.filter((e) => e.title.toLowerCase().includes(search.toLowerCase()));
      setEvents(filtered);
      setTotal(filtered.length);
      setTotalPages(1);
      setPage(1);
    } finally {
      setLoading(false);
    }
  }, [search, category, city]);

  useEffect(() => { fetchEvents(1); }, [fetchEvents]);

  const sortedEvents = [...events].sort((a, b) => {
    if (sort === 'date_asc') return new Date(a.event_date).getTime() - new Date(b.event_date).getTime();
    const aMin = Math.min(...(a.ticket_types?.map((t) => t.price) || [0]));
    const bMin = Math.min(...(b.ticket_types?.map((t) => t.price) || [0]));
    return sort === 'price_asc' ? aMin - bMin : bMin - aMin;
  });

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 shrink-0">
        <form onSubmit={(e) => { e.preventDefault(); fetchEvents(1); }} className="mb-8">
          <label className="block text-xs font-semibold text-[#888] uppercase tracking-widest mb-3">Tìm kiếm</label>
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tên sự kiện..."
              className="w-full rounded-xl bg-white/5 border border-white/10 focus:border-white/30 text-sm text-white placeholder:text-[#555] px-4 py-3 pr-10 outline-none transition-colors"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-[#555] hover:text-white transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </button>
          </div>
        </form>

        <div className="mb-8 border-t border-white/[0.04] pt-8">
          <p className="text-xs font-semibold text-[#888] uppercase tracking-widest mb-4">Thể loại</p>
          <div className="space-y-1">
            {CATEGORIES.map((cat) => (
              <button key={cat.value} onClick={() => setCategory(cat.value)}
                className={`w-full text-left px-4 py-2.5 rounded-lg text-sm transition-all ${category === cat.value ? 'bg-white/10 text-white font-medium border border-white/10' : 'text-[#888] border border-transparent hover:text-white hover:bg-white/5'}`}>
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-8 border-t border-white/[0.04] pt-8">
          <p className="text-xs font-semibold text-[#888] uppercase tracking-widest mb-4">Thành phố</p>
          <div className="space-y-1">
            {CITIES.map((c) => (
              <button key={c} onClick={() => setCity(c)}
                className={`w-full text-left px-4 py-2.5 rounded-lg text-sm transition-all ${city === c ? 'bg-white/10 text-white font-medium border border-white/10' : 'text-[#888] border border-transparent hover:text-white hover:bg-white/5'}`}>
                {c || 'Tất cả'}
              </button>
            ))}
          </div>
        </div>

        {(category || city || search) && (
          <button onClick={() => { setCategory(''); setCity(''); setSearch(''); }}
            className="w-full text-xs font-medium text-[#fff] bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 px-4 py-3 rounded-xl transition-all">
            Xoá bộ lọc
          </button>
        )}
      </aside>

      {/* Grid */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-[#52525b]">{loading ? 'Đang tải...' : `${sortedEvents.length} kết quả`}</p>
          <select value={sort} onChange={(e) => setSort(e.target.value)}
            className="text-sm bg-[#141419] border border-[#27272a] text-white rounded-lg px-3 py-1.5 outline-none">
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : sortedEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="text-4xl mb-4">🎫</div>
            <h3 className="text-lg font-semibold text-white mb-2">Không tìm thấy sự kiện</h3>
            <p className="text-sm text-[#52525b]">Thử thay đổi bộ lọc hoặc từ khoá khác</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {sortedEvents.map((event) => <EventCard key={event.id} event={event} />)}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <button onClick={() => fetchEvents(page - 1)} disabled={page <= 1 || loading}
              className="px-4 py-2 text-sm text-[#a1a1aa] border border-[#27272a] hover:border-[#3f3f46] hover:text-white disabled:opacity-30 rounded-full transition-all">
              ← Trước
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button key={p} onClick={() => fetchEvents(p)}
                className={`w-9 h-9 text-sm rounded-full transition-all ${p === page ? 'bg-[#3b82f6] text-white font-medium' : 'text-[#a1a1aa] border border-[#27272a] hover:border-[#3f3f46] hover:text-white'}`}>
                {p}
              </button>
            ))}
            <button onClick={() => fetchEvents(page + 1)} disabled={page >= totalPages || loading}
              className="px-4 py-2 text-sm text-[#a1a1aa] border border-[#27272a] hover:border-[#3f3f46] hover:text-white disabled:opacity-30 rounded-full transition-all">
              Sau →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Page wrapper: bọc Suspense vào EventsContent để xử lý useSearchParams
export default function EventsPage() {
  return (
    <main className="bg-[#050505] min-h-screen">
      <Navbar />
      <div className="pt-32 pb-16 border-b border-white/[0.04]">
        <div className="w-full max-w-7xl mx-auto px-6">
          <h1 className="text-4xl lg:text-5xl font-medium tracking-tight text-white mb-4">Khám phá sự kiện</h1>
          <p className="text-[#888] text-base lg:text-lg max-w-xl">Tìm kiếm và đặt vé cho các sự kiện concert, festival và thể thao đang diễn ra.</p>
        </div>
      </div>
      <div className="w-full max-w-7xl mx-auto px-6 py-12">
        <Suspense fallback={
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        }>
          <EventsContent />
        </Suspense>
      </div>
    </main>
  );
}
