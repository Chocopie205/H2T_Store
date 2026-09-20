/**
 * Trang "Về H2T" — Triết lý thương hiệu, LifeWear 2026 & Hệ thống cửa hàng
 * Phong cách Japanese Minimalist Editorial (Inter + Cormorant Garamond)
 */

export function initAboutPage(containerId = "about-root") {
  const container = document.getElementById(containerId);
  if (!container) return;

  const html = `
    <!-- 1. HERO EDITORIAL SECTION WITH CINEMATIC VIDEO BACKGROUND -->
    <section class="relative w-full flex items-center justify-center overflow-hidden bg-neutral-950 border-b border-subtle" style="min-height: 100vh; min-height: 100dvh; padding-top: clamp(140px, 18vh, 220px); padding-bottom: clamp(100px, 14vh, 180px);">
      <!-- Full-bleed Background Video -->
      <video
        id="about-hero-video"
        autoplay
        muted
        loop
        playsinline
        preload="auto"
        class="absolute inset-0 w-full h-full object-cover scale-105 transition-transform duration-1000 pointer-events-none"
        style="object-position: center 30%; filter: brightness(0.88);"
      >
        <source src="../assets/videos/video_thoitrang.mp4" type="video/mp4" />
      </video>

      <!-- Multi-layer Cinematic Overlays for Perfect Legibility & Contrast (WCAG AAA) -->
      <!-- Top Gradient: Protects transparent navigation links -->
      <div class="absolute inset-x-0 top-0 pointer-events-none z-[1]" style="height: clamp(160px, 25vh, 260px); background: linear-gradient(to bottom, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.5) 60%, transparent 100%);"></div>
      
      <!-- Center Ambient Darkening: Soft tint ensuring text crispness -->
      <div class="absolute inset-0 bg-black/45 backdrop-blur-[0.5px] pointer-events-none z-[1]"></div>
      
      <!-- Bottom Gradient: Smooth, seamless transition into next section -->
      <div class="absolute inset-x-0 bottom-0 pointer-events-none z-[1]" style="height: clamp(180px, 28vh, 300px); background: linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.45) 60%, transparent 100%);"></div>

      <!-- Hero Typography & Actions -->
      <div class="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white my-auto">
        <!-- Badge -->
        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 shadow-lg mb-8">
          <span class="w-2 h-2 rounded-full bg-crimson animate-pulse"></span>
          <span class="text-[11px] font-medium tracking-[0.22em] uppercase text-white/95">LifeWear Philosophy 2026</span>
        </div>

        <!-- Main Editorial Title -->
        <h1 class="text-3xl sm:text-5xl lg:text-6xl font-light text-white tracking-tight leading-[1.28] mb-8 drop-shadow-md">
          Đơn giản trong thiết kế,<br>
          <span class="font-editorial italic font-normal text-amber-200">tinh tế trong từng chất liệu.</span>
        </h1>

        <!-- Subtitle & Brand Statement -->
        <p class="text-neutral-200 text-sm sm:text-base lg:text-lg max-w-2xl mx-auto leading-relaxed font-light mb-12 drop-shadow-sm">
          Tại H2T, chúng tôi tin rằng trang phục không phải là để phô diễn sự hào nhoáng nhất thời, mà là người bạn đồng hành giải phóng sự tự do và nâng niu từng khoảnh khắc bình yên của cuộc sống thường nhật.
        </p>

        <!-- Quick Anchor Badges (Glassmorphism Pills) -->
        <div class="flex flex-wrap items-center justify-center gap-3.5 text-xs mb-8">
          <a href="#meaning" class="px-5 py-2.5 rounded-full bg-white/15 backdrop-blur-md text-white border border-white/25 hover:bg-white hover:text-ink transition shadow-xs font-medium">
            Ý Nghĩa H2T
          </a>
          <a href="#philosophy" class="px-5 py-2.5 rounded-full bg-white/15 backdrop-blur-md text-white border border-white/25 hover:bg-white hover:text-ink transition shadow-xs font-medium">
            Triết Lý Thiết Kế
          </a>
          <a href="#materials" class="px-5 py-2.5 rounded-full bg-white/15 backdrop-blur-md text-white border border-white/25 hover:bg-white hover:text-ink transition shadow-xs font-medium">
            Chất Liệu Tuyển Chọn
          </a>
          <a href="#sustainability" class="px-5 py-2.5 rounded-full bg-white/15 backdrop-blur-md text-white border border-white/25 hover:bg-white hover:text-ink transition shadow-xs font-medium">
            Phát Triển Bền Vững
          </a>
          <a href="#stores" class="px-5 py-2.5 rounded-full bg-white/15 backdrop-blur-md text-white border border-white/25 hover:bg-white hover:text-ink transition shadow-xs font-medium">
            Hệ Thống Cửa Hàng
          </a>
        </div>
      </div>

      <!-- Bottom-Right: Video Play/Pause Toggle Button (Accessibility & UX) -->
      <div class="absolute bottom-8 right-8 z-20 hidden sm:block">
        <button
          id="about-video-toggle-btn"
          type="button"
          class="w-11 h-11 rounded-full bg-black/50 hover:bg-black/80 border border-white/30 hover:border-white text-white flex items-center justify-center transition backdrop-blur-md shadow-lg cursor-pointer"
          title="Tạm dừng / Phát video"
          aria-label="Tạm dừng hoặc phát video nền"
        >
          <!-- Pause Icon -->
          <svg id="about-pause-icon" class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/></svg>
          <!-- Play Icon (Hidden initially) -->
          <svg id="about-play-icon" class="w-4 h-4 hidden ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
        </button>
      </div>

      <!-- Bottom-Center: Premium Scroll Down Indicator — Shimmer + Glow Ring -->
      <div class="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-auto">
        <a 
          href="#meaning" 
          id="btn-scroll-explore" 
          class="flex flex-col items-center text-white/80 hover:text-white transition-all duration-500 ease-out group cursor-pointer select-none" 
          aria-label="Cuộn xuống khám phá thêm"
        >
          <!-- Shimmer Text Label -->
          <span class="scroll-shimmer-text text-[10px] uppercase tracking-[0.25em] font-medium group-hover:tracking-[0.32em] text-white/90 group-hover:text-white transition-all duration-300 mb-3">
            Cuộn khám phá
          </span>

          <!-- Floating Capsule with Glow Ring -->
          <div class="flex flex-col items-center animate-smooth-glide transition-transform duration-500 ease-out group-hover:translate-y-2.5 relative">
            <!-- Outer Glow Ring — Pulsing attention magnet -->
            <div class="absolute -inset-2.5 rounded-full animate-glow-ring pointer-events-none" style="top: -6px; bottom: auto; height: 44px; width: 44px; left: 50%; transform: translateX(-50%);"></div>
            
            <!-- Mouse Capsule with inner gradient border -->
            <div class="w-6 h-9 rounded-full border-[1.5px] border-white/60 group-hover:border-white flex justify-center pt-1.5 transition-all duration-300 shadow-[0_0_12px_rgba(255,255,255,0.15)] group-hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] backdrop-blur-sm relative">
              <div class="w-1 h-2.5 bg-white rounded-full animate-wheel-glide"></div>
            </div>
            
            <!-- Double Chevron Arrows for emphasis -->
            <div class="flex flex-col items-center mt-1 gap-0">
              <svg class="w-3.5 h-3.5 text-white/80 group-hover:text-white transition-all duration-300 animate-chevron-1" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
              <svg class="w-3.5 h-3.5 text-white/50 group-hover:text-white/80 -mt-1.5 transition-all duration-300 animate-chevron-2" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </div>
          </div>
        </a>
      </div>

      <!-- Scoped Premium Animation Styles -->
      <style>
        /* Smooth vertical float */
        @keyframes smoothGlide {
          0%, 100% { transform: translateY(0); opacity: 0.88; }
          50% { transform: translateY(8px); opacity: 1; }
        }
        /* Wheel scroll inside capsule */
        @keyframes wheelGlide {
          0%   { transform: translateY(0); opacity: 1; }
          50%  { transform: translateY(7px); opacity: 0.25; }
          100% { transform: translateY(0); opacity: 1; }
        }
        /* Glow ring pulse */
        @keyframes glowRing {
          0%, 100% { box-shadow: 0 0 0 0 rgba(255,255,255,0.25); opacity: 0.6; }
          50% { box-shadow: 0 0 16px 6px rgba(255,255,255,0.12); opacity: 1; }
        }
        /* Shimmer sweep on text */
        @keyframes shimmerSweep {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        /* Staggered chevron bounce */
        @keyframes chevronBounce1 {
          0%, 100% { transform: translateY(0); opacity: 0.8; }
          50% { transform: translateY(3px); opacity: 1; }
        }
        @keyframes chevronBounce2 {
          0%, 100% { transform: translateY(0); opacity: 0.45; }
          50% { transform: translateY(4px); opacity: 0.75; }
        }

        .animate-smooth-glide {
          animation: smoothGlide 2.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        .animate-wheel-glide {
          animation: wheelGlide 1.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        .animate-glow-ring {
          animation: glowRing 2.4s ease-in-out infinite;
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 9999px;
        }
        .animate-chevron-1 {
          animation: chevronBounce1 2.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        .animate-chevron-2 {
          animation: chevronBounce2 2.4s cubic-bezier(0.4, 0, 0.2, 1) infinite 0.15s;
        }
        .scroll-shimmer-text {
          background: linear-gradient(
            90deg,
            rgba(255,255,255,0.7) 0%,
            rgba(255,255,255,1) 40%,
            rgba(255,215,170,1) 50%,
            rgba(255,255,255,1) 60%,
            rgba(255,255,255,0.7) 100%
          );
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmerSweep 3.5s ease-in-out infinite;
        }
        .group:hover .scroll-shimmer-text {
          background: linear-gradient(
            90deg,
            rgba(255,255,255,0.9) 0%,
            #fff 40%,
            rgba(255,220,180,1) 50%,
            #fff 60%,
            rgba(255,255,255,0.9) 100%
          );
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmerSweep 2s ease-in-out infinite;
        }
      </style>
    </section>


    <!-- 2. BRAND STORY: THE MEANING OF H2T -->
    <section id="meaning" class="py-16 sm:py-24 bg-white border-b border-subtle">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div class="text-center max-w-2xl mx-auto mb-16">
          <span class="text-xs uppercase tracking-[0.25em] text-sand font-semibold block mb-2">
            Câu Chuyện Thương Hiệu
          </span>
          <h2 class="text-2xl sm:text-4xl font-light text-ink tracking-tight mb-4">
            Ý Nghĩa Đằng Sau Biểu Tượng <span class="font-semibold text-crimson">H2T</span>
          </h2>
          <p class="text-stone text-xs sm:text-sm leading-relaxed">
            H2T là chữ viết tắt đúc kết từ 3 tôn chỉ nền tảng cấu thành nên mọi sản phẩm và triết lý sống mà chúng tôi theo đuổi.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <!-- H: Harmony -->
          <div class="p-8 rounded-2xl bg-washi/50 border border-subtle hover:border-stone/40 hover:shadow-md transition duration-300 flex flex-col justify-between group">
            <div>
              <div class="w-12 h-12 rounded-xl bg-ink text-white flex items-center justify-center font-bold text-xl mb-6 shadow-sm group-hover:scale-105 transition-transform">
                H
              </div>
              <h3 class="text-lg font-medium text-ink tracking-tight mb-3">
                HARMONY <span class="text-stone font-normal text-sm block">Sự Hài Hòa Tuyệt Đối</span>
              </h3>
              <p class="text-xs sm:text-sm text-stone leading-relaxed">
                Hài hòa giữa cơ thể con người, nhịp đập đô thị hiện đại và sự tôn trọng thiên nhiên. Quần áo mang lại cảm giác thoải mái tự nhiên như làn da thứ hai, nhẹ nhàng và tự do.
              </p>
            </div>
            <div class="mt-6 pt-4 border-t border-subtle/80 flex items-center gap-2 text-xs text-sand font-medium">
              <span>Thoải mái • Nhẹ nhàng • Tự nhiên</span>
            </div>
          </div>

          <!-- 2: Dual Balance -->
          <div class="p-8 rounded-2xl bg-washi/50 border border-subtle hover:border-stone/40 hover:shadow-md transition duration-300 flex flex-col justify-between group">
            <div>
              <div class="w-12 h-12 rounded-xl bg-crimson text-white flex items-center justify-center font-bold text-xl mb-6 shadow-sm group-hover:scale-105 transition-transform">
                2
              </div>
              <h3 class="text-lg font-medium text-ink tracking-tight mb-3">
                DUAL BALANCE <span class="text-stone font-normal text-sm block">Cân Bằng Song Hành</span>
              </h3>
              <p class="text-xs sm:text-sm text-stone leading-relaxed">
                Sự giao thoa hoàn hảo giữa <strong class="text-ink font-medium">Thẩm mỹ tối giản</strong> và <strong class="text-ink font-medium">Công năng thực tiễn</strong>. Không rườm rà phô trương nhưng luôn chu toàn công năng trong mọi hoàn cảnh thời tiết.
              </p>
            </div>
            <div class="mt-6 pt-4 border-t border-subtle/80 flex items-center gap-2 text-xs text-sand font-medium">
              <span>Thẩm mỹ tối giản • Công năng vượt trội</span>
            </div>
          </div>

          <!-- T: Timeless -->
          <div class="p-8 rounded-2xl bg-washi/50 border border-subtle hover:border-stone/40 hover:shadow-md transition duration-300 flex flex-col justify-between group">
            <div>
              <div class="w-12 h-12 rounded-xl bg-ink text-white flex items-center justify-center font-bold text-xl mb-6 shadow-sm group-hover:scale-105 transition-transform">
                T
              </div>
              <h3 class="text-lg font-medium text-ink tracking-tight mb-3">
                TIMELESS <span class="text-stone font-normal text-sm block">Vượt Mọi Thời Gian</span>
              </h3>
              <p class="text-xs sm:text-sm text-stone leading-relaxed">
                Nói không với xu hướng "mặc nhanh - bỏ vội". H2T sáng tạo những phom dáng thanh lịch, đường may bền bỉ để đồng hành cùng bạn qua nhiều mùa thời trang mà không hề lỗi thời.
              </p>
            </div>
            <div class="mt-6 pt-4 border-t border-subtle/80 flex items-center gap-2 text-xs text-sand font-medium">
              <span>Bền vững • Không lỗi mốt • Giá trị lâu dài</span>
            </div>
          </div>

        </div>

      </div>
    </section>


    <!-- 3. DESIGN PHILOSOPHY & CRAFTSMANSHIP (Split Layout) -->
    <section id="philosophy" class="py-16 sm:py-24 bg-washi/30 border-b border-subtle">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          <!-- Image Showcase -->
          <div class="lg:col-span-6 relative">
            <div class="aspect-[4/5] rounded-2xl overflow-hidden bg-stone/10 shadow-lg relative">
              <img 
                src="https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?q=80&w=1000&auto=format&fit=crop" 
                alt="Triết lý thiết kế H2T" 
                class="w-full h-full object-cover object-center transform hover:scale-105 transition duration-700"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent"></div>
              <div class="absolute bottom-6 left-6 right-6 text-white">
                <span class="text-xs uppercase tracking-widest text-neutral-200 block mb-1">Cảm hứng Wabi-Sabi</span>
                <p class="font-editorial italic text-lg sm:text-xl text-white font-normal">
                  "Vẻ đẹp đích thực bắt nguồn từ sự giản dị và chân thật nhất."
                </p>
              </div>
            </div>

            <!-- Floating Mini Badge -->
            <div class="hidden sm:flex absolute -bottom-6 -right-6 bg-white p-5 rounded-xl shadow-xl border border-subtle max-w-xs items-center gap-4">
              <div class="w-12 h-12 rounded-full bg-sand/10 text-sand flex items-center justify-center shrink-0">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z"/>
                </svg>
              </div>
              <div>
                <span class="block text-xs font-semibold text-ink uppercase tracking-wider">Ergonomic Fit</span>
                <span class="block text-[11px] text-stone mt-0.5">Nghiên cứu riêng cho phom dáng người Việt Nam</span>
              </div>
            </div>
          </div>

          <!-- Editorial Narrative -->
          <div class="lg:col-span-6 space-y-6">
            <span class="text-xs uppercase tracking-[0.25em] text-sand font-semibold block">
              Triết Lý May Đo
            </span>
            <h2 class="text-2xl sm:text-4xl font-light text-ink tracking-tight leading-tight">
              Quần áo tốt hơn cho<br>
              <span class="font-editorial italic font-normal text-stone">một cuộc sống tốt đẹp hơn.</span>
            </h2>

            <div class="space-y-4 text-xs sm:text-sm text-stone leading-relaxed font-light">
              <p>
                Trang phục H2T bắt đầu từ câu hỏi: <em class="text-ink not-italic font-normal">"Điều gì thực sự mang lại sự tự tin và thoải mái cho người mặc suốt 14 giờ mỗi ngày?"</em>
              </p>
              <p>
                Câu trả lời không nằm ở logo bản lớn hay họa tiết phức tạp, mà ở đường may giấu chỉ tinh xảo (French Seam) không cọ xát vào làn da nhạy cảm; ở độ rũ tự nhiên của sợi vải dệt mật độ cao; và ở những chiếc cúc sừng tự nhiên được khâu chắc chắn bằng kỹ thuật chân cúc xoắn.
              </p>
              <p>
                Mỗi chi tiết đều được lược bỏ tối đa các yếu tố thừa thãi, chỉ giữ lại những gì thuần khiết và thiết thực nhất, giúp bạn thức dậy mỗi sáng và dễ dàng lựa chọn bộ trang phục hoàn hảo chỉ trong vài giây.
              </p>
            </div>

            <!-- Highlights Checklist -->
            <div class="grid grid-cols-2 gap-4 pt-4 border-t border-subtle text-xs">
              <div class="flex items-center gap-2 text-ink">
                <svg class="w-4 h-4 text-crimson shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/>
                </svg>
                <span>Không đường may thô rát</span>
              </div>
              <div class="flex items-center gap-2 text-ink">
                <svg class="w-4 h-4 text-crimson shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/>
                </svg>
                <span>Khoá kéo YKK cao cấp</span>
              </div>
              <div class="flex items-center gap-2 text-ink">
                <svg class="w-4 h-4 text-crimson shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/>
                </svg>
                <span>Giữ phom sau 100 lần giặt</span>
              </div>
              <div class="flex items-center gap-2 text-ink">
                <svg class="w-4 h-4 text-crimson shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/>
                </svg>
                <span>Bảo hành may đo trọn đời</span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>


    <!-- 4. CORE PILLARS: 4 TRỤ CỘT CHẤT LƯỢNG -->
    <section id="materials" class="py-16 sm:py-24 bg-white border-b border-subtle">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div class="text-center max-w-2xl mx-auto mb-16">
          <span class="text-xs uppercase tracking-[0.25em] text-sand font-semibold block mb-2">
            Chất Lượng Vượt Trội
          </span>
          <h2 class="text-2xl sm:text-4xl font-light text-ink tracking-tight mb-4">
            4 Trụ Cột Cốt Lõi Tạo Nên H2T
          </h2>
          <p class="text-stone text-xs sm:text-sm leading-relaxed">
            Chúng tôi kiểm soát nghiêm ngặt từng bước từ khâu chọn lọc xơ bông hữu cơ đến tay người tiêu dùng.
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          <!-- Pillar 1 -->
          <div class="p-6 rounded-2xl bg-washi/40 border border-subtle hover:border-sand/60 transition duration-300 flex flex-col">
            <div class="w-10 h-10 rounded-xl bg-white border border-subtle flex items-center justify-center text-ink mb-5 shadow-xs">
              <svg class="w-5 h-5 text-sand" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"/>
              </svg>
            </div>
            <h3 class="text-base font-medium text-ink tracking-tight mb-2">
              Sợi Tự Nhiên Cao Cấp
            </h3>
            <p class="text-xs text-stone leading-relaxed flex-grow">
              Ưu tiên 100% Supima Cotton sợi siêu dài, French Linen dệt thoáng và bông Organic kháng khuẩn, tạo cảm giác mượt mà và thân thiện với làn da nhạy cảm nhất.
            </p>
            <span class="text-[11px] font-medium text-ink mt-4 block pt-3 border-t border-subtle">
              Supima Cotton • French Linen
            </span>
          </div>

          <!-- Pillar 2 -->
          <div class="p-6 rounded-2xl bg-washi/40 border border-subtle hover:border-sand/60 transition duration-300 flex flex-col">
            <div class="w-10 h-10 rounded-xl bg-white border border-subtle flex items-center justify-center text-ink mb-5 shadow-xs">
              <svg class="w-5 h-5 text-sand" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12"/>
              </svg>
            </div>
            <h3 class="text-base font-medium text-ink tracking-tight mb-2">
              Bảng Màu Tĩnh Lặng
            </h3>
            <p class="text-xs text-stone leading-relaxed flex-grow">
              Lấy cảm hứng từ sắc thái thiên nhiên Á Đông: Trắng Washi, Đen Sumi Ink, Be Taupe và Xám Đá Mộc. Dễ dàng kết hợp mọi trang phục trong tủ đồ (Capsule Wardrobe).
            </p>
            <span class="text-[11px] font-medium text-ink mt-4 block pt-3 border-t border-subtle">
              Calm Tones • Dễ Phối Đồ
            </span>
          </div>

          <!-- Pillar 3 -->
          <div class="p-6 rounded-2xl bg-washi/40 border border-subtle hover:border-sand/60 transition duration-300 flex flex-col">
            <div class="w-10 h-10 rounded-xl bg-white border border-subtle flex items-center justify-center text-ink mb-5 shadow-xs">
              <svg class="w-5 h-5 text-sand" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"/>
              </svg>
            </div>
            <h3 class="text-base font-medium text-ink tracking-tight mb-2">
              May Đo Công Thái Học
            </h3>
            <p class="text-xs text-stone leading-relaxed flex-grow">
              Tỉ lệ độ rủ vai, vòng ngực và gấu áo được hiệu chỉnh dựa trên dữ liệu nhân trắc học người Việt, vừa vặn tôn dáng nhưng tuyệt đối không gò bó cử động.
            </p>
            <span class="text-[11px] font-medium text-ink mt-4 block pt-3 border-t border-subtle">
              Phom Châu Á • Vừa Vặn Thoải Mái
            </span>
          </div>

          <!-- Pillar 4 -->
          <div class="p-6 rounded-2xl bg-washi/40 border border-subtle hover:border-sand/60 transition duration-300 flex flex-col">
            <div class="w-10 h-10 rounded-xl bg-white border border-subtle flex items-center justify-center text-ink mb-5 shadow-xs">
              <svg class="w-5 h-5 text-sand" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"/>
              </svg>
            </div>
            <h3 class="text-base font-medium text-ink tracking-tight mb-2">
              Kỹ Thuật May Tinh Xảo
            </h3>
            <p class="text-xs text-stone leading-relaxed flex-grow">
              Mật độ 16 mũi chỉ/inch tiêu chuẩn xuất khẩu Nhật Bản, bọc viền đường may cẩn trọng, cúc áo đính chân chữ X bền chắc, giữ nguyên form sau hàng trăm lần giặt.
            </p>
            <span class="text-[11px] font-medium text-ink mt-4 block pt-3 border-t border-subtle">
              Bền Đẹp • Chắc Chắn • Tỉ Mỉ
            </span>
          </div>

        </div>

      </div>
    </section>


    <!-- 5. SUSTAINABILITY & RECYCLED PROJECT -->
    <section id="sustainability" class="py-16 sm:py-24 bg-washi/50 border-b border-subtle">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div class="rounded-3xl bg-ink text-white p-8 sm:p-12 lg:p-16 relative overflow-hidden shadow-2xl">
          <!-- Ambient Green Ring -->
          <div class="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-emerald-900/30 blur-3xl pointer-events-none"></div>

          <div class="relative z-10 max-w-3xl">
            <span class="text-xs uppercase tracking-[0.25em] text-emerald-400 font-semibold block mb-3">
              Trách Nhiệm Môi Trường
            </span>
            <h2 class="text-2xl sm:text-4xl lg:text-5xl font-light tracking-tight leading-tight mb-6">
              Hành Động Nhỏ Cho Một<br>
              <span class="font-editorial italic text-emerald-300">Tương Lai Xanh Bền Vững.</span>
            </h2>
            <p class="text-neutral-300 text-xs sm:text-sm lg:text-base leading-relaxed font-light mb-10">
              Ngành công nghiệp may mặc tiêu hao nguồn tài nguyên khổng lồ. H2T cam kết giảm thiểu tối đa tác động sinh thái bằng việc loại bỏ hoàn toàn nhựa sử dụng một lần trong chuỗi đóng gói, áp dụng quy trình nhuộm sinh thái tuần hoàn nước và kéo dài tuổi thọ trang phục.
            </p>

            <!-- 4 Metrics Counter -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-neutral-800">
              <div>
                <span class="text-2xl sm:text-4xl font-bold text-white tracking-tight block mb-1">100%</span>
                <span class="text-xs text-neutral-400 font-light">Bao bì giấy tự phân huỷ</span>
              </div>
              <div>
                <span class="text-2xl sm:text-4xl font-bold text-emerald-400 tracking-tight block mb-1">-40%</span>
                <span class="text-xs text-neutral-400 font-light">Nước trong công đoạn nhuộm</span>
              </div>
              <div>
                <span class="text-2xl sm:text-4xl font-bold text-white tracking-tight block mb-1">0 Waste</span>
                <span class="text-xs text-neutral-400 font-light">Tái chế sợi vải vụn</span>
              </div>
              <div>
                <span class="text-2xl sm:text-4xl font-bold text-sand-light tracking-tight block mb-1">Trọn Đời</span>
                <span class="text-xs text-neutral-400 font-light">Bảo hành may sửa trang phục</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>


    <!-- 6. BRAND TIMELINE (2020 - 2026) -->
    <section class="py-16 sm:py-24 bg-white border-b border-subtle">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div class="text-center max-w-2xl mx-auto mb-16">
          <span class="text-xs uppercase tracking-[0.25em] text-sand font-semibold block mb-2">
            Hành Trình H2T
          </span>
          <h2 class="text-2xl sm:text-4xl font-light text-ink tracking-tight mb-4">
            Từ Xưởng May Tối Giản Đến Thương Hiệu LifeWear 2026
          </h2>
          <p class="text-stone text-xs sm:text-sm leading-relaxed">
            Mỗi cột mốc là một bước tiến trong việc nâng tầm chất lượng trải nghiệm cho khách hàng Việt.
          </p>
        </div>

        <div class="relative border-l-2 border-subtle ml-4 sm:ml-32 space-y-12 pb-4">
          
          <!-- Item 1: 2020 -->
          <div class="relative pl-8 sm:pl-10">
            <span class="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-white border-4 border-ink"></span>
            <span class="sm:absolute sm:-left-28 sm:top-1 text-sm font-bold text-sand uppercase tracking-wider block mb-1 sm:mb-0">
              Năm 2020
            </span>
            <h3 class="text-base font-semibold text-ink mb-2">Khởi Nguồn Từ Chiếc Áo Thun Chuẩn Mực</h3>
            <p class="text-xs sm:text-sm text-stone leading-relaxed">
              Thành lập studio thiết kế nhỏ tại Hà Nội với mong muốn tạo ra mẫu áo phông Supima Cotton trắng hoàn hảo nhất về độ dày, độ thoáng và phom cổ không bai dão.
            </p>
          </div>

          <!-- Item 2: 2022 -->
          <div class="relative pl-8 sm:pl-10">
            <span class="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-white border-4 border-sand"></span>
            <span class="sm:absolute sm:-left-28 sm:top-1 text-sm font-bold text-sand uppercase tracking-wider block mb-1 sm:mb-0">
              Năm 2022
            </span>
            <h3 class="text-base font-semibold text-ink mb-2">Đột Phá Cùng Dòng Sản Phẩm French Linen</h3>
            <p class="text-xs sm:text-sm text-stone leading-relaxed">
              Ra mắt bộ sưu tập sơ mi và quần ống suông chất liệu linen dệt mộc thiên nhiên, được hơn 30.000 khách hàng toàn quốc đón nhận nhiệt thành.
            </p>
          </div>

          <!-- Item 3: 2024 -->
          <div class="relative pl-8 sm:pl-10">
            <span class="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-white border-4 border-crimson"></span>
            <span class="sm:absolute sm:-left-28 sm:top-1 text-sm font-bold text-sand uppercase tracking-wider block mb-1 sm:mb-0">
              Năm 2024
            </span>
            <h3 class="text-base font-semibold text-ink mb-2">Khai Trương Hệ Thống Flagship Showroom</h3>
            <p class="text-xs sm:text-sm text-stone leading-relaxed">
              Hiện diện tại các con phố trung tâm Hà Nội, TP. Hồ Chí Minh và Đà Nẵng với không gian mua sắm tĩnh tại phong cách tối giản Nhật Bản.
            </p>
          </div>

          <!-- Item 4: 2026 -->
          <div class="relative pl-8 sm:pl-10">
            <span class="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-crimson border-4 border-white shadow-sm"></span>
            <span class="sm:absolute sm:-left-28 sm:top-1 text-sm font-bold text-crimson uppercase tracking-wider block mb-1 sm:mb-0">
              Năm 2026
            </span>
            <h3 class="text-base font-semibold text-ink mb-2">H2T LifeWear — Hơn 100.000 Khách Hàng Đồng Hành</h3>
            <p class="text-xs sm:text-sm text-stone leading-relaxed">
              Trở thành thương hiệu thời trang tối giản quen thuộc, không ngừng cải tiến công nghệ dệt may và lan tỏa phong cách sống tích cực, thanh lịch.
            </p>
          </div>

        </div>

      </div>
    </section>


    <!-- 7. STORE LOCATIONS & SHOWROOMS -->
    <section id="stores" class="py-16 sm:py-24 bg-washi/30 border-b border-subtle">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div class="text-center max-w-2xl mx-auto mb-16">
          <span class="text-xs uppercase tracking-[0.25em] text-sand font-semibold block mb-2">
            Không Gian Trải Nghiệm
          </span>
          <h2 class="text-2xl sm:text-4xl font-light text-ink tracking-tight mb-4">
            Hệ Thống Flagship Stores H2T
          </h2>
          <p class="text-stone text-xs sm:text-sm leading-relaxed">
            Ghé thăm trực tiếp để chạm vào chất liệu nguyên bản và tận hưởng dịch vụ tư vấn chọn size & lên gấu quần miễn phí.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <!-- Store 1: Hà Nội -->
          <div class="bg-white rounded-2xl border border-subtle overflow-hidden hover:shadow-md transition duration-300 flex flex-col">
            <div class="h-48 bg-stone/20 overflow-hidden relative">
              <img 
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=800&auto=format&fit=crop" 
                alt="H2T Flagship Tràng Thi Hà Nội" 
                class="w-full h-full object-cover transform hover:scale-105 transition duration-500"
              />
              <span class="absolute top-3 left-3 bg-white/95 text-ink text-[10px] font-bold px-2.5 py-1 rounded tracking-wider uppercase shadow-xs">
                Hà Nội Flagship
              </span>
            </div>
            <div class="p-6 flex-grow flex flex-col justify-between">
              <div>
                <h3 class="text-base font-semibold text-ink mb-2">H2T Store — Tràng Thi</h3>
                <p class="text-xs text-stone leading-relaxed mb-4">
                  48 Tràng Thi, P. Hàng Bông, Quận Hoàn Kiếm, TP. Hà Nội
                </p>
                <div class="space-y-1.5 text-xs text-stone font-light">
                  <p class="flex items-center gap-2">
                    <svg class="w-3.5 h-3.5 text-sand shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    <span>09:00 — 22:00 (Hàng ngày)</span>
                  </p>
                  <p class="flex items-center gap-2">
                    <svg class="w-3.5 h-3.5 text-sand shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                    <span>Hotline: 024.3928.8899</span>
                  </p>
                </div>
              </div>
              <div class="mt-6 pt-4 border-t border-subtle">
                <a href="https://maps.google.com/?q=48+Trang+Thi+Hanoi" target="_blank" rel="noopener noreferrer" class="text-xs font-medium text-ink hover:text-sand inline-flex items-center gap-1">
                  Xem vị trí trên bản đồ →
                </a>
              </div>
            </div>
          </div>

          <!-- Store 2: TP. HCM -->
          <div class="bg-white rounded-2xl border border-subtle overflow-hidden hover:shadow-md transition duration-300 flex flex-col">
            <div class="h-48 bg-stone/20 overflow-hidden relative">
              <img 
                src="https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?q=80&w=800&auto=format&fit=crop" 
                alt="H2T Đồng Khởi TP.HCM" 
                class="w-full h-full object-cover transform hover:scale-105 transition duration-500"
              />
              <span class="absolute top-3 left-3 bg-white/95 text-ink text-[10px] font-bold px-2.5 py-1 rounded tracking-wider uppercase shadow-xs">
                TP. Hồ Chí Minh
              </span>
            </div>
            <div class="p-6 flex-grow flex flex-col justify-between">
              <div>
                <h3 class="text-base font-semibold text-ink mb-2">H2T Store — Đồng Khởi</h3>
                <p class="text-xs text-stone leading-relaxed mb-4">
                  128 Đồng Khởi, P. Bến Nghé, Quận 1, TP. Hồ Chí Minh
                </p>
                <div class="space-y-1.5 text-xs text-stone font-light">
                  <p class="flex items-center gap-2">
                    <svg class="w-3.5 h-3.5 text-sand shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    <span>09:30 — 22:30 (Hàng ngày)</span>
                  </p>
                  <p class="flex items-center gap-2">
                    <svg class="w-3.5 h-3.5 text-sand shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                    <span>Hotline: 028.3822.6688</span>
                  </p>
                </div>
              </div>
              <div class="mt-6 pt-4 border-t border-subtle">
                <a href="https://maps.google.com/?q=128+Dong+Khoi+Ho+Chi+Minh" target="_blank" rel="noopener noreferrer" class="text-xs font-medium text-ink hover:text-sand inline-flex items-center gap-1">
                  Xem vị trí trên bản đồ →
                </a>
              </div>
            </div>
          </div>

          <!-- Store 3: Đà Nẵng -->
          <div class="bg-white rounded-2xl border border-subtle overflow-hidden hover:shadow-md transition duration-300 flex flex-col">
            <div class="h-48 bg-stone/20 overflow-hidden relative">
              <img 
                src="https://images.unsplash.com/photo-1472851294608-062f824d29cc?q=80&w=800&auto=format&fit=crop" 
                alt="H2T Bạch Đằng Đà Nẵng" 
                class="w-full h-full object-cover transform hover:scale-105 transition duration-500"
              />
              <span class="absolute top-3 left-3 bg-white/95 text-ink text-[10px] font-bold px-2.5 py-1 rounded tracking-wider uppercase shadow-xs">
                Đà Nẵng Flagship
              </span>
            </div>
            <div class="p-6 flex-grow flex flex-col justify-between">
              <div>
                <h3 class="text-base font-semibold text-ink mb-2">H2T Store — Bạch Đằng</h3>
                <p class="text-xs text-stone leading-relaxed mb-4">
                  86 Bạch Đằng, P. Hải Châu 1, Quận Hải Châu, TP. Đà Nẵng
                </p>
                <div class="space-y-1.5 text-xs text-stone font-light">
                  <p class="flex items-center gap-2">
                    <svg class="w-3.5 h-3.5 text-sand shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    <span>09:00 — 21:30 (Hàng ngày)</span>
                  </p>
                  <p class="flex items-center gap-2">
                    <svg class="w-3.5 h-3.5 text-sand shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                    <span>Hotline: 0236.388.5566</span>
                  </p>
                </div>
              </div>
              <div class="mt-6 pt-4 border-t border-subtle">
                <a href="https://maps.google.com/?q=86+Bach+Dang+Da+Nang" target="_blank" rel="noopener noreferrer" class="text-xs font-medium text-ink hover:text-sand inline-flex items-center gap-1">
                  Xem vị trí trên bản đồ →
                </a>
              </div>
            </div>
          </div>

        </div>

        <!-- 4 Commitments Strip -->
        <div class="mt-12 bg-white rounded-2xl border border-subtle p-6 sm:p-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <div class="text-sand text-lg font-bold mb-1">🚚 Miễn Phí Ship</div>
            <div class="text-xs text-stone">Cho mọi đơn hàng từ 499.000đ</div>
          </div>
          <div>
            <div class="text-sand text-lg font-bold mb-1">🔄 30 Ngày Đổi Hàng</div>
            <div class="text-xs text-stone">Đổi size tận nơi thuận tiện</div>
          </div>
          <div>
            <div class="text-sand text-lg font-bold mb-1">🧵 Lên Gấu Miễn Phí</div>
            <div class="text-xs text-stone">Tại toàn bộ hệ thống showroom</div>
          </div>
          <div>
            <div class="text-sand text-lg font-bold mb-1">🌿 100% Sợi An Toàn</div>
            <div class="text-xs text-stone">Chứng nhận Oeko-Tex Standard</div>
          </div>
        </div>

      </div>
    </section>


    <!-- 8. CALL TO ACTION SECTION — Premium Cinematic CTA -->
    <section class="relative overflow-hidden bg-ink text-white" style="padding: clamp(64px, 10vh, 120px) 0;">
      
      <!-- Ambient Radial Gradient Backgrounds — Cinematic Depth -->
      <div class="absolute inset-0 pointer-events-none">
        <div class="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full opacity-[0.06]" style="background: radial-gradient(circle, #A16207 0%, transparent 70%);"></div>
        <div class="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full opacity-[0.04]" style="background: radial-gradient(circle, #D4AF37 0%, transparent 70%);"></div>
      </div>
      
      <!-- Top Hairline Accent Divider -->
      <div class="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-px bg-gradient-to-r from-transparent via-amber-700/50 to-transparent"></div>

      <div class="relative z-10 max-w-3xl mx-auto px-6 sm:px-8 text-center">
        
        <!-- Editorial Eyebrow -->
        <div class="inline-flex items-center gap-2.5 mb-6">
          <span class="w-8 h-px bg-amber-700/60"></span>
          <span class="text-[10px] uppercase tracking-[0.3em] text-amber-400 font-medium">Bộ Sưu Tập</span>
          <span class="w-8 h-px bg-amber-700/60"></span>
        </div>

        <!-- Italic Serif Tagline -->
        <p class="font-editorial italic text-xl sm:text-2xl lg:text-3xl text-neutral-300 mb-4 leading-snug">
          LifeWear 2026
        </p>

        <!-- Main Headline — Large, Light, High-impact -->
      
<h2 class="text-3xl sm:text-4xl lg:text-[3.25rem] font-light text-white tracking-tight leading-normal mb-6">
  Trải Nghiệm Sự <span class="cta-text-shimmer font-normal">Tinh Giản</span>
  <span class="block mt-4 sm:mt-3">Cùng H2T</span>
</h2>
        
        <!-- Subtext with tighter width for readability -->
        <p class="text-neutral-300 text-sm sm:text-base max-w-md mx-auto leading-relaxed font-light mb-10">
          Khám phá những thiết kế tối giản, thanh lịch được dệt từ chất liệu tự nhiên bền vững nhất cho tủ đồ thường nhật của bạn.
        </p>
        
        <!-- CTA Button Group — Primary + Secondary Duo -->
        <div class="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
          <!-- Primary CTA — Shimmer Hover, High Contrast -->
          <a 
            href="./catalog.html" 
            class="cta-primary-btn group relative px-12 sm:px-14 py-4 min-w-[260px] text-center rounded-full bg-white text-ink text-[13px] font-semibold uppercase tracking-[0.15em] overflow-hidden transition-all duration-300 hover:shadow-[0_8px_32px_rgba(255,255,255,0.15)]"
          >
            <span class="relative z-10">Khám Phá Bộ Sưu Tập</span>
            <!-- Shimmer sweep overlay -->
            <div class="absolute inset-0 cta-shimmer-sweep pointer-events-none"></div>
          </a>
          
          <!-- Secondary CTA Pair -->
          <div class="flex items-center gap-3">
            <a 
              href="./catalog.html?gender=MEN" 
              class="px-7 py-3.5 rounded-full text-[12px] font-medium uppercase tracking-[0.12em] text-white/90 border border-white/20 hover:border-white/50 hover:bg-white/[0.06] backdrop-blur-sm transition-all duration-300 hover:shadow-[0_4px_20px_rgba(255,255,255,0.08)]"
            >
              Dành Cho Nam
            </a>
            <a 
              href="./catalog.html?gender=WOMEN" 
              class="px-7 py-3.5 rounded-full text-[12px] font-medium uppercase tracking-[0.12em] text-white/90 border border-white/20 hover:border-white/50 hover:bg-white/[0.06] backdrop-blur-sm transition-all duration-300 hover:shadow-[0_4px_20px_rgba(255,255,255,0.08)]"
            >
              Dành Cho Nữ
            </a>
          </div>
        </div>

        <!-- Bottom Trust Mark -->
        <p class="text-[10px] uppercase tracking-[0.25em] text-neutral-400 font-light">
          Miễn phí vận chuyển • 30 ngày đổi trả • Chất liệu Oeko-Tex®
        </p>
      </div>

      <!-- Bottom Hairline Accent Divider -->
      <div class="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-px bg-gradient-to-r from-transparent via-amber-700/50 to-transparent"></div>

      <!-- CTA Section Scoped Styles -->
      <style>
        /* Shimmer text on headline keyword */
        .cta-text-shimmer {
          background: linear-gradient(
            90deg,
            #fff 0%, #fff 35%,
            #D4AF37 50%,
            #fff 65%, #fff 100%
          );
          background-size: 250% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: ctaTextShimmer 4s ease-in-out infinite;
        }
        @keyframes ctaTextShimmer {
          0%   { background-position: 200% center; }
          100% { background-position: -200% center; }
        }
        /* Primary button shimmer sweep */
        .cta-shimmer-sweep {
          background: linear-gradient(
            105deg,
            transparent 30%,
            rgba(161,98,7,0.12) 45%,
            rgba(212,175,55,0.18) 50%,
            rgba(161,98,7,0.12) 55%,
            transparent 70%
          );
          background-size: 300% 100%;
          animation: ctaBtnShimmer 3.5s ease-in-out infinite;
          opacity: 0;
          transition: opacity 0.3s;
        }
        .cta-primary-btn:hover .cta-shimmer-sweep {
          opacity: 1;
        }
        @keyframes ctaBtnShimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        /* Primary CTA sizing & hover lift */
        .cta-primary-btn {
          min-width: 260px;
          padding-left: 2.75rem !important;
          padding-right: 2.75rem !important;
          text-align: center;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.3s cubic-bezier(0.4,0,0.2,1), box-shadow 0.3s ease;
        }
        .cta-primary-btn:hover {
          transform: translateY(-2px);
        }
      </style>
    </section>
  `;

  container.innerHTML = html;

  // Video Play / Pause Toggle Logic (Accessibility & User Control)
  const video = container.querySelector("#about-hero-video");
  const toggleBtn = container.querySelector("#about-video-toggle-btn");
  const pauseIcon = container.querySelector("#about-pause-icon");
  const playIcon = container.querySelector("#about-play-icon");

  if (video && toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      if (video.paused) {
        video.play();
        pauseIcon?.classList.remove("hidden");
        playIcon?.classList.add("hidden");
      } else {
        video.pause();
        pauseIcon?.classList.add("hidden");
        playIcon?.classList.remove("hidden");
      }
    });
  }

  // Custom Cinematic Smooth Glide Animation (easeInOutCubic for ultra-luxurious sliding feel)
  function cinematicGlideTo(targetEl, duration = 950, offset = 70) {
    if (!targetEl) return;
    const startY = window.pageYOffset || document.documentElement.scrollTop;
    const targetRect = targetEl.getBoundingClientRect();
    const targetY = Math.max(0, startY + targetRect.top - offset);
    const distance = targetY - startY;
    let startTime = null;

    // Cubic bezier easing: starts softly, glides elegantly, cushions to a stop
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
  }

  // Smooth slide handler for "Cuộn khám phá"
  const scrollExploreBtn = container.querySelector("#btn-scroll-explore");
  if (scrollExploreBtn) {
    scrollExploreBtn.addEventListener("click", (e) => {
      e.preventDefault();
      // Visual feedback: subtle downward translate pulse
      scrollExploreBtn.style.transform = "translateY(10px) scale(0.96)";
      scrollExploreBtn.style.opacity = "0.7";
      setTimeout(() => {
        scrollExploreBtn.style.transform = "";
        scrollExploreBtn.style.opacity = "";
      }, 350);

      const targetEl = document.getElementById("meaning");
      cinematicGlideTo(targetEl, 950, 70);
    });
  }

  // Apply smooth slide to all anchor links inside the Hero section
  const heroAnchorLinks = container.querySelectorAll(
    '.hero-anchor-pill, a[href^="#"]',
  );
  heroAnchorLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (href && href.startsWith("#") && href.length > 1) {
        const targetId = href.substring(1);
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          e.preventDefault();
          cinematicGlideTo(targetEl, 950, 70);
          if (history.pushState) {
            history.pushState(null, null, href);
          }
        }
      }
    });
  });
}
