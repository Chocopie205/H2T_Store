import React, { useState } from "react";
import { useShop } from "../context/ShopContext";
import {
  Sparkles,
  Truck,
  RotateCcw,
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
  Clock,
  ArrowRight,
  Send,
  CheckCircle2,
  Instagram,
  Facebook,
  Youtube,
  CreditCard,
  QrCode
} from "lucide-react";

export default function Footer() {
  const { navigateTo, showToast, language } = useShop();
  const [email, setEmail] = useState("");

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    showToast(
      language === "vi"
        ? "CẢM ƠN BẠN ĐÃ ĐĂNG KÝ NHẬN THÔNG BÁO TỪ H2T ATELIER!"
        : "THANK YOU FOR SUBSCRIBING TO H2T ATELIER!"
    );
    setEmail("");
  };

  return (
    <footer className="bg-neutral-950 text-white font-sans selection:bg-white selection:text-black relative overflow-hidden border-t border-neutral-800 shadow-2xl">
      {/* Ambient background glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-96 h-96 bg-neutral-800/20 rounded-full blur-3xl pointer-events-none" />

      {/* 1. TOP SERVICE HIGHLIGHTS STRIP */}
      <div className="border-b border-neutral-800/80 bg-[#111111]/80 backdrop-blur-md relative z-10">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <div className="flex items-center gap-4 group">
              <div className="w-12 h-12 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-amber-400 group-hover:border-amber-400/50 group-hover:scale-105 transition-all duration-300 shrink-0 shadow-inner">
                <Truck size={22} />
              </div>
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-white">
                  {language === "vi" ? "Giao Hỏa Tốc Toàn Quốc" : "Nationwide Express"}
                </h4>
                <p className="text-[11px] text-neutral-400 font-medium">
                  {language === "vi" ? "Miễn phí vận chuyển từ 1.500.000₫" : "Free shipping over 1.500.000₫"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 group">
              <div className="w-12 h-12 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-amber-400 group-hover:border-amber-400/50 group-hover:scale-105 transition-all duration-300 shrink-0 shadow-inner">
                <RotateCcw size={22} />
              </div>
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-white">
                  {language === "vi" ? "Đổi Hàng 15 Ngày Tận Nhà" : "15-Day Home Exchange"}
                </h4>
                <p className="text-[11px] text-neutral-400 font-medium">
                  {language === "vi" ? "Shipper đổi tận cửa miễn phí" : "Free doorstep courier swap"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 group">
              <div className="w-12 h-12 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-amber-400 group-hover:border-amber-400/50 group-hover:scale-105 transition-all duration-300 shrink-0 shadow-inner">
                <ShieldCheck size={22} />
              </div>
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-white">
                  {language === "vi" ? "100% Sợi Supima Organic" : "Certified Eco Materials"}
                </h4>
                <p className="text-[11px] text-neutral-400 font-medium">
                  {language === "vi" ? "Chất liệu cao cấp & cắt gấu miễn phí" : "Tailored fit & free alterations"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 group">
              <div className="w-12 h-12 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-amber-400 group-hover:border-amber-400/50 group-hover:scale-105 transition-all duration-300 shrink-0 shadow-inner">
                <Phone size={22} />
              </div>
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-white">
                  {language === "vi" ? "Hotline VIP 24/7" : "VIP Concierge Hotline"}
                </h4>
                <p className="text-[11px] text-amber-400 font-mono font-bold">
                  1900 633 826 ({language === "vi" ? "Miễn cước" : "Toll-Free"})
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* 2. MAIN FOOTER CONTENT GRID */}
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 pt-16 pb-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12 pb-16 border-b border-neutral-800">
          
          {/* Column 1: Brand Identity & Vision (4 Cols) */}
          <div className="lg:col-span-4 space-y-6">
            <button
              onClick={() => navigateTo("home")}
              className="text-left group flex items-center gap-2"
            >
              <span className="text-2xl sm:text-3xl font-black tracking-tighter uppercase text-white group-hover:text-amber-400 transition-colors duration-300">
                H2T FASHION
              </span>
              <span className="w-2 h-2 rounded-full bg-amber-400" />
            </button>

            <p className="text-xs text-neutral-400 font-medium leading-relaxed max-w-sm">
              {language === "vi"
                ? "Định hình phong cách thời trang đương đại với tinh thần Minimal Luxury. Tôn vinh vẻ đẹp chuẩn mực trong từng đường kim mũi chỉ và kỹ thuật may đo đỉnh cao."
                : "Pioneering contemporary minimal luxury through master tailored construction, certified organic natural textiles, and timeless modern grace."}
            </p>

            {/* Flagship Showroom Quick Info */}
            <div className="bg-neutral-900/80 p-4 rounded-2xl border border-neutral-800 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-neutral-300 font-bold">
                <MapPin size={14} className="text-amber-400 shrink-0" />
                <span>51 Chùa Bộc, Đống Đa, Hà Nội</span>
              </div>
              <div className="flex items-center gap-2 text-neutral-400">
                <Clock size={14} className="text-amber-400 shrink-0" />
                <span>08:30 — 22:00 (Tất cả các ngày trong tuần)</span>
              </div>
            </div>

            {/* Social Icons */}
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:border-amber-400/50 hover:bg-neutral-800 flex items-center justify-center transition"
                title="Facebook"
              >
                <Facebook size={16} />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:border-amber-400/50 hover:bg-neutral-800 flex items-center justify-center transition"
                title="Instagram"
              >
                <Instagram size={16} />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:border-amber-400/50 hover:bg-neutral-800 flex items-center justify-center transition"
                title="YouTube"
              >
                <Youtube size={16} />
              </a>
            </div>
          </div>

          {/* Column 2: BỘ SƯU TẬP (2 Cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-[0.25em] text-white flex items-center gap-1.5">
              <span>{language === "vi" ? "BỘ SƯU TẬP" : "COLLECTIONS"}</span>
            </h4>
            <ul className="space-y-2.5 text-xs font-medium text-neutral-400">
              <li>
                <button
                  onClick={() => navigateTo("catalog", "all")}
                  className="hover:text-white transition flex items-center gap-1 hover:translate-x-1 duration-200"
                >
                  {language === "vi" ? "Hàng Mới Về 2026" : "New Arrivals 2026"}
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo("catalog", "men")}
                  className="hover:text-white transition flex items-center gap-1 hover:translate-x-1 duration-200"
                >
                  {language === "vi" ? "Thời Trang Nam" : "Men's Tailoring"}
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo("catalog", "women")}
                  className="hover:text-white transition flex items-center gap-1 hover:translate-x-1 duration-200"
                >
                  {language === "vi" ? "Thời Trang Nữ" : "Women's Collection"}
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo("catalog", "shirts")}
                  className="hover:text-white transition flex items-center gap-1 hover:translate-x-1 duration-200"
                >
                  {language === "vi" ? "Sơ Mi & Blazer" : "Shirts & Blazers"}
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo("catalog", "pants")}
                  className="hover:text-white transition flex items-center gap-1 hover:translate-x-1 duration-200"
                >
                  {language === "vi" ? "Quần Âu & Jeans" : "Trousers & Denim"}
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo("catalog", "sale")}
                  className="text-red-400 hover:text-red-300 font-bold transition flex items-center gap-1 hover:translate-x-1 duration-200"
                >
                  {language === "vi" ? "Khuyến Mãi SALE 🔥" : "Private Sale 🔥"}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: VỀ THƯƠNG HIỆU (2 Cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-[0.25em] text-white">
              {language === "vi" ? "VỀ H2T" : "ABOUT H2T"}
            </h4>
            <ul className="space-y-2.5 text-xs font-medium text-neutral-400">
              <li>
                <button
                  onClick={() => navigateTo("our-story")}
                  className="hover:text-white transition flex items-center gap-1 hover:translate-x-1 duration-200"
                >
                  {language === "vi" ? "Câu Chuyện Thương Hiệu" : "Our Heritage"}
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo("editorial-2026")}
                  className="hover:text-white transition flex items-center gap-1 hover:translate-x-1 duration-200"
                >
                  {language === "vi" ? "Lookbook Editorial 2026" : "Lookbook 2026"}
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo("sustainability")}
                  className="hover:text-white transition flex items-center gap-1 hover:translate-x-1 duration-200"
                >
                  {language === "vi" ? "Phát Triển Bền Vững" : "Sustainability"}
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo("careers")}
                  className="hover:text-white transition flex items-center gap-1 hover:translate-x-1 duration-200"
                >
                  {language === "vi" ? "Cơ Hội Nghề Nghiệp" : "Careers"}
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo("contact-us")}
                  className="hover:text-white transition flex items-center gap-1 hover:translate-x-1 duration-200"
                >
                  {language === "vi" ? "Hệ Thống 8 Showroom" : "Flagship Stores"}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: DỊCH VỤ KHÁCH HÀNG (2 Cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-[0.25em] text-white">
              {language === "vi" ? "DỊCH VỤ VIP" : "CLIENT CARE"}
            </h4>
            <ul className="space-y-2.5 text-xs font-medium text-neutral-400">
              <li>
                <button
                  onClick={() => navigateTo("shipping-delivery")}
                  className="hover:text-white transition flex items-center gap-1 hover:translate-x-1 duration-200"
                >
                  {language === "vi" ? "Vận Chuyển & Giao Nhận" : "Shipping & Delivery"}
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo("returns-exchanges")}
                  className="hover:text-white transition flex items-center gap-1 hover:translate-x-1 duration-200"
                >
                  {language === "vi" ? "Đổi Trả 15 Ngày" : "Returns & Exchanges"}
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo("size-guide")}
                  className="hover:text-white transition flex items-center gap-1 hover:translate-x-1 duration-200"
                >
                  {language === "vi" ? "Bảng Size Chuẩn May Đo" : "Bespoke Size Guide"}
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo("contact-us")}
                  className="hover:text-white transition flex items-center gap-1 hover:translate-x-1 duration-200"
                >
                  {language === "vi" ? "Đặt Lịch Thử Đồ VIP" : "Private Fitting"}
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo("profile")}
                  className="hover:text-white transition flex items-center gap-1 hover:translate-x-1 duration-200"
                >
                  {language === "vi" ? "Thẻ Thành Viên H2T" : "Digital Club Pass"}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 5: VIP NEWSLETTER MINI BOX (2 Cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-[0.25em] text-white">
              {language === "vi" ? "BẢN TIN VIP" : "VIP NEWSLETTER"}
            </h4>
            <p className="text-[11px] text-neutral-400 leading-relaxed">
              {language === "vi"
                ? "Đăng ký nhận thông báo về các bộ sưu tập giới hạn và ưu đãi riêng tư."
                : "Subscribe for private drop alerts and exclusive concierge invitations."}
            </p>

            <form onSubmit={handleSubscribe} className="space-y-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@domain.com"
                className="w-full bg-neutral-900 border border-neutral-700 focus:border-amber-400 p-2.5 rounded-xl text-xs text-white placeholder-neutral-500 outline-none transition"
              />
              <button
                type="submit"
                className="w-full bg-white hover:bg-amber-400 text-black py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition duration-200 shadow-md flex items-center justify-center gap-1.5"
              >
                <span>{language === "vi" ? "ĐĂNG KÝ" : "SUBSCRIBE"}</span>
                <Send size={12} />
              </button>
            </form>
          </div>

        </div>

        {/* 3. PAYMENT BADGES & BOTTOM COPYRIGHT STRIP */}
        <div className="pt-8 flex flex-col md:flex-row justify-between items-center text-[11px] text-neutral-500 font-semibold tracking-wider space-y-4 md:space-y-0">
          
          <div className="flex items-center gap-2">
            <span>© 2026 H2T FASHION ATELIER. ALL RIGHTS RESERVED.</span>
          </div>

          {/* Payment Method Badges */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-2.5 py-1 rounded-md bg-neutral-900 border border-neutral-800 text-[10px] font-mono text-neutral-300">
              VietQR
            </span>
            <span className="px-2.5 py-1 rounded-md bg-neutral-900 border border-neutral-800 text-[10px] font-mono text-neutral-300">
              Visa / Master
            </span>
            <span className="px-2.5 py-1 rounded-md bg-neutral-900 border border-neutral-800 text-[10px] font-mono text-neutral-300">
              COD Thử Đồ
            </span>
            <span className="px-2.5 py-1 rounded-md bg-neutral-900 border border-neutral-800 text-[10px] font-mono text-emerald-400">
              SSL 256-bit
            </span>
          </div>

          <div className="flex space-x-6 text-[10px] uppercase font-bold text-neutral-400">
            <button
              onClick={() => navigateTo("returns-exchanges")}
              className="hover:text-white transition"
            >
              {language === "vi" ? "Chính Sách Bảo Mật" : "Privacy Policy"}
            </button>
            <button
              onClick={() => navigateTo("returns-exchanges")}
              className="hover:text-white transition"
            >
              {language === "vi" ? "Điều Khoản Dịch Vụ" : "Terms of Service"}
            </button>
          </div>

        </div>

      </div>
    </footer>
  );
}
