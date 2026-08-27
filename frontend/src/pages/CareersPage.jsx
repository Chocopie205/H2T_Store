import React from 'react';
import { useShop } from '../context/ShopContext';
import { Briefcase, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function CareersPage() {
  const { showToast, language } = useShop();

  const jobs = [
    { title: 'SENIOR FASHION DESIGNER', dept: 'DESIGN TEAM', location: 'HÀ NỘI / HỒ CHÍ MINH', type: 'FULL-TIME' },
    { title: 'EDITORIAL CONTENT CREATOR', dept: 'MARKETING', location: 'HÀ NỘI', type: 'FULL-TIME' },
    { title: 'STORE LUXURY STYLIST', dept: 'RETAIL STORE', location: 'HỒ CHÍ MINH', type: 'FULL-TIME' },
    { title: 'E-COMMERCE OPERATIONS MANAGER', dept: 'DIGITAL', location: 'HÀ NỘI', type: 'FULL-TIME' }
  ];

  return (
    <div className="bg-[#F8F8F6] text-h2t-dark min-h-screen font-sans">
      <div className="bg-[#111111] text-white py-20 px-4 text-center">
        <span className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-neutral-400 block mb-2">
          JOIN H2T TEAM
        </span>
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-normal leading-[1.4] py-1">
          {language === 'vi' ? 'CƠ HỘI NGHỀ NGHIỆP' : 'CAREER OPPORTUNITIES'}
        </h1>
        <p className="text-xs text-gray-300 uppercase tracking-widest max-w-xl mx-auto mt-2">
          {language === 'vi'
            ? 'Gia nhập đội ngũ kiến tạo chuẩn mực thời trang sang trọng và hiện đại.'
            : 'Join our team shaping modern editorial luxury fashion benchmarks.'}
        </p>
      </div>

      <div className="max-w-[1000px] mx-auto px-4 py-16 space-y-12">
        <div className="space-y-4">
          <h2 className="text-xl font-black uppercase tracking-wider text-black border-b border-neutral-200 pb-3">
            {language === 'vi' ? 'VỊ TRÍ ĐANG TUYỂN DỤNG 2026' : 'OPEN POSITIONS 2026'}
          </h2>
          <div className="space-y-4">
            {jobs.map((j, i) => (
              <div key={i} className="bg-white p-6 border border-neutral-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-black transition">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-neutral-500 uppercase font-bold">{j.dept} • {j.type}</span>
                  <h3 className="text-sm font-black uppercase tracking-wider">{j.title}</h3>
                  <p className="text-xs text-neutral-500">{j.location}</p>
                </div>
                <button
                  onClick={() => showToast(language === 'vi' ? 'VUI LÒNG GỬI CV VỀ: CAREERS@H2T.COM' : 'PLEASE SEND YOUR CV TO: CAREERS@H2T.COM')}
                  className="bg-black text-white px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider hover:bg-neutral-800 transition"
                >
                  {language === 'vi' ? 'ỨNG TUYỂN NGAY' : 'APPLY NOW'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
