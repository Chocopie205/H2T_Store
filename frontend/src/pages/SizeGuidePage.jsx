import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import {
  Sparkles,
  Ruler,
  Calculator,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  UserCheck,
  Phone
} from 'lucide-react';

export default function SizeGuidePage() {
  const { navigateTo, language } = useShop();

  const [activeCategory, setActiveCategory] = useState('SHIRTS'); // 'SHIRTS' | 'TSHIRTS' | 'PANTS' | 'JEANS'
  const [unit, setUnit] = useState('cm'); // 'cm' | 'inch'

  // Interactive Size Calculator State
  const [calcHeight, setCalcHeight] = useState(172);
  const [calcWeight, setCalcWeight] = useState(65);
  const [fitPreference, setFitPreference] = useState('regular'); // 'slim' | 'regular' | 'relaxed'

  // Calculate recommended size
  const calculateSize = () => {
    let baseScore = calcWeight + (calcHeight - 160) * 0.4;
    let rec = 'M';
    if (baseScore < 60) rec = 'S';
    else if (baseScore < 72) rec = 'M';
    else if (baseScore < 84) rec = 'L';
    else rec = 'XL';

    if (fitPreference === 'relaxed' && rec === 'S') rec = 'M';
    if (fitPreference === 'relaxed' && rec === 'M') rec = 'L';
    if (fitPreference === 'relaxed' && rec === 'L') rec = 'XL';

    return rec;
  };

  const recommendedSize = calculateSize();

  const measurementTips = [
    {
      part: language === 'vi' ? '1. VÒNG NGỰC (CHEST)' : '1. CHEST',
      guide: language === 'vi'
        ? 'Dùng thước dây vòng qua điểm cao nhất của ngực, giữ thước dây ngang bằng và thở đều tự nhiên.'
        : 'Wrap the measuring tape around the fullest part of your chest, keeping it parallel to the floor.'
    },
    {
      part: language === 'vi' ? '2. RỘNG VAI (SHOULDER)' : '2. SHOULDER WIDTH',
      guide: language === 'vi'
        ? 'Đo từ mút xương vai bên trái ngang qua phía sau gáy tới mút xương vai bên phải.'
        : 'Measure from the tip of the left shoulder bone across the back of the neck to the right shoulder bone.'
    },
    {
      part: language === 'vi' ? '3. VÒNG EO (WAIST)' : '3. WAIST',
      guide: language === 'vi'
        ? 'Vòng qua điểm hẹp nhất của eo (thường phía trên rốn khoảng 2-3cm).'
        : 'Measure around the natural narrowest point of your waistline above the navel.'
    },
    {
      part: language === 'vi' ? '4. CHIỀU DÀI QUẦN (INSEAM)' : '4. INSEAM LENGTH',
      guide: language === 'vi'
        ? 'Đo từ đũng quần thẳng xuống mép gấu quần hoặc mắt cá chân.'
        : 'Measure straight down from the inner crotch seam to the desired hemline.'
    }
  ];

  return (
    <div className="bg-[#F8F9FB] text-neutral-900 min-h-screen font-sans selection:bg-black selection:text-white pb-24">
      
      {/* 1. HERO HEADER - LIGHT LUXURY */}
      <div className="relative bg-gradient-to-b from-[#FFFDF9] via-[#FAF6F0] to-[#F4EFE6] text-neutral-900 pt-16 pb-28 px-4 md:px-8 border-b border-amber-200/60 overflow-hidden shadow-xs">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-orange-100/50 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-[1240px] mx-auto text-center relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-100/90 text-amber-950 border border-amber-300/80 px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-[0.25em] shadow-2xs">
            <Sparkles size={13} className="text-amber-600" />
            <span>BESPOKE ACCURACY • EDITORIAL FIT</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-neutral-950 leading-tight">
            {language === 'vi' ? 'BẢNG SIZE & CÔNG CỤ TÍNH SIZE THÔNG MINH' : 'SIZE GUIDE & SMART FIT CALCULATOR'}
          </h1>

          <p className="text-xs sm:text-sm text-neutral-600 max-w-2xl mx-auto leading-relaxed font-medium">
            {language === 'vi'
              ? 'Tất cả trang phục H2T đều được may đo theo chuẩn phom dáng người Việt Nam. Hãy sử dụng công cụ tính size dưới đây để tìm kích cỡ hoàn hảo nhất cho bạn.'
              : 'Engineered for impeccable proportions. Utilize our interactive smart fit tool to find your exact tailored silhouette.'}
          </p>
        </div>
      </div>

      {/* 2. INTERACTIVE SMART FIT CALCULATOR (FLOATING CARD) */}
      <div className="max-w-[1240px] mx-auto px-4 md:px-8 -mt-14 relative z-20 mb-16">
        <div className="bg-white p-7 sm:p-10 rounded-3xl border border-neutral-200/80 shadow-xl space-y-8">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-neutral-100 pb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shadow-xs">
                <Calculator size={20} />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-neutral-950">
                  {language === 'vi' ? 'CÔNG CỤ GỢI Ý SIZE CHUẨN XÁC' : 'SMART FIT CALCULATOR'}
                </h2>
                <p className="text-xs text-neutral-500 font-medium">
                  {language === 'vi' ? 'Kéo chọn chiều cao và cân nặng của bạn' : 'Adjust height and weight sliders'}
                </p>
              </div>
            </div>

            {/* Fit Preference Pills */}
            <div className="flex items-center gap-1.5 bg-neutral-100 p-1 rounded-xl text-xs font-bold">
              <button
                onClick={() => setFitPreference('slim')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  fitPreference === 'slim' ? 'bg-black text-white shadow-xs' : 'text-neutral-600 hover:text-black'
                }`}
              >
                {language === 'vi' ? 'Ôm nhẹ (Slim)' : 'Slim Fit'}
              </button>
              <button
                onClick={() => setFitPreference('regular')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  fitPreference === 'regular' ? 'bg-black text-white shadow-xs' : 'text-neutral-600 hover:text-black'
                }`}
              >
                {language === 'vi' ? 'Vừa vặn (Regular)' : 'Regular Fit'}
              </button>
              <button
                onClick={() => setFitPreference('relaxed')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  fitPreference === 'relaxed' ? 'bg-black text-white shadow-xs' : 'text-neutral-600 hover:text-black'
                }`}
              >
                {language === 'vi' ? 'Rộng rãi (Relaxed)' : 'Relaxed Fit'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Sliders Area (8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              {/* Height Slider */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-neutral-600 uppercase tracking-wider">
                    {language === 'vi' ? 'CHIỀU CAO CỦA BẠN' : 'YOUR HEIGHT'}
                  </span>
                  <span className="font-mono text-base font-black text-neutral-950 bg-neutral-100 px-3 py-1 rounded-lg">
                    {calcHeight} cm
                  </span>
                </div>
                <input
                  type="range"
                  min="155"
                  max="195"
                  value={calcHeight}
                  onChange={(e) => setCalcHeight(Number(e.target.value))}
                  className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-black"
                />
                <div className="flex justify-between text-[10px] text-neutral-400 font-mono">
                  <span>155 cm</span>
                  <span>175 cm</span>
                  <span>195 cm</span>
                </div>
              </div>

              {/* Weight Slider */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-neutral-600 uppercase tracking-wider">
                    {language === 'vi' ? 'CÂN NẶNG CỦA BẠN' : 'YOUR WEIGHT'}
                  </span>
                  <span className="font-mono text-base font-black text-neutral-950 bg-neutral-100 px-3 py-1 rounded-lg">
                    {calcWeight} kg
                  </span>
                </div>
                <input
                  type="range"
                  min="45"
                  max="105"
                  value={calcWeight}
                  onChange={(e) => setCalcWeight(Number(e.target.value))}
                  className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-black"
                />
                <div className="flex justify-between text-[10px] text-neutral-400 font-mono">
                  <span>45 kg</span>
                  <span>75 kg</span>
                  <span>105 kg</span>
                </div>
              </div>
            </div>

            {/* Recommendation Result Card (4 cols) */}
            <div className="lg:col-span-4 bg-gradient-to-br from-neutral-900 via-black to-neutral-900 text-white p-6 rounded-2xl shadow-lg text-center space-y-3 relative overflow-hidden">
              <span className="text-[10px] font-black uppercase tracking-[0.25em] text-amber-400 block">
                RECOMMENDED SIZE
              </span>
              <div className="text-5xl font-black font-mono tracking-tight text-white py-1">
                {recommendedSize}
              </div>
              <p className="text-xs text-neutral-300">
                {language === 'vi'
                  ? `Khuyên dùng cho ${calcHeight}cm & ${calcWeight}kg (${fitPreference.toUpperCase()})`
                  : `Ideal fit for ${calcHeight}cm & ${calcWeight}kg`}
              </p>
              <button
                onClick={() => navigateTo('catalog', 'all')}
                className="w-full bg-white hover:bg-neutral-200 text-black py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition shadow-sm"
              >
                {language === 'vi' ? 'XEM SẢN PHẨM SIZE NÀY' : 'SHOP THIS SIZE'}
              </button>
            </div>

          </div>

        </div>
      </div>

      {/* 3. DETAILED MEASUREMENT CHARTS & TABS */}
      <div className="max-w-[1240px] mx-auto px-4 md:px-8 space-y-16">
        
        {/* Category Tabs */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 bg-neutral-200/80 p-1.5 rounded-2xl">
              <button
                onClick={() => setActiveCategory('SHIRTS')}
                className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition ${
                  activeCategory === 'SHIRTS' ? 'bg-black text-white shadow-md' : 'text-neutral-700 hover:text-black'
                }`}
              >
                {language === 'vi' ? 'SƠ MI & BLAZER' : 'SHIRTS & BLAZERS'}
              </button>
              <button
                onClick={() => setActiveCategory('TSHIRTS')}
                className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition ${
                  activeCategory === 'TSHIRTS' ? 'bg-black text-white shadow-md' : 'text-neutral-700 hover:text-black'
                }`}
              >
                {language === 'vi' ? 'ÁO THUN & POLO' : 'T-SHIRTS & POLOS'}
              </button>
              <button
                onClick={() => setActiveCategory('PANTS')}
                className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition ${
                  activeCategory === 'PANTS' ? 'bg-black text-white shadow-md' : 'text-neutral-700 hover:text-black'
                }`}
              >
                {language === 'vi' ? 'QUẦN ÂU & KAKI' : 'TROUSERS & CHINOS'}
              </button>
              <button
                onClick={() => setActiveCategory('JEANS')}
                className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition ${
                  activeCategory === 'JEANS' ? 'bg-black text-white shadow-md' : 'text-neutral-700 hover:text-black'
                }`}
              >
                {language === 'vi' ? 'QUẦN JEANS DENIM' : 'DENIM JEANS'}
              </button>
            </div>

            {/* Unit Switcher */}
            <div className="flex items-center gap-2 text-xs font-bold">
              <span className="text-neutral-500">{language === 'vi' ? 'Đơn vị:' : 'Unit:'}</span>
              <button
                onClick={() => setUnit(unit === 'cm' ? 'inch' : 'cm')}
                className="bg-white border border-neutral-300 px-3 py-1 rounded-lg uppercase tracking-wider hover:border-black transition"
              >
                {unit.toUpperCase()}
              </button>
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-md overflow-x-auto">
            <table className="w-full text-left text-xs uppercase tracking-wider">
              <thead className="bg-[#181818] text-white">
                <tr>
                  <th className="p-4 sm:p-5 font-black">{language === 'vi' ? 'SIZE QUY CHUẨN' : 'SIZE'}</th>
                  <th className="p-4 sm:p-5 font-black">{language === 'vi' ? 'CHIỀU CAO (CM)' : 'HEIGHT'}</th>
                  <th className="p-4 sm:p-5 font-black">{language === 'vi' ? 'CÂN NẶNG (KG)' : 'WEIGHT'}</th>
                  <th className="p-4 sm:p-5 font-black">{language === 'vi' ? 'VÒNG NGỰC (CM)' : 'CHEST'}</th>
                  <th className="p-4 sm:p-5 font-black">{language === 'vi' ? 'RỘNG VAI (CM)' : 'SHOULDER'}</th>
                  <th className="p-4 sm:p-5 font-black">{language === 'vi' ? 'DÀI ÁO / DÀI QUẦN' : 'LENGTH'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 font-semibold text-neutral-800">
                {activeCategory === 'SHIRTS' && (
                  <>
                    <tr className="hover:bg-neutral-50 transition"><td className="p-4 sm:p-5 font-black text-black">S</td><td className="p-4 sm:p-5 font-mono">160 - 167</td><td className="p-4 sm:p-5 font-mono">50 - 58</td><td className="p-4 sm:p-5 font-mono">88 - 92</td><td className="p-4 sm:p-5 font-mono">42 - 43</td><td className="p-4 sm:p-5 font-mono">70</td></tr>
                    <tr className="hover:bg-neutral-50 transition"><td className="p-4 sm:p-5 font-black text-black">M</td><td className="p-4 sm:p-5 font-mono">168 - 174</td><td className="p-4 sm:p-5 font-mono">59 - 68</td><td className="p-4 sm:p-5 font-mono">93 - 97</td><td className="p-4 sm:p-5 font-mono">44 - 45</td><td className="p-4 sm:p-5 font-mono">72</td></tr>
                    <tr className="hover:bg-neutral-50 transition"><td className="p-4 sm:p-5 font-black text-black">L</td><td className="p-4 sm:p-5 font-mono">175 - 180</td><td className="p-4 sm:p-5 font-mono">69 - 78</td><td className="p-4 sm:p-5 font-mono">98 - 103</td><td className="p-4 sm:p-5 font-mono">46 - 47</td><td className="p-4 sm:p-5 font-mono">74</td></tr>
                    <tr className="hover:bg-neutral-50 transition"><td className="p-4 sm:p-5 font-black text-black">XL</td><td className="p-4 sm:p-5 font-mono">181 - 188</td><td className="p-4 sm:p-5 font-mono">79 - 88</td><td className="p-4 sm:p-5 font-mono">104 - 110</td><td className="p-4 sm:p-5 font-mono">48 - 49</td><td className="p-4 sm:p-5 font-mono">76</td></tr>
                  </>
                )}
                {activeCategory === 'TSHIRTS' && (
                  <>
                    <tr className="hover:bg-neutral-50 transition"><td className="p-4 sm:p-5 font-black text-black">S</td><td className="p-4 sm:p-5 font-mono">160 - 167</td><td className="p-4 sm:p-5 font-mono">50 - 58</td><td className="p-4 sm:p-5 font-mono">92 - 96</td><td className="p-4 sm:p-5 font-mono">43 - 44</td><td className="p-4 sm:p-5 font-mono">68</td></tr>
                    <tr className="hover:bg-neutral-50 transition"><td className="p-4 sm:p-5 font-black text-black">M</td><td className="p-4 sm:p-5 font-mono">168 - 174</td><td className="p-4 sm:p-5 font-mono">59 - 68</td><td className="p-4 sm:p-5 font-mono">97 - 101</td><td className="p-4 sm:p-5 font-mono">45 - 46</td><td className="p-4 sm:p-5 font-mono">70</td></tr>
                    <tr className="hover:bg-neutral-50 transition"><td className="p-4 sm:p-5 font-black text-black">L</td><td className="p-4 sm:p-5 font-mono">175 - 180</td><td className="p-4 sm:p-5 font-mono">69 - 78</td><td className="p-4 sm:p-5 font-mono">102 - 107</td><td className="p-4 sm:p-5 font-mono">47 - 48</td><td className="p-4 sm:p-5 font-mono">72</td></tr>
                    <tr className="hover:bg-neutral-50 transition"><td className="p-4 sm:p-5 font-black text-black">XL</td><td className="p-4 sm:p-5 font-mono">181 - 188</td><td className="p-4 sm:p-5 font-mono">79 - 88</td><td className="p-4 sm:p-5 font-mono">108 - 114</td><td className="p-4 sm:p-5 font-mono">49 - 50</td><td className="p-4 sm:p-5 font-mono">74</td></tr>
                  </>
                )}
                {activeCategory === 'PANTS' && (
                  <>
                    <tr className="hover:bg-neutral-50 transition"><td className="p-4 sm:p-5 font-black text-black">29 / S</td><td className="p-4 sm:p-5 font-mono">160 - 167</td><td className="p-4 sm:p-5 font-mono">50 - 58</td><td className="p-4 sm:p-5 font-mono">Eo: 74-77</td><td className="p-4 sm:p-5 font-mono">Mông: 90-93</td><td className="p-4 sm:p-5 font-mono">94</td></tr>
                    <tr className="hover:bg-neutral-50 transition"><td className="p-4 sm:p-5 font-black text-black">30 / M</td><td className="p-4 sm:p-5 font-mono">168 - 173</td><td className="p-4 sm:p-5 font-mono">59 - 66</td><td className="p-4 sm:p-5 font-mono">Eo: 78-81</td><td className="p-4 sm:p-5 font-mono">Mông: 94-97</td><td className="p-4 sm:p-5 font-mono">96</td></tr>
                    <tr className="hover:bg-neutral-50 transition"><td className="p-4 sm:p-5 font-black text-black">31 / L</td><td className="p-4 sm:p-5 font-mono">174 - 179</td><td className="p-4 sm:p-5 font-mono">67 - 74</td><td className="p-4 sm:p-5 font-mono">Eo: 82-85</td><td className="p-4 sm:p-5 font-mono">Mông: 98-101</td><td className="p-4 sm:p-5 font-mono">98</td></tr>
                    <tr className="hover:bg-neutral-50 transition"><td className="p-4 sm:p-5 font-black text-black">32 / XL</td><td className="p-4 sm:p-5 font-mono">180 - 186</td><td className="p-4 sm:p-5 font-mono">75 - 84</td><td className="p-4 sm:p-5 font-mono">Eo: 86-90</td><td className="p-4 sm:p-5 font-mono">Mông: 102-106</td><td className="p-4 sm:p-5 font-mono">100</td></tr>
                  </>
                )}
                {activeCategory === 'JEANS' && (
                  <>
                    <tr className="hover:bg-neutral-50 transition"><td className="p-4 sm:p-5 font-black text-black">29</td><td className="p-4 sm:p-5 font-mono">160 - 167</td><td className="p-4 sm:p-5 font-mono">50 - 58</td><td className="p-4 sm:p-5 font-mono">Eo: 75-78</td><td className="p-4 sm:p-5 font-mono">Đùi: 54</td><td className="p-4 sm:p-5 font-mono">96</td></tr>
                    <tr className="hover:bg-neutral-50 transition"><td className="p-4 sm:p-5 font-black text-black">30</td><td className="p-4 sm:p-5 font-mono">168 - 173</td><td className="p-4 sm:p-5 font-mono">59 - 66</td><td className="p-4 sm:p-5 font-mono">Eo: 79-82</td><td className="p-4 sm:p-5 font-mono">Đùi: 56</td><td className="p-4 sm:p-5 font-mono">98</td></tr>
                    <tr className="hover:bg-neutral-50 transition"><td className="p-4 sm:p-5 font-black text-black">31</td><td className="p-4 sm:p-5 font-mono">174 - 179</td><td className="p-4 sm:p-5 font-mono">67 - 74</td><td className="p-4 sm:p-5 font-mono">Eo: 83-86</td><td className="p-4 sm:p-5 font-mono">Đùi: 58</td><td className="p-4 sm:p-5 font-mono">100</td></tr>
                    <tr className="hover:bg-neutral-50 transition"><td className="p-4 sm:p-5 font-black text-black">32</td><td className="p-4 sm:p-5 font-mono">180 - 186</td><td className="p-4 sm:p-5 font-mono">75 - 84</td><td className="p-4 sm:p-5 font-mono">Eo: 87-91</td><td className="p-4 sm:p-5 font-mono">Đùi: 60</td><td className="p-4 sm:p-5 font-mono">102</td></tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* 4. MEASUREMENT TIPS & INSTRUCTIONS */}
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-neutral-200/80 shadow-md space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400">
              MEASUREMENT GUIDE
            </span>
            <h3 className="text-2xl font-black uppercase tracking-tight text-neutral-950">
              {language === 'vi' ? 'HƯỚNG DẪN TỰ ĐO THÔNG SỐ TẠI NHÀ' : 'HOW TO MEASURE AT HOME'}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {measurementTips.map((tip, idx) => (
              <div key={idx} className="bg-neutral-50 p-6 rounded-2xl border border-neutral-200/80 space-y-3">
                <span className="text-xs font-black uppercase tracking-wider text-amber-700 block">
                  {tip.part}
                </span>
                <p className="text-xs text-neutral-600 leading-relaxed font-medium">
                  {tip.guide}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 5. BESPOKE STYLIST SUPPORT BANNER */}
        <div className="bg-gradient-to-r from-[#FFFDF9] via-[#FAF7F2] to-[#F5EFEB] p-8 sm:p-10 rounded-3xl border border-amber-200/80 shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center md:text-left">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-amber-700 flex items-center justify-center md:justify-start gap-1.5">
              <UserCheck size={14} /> 1-ON-1 PERSONAL STYLIST SUPPORT
            </span>
            <h4 className="text-lg font-black uppercase text-neutral-950">
              {language === 'vi' ? 'BẠN VẪN CHƯA CHẮC CHẮN VỀ KÍCH CỠ?' : 'STILL UNSURE ABOUT YOUR FIT?'}
            </h4>
            <p className="text-xs text-neutral-600 max-w-lg font-medium">
              {language === 'vi'
                ? 'Liên hệ ngay với đội ngũ stylist H2T qua Hotline 1900 633 826 hoặc ghé showroom để được may đo và chỉnh gấu miễn phí.'
                : 'Connect with our master stylists for personalized sizing advice or complimentary boutique alterations.'}
            </p>
          </div>
          <button
            onClick={() => navigateTo('contact-us')}
            className="bg-black hover:bg-neutral-800 text-white px-7 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition shadow-md whitespace-nowrap flex items-center gap-2 hover:scale-[1.02]"
          >
            <span>{language === 'vi' ? 'TƯ VẤN TRỰC TIẾP' : 'CONTACT STYLIST'}</span>
            <ArrowRight size={14} />
          </button>
        </div>

      </div>

    </div>
  );
}
