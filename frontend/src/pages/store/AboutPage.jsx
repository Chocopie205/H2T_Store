import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import usePageMeta from '../../hooks/usePageMeta.js';

export default function AboutPage() {
  usePageMeta({
    title: 'Về H2T & Triết Lý LifeWear | H2T Store 2026',
    description:
      'Tìm hiểu về H2T Store và triết lý LifeWear 2026 — Thiết kế tối giản Nhật Bản, tôn vinh sợi tự nhiên cao cấp, phom dáng công thái học và thời trang bền vững.',
    bodyClass:
      'bg-[#FAFAF9] text-ink font-sans antialiased selection:bg-sand/20 selection:text-ink min-h-screen flex flex-col',
  });

  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  }, []);

  const toggleVideo = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const cinematicGlideTo = (targetId) => {
    const targetEl = document.getElementById(targetId);
    if (!targetEl) return;
    const startY = window.pageYOffset || document.documentElement.scrollTop;
    const targetRect = targetEl.getBoundingClientRect();
    const targetY = Math.max(0, startY + targetRect.top - 70);
    const distance = targetY - startY;
    const duration = 950;
    let startTime = null;

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function step(currentTime) {
      if (!startTime) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = easeInOutCubic(progress);

      window.scrollTo(0, startY + distance * ease);

      if (elapsed < duration) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  };

  return (
    <div id="about-root" className="flex-grow">
      {/* 1. PHẦN VIDEO HERO ĐIỆN ẢNH */}
      <section
        id="hero"
        className="relative w-full h-screen min-h-[640px] max-h-[1080px] bg-neutral-900 overflow-hidden select-none"
      >
        <video
          ref={videoRef}
          id="about-hero-video"
          autoPlay
          muted
          loop
          playsInline
          poster="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1600&auto=format&fit=crop"
          className="absolute inset-0 w-full h-full object-cover object-center scale-105 filter brightness-105 contrast-100"
        >
          <source src="/assets/videos/video_thoitrang.mp4" type="video/mp4" />
        </video>

        {/* Lớp phủ dải màu tối nền - cân bằng độ sáng video & khả năng đọc chữ */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/25 to-black/40 pointer-events-none"></div>

        {/* Khối chữ trung tâm Hero & Tuyên ngôn thương hiệu */}
        <div className="relative z-10 h-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center text-center text-white pt-16 sm:pt-20 pb-28 sm:pb-32">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/30 mb-6 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-white drop-shadow-sm">
              Triết Lý Thương Hiệu LifeWear
            </span>
          </div>

          <h1 className="font-editorial text-white text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-normal tracking-tight leading-[1.1] max-w-4xl text-balance mb-6 drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)]">
            Đơn Giản Trong Thiết Kế,
            <br />
            <span className="italic font-light text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)]">
              Tỉ Mỉ Trong Từng Sợi Vải.
            </span>
          </h1>

          <p className="font-sans text-sm sm:text-base md:text-lg text-white max-w-2xl leading-relaxed font-normal mb-8 text-balance drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
            H2T ra đời từ năm 2014 với khát khao định nghĩa lại thời trang thường nhật tại Việt Nam:
            Tối giản, thanh lịch, tôn vinh sợi tự nhiên và bền vững với thời gian.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 text-xs sm:text-sm">
            <button
              type="button"
              onClick={() => cinematicGlideTo('meaning')}
              className="hero-anchor-pill px-5 py-2.5 rounded-full bg-black/40 hover:bg-white text-white hover:text-ink backdrop-blur-md border border-white/35 hover:border-white transition-all duration-300 font-medium cursor-pointer shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
            >
              Ý nghĩa tên gọi &darr;
            </button>
            <button
              type="button"
              onClick={() => cinematicGlideTo('materials')}
              className="hero-anchor-pill px-5 py-2.5 rounded-full bg-black/40 hover:bg-white text-white hover:text-ink backdrop-blur-md border border-white/35 hover:border-white transition-all duration-300 font-medium cursor-pointer shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
            >
              4 Cột trụ cốt lõi &darr;
            </button>
            <button
              type="button"
              onClick={() => cinematicGlideTo('fabrics')}
              className="hero-anchor-pill px-5 py-2.5 rounded-full bg-black/40 hover:bg-white text-white hover:text-ink backdrop-blur-md border border-white/35 hover:border-white transition-all duration-300 font-medium cursor-pointer shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
            >
              Tiêu chuẩn vải mộc &darr;
            </button>
            <button
              type="button"
              onClick={() => cinematicGlideTo('stores')}
              className="hero-anchor-pill px-5 py-2.5 rounded-full bg-black/40 hover:bg-white text-white hover:text-ink backdrop-blur-md border border-white/35 hover:border-white transition-all duration-300 font-medium cursor-pointer shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
            >
              3 Showroom lớn &darr;
            </button>
          </div>
        </div>

        {/* Nút điều khiển Phát/Tạm dừng video */}
        <div className="absolute bottom-8 right-6 sm:right-10 z-20">
          <button
            type="button"
            id="about-video-toggle-btn"
            onClick={toggleVideo}
            className="w-11 h-11 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-md border border-white/25 flex items-center justify-center transition-all duration-300 shadow-md cursor-pointer hover:scale-105 active:scale-95"
            title="Bật/Tắt Video"
            aria-label="Tạm dừng hoặc phát video"
          >
            {isPlaying ? (
              <svg
                id="about-pause-icon"
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 5.25v13.5m-7.5-13.5v13.5"
                />
              </svg>
            ) : (
              <svg id="about-play-icon" className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>
        </div>

        {/* Chỉ báo cuộn xuống ở giữa phía dưới */}
        <div className="absolute bottom-5 sm:bottom-7 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-auto">
          <a
            href="#meaning"
            id="btn-scroll-explore"
            onClick={(e) => {
              e.preventDefault();
              cinematicGlideTo('meaning');
            }}
            className="flex flex-col items-center text-white/90 hover:text-white transition-all duration-500 ease-out group cursor-pointer select-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]"
            aria-label="Cuộn xuống khám phá thêm"
          >
            <span className="scroll-shimmer-text text-[10px] uppercase tracking-[0.25em] font-medium group-hover:tracking-[0.32em] text-white group-hover:text-white transition-all duration-300 mb-3">
              Cuộn khám phá
            </span>
            <div className="flex flex-col items-center animate-smooth-glide transition-transform duration-500 ease-out group-hover:translate-y-2.5 relative">
              <div className="w-6 h-9 rounded-full border-[1.5px] border-white/60 group-hover:border-white flex justify-center pt-1.5 transition-all duration-300 shadow-[0_0_12px_rgba(255,255,255,0.15)] group-hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] backdrop-blur-sm relative">
                <div className="w-1 h-2.5 bg-white rounded-full animate-wheel-glide"></div>
              </div>
              <div className="flex flex-col items-center mt-1 gap-0">
                <svg
                  className="w-3.5 h-3.5 text-white/80 group-hover:text-white transition-all duration-300 animate-chevron-1"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                  />
                </svg>
                <svg
                  className="w-3.5 h-3.5 text-white/50 group-hover:text-white/80 -mt-1.5 transition-all duration-300 animate-chevron-2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                  />
                </svg>
              </div>
            </div>
          </a>
        </div>
      </section>

      {/* 2. CÂU CHUYỆN THƯƠNG HIỆU: Ý NGHĨA TÊN GỌI H2T */}
      <section id="meaning" className="py-16 sm:py-24 bg-white border-b border-subtle">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-[0.25em] text-sand font-semibold block mb-2">
              Câu Chuyện Thương Hiệu
            </span>
            <h2 className="text-2xl sm:text-4xl font-light text-ink tracking-tight mb-4">
              Ý Nghĩa Đằng Sau Biểu Tượng <span className="font-semibold text-crimson">H2T</span>
            </h2>
            <p className="text-stone text-xs sm:text-sm leading-relaxed">
              H2T là chữ viết tắt đúc kết từ 3 tôn chỉ nền tảng cấu thành nên mọi sản phẩm và triết
              lý sống mà chúng tôi theo đuổi.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* H: Sự hài hòa tuyệt đối */}
            <div className="p-8 rounded-2xl bg-washi/50 border border-subtle hover:border-stone/40 hover:shadow-md transition duration-300 flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-xl bg-ink text-white flex items-center justify-center font-bold text-xl mb-6 shadow-sm group-hover:scale-105 transition-transform">
                  H
                </div>
                <h3 className="text-lg font-medium text-ink tracking-tight mb-3">
                  HARMONY{' '}
                  <span className="text-stone font-normal text-sm block">Sự Hài Hòa Tuyệt Đối</span>
                </h3>
                <p className="text-xs sm:text-sm text-stone leading-relaxed">
                  Hài hòa giữa cơ thể con người, nhịp đập đô thị hiện đại và sự tôn trọng thiên
                  nhiên. Quần áo mang lại cảm giác thoải mái tự nhiên như làn da thứ hai, nhẹ nhàng
                  và tự do.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-subtle/80 flex items-center gap-2 text-xs text-sand font-medium">
                <span>Thoải mái • Nhẹ nhàng • Tự nhiên</span>
              </div>
            </div>

            {/* 2: Cân bằng đôi */}
            <div className="p-8 rounded-2xl bg-washi/50 border border-subtle hover:border-stone/40 hover:shadow-md transition duration-300 flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-xl bg-ink text-white flex items-center justify-center font-bold text-xl mb-6 shadow-sm group-hover:scale-105 transition-transform">
                  2
                </div>
                <h3 className="text-lg font-medium text-ink tracking-tight mb-3">
                  DUAL BALANCE{' '}
                  <span className="text-stone font-normal text-sm block">Thế Cân Bằng Đôi</span>
                </h3>
                <p className="text-xs sm:text-sm text-stone leading-relaxed">
                  Cân bằng hoàn mỹ giữa hai thái cực: Vẻ đẹp thanh lịch tối giản và công năng ứng
                  dụng thực tế. Một chiếc áo có thể tự tin diện đi làm trang trọng lẫn dạo phố cuối
                  tuần.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-subtle/80 flex items-center gap-2 text-xs text-sand font-medium">
                <span>Công năng • Thẩm mỹ • Đa dụng</span>
              </div>
            </div>

            {/* T: Vượt qua thời gian */}
            <div className="p-8 rounded-2xl bg-washi/50 border border-subtle hover:border-stone/40 hover:shadow-md transition duration-300 flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-xl bg-ink text-white flex items-center justify-center font-bold text-xl mb-6 shadow-sm group-hover:scale-105 transition-transform">
                  T
                </div>
                <h3 className="text-lg font-medium text-ink tracking-tight mb-3">
                  TIMELESS{' '}
                  <span className="text-stone font-normal text-sm block">Vượt Qua Thời Gian</span>
                </h3>
                <p className="text-xs sm:text-sm text-stone leading-relaxed">
                  Khước từ những trào lưu thời trang nhanh chóng vánh. H2T tập trung kiến tạo những
                  món đồ bền vững theo năm tháng cả về độ bền cơ học đường may lẫn giá trị thẩm mỹ.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-subtle/80 flex items-center gap-2 text-xs text-sand font-medium">
                <span>Bền bỉ • Vượt thời gian • Không lỗi mốt</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. KHỐI TRIẾT LÝ 2 CỘT */}
      <section id="philosophy" className="py-16 sm:py-24 bg-washi/30 border-b border-subtle">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 sm:gap-16 items-center">
            {/* Khối hình ảnh bên trái */}
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-xl border border-stone-200">
              <img
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1000&auto=format&fit=crop"
                alt="Showroom H2T LifeWear"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
              <span className="absolute bottom-6 left-6 text-white text-xs uppercase tracking-widest font-semibold bg-ink/70 px-3 py-1 rounded-full backdrop-blur-xs">
                Không Gian Tĩnh Lặng • Flagship Store
              </span>
            </div>

            {/* Nội dung văn bản bên phải */}
            <div className="space-y-6">
              <span className="text-xs uppercase tracking-[0.25em] text-sand font-semibold block">
                Triết Lý LifeWear
              </span>
              <h2 className="text-2xl sm:text-4xl font-light text-ink tracking-tight leading-snug">
                Trang Phục Vì Cuộc Sống Thường Nhật
              </h2>
              <p className="text-stone text-xs sm:text-sm leading-relaxed">
                Chúng tôi không thiết kế trang phục cho những sàn diễn hào nhoáng xa rời thực tế.
                Mọi chi tiết trên chiếc áo sơ mi H2T — từ đường xẻ tà, góc lượn cổ áo, đến độ dày
                của chiếc cúc xà cừ — đều phục vụ cho sự tự do vận động của bạn trong 16 tiếng mỗi
                ngày.
              </p>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-subtle text-xs">
                <div className="flex items-center gap-2 text-ink">
                  <svg
                    className="w-4 h-4 text-crimson shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                  <span>100% Sợi bông hữu cơ an toàn</span>
                </div>
                <div className="flex items-center gap-2 text-ink">
                  <svg
                    className="w-4 h-4 text-crimson shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                  <span>Phom dáng may đo công thái học</span>
                </div>
                <div className="flex items-center gap-2 text-ink">
                  <svg
                    className="w-4 h-4 text-crimson shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                  <span>Quy trình sản xuất không rác thải</span>
                </div>
                <div className="flex items-center gap-2 text-ink">
                  <svg
                    className="w-4 h-4 text-crimson shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                  <span>Bảo hành may đo trọn đời</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. TRỤ CỘT CỐT LÕI: 4 TRỤ CỘT CHẤT LƯỢNG */}
      <section id="materials" className="py-16 sm:py-24 bg-white border-b border-subtle">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-[0.25em] text-sand font-semibold block mb-2">
              Chất Lượng Vượt Trội
            </span>
            <h2 className="text-2xl sm:text-4xl font-light text-ink tracking-tight mb-4">
              4 Trụ Cột Cốt Lõi Tạo Nên H2T
            </h2>
            <p className="text-stone text-xs sm:text-sm leading-relaxed">
              Chúng tôi kiểm soát nghiêm ngặt từng bước từ khâu chọn lọc xơ bông hữu cơ đến tay
              người tiêu dùng.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Trụ cột 1: Sợi tự nhiên cao cấp */}
            <div className="p-6 rounded-2xl bg-washi/40 border border-subtle hover:border-sand/60 transition duration-300 flex flex-col">
              <div className="w-10 h-10 rounded-xl bg-white border border-subtle flex items-center justify-center text-ink mb-5 shadow-xs">
                <svg
                  className="w-5 h-5 text-sand"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
                  />
                </svg>
              </div>
              <h3 className="text-base font-medium text-ink tracking-tight mb-2">
                Sợi Tự Nhiên Cao Cấp
              </h3>
              <p className="text-xs text-stone leading-relaxed flex-grow">
                Ưu tiên 100% Supima Cotton sợi siêu dài, French Linen dệt thoáng và bông Organic
                kháng khuẩn, tạo cảm giác mượt mà và thân thiện với làn da nhạy cảm nhất.
              </p>
              <span className="text-[11px] font-medium text-ink mt-4 block pt-3 border-t border-subtle">
                Supima Cotton • French Linen
              </span>
            </div>

            {/* Trụ cột 2: Bảng màu tĩnh lặng */}
            <div className="p-6 rounded-2xl bg-washi/40 border border-subtle hover:border-sand/60 transition duration-300 flex flex-col">
              <div className="w-10 h-10 rounded-xl bg-white border border-subtle flex items-center justify-center text-ink mb-5 shadow-xs">
                <svg
                  className="w-5 h-5 text-sand"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12"
                  />
                </svg>
              </div>
              <h3 className="text-base font-medium text-ink tracking-tight mb-2">
                Bảng Màu Tĩnh Lặng
              </h3>
              <p className="text-xs text-stone leading-relaxed flex-grow">
                Lấy cảm hứng từ sắc thái thiên nhiên Á Đông: Trắng Washi, Đen Sumi Ink, Be Taupe và
                Xám Đá Mộc. Dễ dàng kết hợp mọi trang phục trong tủ đồ (Capsule Wardrobe).
              </p>
              <span className="text-[11px] font-medium text-ink mt-4 block pt-3 border-t border-subtle">
                Calm Tones • Dễ Phối Đồ
              </span>
            </div>

            {/* Trụ cột 3: May đo công thái học */}
            <div className="p-6 rounded-2xl bg-washi/40 border border-subtle hover:border-sand/60 transition duration-300 flex flex-col">
              <div className="w-10 h-10 rounded-xl bg-white border border-subtle flex items-center justify-center text-ink mb-5 shadow-xs">
                <svg
                  className="w-5 h-5 text-sand"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                  />
                </svg>
              </div>
              <h3 className="text-base font-medium text-ink tracking-tight mb-2">
                May Đo Công Thái Học
              </h3>
              <p className="text-xs text-stone leading-relaxed flex-grow">
                Tỉ lệ độ rủ vai, vòng ngực và gấu áo được hiệu chỉnh dựa trên dữ liệu nhân trắc học
                người Việt, vừa vặn tôn dáng nhưng tuyệt đối không gò bó cử động.
              </p>
              <span className="text-[11px] font-medium text-ink mt-4 block pt-3 border-t border-subtle">
                Phom Châu Á • Vừa Vặn Thoải Mái
              </span>
            </div>

            {/* Trụ cột 4: Kỹ thuật may tinh xảo */}
            <div className="p-6 rounded-2xl bg-washi/40 border border-subtle hover:border-sand/60 transition duration-300 flex flex-col">
              <div className="w-10 h-10 rounded-xl bg-white border border-subtle flex items-center justify-center text-ink mb-5 shadow-xs">
                <svg
                  className="w-5 h-5 text-sand"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                  />
                </svg>
              </div>
              <h3 className="text-base font-medium text-ink tracking-tight mb-2">
                Kỹ Thuật May Tinh Xảo
              </h3>
              <p className="text-xs text-stone leading-relaxed flex-grow">
                Mật độ 16 mũi chỉ/inch tiêu chuẩn xuất khẩu Nhật Bản, bọc viền đường may cẩn trọng,
                cúc áo đính chân chữ X bền chắc, giữ nguyên form sau hàng trăm lần giặt.
              </p>
              <span className="text-[11px] font-medium text-ink mt-4 block pt-3 border-t border-subtle">
                Bền Đẹp • Chắc Chắn • Tỉ Mỉ
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PHÁT TRIỂN BỀN VỮNG & DỰ ÁN TÁI CHẾ */}
      <section id="sustainability" className="py-16 sm:py-24 bg-washi/50 border-b border-subtle">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-ink text-white p-8 sm:p-12 lg:p-16 relative overflow-hidden shadow-2xl">
            <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-emerald-900/30 blur-3xl pointer-events-none"></div>

            <div className="relative z-10 max-w-3xl">
              <span className="text-xs uppercase tracking-[0.25em] text-emerald-400 font-semibold block mb-3">
                Trách Nhiệm Môi Trường
              </span>
              <h2 className="text-white text-2xl sm:text-4xl lg:text-5xl font-light tracking-tight leading-tight mb-6 drop-shadow-sm">
                Hành Động Nhỏ Cho Một
                <br />
                <span className="font-editorial italic text-emerald-300 drop-shadow-sm">
                  Tương Lai Xanh Bền Vững.
                </span>
              </h2>
              <p className="text-neutral-200 text-xs sm:text-sm lg:text-base leading-relaxed font-light mb-10">
                Ngành công nghiệp may mặc tiêu hao nguồn tài nguyên khổng lồ. H2T cam kết giảm thiểu
                tối đa tác động sinh thái bằng việc loại bỏ hoàn toàn nhựa sử dụng một lần trong
                chuỗi đóng gói, áp dụng quy trình nhuộm sinh thái tuần hoàn nước và kéo dài tuổi thọ
                trang phục.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. HỆ THỐNG CỬA HÀNG FLAGSHIP */}
      <section id="stores" className="py-16 sm:py-24 bg-white border-b border-subtle">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-[0.25em] text-sand font-semibold block mb-2">
              Không Gian Trải Nghiệm
            </span>
            <h2 className="text-2xl sm:text-4xl font-light text-ink tracking-tight mb-4">
              Hệ Thống 3 Flagship Store
            </h2>
            <p className="text-stone text-xs sm:text-sm leading-relaxed">
              Mỗi cửa hàng H2T là một ốc đảo tĩnh lặng giữa lòng đô thị, nơi bạn có thể chạm, cảm
              nhận trực tiếp chất liệu và trải nghiệm dịch vụ may đo lên gấu hoàn toàn miễn phí.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Cửa hàng 1: Hà Nội */}
            <div className="bg-white rounded-2xl border border-subtle overflow-hidden hover:shadow-md transition duration-300 flex flex-col">
              <div className="h-48 bg-stone/20 overflow-hidden relative">
                <img
                  src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=800&auto=format&fit=crop"
                  alt="H2T Tràng Thi Hà Nội"
                  className="w-full h-full object-cover transform hover:scale-105 transition duration-500"
                />
                <span className="absolute top-3 left-3 bg-white/95 text-ink text-[10px] font-bold px-2.5 py-1 rounded tracking-wider uppercase shadow-xs">
                  Hà Nội Flagship
                </span>
              </div>
              <div className="p-6 flex-grow flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-semibold text-ink mb-2">H2T Store — Tràng Thi</h3>
                  <p className="text-xs text-stone leading-relaxed mb-4">
                    48 Tràng Thi, P. Hàng Bông, Quận Hoàn Kiếm, TP. Hà Nội
                  </p>
                  <div className="space-y-1.5 text-xs text-stone font-light">
                    <p className="flex items-center gap-2">
                      <svg
                        className="w-3.5 h-3.5 text-sand shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <span>09:00 — 22:00 (Hàng ngày)</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <svg
                        className="w-3.5 h-3.5 text-sand shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                        />
                      </svg>
                      <span>Hotline: 024.3928.8899</span>
                    </p>
                  </div>
                </div>
                <div className="mt-6 pt-4 border-t border-subtle">
                  <a
                    href="https://maps.google.com/?q=48+Trang+Thi+Hanoi"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-ink hover:text-sand inline-flex items-center gap-1"
                  >
                    Xem vị trí trên bản đồ &rarr;
                  </a>
                </div>
              </div>
            </div>

            {/* Cửa hàng 2: TP. Hồ Chí Minh */}
            <div className="bg-white rounded-2xl border border-subtle overflow-hidden hover:shadow-md transition duration-300 flex flex-col">
              <div className="h-48 bg-stone/20 overflow-hidden relative">
                <img
                  src="https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?q=80&w=800&auto=format&fit=crop"
                  alt="H2T Đồng Khởi TP.HCM"
                  className="w-full h-full object-cover transform hover:scale-105 transition duration-500"
                />
                <span className="absolute top-3 left-3 bg-white/95 text-ink text-[10px] font-bold px-2.5 py-1 rounded tracking-wider uppercase shadow-xs">
                  TP. Hồ Chí Minh
                </span>
              </div>
              <div className="p-6 flex-grow flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-semibold text-ink mb-2">H2T Store — Đồng Khởi</h3>
                  <p className="text-xs text-stone leading-relaxed mb-4">
                    128 Đồng Khởi, P. Bến Nghé, Quận 1, TP. Hồ Chí Minh
                  </p>
                  <div className="space-y-1.5 text-xs text-stone font-light">
                    <p className="flex items-center gap-2">
                      <svg
                        className="w-3.5 h-3.5 text-sand shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <span>09:30 — 22:30 (Hàng ngày)</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <svg
                        className="w-3.5 h-3.5 text-sand shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                        />
                      </svg>
                      <span>Hotline: 028.3822.6688</span>
                    </p>
                  </div>
                </div>
                <div className="mt-6 pt-4 border-t border-subtle">
                  <a
                    href="https://maps.google.com/?q=128+Dong+Khoi+Ho+Chi+Minh"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-ink hover:text-sand inline-flex items-center gap-1"
                  >
                    Xem vị trí trên bản đồ &rarr;
                  </a>
                </div>
              </div>
            </div>

            {/* Cửa hàng 3: Đà Nẵng */}
            <div className="bg-white rounded-2xl border border-subtle overflow-hidden hover:shadow-md transition duration-300 flex flex-col">
              <div className="h-48 bg-stone/20 overflow-hidden relative">
                <img
                  src="https://images.unsplash.com/photo-1472851294608-062f824d29cc?q=80&w=800&auto=format&fit=crop"
                  alt="H2T Bạch Đằng Đà Nẵng"
                  className="w-full h-full object-cover transform hover:scale-105 transition duration-500"
                />
                <span className="absolute top-3 left-3 bg-white/95 text-ink text-[10px] font-bold px-2.5 py-1 rounded tracking-wider uppercase shadow-xs">
                  Đà Nẵng Flagship
                </span>
              </div>
              <div className="p-6 flex-grow flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-semibold text-ink mb-2">H2T Store — Bạch Đằng</h3>
                  <p className="text-xs text-stone leading-relaxed mb-4">
                    86 Bạch Đằng, P. Hải Châu 1, Quận Hải Châu, TP. Đà Nẵng
                  </p>
                  <div className="space-y-1.5 text-xs text-stone font-light">
                    <p className="flex items-center gap-2">
                      <svg
                        className="w-3.5 h-3.5 text-sand shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <span>09:00 — 21:30 (Hàng ngày)</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <svg
                        className="w-3.5 h-3.5 text-sand shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                        />
                      </svg>
                      <span>Hotline: 0236.388.5566</span>
                    </p>
                  </div>
                </div>
                <div className="mt-6 pt-4 border-t border-subtle">
                  <a
                    href="https://maps.google.com/?q=86+Bach+Dang+Da+Nang"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-ink hover:text-sand inline-flex items-center gap-1"
                  >
                    Xem vị trí trên bản đồ &rarr;
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Dải 4 cam kết dịch vụ */}
          <div className="mt-12 bg-white rounded-2xl border border-subtle p-6 sm:p-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-sand text-lg font-bold mb-1">🚚 Miễn Phí Ship</div>
              <div className="text-xs text-stone">Cho mọi đơn hàng từ 499.000đ</div>
            </div>
            <div>
              <div className="text-sand text-lg font-bold mb-1">🔄 30 Ngày Đổi Hàng</div>
              <div className="text-xs text-stone">Đổi size tận nơi thuận tiện</div>
            </div>
            <div>
              <div className="text-sand text-lg font-bold mb-1">🧵 Lên Gấu Miễn Phí</div>
              <div className="text-xs text-stone">Tại toàn bộ hệ thống showroom</div>
            </div>
            <div>
              <div className="text-sand text-lg font-bold mb-1">🌿 100% Sợi An Toàn</div>
              <div className="text-xs text-stone">Chứng nhận Oeko-Tex Standard</div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. PHẦN KÊU GỌI HÀNH ĐỘNG (CTA) */}
      <section className="py-24 sm:py-32 bg-gradient-to-b from-[#161616] via-[#1c1917] to-[#121212] text-white text-center relative overflow-hidden border-t border-white/5">
        {/* Hiệu ứng ánh sáng sang trọng & ấm áp nền */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[350px] bg-gradient-to-r from-crimson/20 via-amber-500/15 to-emerald-500/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-6 shadow-md">
            <span className="w-2 h-2 rounded-full bg-crimson animate-pulse"></span>
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-white">
              LifeWear 2026
            </span>
          </div>

          <h2 className="font-editorial text-white text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight leading-[1.18] mb-6 drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
            Trải Nghiệm Sự{' '}
            <span className="italic font-normal text-amber-200 drop-shadow-md">Tinh Giản</span>
            <span className="block mt-3 sm:mt-2 font-normal text-white">
              Cùng <span className="text-crimson font-semibold tracking-wide">H2T LifeWear</span>
            </span>
          </h2>

          <p className="font-sans text-neutral-200 text-sm sm:text-base md:text-lg max-w-xl mx-auto leading-relaxed font-light mb-10 text-balance drop-shadow-sm">
            Khám phá những thiết kế tối giản, thanh lịch được dệt từ chất liệu tự nhiên bền vững
            nhất cho tủ đồ thường nhật của bạn.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
            <Link
              to="/catalog"
              className="group relative inline-flex items-center justify-center gap-3 px-9 sm:px-12 py-4 rounded-full bg-white hover:bg-crimson text-ink hover:text-white text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] shadow-[0_10px_30px_rgba(255,255,255,0.2)] hover:shadow-[0_10px_30px_rgba(230,0,18,0.4)] transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <span>Khám Phá Bộ Sưu Tập</span>
              <svg
                className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                />
              </svg>
            </Link>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-center">
              <Link
                to="/catalog?gender=MEN"
                className="flex-1 sm:flex-initial px-7 py-3.5 rounded-full text-xs sm:text-sm font-medium uppercase tracking-[0.14em] text-white bg-white/10 hover:bg-white/20 border border-white/30 hover:border-white/70 backdrop-blur-md transition-all duration-300 hover:shadow-lg transform hover:-translate-y-0.5 text-center"
              >
                Dành Cho Nam
              </Link>
              <Link
                to="/catalog?gender=WOMEN"
                className="flex-1 sm:flex-initial px-7 py-3.5 rounded-full text-xs sm:text-sm font-medium uppercase tracking-[0.14em] text-white bg-white/10 hover:bg-white/20 border border-white/30 hover:border-white/70 backdrop-blur-md transition-all duration-300 hover:shadow-lg transform hover:-translate-y-0.5 text-center"
              >
                Dành Cho Nữ
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 pt-2 text-xs sm:text-sm text-neutral-300 font-light">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur-sm">
              <span className="text-emerald-400 font-bold">✓</span> Miễn phí vận chuyển từ 499k
            </span>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur-sm">
              <span className="text-emerald-400 font-bold">✓</span> 30 ngày đổi trả tận nơi
            </span>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur-sm">
              <span className="text-emerald-400 font-bold">✓</span> Tiêu chuẩn sợi Oeko-Tex®
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
