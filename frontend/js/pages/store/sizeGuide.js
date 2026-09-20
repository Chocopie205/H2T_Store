/**
 * Trang Hướng Dẫn Chọn Size & Công Cụ Tính Size Thông Minh H2T LifeWear 2026
 * Phong cách Japanese Minimalist Editorial
 */

export function initSizeGuidePage(containerId = 'size-guide-root') {
  const container = document.getElementById(containerId);
  if (!container) return;

  const html = `
    <!-- 1. HEADER BANNER -->
    <section class="bg-washi border-b border-subtle py-12 sm:py-16">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <span class="text-xs uppercase tracking-[0.25em] text-sand font-semibold block mb-2">
          Cẩm Nang H2T LifeWear
        </span>
        <h1 class="text-3xl sm:text-5xl font-light text-ink tracking-tight mb-4">
          Hướng Dẫn Chọn Size Chuẩn Xác
        </h1>
        <p class="text-stone text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
          Trang phục H2T được phát triển dựa trên chuẩn nhân trắc học người Việt. Hãy sử dụng công cụ tính size thông minh hoặc tra cứu bảng số đo chi tiết dưới đây.
        </p>
      </div>
    </section>

    <!-- 2. INTERACTIVE SIZE RECOMMENDER TOOL -->
    <section class="py-12 sm:py-16 bg-white border-b border-subtle">
      <div class="max-w-4xl mx-auto px-4 sm:px-6">
        
        <div class="bg-washi/50 rounded-3xl border border-subtle p-6 sm:p-10 shadow-sm">
          <div class="flex items-center gap-3 mb-6">
            <div class="w-10 h-10 rounded-xl bg-ink text-white flex items-center justify-center font-bold text-lg">
              ✨
            </div>
            <div>
              <h2 class="text-lg sm:text-xl font-medium text-ink">Công Cụ Gợi Ý Size Thông Minh</h2>
              <p class="text-xs text-stone">Nhập chỉ số của bạn để tìm kích cỡ vừa vặn và thoải mái nhất</p>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <!-- Gender -->
            <div>
              <label class="block text-xs font-semibold text-ink uppercase tracking-wider mb-2">Giới tính</label>
              <div class="grid grid-cols-2 gap-2">
                <button type="button" id="size-calc-gender-men" class="size-gender-btn active py-2.5 rounded-xl border border-ink bg-ink text-white text-xs font-medium transition text-center cursor-pointer">
                  Nam
                </button>
                <button type="button" id="size-calc-gender-women" class="size-gender-btn py-2.5 rounded-xl border border-subtle bg-white text-stone hover:text-ink text-xs font-medium transition text-center cursor-pointer">
                  Nữ
                </button>
              </div>
            </div>

            <!-- Height -->
            <div>
              <label class="block text-xs font-semibold text-ink uppercase tracking-wider mb-2">
                Chiều cao: <span id="height-val" class="font-bold text-ink">172</span> cm
              </label>
              <input 
                type="range" 
                id="size-calc-height" 
                min="145" 
                max="195" 
                value="172" 
                class="w-full accent-ink cursor-pointer"
              />
              <div class="flex justify-between text-[10px] text-stone mt-1">
                <span>145cm</span>
                <span>170cm</span>
                <span>195cm</span>
              </div>
            </div>

            <!-- Weight -->
            <div>
              <label class="block text-xs font-semibold text-ink uppercase tracking-wider mb-2">
                Cân nặng: <span id="weight-val" class="font-bold text-ink">65</span> kg
              </label>
              <input 
                type="range" 
                id="size-calc-weight" 
                min="40" 
                max="105" 
                value="65" 
                class="w-full accent-ink cursor-pointer"
              />
              <div class="flex justify-between text-[10px] text-stone mt-1">
                <span>40kg</span>
                <span>70kg</span>
                <span>105kg</span>
              </div>
            </div>

            <!-- Fit Preference -->
            <div>
              <label class="block text-xs font-semibold text-ink uppercase tracking-wider mb-2">Phom dáng</label>
              <select id="size-calc-fit" class="w-full bg-white border border-subtle rounded-xl px-3 py-2.5 text-xs text-ink focus:outline-none focus:border-ink cursor-pointer">
                <option value="regular">Vừa vặn (Regular Fit)</option>
                <option value="slim">Ôm nhẹ (Slim Fit)</option>
                <option value="loose">Rộng rãi (Relaxed / Oversize)</option>
              </select>
            </div>
          </div>

          <!-- Result Display Box -->
          <div id="size-calc-result" class="p-5 sm:p-6 rounded-2xl bg-white border border-subtle/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 transition-all">
            <div class="flex items-center gap-4">
              <div class="w-16 h-16 rounded-2xl bg-washi border border-subtle flex flex-col items-center justify-center shrink-0">
                <span class="text-[10px] text-stone uppercase tracking-wider">Kích cỡ</span>
                <span id="res-main-size" class="text-2xl font-bold text-ink leading-tight">L</span>
              </div>
              <div>
                <h3 class="text-sm font-semibold text-ink mb-1 flex items-center gap-2">
                  <span>Gợi ý tốt nhất cho bạn: <span id="res-title-size" class="text-crimson font-bold">Size L</span></span>
                  <span class="text-[10px] font-normal px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">Độ chuẩn xác 96%</span>
                </h3>
                <p id="res-description" class="text-xs text-stone leading-relaxed">
                  Phù hợp hoàn hảo cho phom dáng 172cm - 65kg. Độ rủ vai tự nhiên, cử động ngực và lưng thoải mái suốt cả ngày.
                </p>
              </div>
            </div>

            <div class="flex flex-wrap sm:flex-col gap-2 shrink-0 text-xs w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-subtle">
              <div class="text-[11px] text-stone">
                Áo thun / Sơ mi: <strong id="res-shirt" class="text-ink">Size L</strong>
              </div>
              <div class="text-[11px] text-stone">
                Quần âu / Khaki: <strong id="res-pants" class="text-ink">Size 31 (L)</strong>
              </div>
              <a href="./catalog.html" class="inline-flex items-center gap-1 text-[11px] font-semibold text-crimson hover:underline pt-1">
                Xem sản phẩm phù hợp →
              </a>
            </div>
          </div>

        </div>

      </div>
    </section>

    <!-- 3. DETAILED MEASUREMENT TABLES -->
    <section class="py-12 sm:py-20 bg-white">
      <div class="max-w-5xl mx-auto px-4 sm:px-6">
        
        <div class="text-center max-w-xl mx-auto mb-10">
          <span class="text-xs uppercase tracking-[0.25em] text-sand font-semibold block mb-2">Thông Số Kỹ Thuật</span>
          <h2 class="text-2xl sm:text-3xl font-light text-ink tracking-tight mb-2">Bảng Số Đo Chi Tiết Từng Dòng Sản Phẩm</h2>
          <p class="text-stone text-xs leading-relaxed">Số đo thực tế tính bằng Centimet (cm), độ chênh lệch sai số kỹ thuật cho phép ±1cm.</p>
        </div>

        <!-- Tab Selector -->
        <div class="flex items-center justify-center border-b border-subtle mb-8 overflow-x-auto">
          <button type="button" data-tab="tshirt" class="size-tab-btn active px-5 py-3 border-b-2 border-ink text-ink font-semibold text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap">
            Áo Thun & Polo
          </button>
          <button type="button" data-tab="shirt" class="size-tab-btn px-5 py-3 border-b-2 border-transparent text-stone hover:text-ink font-medium text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap">
            Áo Sơ Mi LifeWear
          </button>
          <button type="button" data-tab="pants" class="size-tab-btn px-5 py-3 border-b-2 border-transparent text-stone hover:text-ink font-medium text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap">
            Quần Tây & Khaki
          </button>
          <button type="button" data-tab="jacket" class="size-tab-btn px-5 py-3 border-b-2 border-transparent text-stone hover:text-ink font-medium text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap">
            Áo Khoác & Blouson
          </button>
        </div>

        <!-- Tab Panes Container -->
        <div id="size-tables-content" class="overflow-x-auto rounded-2xl border border-subtle">
          <!-- Will be rendered dynamically based on active tab -->
        </div>

      </div>
    </section>

    <!-- 4. HOW TO MEASURE GUIDE (VISUAL) -->
    <section class="py-12 sm:py-16 bg-washi/40 border-t border-b border-subtle">
      <div class="max-w-5xl mx-auto px-4 sm:px-6">
        <div class="text-center max-w-xl mx-auto mb-10">
          <span class="text-xs uppercase tracking-[0.25em] text-sand font-semibold block mb-2">Bí Quyết Lấy Số Đo</span>
          <h2 class="text-2xl sm:text-3xl font-light text-ink tracking-tight mb-2">Cách Đo Kích Thước Cơ Thể Tại Nhà</h2>
          <p class="text-stone text-xs leading-relaxed">Chỉ cần 1 chiếc thước dây mềm và 2 phút để tìm số đo cơ thể chuẩn xác nhất.</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div class="p-6 rounded-2xl bg-white border border-subtle">
            <span class="w-8 h-8 rounded-full bg-sand/15 text-sand flex items-center justify-center font-bold text-xs mb-4">01</span>
            <h3 class="text-sm font-semibold text-ink mb-2">Vòng Ngực (Bust/Chest)</h3>
            <p class="text-xs text-stone leading-relaxed">Vòng thước qua phần nở nhất của lồng ngực, giữ thước dây thẳng song song với mặt sàn.</p>
          </div>

          <div class="p-6 rounded-2xl bg-white border border-subtle">
            <span class="w-8 h-8 rounded-full bg-sand/15 text-sand flex items-center justify-center font-bold text-xs mb-4">02</span>
            <h3 class="text-sm font-semibold text-ink mb-2">Vòng Eo (Waist)</h3>
            <p class="text-xs text-stone leading-relaxed">Đo vòng quanh điểm hẹp nhất của thắt lưng tự nhiên (thường nằm cách rốn khoảng 2cm).</p>
          </div>

          <div class="p-6 rounded-2xl bg-white border border-subtle">
            <span class="w-8 h-8 rounded-full bg-sand/15 text-sand flex items-center justify-center font-bold text-xs mb-4">03</span>
            <h3 class="text-sm font-semibold text-ink mb-2">Chiều Rộng Vai (Shoulder)</h3>
            <p class="text-xs text-stone leading-relaxed">Đo phía sau lưng, nối từ mỏm khớp vai bên trái sang mỏm khớp vai bên phải.</p>
          </div>

          <div class="p-6 rounded-2xl bg-white border border-subtle">
            <span class="w-8 h-8 rounded-full bg-sand/15 text-sand flex items-center justify-center font-bold text-xs mb-4">04</span>
            <h3 class="text-sm font-semibold text-ink mb-2">Chiều Dài Quần (Length)</h3>
            <p class="text-xs text-stone leading-relaxed">Đo từ vị trí bạn thường thắt cạp quần thẳng dọc theo ống chân xuống mép mắt cá chân.</p>
          </div>
        </div>

        <!-- 30-Day Exchange Commitment Box -->
        <div class="mt-10 p-6 rounded-2xl bg-white border border-subtle flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div class="flex items-center gap-4">
            <div class="text-3xl">🔄</div>
            <div>
              <h4 class="text-sm font-semibold text-ink">Bạn Vẫn Còn Đắn Đo Về Size?</h4>
              <p class="text-xs text-stone">H2T hỗ trợ đổi size miễn phí tận nhà trong 30 ngày. Nhân viên giao size mới và nhận lại size cũ cùng lúc.</p>
            </div>
          </div>
          <a href="./contact.html" class="px-5 py-2.5 rounded-full bg-ink text-white text-xs font-medium hover:bg-neutral-800 transition shrink-0">
            Tư Vấn Trực Tiếp 24/7
          </a>
        </div>
      </div>
    </section>
  `;

  container.innerHTML = html;

  // --- Logic 1: Interactive Recommender Calculator ---
  const heightSlider = container.querySelector('#size-calc-height');
  const weightSlider = container.querySelector('#size-calc-weight');
  const heightVal = container.querySelector('#height-val');
  const weightVal = container.querySelector('#weight-val');
  const fitSelect = container.querySelector('#size-calc-fit');
  const genderMenBtn = container.querySelector('#size-calc-gender-men');
  const genderWomenBtn = container.querySelector('#size-calc-gender-women');

  let currentGender = 'MEN';

  function updateRecommendation() {
    const h = parseInt(heightSlider.value, 10);
    const w = parseInt(weightSlider.value, 10);
    const fit = fitSelect.value;

    heightVal.textContent = h;
    weightVal.textContent = w;

    // Calculate score
    // Men base index: BMI & Height
    let baseSize = 'M';
    if (currentGender === 'MEN') {
      if (h < 165) {
        baseSize = w < 58 ? 'S' : (w < 68 ? 'M' : 'L');
      } else if (h <= 173) {
        baseSize = w < 62 ? 'S' : (w < 70 ? 'M' : (w < 78 ? 'L' : (w < 88 ? 'XL' : 'XXL')));
      } else if (h <= 180) {
        baseSize = w < 66 ? 'M' : (w < 76 ? 'L' : (w < 85 ? 'XL' : 'XXL'));
      } else {
        baseSize = w < 75 ? 'L' : (w < 86 ? 'XL' : 'XXL');
      }
    } else {
      // Women
      if (h < 155) {
        baseSize = w < 46 ? 'XS' : (w < 52 ? 'S' : 'M');
      } else if (h <= 162) {
        baseSize = w < 48 ? 'XS' : (w < 55 ? 'S' : (w < 62 ? 'M' : (w < 72 ? 'L' : 'XL')));
      } else {
        baseSize = w < 54 ? 'S' : (w < 62 ? 'M' : (w < 70 ? 'L' : (w < 80 ? 'XL' : 'XXL')));
      }
    }

    // Apply fit adjustment
    const sizeHierarchy = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
    let idx = sizeHierarchy.indexOf(baseSize);
    if (fit === 'slim' && idx > 0) {
      // Maybe one size down if on boundary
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

    // Update UI
    const titleSizeEl = container.querySelector('#res-title-size');
    if (titleSizeEl) {
      titleSizeEl.textContent = `Size ${finalSize}`;
    }
    container.querySelector('#res-main-size').textContent = finalSize;
    container.querySelector('#res-shirt').textContent = `Size ${finalSize}`;
    container.querySelector('#res-pants').textContent = `Size ${pantsSize}`;
    container.querySelector('#res-description').textContent = 
      `Phù hợp hoàn hảo cho phom dáng ${h}cm - ${w}kg (${fit === 'slim' ? 'Ôm nhẹ' : (fit === 'loose' ? 'Thoải mái rộng rãi' : 'Vừa vặn')}). Độ rủ vai tự nhiên, cử động ngực và lưng thoáng mát suốt cả ngày.`;
  }

  heightSlider.addEventListener('input', updateRecommendation);
  weightSlider.addEventListener('input', updateRecommendation);
  fitSelect.addEventListener('change', updateRecommendation);

  genderMenBtn.addEventListener('click', () => {
    currentGender = 'MEN';
    genderMenBtn.classList.add('border-ink', 'bg-ink', 'text-white');
    genderMenBtn.classList.remove('border-subtle', 'bg-white', 'text-stone');
    genderWomenBtn.classList.remove('border-ink', 'bg-ink', 'text-white');
    genderWomenBtn.classList.add('border-subtle', 'bg-white', 'text-stone');
    updateRecommendation();
  });

  genderWomenBtn.addEventListener('click', () => {
    currentGender = 'WOMEN';
    genderWomenBtn.classList.add('border-ink', 'bg-ink', 'text-white');
    genderWomenBtn.classList.remove('border-subtle', 'bg-white', 'text-stone');
    genderMenBtn.classList.remove('border-ink', 'bg-ink', 'text-white');
    genderMenBtn.classList.add('border-subtle', 'bg-white', 'text-stone');
    updateRecommendation();
  });

  // --- Logic 2: Tab Tables Rendering ---
  const tableData = {
    tshirt: {
      headers: ['Kích cỡ (Size)', 'Dài áo (cm)', 'Rộng vai (cm)', 'Vòng ngực (cm)', 'Dài tay (cm)', 'Phù hợp chiều cao / cân nặng'],
      rows: [
        ['S (46)', '67', '43.5', '98', '20.5', '1m55 - 1m65 | 50 - 58kg'],
        ['M (48)', '69', '45.0', '102', '21.5', '1m65 - 1m72 | 58 - 66kg'],
        ['L (50)', '71', '46.5', '106', '22.5', '1m70 - 1m77 | 66 - 74kg'],
        ['XL (52)', '73', '48.0', '112', '23.5', '1m75 - 1m82 | 74 - 82kg'],
        ['XXL (54)', '75', '49.5', '118', '24.5', '1m80 - 1m90 | 82 - 92kg'],
      ]
    },
    shirt: {
      headers: ['Kích cỡ (Size)', 'Dài áo (cm)', 'Rộng vai (cm)', 'Vòng ngực (cm)', 'Dài tay (cm)', 'Vòng cổ (cm)'],
      rows: [
        ['S (38)', '71', '44.0', '100', '59.5', '38.5'],
        ['M (39-40)', '73', '45.5', '104', '61.0', '39.5'],
        ['L (41)', '75', '47.0', '109', '62.5', '41.0'],
        ['XL (42)', '77', '48.5', '115', '64.0', '42.5'],
        ['XXL (43)', '79', '50.0', '121', '65.0', '44.0'],
      ]
    },
    pants: {
      headers: ['Kích cỡ (Size)', 'Vòng eo (cm)', 'Vòng mông (cm)', 'Dài quần (cm)', 'Rộng ống (cm)', 'Vòng đùi (cm)'],
      rows: [
        ['Size 29', '76', '96', '95', '17.0', '58'],
        ['Size 30', '79', '99', '96', '17.5', '60'],
        ['Size 31', '82', '102', '97', '18.0', '62'],
        ['Size 32', '85', '105', '98', '18.5', '64'],
        ['Size 34', '89', '110', '99', '19.0', '67'],
      ]
    },
    jacket: {
      headers: ['Kích cỡ (Size)', 'Dài áo (cm)', 'Rộng vai (cm)', 'Vòng ngực (cm)', 'Dài tay (cm)', 'Phù hợp cân nặng'],
      rows: [
        ['S', '65', '46.0', '108', '60.5', '52 - 60kg'],
        ['M', '67', '47.5', '112', '62.0', '60 - 68kg'],
        ['L', '69', '49.0', '116', '63.5', '68 - 76kg'],
        ['XL', '71', '50.5', '122', '65.0', '76 - 85kg'],
        ['XXL', '73', '52.0', '128', '66.0', '85 - 95kg'],
      ]
    }
  };

  const tableContainer = container.querySelector('#size-tables-content');
  const tabButtons = container.querySelectorAll('.size-tab-btn');

  function renderTable(tabKey) {
    const data = tableData[tabKey];
    if (!data) return;

    let html = `
      <table class="w-full text-left text-xs text-stone min-w-[640px]">
        <thead class="bg-washi text-ink font-semibold border-b border-subtle">
          <tr>
            ${data.headers.map((h, i) => `
              <th scope="col" class="py-3.5 px-4 ${i === 0 ? 'font-bold text-ink' : ''}">${h}</th>
            `).join('')}
          </tr>
        </thead>
        <tbody class="divide-y divide-subtle bg-white">
          ${data.rows.map(row => `
            <tr class="hover:bg-washi/40 transition">
              ${row.map((cell, idx) => `
                <td class="py-3 px-4 ${idx === 0 ? 'font-semibold text-ink' : ''}">${cell}</td>
              `).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
    tableContainer.innerHTML = html;
  }

  // Initial render
  renderTable('tshirt');
  updateRecommendation();

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => {
        b.classList.remove('active', 'border-ink', 'text-ink', 'font-semibold');
        b.classList.add('border-transparent', 'text-stone', 'font-medium');
      });
      btn.classList.add('active', 'border-ink', 'text-ink', 'font-semibold');
      btn.classList.remove('border-transparent', 'text-stone', 'font-medium');
      renderTable(btn.dataset.tab);
    });
  });
}
