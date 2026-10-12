import Link from 'next/link';
import Image from 'next/image';
import { Event } from '@/lib/types';
import { formatDateTime, formatCurrency } from '@/lib/utils';

interface EventCardProps {
  event: Event;
  featured?: boolean;
}

export default function EventCard({ event, featured = false }: EventCardProps) {
  const minPrice = event.ticket_types?.length
    ? Math.min(...event.ticket_types.map((t) => t.price))
    : 0;

  return (
    <Link
      href={`/events/${event.slug}`}
      className="group block w-full h-full rounded-3xl overflow-hidden bg-[#111] border border-white/5 hover:border-white/15 transition-all duration-500 relative"
    >
      {/* Event image */}
      <div className={`relative w-full overflow-hidden ${featured ? 'h-[28rem] sm:h-[32rem]' : 'h-72 sm:h-80'}`}>
        <Image
          src={event.cover_image_url || `https://picsum.photos/seed/${event.slug}/800/400`}
          alt={event.title}
          fill
          className="object-cover opacity-70 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] grayscale-[0.2] group-hover:grayscale-0"
          sizes={featured ? "(max-width: 1024px) 100vw, 66vw" : "(max-width: 1024px) 100vw, 33vw"}
        />
        {/* Gradient overlay at bottom */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-[#111]/40 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-5 left-5 flex gap-2">
          <span className="text-[10px] font-medium px-3 py-1.5 rounded-full bg-white text-black uppercase tracking-widest">
            {event.category}
          </span>
        </div>
        
        {/* Date Tag */}
        <div className="absolute top-5 right-5">
           <span className="text-[10px] font-mono font-medium px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-md text-white border border-white/10 uppercase tracking-widest">
            {formatDateTime(event.event_date).split(',')[0]} {/* Just the date */}
          </span>
        </div>

        {/* Content overlaid on image bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 flex flex-col justify-end h-1/2">
          <h3 className={`font-medium text-white leading-tight tracking-tight mb-2 group-hover:text-neutral-200 transition-colors ${featured ? 'text-3xl' : 'text-2xl'}`}>
            {event.title}
          </h3>

          <div className="flex items-center gap-2 text-sm text-[#888] mb-6">
            <span className="truncate">{event.venue_name}</span>
            <span>·</span>
            <span className="font-mono">{event.city}</span>
          </div>

          {/* Price + CTA */}
          <div className="flex items-end justify-between mt-auto">
            <div>
              <p className="text-[10px] text-[#666] uppercase tracking-widest mb-1">Giá vé từ</p>
              <p className="text-xl font-medium text-white font-mono tracking-tight">
                {minPrice > 0 ? formatCurrency(minPrice) : 'Liên hệ'}
              </p>
            </div>
            <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white group-hover:bg-white group-hover:text-black transition-colors duration-300">
               <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
