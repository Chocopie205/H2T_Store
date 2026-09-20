import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import {
  Briefcase,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Award,
  Heart,
  Users,
  Send,
  X,
  MapPin,
  Clock,
  DollarSign,
  Coffee
} from 'lucide-react';

export default function CareersPage() {
  const { showToast, language } = useShop();

  const [selectedDept, setSelectedDept] = useState('ALL'); // 'ALL' | 'DESIGN' | 'MARKETING' | 'RETAIL' | 'TECH'
  const [applyingJob, setApplyingJob] = useState(null);
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [applicantPhone, setApplicantPhone] = useState('');

  const perks = [
    {
      icon: <Award size={24} className="text-amber-700" />,
      title: language === 'vi' ? 'Trang Phục 20 Triệu/Năm' : '20M/yr Wardrobe Allowance',
      desc: language === 'vi' ? 'Voucher mua sắm thời trang H2T cao cấp hàng năm cho mọi nhân viên.' : 'Generous annual H2T wardrobe allowance for all team members.'
    },
    {
      icon: <Heart size={24} className="text-amber-700" />,
      title: language === 'vi' ? 'Bảo Hiểm Sức Khỏe VIP' : 'Premium Health Coverage',
      desc: language === 'vi' ? 'Gói bảo hiểm chăm sóc sức khỏe toàn diện tại các bệnh viện quốc tế hàng đầu.' : 'Comprehensive premium healthcare coverage at top medical facilities.'
    },
    {
      icon: <Users size={24} className="text-amber-700" />,
      title: language === 'vi' ? 'Đào Tạo Cùng Chuyên Gia' : 'Masterclass Mentorship',
      desc: language === 'vi' ? 'Học hỏi trực tiếp từ các giám đốc sáng tạo và stylist thời trang quốc tế.' : 'Direct mentorship from industry-leading creative directors and stylists.'
    },
    {
      icon: <Coffee size={24} className="text-amber-700" />,
      title: language === 'vi' ? 'Không Gian Studio Sáng Tạo' : 'Creative Studio Space',
      desc: language === 'vi' ? 'Văn phòng hiện đại chuẩn concept showroom với quầy bar cà phê specialty.' : 'Modern aesthetic showroom studio with specialty coffee bar & lounge.'
    }
  ];

  const jobs = [
    {
      id: 1,
      title: 'SENIOR FASHION DESIGNER',
      dept: 'DESIGN',
      deptName: language === 'vi' ? 'Thiết Kế Thời Trang' : 'Fashion Design',
      location: language === 'vi' ? 'Hà Nội (Trụ sở chính)' : 'Hanoi (HQ Atelier)',
      type: 'FULL-TIME',
      salary: language === 'vi' ? '25 - 40 Triệu / Tháng' : '25 - 40M VND / Month',
      desc: language === 'vi'
        ? 'Phụ trách nghiên cứu xu hướng, phác thảo và phát triển các bộ sưu tập Seasonal Lookbook & Signature Drops.'
        : 'Lead trend research, conceptual sketching, and seasonal high-fashion capsule development.'
    },
    {
      id: 2,
      title: 'EDITORIAL CONTENT CREATOR',
      dept: 'MARKETING',
      deptName: language === 'vi' ? 'Marketing & Truyền Thông' : 'Marketing & Media',
      location: 'Hà Nội',
      type: 'FULL-TIME',
      salary: language === 'vi' ? '18 - 28 Triệu / Tháng' : '18 - 28M VND / Month',
      desc: language === 'vi'
        ? 'Sáng tạo visual content, video TikTok/Reels phong cách Quiet Luxury và điều phối các buổi photoshoot lookbook.'
        : 'Produce quiet-luxury visual content, editorial campaigns, and coordinate seasonal runway shoots.'
    },
    {
      id: 3,
      title: 'LUXURY STORE STYLIST / VIP CONCIERGE',
      dept: 'RETAIL',
      deptName: language === 'vi' ? 'Bán Lẻ & Showroom' : 'Retail Boutiques',
      location: 'Hồ Chí Minh (Quận 1)',
      type: 'FULL-TIME',
      salary: language === 'vi' ? '15 - 25 Triệu + Thưởng DS' : '15 - 25M VND + Commission',
      desc: language === 'vi'
        ? 'Tư vấn phong cách cá nhân 1:1, chăm sóc khách hàng VIP và điều phối trải nghiệm phòng thử đồ cao cấp.'
        : 'Provide 1-on-1 bespoke style consultations, VIP clienteling, and private fitting room experiences.'
    },
    {
      id: 4,
      title: 'E-COMMERCE GROWTH MANAGER',
      dept: 'TECH',
      deptName: language === 'vi' ? 'Kỹ Thuật Số & E-Commerce' : 'Digital & E-Commerce',
      location: 'Hà Nội / Remote',
      type: 'FULL-TIME',
      salary: language === 'vi' ? '30 - 45 Triệu / Tháng' : '30 - 45M VND / Month',
      desc: language === 'vi'
        ? 'Tối ưu hóa trải nghiệm mua sắm trực tuyến, vận hành nền tảng Web App và các chiến dịch số toàn quốc.'
        : 'Scale digital omni-channel growth, customer lifetime value, and seamless checkout operations.'
    }
  ];

  const filteredJobs = selectedDept === 'ALL'
    ? jobs
    : jobs.filter((j) => j.dept === selectedDept);

  const handleApplySubmit = (e) => {
    e.preventDefault();
    showToast(
      language === 'vi'
        ? `ĐÃ NHẬN HỒ SƠ ỨNG TUYỂN VỊ TRÍ ${applyingJob?.title}. H2T HR SẼ LIÊN HỆ TRONG 24H!`
        : `APPLICATION RECEIVED FOR ${applyingJob?.title}. HR WILL CONTACT YOU SHORTLY!`
    );
    setApplyingJob(null);
    setApplicantName('');
    setApplicantEmail('');
    setApplicantPhone('');
  };

  return (
    <div className="bg-[#F8F9FB] text-neutral-900 min-h-screen font-sans selection:bg-black selection:text-white pb-24">
      
      {/* 1. HERO HEADER - LIGHT LUXURY */}
      <div className="relative bg-gradient-to-b from-[#FFFDF9] via-[#FAF6F0] to-[#F4EFE6] text-neutral-900 pt-16 pb-28 px-4 md:px-8 border-b border-amber-200/60 overflow-hidden shadow-xs">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-orange-100/50 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-[1240px] mx-auto text-center relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-100/90 text-amber-950 border border-amber-300/80 px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-[0.25em] shadow-2xs">
            <Sparkles size={13} className="text-amber-600" />
            <span>CAREERS AT H2T FASHION • JOIN OUR ATELIER</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-neutral-950 leading-tight">
            {language === 'vi' ? 'CƠ HỘI NGHỀ NGHIỆP TẠI H2T' : 'CAREER OPPORTUNITIES AT H2T'}
          </h1>

          <p className="text-xs sm:text-sm text-neutral-600 max-w-2xl mx-auto leading-relaxed font-medium">
            {language === 'vi'
              ? 'Gia nhập đội ngũ kiến tạo chuẩn mực thời trang cao cấp đương đại. Nơi tài năng và đam mê của bạn được thăng hoa trong môi trường sáng tạo chuyên nghiệp.'
              : 'Join a world-class team shaping modern minimalist luxury fashion. Cultivate your creative mastery in an inspiring atelier culture.'}
          </p>
        </div>
      </div>

      {/* 2. 4 PERKS & CULTURE CARDS */}
      <div className="max-w-[1240px] mx-auto px-4 md:px-8 -mt-14 relative z-20 mb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {perks.map((p, i) => (
            <div
              key={i}
              className="bg-white p-6 rounded-3xl border border-neutral-200/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 space-y-3"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center">
                {p.icon}
              </div>
              <h3 className="text-sm font-black uppercase tracking-wide text-neutral-950">
                {p.title}
              </h3>
              <p className="text-xs text-neutral-600 leading-relaxed font-normal">
                {p.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 3. OPEN POSITIONS & FILTER */}
      <div className="max-w-[1240px] mx-auto px-4 md:px-8 space-y-8">
        
        {/* Header & Dept Filters */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-neutral-200 pb-4">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400 block">
              OPENINGS 2026
            </span>
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-neutral-950">
              {language === 'vi' ? 'VỊ TRÍ ĐANG TUYỂN DỤNG' : 'CURRENT OPEN POSITIONS'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-neutral-200/80 p-1.5 rounded-2xl">
            <button
              onClick={() => setSelectedDept('ALL')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition ${
                selectedDept === 'ALL' ? 'bg-black text-white shadow-md' : 'text-neutral-700 hover:text-black'
              }`}
            >
              {language === 'vi' ? 'Tất Cả' : 'All'} ({jobs.length})
            </button>
            <button
              onClick={() => setSelectedDept('DESIGN')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition ${
                selectedDept === 'DESIGN' ? 'bg-black text-white shadow-md' : 'text-neutral-700 hover:text-black'
              }`}
            >
              Design
            </button>
            <button
              onClick={() => setSelectedDept('MARKETING')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition ${
                selectedDept === 'MARKETING' ? 'bg-black text-white shadow-md' : 'text-neutral-700 hover:text-black'
              }`}
            >
              Marketing
            </button>
            <button
              onClick={() => setSelectedDept('RETAIL')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition ${
                selectedDept === 'RETAIL' ? 'bg-black text-white shadow-md' : 'text-neutral-700 hover:text-black'
              }`}
            >
              Retail
            </button>
            <button
              onClick={() => setSelectedDept('TECH')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition ${
                selectedDept === 'TECH' ? 'bg-black text-white shadow-md' : 'text-neutral-700 hover:text-black'
              }`}
            >
              Digital / Tech
            </button>
          </div>
        </div>

        {/* Job Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredJobs.map((job) => (
            <div
              key={job.id}
              className="bg-white p-7 rounded-3xl border border-neutral-200/80 shadow-sm hover:shadow-xl hover:border-amber-400 transition-all duration-300 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-black uppercase tracking-widest bg-amber-100 text-amber-900 px-3 py-1 rounded-full">
                    {job.deptName}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-neutral-500 bg-neutral-100 px-2.5 py-1 rounded-full">
                    {job.type}
                  </span>
                </div>

                <h3 className="text-base font-black uppercase tracking-wide text-neutral-950">
                  {job.title}
                </h3>

                <p className="text-xs text-neutral-600 leading-relaxed font-normal">
                  {job.desc}
                </p>
              </div>

              <div className="pt-4 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-neutral-400 font-bold uppercase block">{job.location}</span>
                  <span className="text-xs font-black text-amber-700 font-mono">{job.salary}</span>
                </div>

                <button
                  onClick={() => setApplyingJob(job)}
                  className="bg-black hover:bg-neutral-800 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition shadow-sm hover:scale-105"
                >
                  {language === 'vi' ? 'ỨNG TUYỂN' : 'APPLY'}
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* 4. APPLY MODAL DIALOG */}
      {applyingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl border border-neutral-200 space-y-6 relative">
            <button
              onClick={() => setApplyingJob(null)}
              className="absolute top-5 right-5 p-1.5 text-neutral-400 hover:text-black rounded-full hover:bg-neutral-100 transition"
            >
              <X size={18} />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-700">
                APPLICATION FORM
              </span>
              <h3 className="text-lg font-black uppercase tracking-tight text-neutral-950">
                {applyingJob.title}
              </h3>
              <p className="text-xs text-neutral-500">
                {language === 'vi' ? 'Điền thông tin và đính kèm liên kết CV của bạn' : 'Submit your candidate information'}
              </p>
            </div>

            <form onSubmit={handleApplySubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1">
                  {language === 'vi' ? 'HỌ VÀ TÊN *' : 'FULL NAME *'}
                </label>
                <input
                  type="text"
                  required
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3 rounded-xl text-xs font-bold uppercase transition outline-none"
                  placeholder={language === 'vi' ? 'Nguyễn Văn A' : 'John Doe'}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1">
                    {language === 'vi' ? 'EMAIL *' : 'EMAIL *'}
                  </label>
                  <input
                    type="email"
                    required
                    value={applicantEmail}
                    onChange={(e) => setApplicantEmail(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3 rounded-xl text-xs font-medium transition outline-none"
                    placeholder="email@domain.com"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1">
                    {language === 'vi' ? 'SỐ ĐIỆN THOẠI *' : 'PHONE *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={applicantPhone}
                    onChange={(e) => setApplicantPhone(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3 rounded-xl text-xs font-mono font-bold transition outline-none"
                    placeholder="+84 988..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1">
                  {language === 'vi' ? 'LINK CV / PORTFOLIO (DRIVE, LINKEDIN, BEHANCE) *' : 'CV / PORTFOLIO LINK *'}
                </label>
                <input
                  type="url"
                  required
                  className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3 rounded-xl text-xs font-mono transition outline-none"
                  placeholder="https://drive.google.com/..."
                />
              </div>

              <button
                type="submit"
                className="w-full bg-black hover:bg-neutral-800 text-white py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition shadow-md flex items-center justify-center gap-2 hover:scale-[1.01]"
              >
                <span>{language === 'vi' ? 'GỬI HỒ SƠ ỨNG TUYỂN' : 'SUBMIT APPLICATION'}</span>
                <Send size={14} />
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
