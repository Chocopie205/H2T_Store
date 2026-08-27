import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';

export default function SizeGuidePage() {
  const { language } = useShop();
  const [activeCategory, setActiveCategory] = useState('SHIRTS');

  return (
    <div className="bg-[#F8F8F6] text-h2t-dark min-h-screen font-sans">
      <div className="bg-[#111111] text-white py-20 px-4 text-center">
        <span className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-neutral-400 block mb-2">
          EDITORIAL FIT
        </span>
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-normal leading-[1.4] py-1">
          {language === 'vi' ? 'BẢNG SIZE CHUẨN MAY ĐO' : 'TAILORED SIZE GUIDE'}
        </h1>
        <p className="text-xs text-gray-300 uppercase tracking-widest max-w-xl mx-auto mt-2">
          {language === 'vi'
            ? 'Hướng dẫn chọn size chi tiết giúp bạn có phom dáng hoàn hảo nhất.'
            : 'Detailed sizing measurement guide to find your flawless luxury fit.'}
        </p>
      </div>

      <div className="max-w-[1000px] mx-auto px-4 py-16 space-y-8">
        <div className="flex justify-center space-x-4 border-b border-neutral-200 pb-4">
          <button
            onClick={() => setActiveCategory('SHIRTS')}
            className={`px-6 py-2.5 text-xs font-black uppercase tracking-widest transition ${
              activeCategory === 'SHIRTS' ? 'bg-[#111111] text-white' : 'bg-white text-neutral-500 hover:text-black'
            }`}
          >
            {language === 'vi' ? 'ÁO SƠ MI & BLAZER' : 'SHIRTS & BLAZERS'}
          </button>
          <button
            onClick={() => setActiveCategory('PANTS')}
            className={`px-6 py-2.5 text-xs font-black uppercase tracking-widest transition ${
              activeCategory === 'PANTS' ? 'bg-[#111111] text-white' : 'bg-white text-neutral-500 hover:text-black'
            }`}
          >
            {language === 'vi' ? 'QUẦN TÂY & JEANS' : 'TROUSERS & DENIM'}
          </button>
        </div>

        <div className="bg-white border border-neutral-200 overflow-x-auto shadow-sm">
          <table className="w-full text-left text-xs uppercase tracking-wider">
            <thead className="bg-[#111111] text-white">
              <tr>
                <th className="p-4 font-black">{language === 'vi' ? 'SIZE' : 'SIZE'}</th>
                <th className="p-4 font-black">{language === 'vi' ? 'CHIỀU CAO (CM)' : 'HEIGHT (CM)'}</th>
                <th className="p-4 font-black">{language === 'vi' ? 'CÂN NẶNG (KG)' : 'WEIGHT (KG)'}</th>
                <th className="p-4 font-black">{language === 'vi' ? 'VÒNG NGỰC / VÒNG EO (CM)' : 'CHEST / WAIST (CM)'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 font-medium text-neutral-700">
              {activeCategory === 'SHIRTS' ? (
                <>
                  <tr><td className="p-4 font-bold text-black">S</td><td className="p-4">160 - 167</td><td className="p-4">50 - 58</td><td className="p-4">86 - 90</td></tr>
                  <tr><td className="p-4 font-bold text-black">M</td><td className="p-4">168 - 174</td><td className="p-4">59 - 68</td><td className="p-4">91 - 96</td></tr>
                  <tr><td className="p-4 font-bold text-black">L</td><td className="p-4">175 - 180</td><td className="p-4">69 - 78</td><td className="p-4">97 - 102</td></tr>
                  <tr><td className="p-4 font-bold text-black">XL</td><td className="p-4">181 - 188</td><td className="p-4">79 - 88</td><td className="p-4">103 - 110</td></tr>
                </>
              ) : (
                <>
                  <tr><td className="p-4 font-bold text-black">29 / S</td><td className="p-4">160 - 167</td><td className="p-4">50 - 58</td><td className="p-4">{language === 'vi' ? 'Eo: 74 - 77' : 'Waist: 74 - 77'}</td></tr>
                  <tr><td className="p-4 font-bold text-black">30 / M</td><td className="p-4">168 - 173</td><td className="p-4">59 - 66</td><td className="p-4">{language === 'vi' ? 'Eo: 78 - 81' : 'Waist: 78 - 81'}</td></tr>
                  <tr><td className="p-4 font-bold text-black">31 / L</td><td className="p-4">174 - 179</td><td className="p-4">67 - 74</td><td className="p-4">{language === 'vi' ? 'Eo: 82 - 85' : 'Waist: 82 - 85'}</td></tr>
                  <tr><td className="p-4 font-bold text-black">32 / XL</td><td className="p-4">180 - 186</td><td className="p-4">75 - 84</td><td className="p-4">{language === 'vi' ? 'Eo: 86 - 90' : 'Waist: 86 - 90'}</td></tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
