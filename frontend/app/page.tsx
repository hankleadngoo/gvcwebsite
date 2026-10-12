'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '@/components/Navbar';
import { formatCurrency } from '@/lib/utils';
import { Event, TicketType, CartItem } from '@/lib/types';
import api from '@/lib/axios';
import { useAuth } from '@/context/AuthContext';

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuth();
  
  // Trạng thái cho Storytelling Flow (1: Hero, 2: Info, 3: Mask Flip, 4: Tickets)
  const [step, setStep] = useState(1);
  const formRef = useRef<HTMLDivElement>(null);

  // Fetch Event State
  const [event, setEvent] = useState<Event | null>(null);
  const [loadingEvent, setLoadingEvent] = useState(true);
  
  // Checkout State
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Auto-fill form if user is logged in
  useEffect(() => {
    if (user) {
      setGuestName(user.full_name || user.name || '');
      setGuestEmail(user.email || '');
      setGuestPhone(user.phone || '');
    } else {
      setGuestName('');
      setGuestEmail('');
      setGuestPhone('');
    }
  }, [user]);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await api.get('/events/show-12-mat-na');
        if (res.data?.data) {
          const ev = res.data.data;
          setEvent(ev);
          setQuantities(Object.fromEntries(ev.ticket_types.map((t: TicketType) => [t.id, 0])));
        }
      } catch (err) {
        console.error('Failed to fetch event', err);
      } finally {
        setLoadingEvent(false);
      }
    };
    fetchEvent();
  }, []);

  const changeQty = (ticketTypeId: string, delta: number) => {
    if (!event) return;
    const tt = event.ticket_types.find((t) => t.id === ticketTypeId)!;
    const current = quantities[ticketTypeId] || 0;
    const next = Math.max(0, Math.min(tt.max_per_order, current + delta));
    if (delta > 0 && current >= tt.available_quantity) return;
    setQuantities((prev) => ({ ...prev, [ticketTypeId]: next }));
  };

  const cartItems: CartItem[] = event
    ? event.ticket_types
        .filter((t) => quantities[t.id] > 0)
        .map((t) => ({
          ticket_type_id:   t.id,
          ticket_type_name: t.name,
          price:            t.price,
          quantity:         quantities[t.id],
        }))
    : [];

  const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalQty    = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleBooking = async () => {
    if (cartItems.length === 0) {
      setError('Vui lòng chọn ít nhất 1 combo');
      return;
    }
    if (!guestName.trim() || !guestPhone.trim()) {
      setError('Vui lòng nhập đầy đủ Họ tên và Số điện thoại');
      return;
    }
    const firstItem = cartItems[0];
    setLoading(true);
    setError('');

    try {
      const res = await api.post('/orders', {
        user_id:         user?.id || null,
        guest_name:      guestName.trim(),
        guest_phone:     guestPhone.trim(),
        guest_email:     guestEmail.trim(),
        event_id:        event!.id,
        ticket_type_id:  firstItem.ticket_type_id,
        ticket_quantity: firstItem.quantity,
        total_price:     firstItem.price * firstItem.quantity,
      });

      const { order_code } = res.data.data;
      router.push(`/checkout/${order_code}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Đã có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (step < 4) {
      setStep(step + 1);
    }
  };

  return (
    <main className="starry-bg min-h-screen text-[#E5E7EB] selection:bg-white/30 selection:text-white overflow-hidden relative">
      <Navbar />

      <AnimatePresence mode="wait">
        
        {/* STEP 1: HERO */}
        {step === 1 && (
          <motion.div 
            key="step1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.8 } }}
            className="absolute inset-0 w-full h-full flex flex-col items-center justify-center cursor-pointer z-10"
            onClick={nextStep}
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-white/10 blur-[120px] rounded-full pointer-events-none"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[800px] bg-white/15 blur-[80px] rounded-full pointer-events-none transform rotate-12"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[800px] bg-white/15 blur-[80px] rounded-full pointer-events-none transform -rotate-12"></div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="relative z-20 flex flex-col items-center"
            >
              <div className="flex flex-col items-center">
                <h1 className="font-deco text-5xl sm:text-6xl md:text-8xl lg:text-[8rem] echo-text tracking-widest text-center leading-[1.1]" data-text="UPON THE">
                  UPON THE
                </h1>
                <h1 className="font-deco text-6xl sm:text-7xl md:text-9xl lg:text-[10rem] echo-text tracking-widest text-center leading-[1.1]" data-text="VISAGES">
                  VISAGES
                </h1>
              </div>
              <div className="w-full flex justify-end pr-4 md:pr-12 lg:pr-[10%] mt-2">
                <p 
                  className="font-deco text-3xl sm:text-4xl md:text-6xl text-transparent tracking-widest" 
                  style={{ WebkitTextStroke: '1px rgba(255,255,255,0.7)', textShadow: '2px 2px 0 rgba(255,255,255,0.3)' }}
                >
                  2026
                </p>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              className="absolute bottom-12 text-sm tracking-[0.3em] font-serif uppercase text-gray-400 z-20"
            >
              [ Click anywhere to enter ]
            </motion.div>
          </motion.div>
        )}

        {/* STEP 2: CLUB INTRO & HALF MASK */}
        {step === 2 && (
          <motion.div 
            key="step2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.8 } }}
            className="absolute inset-0 w-full h-full flex flex-col md:flex-row items-center justify-center cursor-pointer z-10 overflow-hidden"
            onClick={nextStep}
          >
            {/* Trái: Mask Group (Sliding left to right) */}
            <motion.div 
              initial={{ x: '-100vw', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }}
              className="hidden md:flex w-full md:w-1/2 h-full justify-center items-center relative z-20 pointer-events-none"
            >
              <div className="relative w-full h-full overflow-hidden rounded-r-2xl">
                <Image 
                  src="/masks_crowd.png" 
                  alt="Emotion Masks" 
                  fill 
                  className="object-cover object-center" 
                  style={{ filter: 'brightness(0.9)' }}
                />
                {/* Gradient blend vào nền đỏ bên phải */}
                <div className="absolute inset-0 bg-gradient-to-l from-[#1a0000] via-transparent to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1a0000]/80 via-transparent to-[#1a0000]/40" />
                <div className="absolute inset-0 bg-gradient-to-b from-[#1a0000]/60 via-transparent to-transparent" />
              </div>
            </motion.div>

            {/* Phải: Club Intro */}
            <motion.div 
              initial={{ x: '50vw', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
              className="w-full md:w-1/2 h-full flex flex-col justify-center items-start px-8 lg:px-20 pt-10 relative z-20 pointer-events-none"
            >
              <h2 className="font-deco text-7xl md:text-[7.5rem] text-white tracking-[0.15em] mb-6 leading-none">
                GVC
              </h2>
              <div className="h-px w-24 bg-white/30 mb-8"></div>
              <p className="font-serif text-3xl md:text-4xl text-gray-200 leading-[1.5] tracking-[0.2em] mb-8">
                CÂU LẠC BỘ<br />GUITAR<br />BÁCH KHOA
              </p>
              <div className="border-l-2 border-white/20 pl-6 space-y-2">
                <p className="font-serif text-lg md:text-xl text-gray-400 font-light italic tracking-wider">
                  Nơi hội tụ những tâm hồn đồng điệu,
                </p>
                <p className="font-serif text-lg md:text-xl text-gray-400 font-light italic tracking-wider">
                  Đam mê âm nhạc và nghệ thuật.
                </p>
                <p className="font-serif text-lg md:text-xl text-gray-400 font-light italic tracking-wider">
                  Hành trình thứ 12 chính thức bắt đầu.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* STEP 3: TIMELINE & NEW MASK */}
        {step === 3 && (
          <motion.div 
            key="step3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.8 } }}
            className="absolute inset-0 w-full h-full flex flex-col md:flex-row items-center justify-center cursor-pointer z-10"
          >
            {/* Trái: Timeline (Scrollable) */}
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
              className="w-full md:w-7/12 h-full flex flex-col justify-start items-start px-8 lg:px-16 pt-32 pb-32 relative z-30 overflow-y-auto custom-scrollbar"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative border-l-2 border-white/20 space-y-16 pl-8 lg:pl-12 pb-32 w-full max-w-2xl ml-4 md:ml-12 lg:ml-20">
                
                {/* PHASE I */}
                <div className="relative">
                  <div className="absolute -left-[41px] lg:-left-[57px] top-1 w-4 h-4 rounded-full bg-blue-400 shadow-[0_0_15px_3px_rgba(96,165,250,0.8)]"></div>
                  <h3 className="font-serif text-2xl md:text-3xl text-white font-bold mb-4 tracking-wider">
                    PHASE I — Lo âu, hoặc không?
                  </h3>
                  <p className="font-serif text-gray-300 text-lg leading-relaxed text-justify mb-2">
                    Nhân vật chính là một người thợ làm mặt nạ thủ công cho các đoàn kịch lớn. Dù có tài năng, anh luôn bị ông chủ chèn ép, phủ nhận công sức và đe dọa loại bỏ khỏi nghề. Anh sống trong trạng thái sợ hãi thường trực, luôn phải cúi đầu và chấp nhận.
                  </p>
                  <p className="font-serif text-gray-300 text-lg leading-relaxed text-justify mb-2">
                    Trong khoảng thời gian ấy, anh gặp một cô diễn viên trẻ thường xuyên đến xưởng thử mặt nạ. Cô là người đầu tiên thật sự quan tâm tới những tác phẩm của anh và trở thành tia sáng hiếm hoi trong cuộc sống ngột ngạt ấy.
                  </p>
                  <p className="font-serif text-gray-400 text-base leading-relaxed text-justify italic">
                    🎭 Chiếc mặt nạ xanh của sự lo âu xuất hiện lần đầu tiên, âm thầm quan sát và bám theo anh.
                  </p>
                </div>

                {/* PHASE II */}
                <div className="relative">
                  <div className="absolute -left-[41px] lg:-left-[57px] top-1 w-4 h-4 rounded-full bg-red-500 shadow-[0_0_15px_3px_rgba(239,68,68,0.8)]"></div>
                  <h3 className="font-serif text-2xl md:text-3xl text-white font-bold mb-4 tracking-wider">
                    PHASE II — Bốc cháy bên ngực phải
                  </h3>
                  <p className="font-serif text-gray-300 text-lg leading-relaxed text-justify mb-2">
                    Ông chủ yêu cầu anh sao chép ý tưởng của đối thủ để phục vụ một vở diễn lớn. Đối với anh, đó là sự xúc phạm lớn nhất dành cho nghề nghiệp và lòng tự trọng. Đêm hôm đó, anh nhìn thấy một chiếc mặt nạ đỏ trong gương. Khi đeo nó lên, anh nghe thấy tiếng nói: &ldquo;Mày còn định cúi đầu tới bao giờ?&rdquo;
                  </p>
                  <p className="font-serif text-gray-300 text-lg leading-relaxed text-justify mb-2">
                    Những cảm xúc bị dồn nén suốt nhiều năm bùng nổ. Anh công khai phản kháng ông chủ, từ chối sao chép và rời khỏi đoàn kịch. Lần đầu tiên trong đời, anh cảm thấy tự do.
                  </p>
                  <p className="font-serif text-gray-400 text-base leading-relaxed text-justify italic">
                    🎭 Chiếc mặt nạ đỏ trở thành hiện thân của cơn giận và khát khao chống lại mọi áp bức.
                  </p>
                </div>

                {/* PHASE III */}
                <div className="relative">
                  <div className="absolute -left-[41px] lg:-left-[57px] top-1 w-4 h-4 rounded-full bg-yellow-400 shadow-[0_0_15px_3px_rgba(250,204,21,0.8)]"></div>
                  <h3 className="font-serif text-2xl md:text-3xl text-white font-bold mb-4 tracking-wider">
                    PHASE III — Thành phố của niềm vui... hữu hạn?
                  </h3>
                  <p className="font-serif text-gray-300 text-lg leading-relaxed text-justify mb-2">
                    Sau khi rời đi, anh mở một xưởng nhỏ của riêng mình. Anh chỉ làm những chiếc mặt nạ mà mình thật sự muốn tạo ra. Cô diễn viên tiếp tục đồng hành và trở thành người mẫu cho nhiều tác phẩm của anh.
                  </p>
                  <p className="font-serif text-gray-300 text-lg leading-relaxed text-justify mb-2">
                    Những chiếc mặt nạ mới được đón nhận, tên tuổi anh dần được biết đến. Lần đầu tiên, anh cảm nhận được sự công nhận mà mình luôn khao khát. Tuy nhiên, niềm vui ấy dần biến thành sự lệ thuộc vào lời khen và sự ngưỡng mộ từ người khác.
                  </p>
                  <p className="font-serif text-gray-400 text-base leading-relaxed text-justify italic">
                    🎭 Những chiếc mặt nạ rực rỡ xuất hiện ngày càng nhiều, phản ánh cảm giác hưng phấn và thành công.
                  </p>
                </div>

                {/* PHASE IV */}
                <div className="relative">
                  <div className="absolute -left-[41px] lg:-left-[57px] top-1 w-4 h-4 rounded-full bg-purple-500 shadow-[0_0_15px_3px_rgba(168,85,247,0.8)]"></div>
                  <h3 className="font-serif text-2xl md:text-3xl text-white font-bold mb-4 tracking-wider">
                    PHASE IV — Đằng sau những tấm lưng
                  </h3>
                  <p className="font-serif text-gray-300 text-lg leading-relaxed text-justify mb-2">
                    Cô diễn viên ngày càng nổi tiếng và có nhiều cơ hội mới. Cô gặp gỡ nhiều người bạn, nhiều nghệ sĩ và bước vào một thế giới rộng lớn hơn. Trong khi đó, nhân vật chính dần cảm thấy mình bị bỏ lại phía sau.
                  </p>
                  <p className="font-serif text-gray-300 text-lg leading-relaxed text-justify mb-2">
                    Từ ngưỡng mộ và yêu thương, cảm xúc của anh dần biến thành sự chiếm hữu. Anh muốn cô chỉ thuộc về thế giới của riêng mình. Cuối cùng, trong một cuộc tranh cãi, anh chủ động cắt đứt mối quan hệ ấy.
                  </p>
                  <p className="font-serif text-gray-400 text-base leading-relaxed text-justify italic">
                    🎭 Chiếc mặt nạ tím của sự ghen tị ngày càng lớn lên, che khuất gần như toàn bộ khuôn mặt thật của anh.
                  </p>
                </div>

                {/* PHASE V */}
                <div className="relative">
                  <div className="absolute -left-[41px] lg:-left-[57px] top-1 w-4 h-4 rounded-full bg-gray-400 shadow-[0_0_15px_3px_rgba(156,163,175,0.8)]"></div>
                  <h3 className="font-serif text-2xl md:text-3xl text-white font-bold mb-4 tracking-wider">
                    PHASE V — Có một ngày chẳng còn tiếng động
                  </h3>
                  <p className="font-serif text-gray-300 text-lg leading-relaxed text-justify mb-2">
                    Sau khi đánh mất người quan trọng nhất, anh rời khỏi thành phố. Anh mang theo những chiếc mặt nạ cũ trên hành trình vô định. Những thành công trước đây không còn ý nghĩa. Cơn giận đã qua, sự ghen tị cũng tan biến, chỉ còn lại khoảng trống khổng lồ bên trong.
                  </p>
                  <p className="font-serif text-gray-300 text-lg leading-relaxed text-justify mb-2">
                    Anh sống cùng ký ức, tiếc nuối và cảm giác thất bại. Đây là lần đầu tiên anh phải đối diện với chính mình mà không thể đổ lỗi cho bất kỳ ai khác.
                  </p>
                  <p className="font-serif text-gray-400 text-base leading-relaxed text-justify italic">
                    🎭 Những chiếc mặt nạ lần lượt nứt vỡ, để lộ khuôn mặt thật đang kiệt quệ của anh.
                  </p>
                </div>

                {/* ENDING */}
                <div className="relative">
                  <div className="absolute -left-[41px] lg:-left-[57px] top-1 w-4 h-4 rounded-full bg-white/70 shadow-[0_0_15px_3px_rgba(255,255,255,0.5)]"></div>
                  <h3 className="font-serif text-2xl md:text-3xl text-white font-bold mb-4 tracking-wider">
                    ENDING — Tôi và tôi
                  </h3>
                  <p className="font-serif text-gray-300 text-lg leading-relaxed text-justify mb-2">
                    Trong sự tĩnh lặng, anh nhìn lại toàn bộ hành trình của mình. Anh nhận ra lo âu, giận dữ, hưng phấn, ghen tị hay nỗi buồn đều chưa từng là kẻ thù. Thứ khiến anh đau khổ là việc để một cảm xúc duy nhất điều khiển toàn bộ cuộc sống.
                  </p>
                  <p className="font-serif text-gray-300 text-lg leading-relaxed text-justify mb-2">
                    Anh bắt đầu nhặt lại những mảnh mặt nạ đã vỡ. Từng mảnh đại diện cho một phần cảm xúc của bản thân. Anh ghép chúng lại thành một khuôn mặt hoàn chỉnh. Khi nhìn vào gương lần cuối, anh không còn thấy những chiếc mặt nạ nữa, mà chỉ còn thấy chính mình.
                  </p>
                  <p className="font-serif text-gray-400 text-base leading-relaxed text-justify italic mb-6">
                    🎭 Tất cả những chiếc mặt nạ hòa làm một, tạo nên khuôn mặt hoàn chỉnh của một con người trưởng thành.
                  </p>
                  <p className="font-serif text-gray-200 text-xl leading-relaxed text-center italic mb-10 border-t border-b border-white/20 py-6">
                    &ldquo;Một con người hoàn chỉnh không phải là người chỉ có cảm xúc tích cực, mà là người biết chấp nhận và sống hòa hợp với mọi phần bên trong mình.&rdquo;
                  </p>
                </div>

                {/* Main Event */}
                <div className="relative">
                  <div className="absolute -left-[41px] lg:-left-[57px] top-1 w-5 h-5 rounded-full bg-white shadow-[0_0_20px_5px_rgba(255,255,255,1)]"></div>
                  <h3 className="font-serif text-2xl md:text-4xl text-white font-bold mb-3 tracking-widest uppercase text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
                    Sự kiện chính
                  </h3>
                  <p className="font-deco text-3xl md:text-5xl text-white tracking-[0.15em] mb-6 leading-tight">
                    Upon The Visages
                  </p>
                  <p className="font-serif text-gray-300 text-lg leading-relaxed text-justify mb-2">
                    Đêm diễn là điểm kết thúc của toàn bộ hành trình, nơi âm nhạc, hình ảnh và nghệ thuật trình diễn được kết hợp nhằm tái hiện thế giới nội tâm của nhân vật chính thông qua concept “Mặt nạ cảm xúc”.
                  </p>
                  <p className="font-serif text-gray-300 text-lg leading-relaxed text-justify mb-10">
                    Khán giả không chỉ thưởng thức chương trình biểu diễn mà còn được trải nghiệm một hành trình cảm xúc xuyên suốt, từ đối diện nỗi sợ, khám phá bản thân đến quá trình chấp nhận và giải phóng những cảm xúc bị che giấu.
                  </p>
                  <button
                    onClick={nextStep}
                    className="px-10 py-4 border border-white/40 bg-white/10 hover:bg-white/20 text-white font-serif tracking-[0.2em] uppercase transition-all duration-300 rounded shadow-[0_0_20px_rgba(255,255,255,0.1)]"
                  >
                    ĐẶT MUA NGAY
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Phải: Hooded Figure (Slide from right) */}
            <motion.div 
              initial={{ x: '100vw', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 3, ease: [0.16, 1, 0.3, 1] }} 
              className="hidden md:flex w-full md:w-5/12 h-full items-stretch relative z-20 pointer-events-none"
            >
              <div className="relative w-full h-full overflow-hidden rounded-l-2xl">
                <Image 
                  src="/hooded_figure.jpg" 
                  alt="Hooded Figure" 
                  fill 
                  className="object-cover object-top" 
                  style={{ filter: 'brightness(0.85)' }}
                />
                {/* Gradient blend vào nền đỏ bên trái */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#1a0000] via-transparent to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1a0000]/80 via-transparent to-[#1a0000]/40" />
              </div>
            </motion.div>

          </motion.div>
        )}

        {/* STEP 4: TICKET BOOKING */}
        {step === 4 && (
          <motion.div 
            key="step4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
            className="w-full relative z-10 pt-28 pb-32 min-h-screen overflow-y-auto"
          >
            <div className="w-full max-w-[1040px] mx-auto px-6">
              <div className="text-center mb-16">
                <h2 className="font-serif text-4xl md:text-5xl text-white tracking-widest mb-4 uppercase">Combo Sản Phẩm</h2>
                <div className="h-px w-24 bg-gradient-to-r from-transparent via-gray-400 to-transparent mx-auto"></div>
              </div>

              {loadingEvent ? (
                <div className="animate-pulse space-y-8 glass-panel p-8 rounded-lg">
                  <div className="h-10 bg-white/10 rounded w-1/3"></div>
                  <div className="flex flex-col md:flex-row gap-8">
                    <div className="flex-1 h-96 bg-white/10 rounded-lg"></div>
                    <div className="w-full md:w-[380px] h-96 bg-white/10 rounded-lg"></div>
                  </div>
                </div>
              ) : !event ? (
                <p className="text-red-400 text-center font-serif text-xl">Không tìm thấy sự kiện.</p>
              ) : (
                <div className="flex flex-col md:flex-row gap-8 items-start">
                  
                  {/* Ticket List */}
                  <div className="flex-1 w-full glass-panel rounded-xl overflow-hidden shadow-2xl">
                    <div className="p-8 border-b border-white/10 bg-black/40">
                      <h3 className="font-serif text-2xl tracking-widest text-white uppercase">Chọn Combo</h3>
                    </div>
                    
                    <div className="flex flex-col">
                      {event.ticket_types.map((tt: TicketType) => {
                        const qty = quantities[tt.id];
                        const isSoldOut = tt.available_quantity === 0;

                        return (
                          <div 
                            key={tt.id} 
                            className="p-6 md:p-8 border-b border-white/10 last:border-b-0 flex flex-col sm:flex-row sm:items-center justify-between gap-6 hover:bg-white/5 transition-colors"
                          >
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-4 mb-2">
                                <h4 className="font-serif text-2xl text-white tracking-wider">{tt.name}</h4>
                                {isSoldOut ? (
                                  <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border border-red-400/50 text-red-300">Hết hàng</span>
                                ) : (
                                  <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border border-gray-400/50 text-gray-300">Còn {tt.available_quantity} combo</span>
                                )}
                              </div>
                              <p className="text-sm text-gray-400 leading-relaxed font-light">{tt.description}</p>
                              <p className="text-xl text-white mt-4 font-serif tracking-widest">
                                {formatCurrency(tt.price)}
                              </p>
                            </div>
                            
                            <div className="flex items-center gap-4 shrink-0 bg-black/30 rounded-full p-2 border border-white/10">
                              <button 
                                onClick={() => changeQty(tt.id, -1)} 
                                disabled={qty === 0 || isSoldOut} 
                                className="w-8 h-8 rounded-full border border-white/20 text-white disabled:opacity-30 flex items-center justify-center transition-colors hover:bg-white/10"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 12H4" /></svg>
                              </button>
                              
                              <span className="w-6 text-center font-serif text-xl text-white">{qty}</span>
                              
                              <button 
                                onClick={() => changeQty(tt.id, 1)} 
                                disabled={isSoldOut || qty >= Math.min(tt.max_per_order, tt.available_quantity)} 
                                className="w-8 h-8 rounded-full border border-white/20 text-white disabled:opacity-30 flex items-center justify-center transition-colors hover:bg-white/10"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" /></svg>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Summary Panel */}
                  <div className="w-full md:w-[380px] glass-panel rounded-xl overflow-hidden shrink-0 shadow-2xl md:sticky md:top-24">
                    <div className="p-8 border-b border-white/10 bg-black/40">
                      <h3 className="font-serif text-xl tracking-widest text-white uppercase">Tổng Đơn Hàng</h3>
                    </div>
                    <div className="p-8" ref={formRef}>
                      {/* Guest Info Form */}
                      <div className="mb-6 space-y-4">
                        <div>
                          <label className="block text-xs font-serif tracking-widest text-gray-400 mb-2 uppercase">Họ và tên *</label>
                          <input type="text" value={guestName} onChange={e => setGuestName(e.target.value)} className="w-full bg-white/5 border border-white/20 rounded px-4 py-3 text-white font-serif focus:outline-none focus:border-white/50 transition-colors" placeholder="Nguyễn Văn A" />
                        </div>
                        <div>
                          <label className="block text-xs font-serif tracking-widest text-gray-400 mb-2 uppercase">Số điện thoại *</label>
                          <input type="tel" value={guestPhone} onChange={e => setGuestPhone(e.target.value)} className="w-full bg-white/5 border border-white/20 rounded px-4 py-3 text-white font-serif focus:outline-none focus:border-white/50 transition-colors" placeholder="09xxxxxxx" />
                        </div>
                        <div>
                          <label className="block text-xs font-serif tracking-widest text-gray-400 mb-2 uppercase">Email (Tuỳ chọn)</label>
                          <input type="email" value={guestEmail} onChange={e => setGuestEmail(e.target.value)} className="w-full bg-white/5 border border-white/20 rounded px-4 py-3 text-white font-serif focus:outline-none focus:border-white/50 transition-colors" placeholder="email@example.com" />
                        </div>
                      </div>

                      <div className="flex items-center justify-between mb-6 pb-6 border-b border-white/10">
                        <span className="text-gray-400 font-serif text-lg tracking-wider">Số lượng</span>
                        <span className="text-white font-serif text-xl">{totalQty} combo</span>
                      </div>
                      <div className="flex items-end justify-between mb-8 pb-8 border-b border-white/10">
                        <span className="text-gray-300 font-serif text-lg tracking-wider">Tổng cộng</span>
                        <span className="text-3xl text-white font-serif tracking-widest">
                          {totalAmount > 0 ? formatCurrency(totalAmount) : '0 ₫'}
                        </span>
                      </div>
                      
                      {error && (
                        <div className="mb-6 p-4 rounded bg-red-900/30 border border-red-500/30 text-red-200 text-sm font-light text-center">
                          {error}
                        </div>
                      )}

                      <button
                        onClick={handleBooking}
                        disabled={loading || totalQty === 0}
                        className="w-full h-14 rounded border border-white/30 bg-white/10 hover:bg-white hover:text-[#0B1021] text-white disabled:opacity-50 disabled:bg-gray-900 disabled:text-gray-600 font-serif text-lg tracking-[0.2em] transition-all duration-300 flex items-center justify-center uppercase shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                      >
                        {loading ? (
                           <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" /></svg>
                        ) : 'Xác Nhận Đặt Hàng'}
                      </button>
                      <p className="text-center text-xs text-gray-500 mt-4 font-serif italic">
                        Bằng việc đặt mua, bạn đồng ý với các điều khoản của chúng tôi.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Floating Bar */}
            {step === 4 && totalQty > 0 && (
              <div className="fixed bottom-0 left-0 w-full bg-black/95 backdrop-blur-md border-t border-white/10 p-4 md:hidden z-50 flex items-center justify-between shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
                <div>
                  <p className="text-[10px] text-gray-400 font-serif uppercase tracking-widest">Tổng cộng ({totalQty} combo)</p>
                  <p className="text-xl text-white font-serif tracking-widest mt-1">{formatCurrency(totalAmount)}</p>
                </div>
                <button
                  onClick={() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                  className="px-6 py-3 bg-white text-black font-serif uppercase tracking-widest text-xs rounded shadow-[0_0_15px_rgba(255,255,255,0.2)]"
                >
                  Tiếp Tục
                </button>
              </div>
            )}

            <footer className="mt-32 py-12 border-t border-white/10 bg-black/40">
              <div className="w-full max-w-[1040px] mx-auto px-6 flex flex-col items-center justify-center gap-6">
                <p className="font-serif text-2xl text-white tracking-[0.3em] uppercase">Upon The Visages</p>
                <div className="h-px w-12 bg-gray-600"></div>
                <p className="text-[13px] text-gray-500 font-light tracking-wider uppercase">© {new Date().getFullYear()} Câu Lạc Bộ Guitar Bách Khoa GVC.</p>
              </div>
            </footer>
          </motion.div>
        )}

      </AnimatePresence>
    </main>
  );
}
