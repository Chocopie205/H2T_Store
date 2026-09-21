import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import usePageMeta from '../../hooks/usePageMeta';

const tableData = {
  tshirt: {
    headers: [
      'Kích cỡ (Size)',
      'Dài áo (cm)',
      'Rộng vai (cm)',
      'Vòng ngực (cm)',
      'Dài tay (cm)',
      'Phù hợp chiều cao / cân nặng',
    ],
    rows: [
      ['S (46)', '67', '43.5', '98', '20.5', '1m55 - 1m65 | 50 - 58kg'],
      ['M (48)', '69', '45.0', '102', '21.5', '1m65 - 1m72 | 58 - 66kg'],
      ['L (50)', '71', '46.5', '106', '22.5', '1m70 - 1m77 | 66 - 74kg'],
      ['XL (52)', '73', '48.0', '112', '23.5', '1m75 - 1m82 | 74 - 82kg'],
      ['XXL (54)', '75', '49.5', '118', '24.5', '1m80 - 1m90 | 82 - 92kg'],
    ],
  },
  shirt: {
    headers: [
      'Kích cỡ (Size)',
      'Dài áo (cm)',
      'Rộng vai (cm)',
      'Vòng ngực (cm)',
      'Dài tay (cm)',
      'Vòng cổ (cm)',
    ],
    rows: [
      ['S (38)', '71', '44.0', '100', '59.5', '38.5'],
      ['M (39-40)', '73', '45.5', '104', '61.0', '39.5'],
      ['L (41)', '75', '47.0', '109', '62.5', '41.0'],
      ['XL (42)', '77', '48.5', '115', '64.0', '42.5'],
      ['XXL (43)', '79', '50.0', '121', '65.0', '44.0'],
    ],
  },
  pants: {
    headers: [
      'Kích cỡ (Size)',
      'Vòng eo (cm)',
      'Vòng mông (cm)',
      'Dài quần (cm)',
      'Rộng ống (cm)',
      'Vòng đùi (cm)',
    ],
    rows: [
      ['Size 29', '76', '96', '95', '17.0', '58'],
      ['Size 30', '79', '99', '96', '17.5', '60'],
      ['Size 31', '82', '102', '97', '18.0', '62'],
      ['Size 32', '85', '105', '98', '18.5', '64'],
      ['Size 34', '89', '110', '99', '19.0', '67'],
    ],
  },
  jacket: {
    headers: [
      'Kích cỡ (Size)',
      'Dài áo (cm)',
      'Rộng vai (cm)',
      'Vòng ngực (cm)',
      'Dài tay (cm)',
      'Phù hợp cân nặng',
    ],
    rows: [
      ['S', '65', '46.0', '108', '60.5', '52 - 60kg'],
      ['M', '67', '47.5', '112', '62.0', '60 - 68kg'],
      ['L', '69', '49.0', '116', '63.5', '68 - 76kg'],
      ['XL', '71', '50.5', '122', '65.0', '76 - 85kg'],
      ['XXL', '73', '52.0', '128', '66.0', '85 - 95kg'],
    ],
  },
};

export default function SizeGuidePage() {
  usePageMeta({
    title: 'Hướng Dẫn Chọn Size Chuẩn Xác | H2T LifeWear 2026',
    description:
      'Công cụ tính size thông minh và bảng số đo chi tiết trang phục H2T LifeWear. Giúp bạn dễ dàng chọn size vừa vặn hoàn hảo cho áo thun, sơ mi, quần âu và áo khoác.',
    htmlClass: 'scroll-smooth',
    bodyClass:
      'bg-[#FAFAF9] text-ink font-sans antialiased selection:bg-sand/20 selection:text-ink min-h-screen flex flex-col',
  });

  const [gender, setGender] = useState('MEN');
  const [height, setHeight] = useState(172);
  const [weight, setWeight] = useState(65);
  const [fit, setFit] = useState('regular');
  const [activeTab, setActiveTab] = useState('tshirt');

  // Calculate size
  let baseSize = 'M';
  if (gender === 'MEN') {
    if (height < 165) {
      baseSize = weight < 58 ? 'S' : weight < 68 ? 'M' : 'L';
    } else if (height <= 173) {
      baseSize =
        weight < 62 ? 'S' : weight < 70 ? 'M' : weight < 78 ? 'L' : weight < 88 ? 'XL' : 'XXL';
    } else if (height <= 180) {
      baseSize = weight < 66 ? 'M' : weight < 76 ? 'L' : weight < 85 ? 'XL' : 'XXL';
    } else {
      baseSize = weight < 75 ? 'L' : weight < 86 ? 'XL' : 'XXL';
    }
  } else {
    // Women
    if (height < 155) {
      baseSize = weight < 46 ? 'XS' : weight < 52 ? 'S' : 'M';
    } else if (height <= 162) {
      baseSize =
        weight < 48 ? 'XS' : weight < 55 ? 'S' : weight < 62 ? 'M' : weight < 72 ? 'L' : 'XL';
    } else {
      baseSize =
        weight < 54 ? 'S' : weight < 62 ? 'M' : weight < 70 ? 'L' : weight < 80 ? 'XL' : 'XXL';
    }
  }

  // Apply fit adjustment
  const sizeHierarchy = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  let idx = sizeHierarchy.indexOf(baseSize);
  if (fit === 'slim' && idx > 0) {
    // boundary
  } else if (fit === 'loose' && idx < sizeHierarchy.length - 1) {
    idx = Math.min(sizeHierarchy.length - 1, idx + 1);
  }
  const finalSize = sizeHierarchy[idx];

  // Pants size estimation
  let pantsSize = '30 (M)';
  if (finalSize === 'XS') pantsSize = '28 (XS)';
  if (finalSize === 'S') pantsSize = '29 (S)';
  if (finalSize === 'M') pantsSize = '30 - 31 (M)';
  if (finalSize === 'L') pantsSize = '32 (L)';
  if (finalSize === 'XL') pantsSize = '33 - 34 (XL)';
  if (finalSize === 'XXL') pantsSize = '36 (XXL)';

  const fitText = fit === 'slim' ? 'Ôm nhẹ' : fit === 'loose' ? 'Thoải mái rộng rãi' : 'Vừa vặn';

  const currentTable = tableData[activeTab];

  return (
    <main id="size-guide-root" className="flex-grow pt-16 sm:pt-20">
      {/* 1. HEADER BANNER */}
      <section className="bg-washi border-b border-subtle py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <span className="text-xs uppercase tracking-[0.25em] text-sand font-semibold block mb-2">
            Cẩm Nang H2T LifeWear
          </span>
          <h1 className="text-3xl sm:text-5xl font-light text-ink tracking-tight mb-4">
            Hướng Dẫn Chọn Size Chuẩn Xác
          </h1>
          <p className="text-stone text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
            Trang phục H2T được phát triển dựa trên chuẩn nhân trắc học người Việt. Hãy sử dụng công
            cụ tính size thông minh hoặc tra cứu bảng số đo chi tiết dưới đây.
          </p>
        </div>
      </section>

      {/* 2. INTERACTIVE SIZE RECOMMENDER TOOL */}
      <section className="py-12 sm:py-16 bg-white border-b border-subtle">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="bg-washi/50 rounded-3xl border border-subtle p-6 sm:p-10 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-ink text-white flex items-center justify-center font-bold text-lg">
                ✨
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-medium text-ink">
                  Công Cụ Gợi Ý Size Thông Minh
                </h2>
                <p className="text-xs text-stone">
                  Nhập chỉ số của bạn để tìm kích cỡ vừa vặn và thoải mái nhất
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
              {/* Gender */}
              <div>
                <label className="block text-xs font-semibold text-ink uppercase tracking-wider mb-2">
                  Giới tính
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    id="size-calc-gender-men"
                    onClick={() => setGender('MEN')}
                    className={`size-gender-btn py-2.5 rounded-xl border text-xs font-medium transition text-center cursor-pointer ${
                      gender === 'MEN'
                        ? 'active border-ink bg-ink text-white'
                        : 'border-subtle bg-white text-stone hover:text-ink'
                    }`}
                  >
                    Nam
                  </button>
                  <button
                    type="button"
                    id="size-calc-gender-women"
                    onClick={() => setGender('WOMEN')}
                    className={`size-gender-btn py-2.5 rounded-xl border text-xs font-medium transition text-center cursor-pointer ${
                      gender === 'WOMEN'
                        ? 'active border-ink bg-ink text-white'
                        : 'border-subtle bg-white text-stone hover:text-ink'
                    }`}
                  >
                    Nữ
                  </button>
                </div>
              </div>

              {/* Height */}
              <div>
                <label className="block text-xs font-semibold text-ink uppercase tracking-wider mb-2">
                  Chiều cao:{' '}
                  <span id="height-val" className="font-bold text-ink">
                    {height}
                  </span>{' '}
                  cm
                </label>
                <input
                  type="range"
                  id="size-calc-height"
                  min="145"
                  max="195"
                  value={height}
                  onChange={(e) => setHeight(parseInt(e.target.value, 10))}
                  className="w-full accent-ink cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-stone mt-1">
                  <span>145cm</span>
                  <span>170cm</span>
                  <span>195cm</span>
                </div>
              </div>

              {/* Weight */}
              <div>
                <label className="block text-xs font-semibold text-ink uppercase tracking-wider mb-2">
                  Cân nặng:{' '}
                  <span id="weight-val" className="font-bold text-ink">
                    {weight}
                  </span>{' '}
                  kg
                </label>
                <input
                  type="range"
                  id="size-calc-weight"
                  min="40"
                  max="105"
                  value={weight}
                  onChange={(e) => setWeight(parseInt(e.target.value, 10))}
                  className="w-full accent-ink cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-stone mt-1">
                  <span>40kg</span>
                  <span>70kg</span>
                  <span>105kg</span>
                </div>
              </div>

              {/* Fit Preference */}
              <div>
                <label className="block text-xs font-semibold text-ink uppercase tracking-wider mb-2">
                  Phom dáng
                </label>
                <select
                  id="size-calc-fit"
                  value={fit}
                  onChange={(e) => setFit(e.target.value)}
                  className="w-full bg-white border border-subtle rounded-xl px-3 py-2.5 text-xs text-ink focus:outline-none focus:border-ink cursor-pointer"
                >
                  <option value="regular">Vừa vặn (Regular Fit)</option>
                  <option value="slim">Ôm nhẹ (Slim Fit)</option>
                  <option value="loose">Rộng rãi (Relaxed / Oversize)</option>
                </select>
              </div>
            </div>

            {/* Result Display Box */}
            <div
              id="size-calc-result"
              className="p-5 sm:p-6 rounded-2xl bg-white border border-subtle/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-washi border border-subtle flex flex-col items-center justify-center shrink-0">
                  <span className="text-[10px] text-stone uppercase tracking-wider">Kích cỡ</span>
                  <span id="res-main-size" className="text-2xl font-bold text-ink leading-tight">
                    {finalSize}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-ink mb-1 flex items-center gap-2">
                    <span>
                      Gợi ý tốt nhất cho bạn:{' '}
                      <span id="res-title-size" className="text-crimson font-bold">
                        Size {finalSize}
                      </span>
                    </span>
                    <span className="text-[10px] font-normal px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Độ chuẩn xác 96%
                    </span>
                  </h3>
                  <p id="res-description" className="text-xs text-stone leading-relaxed">
                    Phù hợp hoàn hảo cho phom dáng {height}cm - {weight}kg ({fitText}). Độ rủ vai tự
                    nhiên, cử động ngực và lưng thoáng mát suốt cả ngày.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap sm:flex-col gap-2 shrink-0 text-xs w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-subtle">
                <div className="text-[11px] text-stone">
                  Áo thun / Sơ mi:{' '}
                  <strong id="res-shirt" className="text-ink">
                    Size {finalSize}
                  </strong>
                </div>
                <div className="text-[11px] text-stone">
                  Quần âu / Khaki:{' '}
                  <strong id="res-pants" className="text-ink">
                    Size {pantsSize}
                  </strong>
                </div>
                <Link
                  to="/catalog"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-crimson hover:underline pt-1"
                >
                  Xem sản phẩm phù hợp →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. DETAILED MEASUREMENT TABLES */}
      <section className="py-12 sm:py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs uppercase tracking-[0.25em] text-sand font-semibold block mb-2">
              Thông Số Kỹ Thuật
            </span>
            <h2 className="text-2xl sm:text-3xl font-light text-ink tracking-tight mb-2">
              Bảng Số Đo Chi Tiết Từng Dòng Sản Phẩm
            </h2>
            <p className="text-stone text-xs leading-relaxed">
              Số đo thực tế tính bằng Centimet (cm), độ chênh lệch sai số kỹ thuật cho phép ±1cm.
            </p>
          </div>

          {/* Tab Selector */}
          <div className="flex items-center justify-center border-b border-subtle mb-8 overflow-x-auto">
            <button
              type="button"
              data-tab="tshirt"
              onClick={() => setActiveTab('tshirt')}
              className={`size-tab-btn px-5 py-3 border-b-2 text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap ${
                activeTab === 'tshirt'
                  ? 'active border-ink text-ink font-semibold'
                  : 'border-transparent text-stone hover:text-ink font-medium'
              }`}
            >
              Áo Thun & Polo
            </button>
            <button
              type="button"
              data-tab="shirt"
              onClick={() => setActiveTab('shirt')}
              className={`size-tab-btn px-5 py-3 border-b-2 text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap ${
                activeTab === 'shirt'
                  ? 'active border-ink text-ink font-semibold'
                  : 'border-transparent text-stone hover:text-ink font-medium'
              }`}
            >
              Áo Sơ Mi LifeWear
            </button>
            <button
              type="button"
              data-tab="pants"
              onClick={() => setActiveTab('pants')}
              className={`size-tab-btn px-5 py-3 border-b-2 text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap ${
                activeTab === 'pants'
                  ? 'active border-ink text-ink font-semibold'
                  : 'border-transparent text-stone hover:text-ink font-medium'
              }`}
            >
              Quần Tây & Khaki
            </button>
            <button
              type="button"
              data-tab="jacket"
              onClick={() => setActiveTab('jacket')}
              className={`size-tab-btn px-5 py-3 border-b-2 text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap ${
                activeTab === 'jacket'
                  ? 'active border-ink text-ink font-semibold'
                  : 'border-transparent text-stone hover:text-ink font-medium'
              }`}
            >
              Áo Khoác & Blouson
            </button>
          </div>

          {/* Tab Panes Container */}
          <div
            id="size-tables-content"
            className="overflow-x-auto rounded-2xl border border-subtle"
          >
            <table className="w-full text-left text-xs text-stone min-w-[640px]">
              <thead className="bg-washi text-ink font-semibold border-b border-subtle">
                <tr>
                  {currentTable.headers.map((h, i) => (
                    <th
                      key={h}
                      scope="col"
                      className={`py-3.5 px-4 ${i === 0 ? 'font-bold text-ink' : ''}`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-subtle bg-white">
                {currentTable.rows.map((row, rowIdx) => (
                  <tr key={rowIdx} className="hover:bg-washi/40 transition">
                    {row.map((cell, idx) => (
                      <td
                        key={idx}
                        className={`py-3 px-4 ${idx === 0 ? 'font-semibold text-ink' : ''}`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Measurement Note Callout */}
          <div className="mt-8 p-5 rounded-2xl bg-washi/40 border border-subtle flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-stone">
            <div className="flex items-center gap-3">
              <span className="text-xl">📏</span>
              <div>
                <strong className="text-ink block">Bạn chưa chắc chắn số đo cơ thể?</strong>
                <span>
                  Đội ngũ tư vấn viên am hiểu sản phẩm của H2T sẵn sàng đo thông số và gợi ý chuẩn
                  xác cho bạn.
                </span>
              </div>
            </div>
            <Link
              to="/contact"
              className="px-5 py-2.5 rounded-full bg-ink text-white text-xs font-medium hover:bg-neutral-800 transition shrink-0"
            >
              Tư Vấn Trực Tiếp 24/7
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
