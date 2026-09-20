/**
 * H2T LifeWear - Modal Thêm / Sửa Sản Phẩm (Form UI/UX Pro Max)
 * Chuẩn phong cách thiết kế Minimalist LifeWear Nhật Bản.
 * Kết nối trực tiếp 100% với REST API Backend Spring Boot & CSDL SQLite.
 * Hỗ trợ bộ sưu tập ảnh đa góc (xoay trước, sau, cận cảnh chất vải, người mẫu mặc).
 */

import { apiClient } from '../../../services/apiClient.js';
import { API_ENDPOINTS } from '../../../constants/apiEndpoints.js';
import { showToast } from '../../../components/toastNotification.js';
import { productService } from '../../../services/productService.js';
import { inventoryService } from '../../../services/inventoryService.js';

// Danh mục chuẩn phân cấp theo Giới tính từ CSDL SQLite
const CATEGORIES_DATA = {
  MEN: [
    { slug: 'ao-so-mi-nam', name: 'Áo Sơ Mi Nam', group: 'Áo Nam', groupSlug: 'ao-nam' },
    { slug: 'ao-thun-nam', name: 'Áo Thun / T-Shirt', group: 'Áo Nam', groupSlug: 'ao-nam' },
    { slug: 'ao-polo-nam', name: 'Áo Polo Supima', group: 'Áo Nam', groupSlug: 'ao-nam' },
    { slug: 'ao-khoac-nam', name: 'Áo Khoác Nam', group: 'Áo Khoác Nam', groupSlug: 'ao-khoac-nam' },
    { slug: 'quan-au-nam', name: 'Quần Âu Smart-Fit', group: 'Quần Nam', groupSlug: 'quan-nam' },
    { slug: 'quan-kaki-nam', name: 'Quần Kaki Chino', group: 'Quần Nam', groupSlug: 'quan-nam' },
    { slug: 'quan-jeans-nam', name: 'Quần Jeans Co Giãn', group: 'Quần Nam', groupSlug: 'quan-nam' },
    { slug: 'quan-short-nam', name: 'Quần Short Năng Động', group: 'Quần Nam', groupSlug: 'quan-nam' }
  ],
  WOMEN: [
    { slug: 'ao-so-mi-nu', name: 'Áo Sơ Mi Nữ', group: 'Áo Nữ', groupSlug: 'ao-nu' },
    { slug: 'ao-thun-nu', name: 'Áo Thun Supima Nữ', group: 'Áo Nữ', groupSlug: 'ao-nu' },
    { slug: 'dam-linen-nu', name: 'Đầm French Linen', group: 'Đầm & Chân Váy', groupSlug: 'dam-chan-vay' },
    { slug: 'chan-vay-nu', name: 'Chân Váy Xòe / Chữ A', group: 'Đầm & Chân Váy', groupSlug: 'dam-chan-vay' },
    { slug: 'quan-au-nu', name: 'Quần Âu Nữ Công Sở', group: 'Quần Nữ', groupSlug: 'quan-nu' },
    { slug: 'ao-khoac-nu', name: 'Áo Khoác Chống Nắng / Cardigan', group: 'Áo Khoác Nữ', groupSlug: 'ao-khoac-nu' }
  ],
  UNISEX: [
    { slug: 'phu-kien-that-lung', name: 'Thắt Lưng Da Thật', group: 'Phụ Kiện', groupSlug: 'phu-kien' },
    { slug: 'phu-kien-vi-da', name: 'Ví Da Thủ Công', group: 'Phụ Kiện', groupSlug: 'phu-kien' },
    { slug: 'phu-kien-tat-vo', name: 'Tất Vớ Khử Mùi', group: 'Phụ Kiện', groupSlug: 'phu-kien' },
    { slug: 'phu-kien-tui-xach', name: 'Túi Xách & Balo', group: 'Phụ Kiện', groupSlug: 'phu-kien' }
  ]
};

// Preset Bảng màu LifeWear chuẩn với mã HEX & tên màu hiển thị
const PRESET_COLORS = [
  { hex: '#1A1A1A', name: 'Đen Tuyển' },
  { hex: '#FFFFFF', name: 'Trắng Sạch' },
  { hex: '#2D3748', name: 'Xanh Than' },
  { hex: '#9E8A78', name: 'Be Cát Sand' },
  { hex: '#8FA89B', name: 'Xanh Sage' },
  { hex: '#5A4638', name: 'Nâu Đất Mộc' },
  { hex: '#767676', name: 'Xám Tối Giản' },
  { hex: '#D3C5B4', name: 'Chalk Off-White' },
  { hex: '#F3C4C8', name: 'Hồng Pastel' }
];

// Preset Kích cỡ chuẩn LifeWear
const PRESET_SIZES = ['S', 'M', 'L', 'XL', 'XXL', '29', '30', '31', '32', 'Freesize'];

let modalEl = null;

export const addProductModal = {
  /**
   * Mở modal thêm hoặc sửa sản phẩm
   * @param {Object|null} productToEdit - null nếu là tạo mới, hoặc object sản phẩm để chỉnh sửa
   * @param {Function} onSavedCallback - Callback kích hoạt sau khi lưu thành công để cập nhật bảng
   */
  open(productToEdit = null, onSavedCallback = null) {
    this.close();

    const isEdit = Boolean(productToEdit && productToEdit.id);
    const p = productToEdit || {};

    // Khởi tạo ảnh đại diện và danh sách ảnh phụ
    let allImages = [];
    if (Array.isArray(p.images) && p.images.length > 0) {
      allImages = p.images.filter(img => img && typeof img === 'string' && img.trim());
    } else if (typeof p.images === 'string' && p.images.trim()) {
      const delimiter = p.images.includes('|||') ? '|||' : (p.images.includes(',') ? ',' : '\n');
      allImages = p.images.split(delimiter).map(s => s.trim()).filter(Boolean);
    }
    const primaryImg = p.coverImage || p.image || p.thumbnail || (allImages[0] || '');
    let secondaryImages = [];
    if (allImages.length > 0) {
      if (allImages[0] === primaryImg) {
        secondaryImages = allImages.slice(1);
      } else {
        secondaryImages = allImages.filter(u => u !== primaryImg);
      }
    }

    const state = {
      gender: (p.gender || 'MEN').toUpperCase(),
      selectedSizes: Array.isArray(p.sizes) ? [...p.sizes] : ['S', 'M', 'L', 'XL'],
      selectedColors: Array.isArray(p.colors) ? [...p.colors] : ['#1A1A1A', '#FFFFFF'],
      image: primaryImg,
      secondaryImages: [...secondaryImages],
      price: p.price || 0,
      originalPrice: p.originalPrice || 0,
      isSubmitting: false
    };

    modalEl = document.createElement('div');
    modalEl.id = 'admin-product-modal';
    modalEl.className = 'fixed inset-0 z-[9999] bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 transition-opacity duration-300 opacity-0 overflow-y-auto';

    const renderCategoryOptions = (currentGender) => {
      const list = CATEGORIES_DATA[currentGender] || CATEGORIES_DATA.MEN;
      return list.map(item => `
        <option value="${item.slug}" data-name="${item.name}" data-group="${item.group}" data-groupslug="${item.groupSlug}" ${p.subCategory === item.slug || p.subCategoryName === item.name ? 'selected' : ''}>
          ${item.group} &rarr; ${item.name}
        </option>
      `).join('');
    };

    const formatPriceVND = (num) => {
      if (!num && num !== 0) return '0 ₫';
      return Number(num).toLocaleString('vi-VN') + ' ₫';
    };

    modalEl.innerHTML = `
      <div class="bg-white w-full max-w-6xl rounded-3xl border border-stone-200 shadow-2xl overflow-hidden my-auto flex flex-col max-h-[94vh] animate-in fade-in zoom-in-95 duration-200">
        
        <!-- Header -->
        <div class="px-6 sm:px-8 py-5 border-b border-stone-100 flex items-center justify-between bg-stone-50/70">
          <div>
            <div class="flex items-center gap-2">
              <span class="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span class="text-xs font-mono font-bold text-stone-500 uppercase tracking-widest">H2T LifeWear · Quản Lý Sản Phẩm</span>
            </div>
            <h3 class="text-xl sm:text-2xl font-extrabold text-ink mt-1">
              ${isEdit ? `Chỉnh Sửa Sản Phẩm: <span class="text-stone-600 font-semibold">${p.name || p.id}</span>` : 'Thêm Sản Phẩm Mới Vào Kho Hàng'}
            </h3>
          </div>
          <button type="button" id="close-admin-prod-modal" aria-label="Đóng cửa sổ" class="w-10 h-10 rounded-full bg-white border border-stone-200 hover:bg-stone-100 text-stone-500 hover:text-ink flex items-center justify-center text-base font-bold cursor-pointer transition shadow-2xs">
            ✕
          </button>
        </div>

        <!-- Body Form -->
        <form id="admin-prod-form" class="p-6 sm:p-8 overflow-y-auto flex-1 text-ink text-sm">
          
          <!-- Thông báo lỗi (nếu có) -->
          <div id="admin-form-error" class="hidden mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium"></div>

          <!-- Bố cục 2 Cột Lớn: Trái (Thông tin & Biến thể) + Phải (Hình ảnh Sản phẩm) -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            <!-- CỘT TRÁI (7 COLS): THÔNG TIN, GIÁ, TỒN KHO, KÍCH CỠ & MÀU SẮC, MÔ TẢ -->
            <div class="lg:col-span-7 space-y-7">
              
              <!-- Section 1: Thông tin định danh & Phân loại -->
              <div class="space-y-4.5">
                <div class="border-b border-stone-200 pb-2.5 flex items-center gap-2.5">
                  <span class="w-6 h-6 rounded-lg bg-stone-100 text-stone-700 text-xs font-bold font-mono flex items-center justify-center">01</span>
                  <h4 class="text-sm font-bold uppercase tracking-wider text-ink">Thông Tin Nhận Diện & Phân Loại</h4>
                </div>

                <div>
                  <label class="block text-sm font-bold text-ink mb-2">Tên sản phẩm chính thức <span class="text-rose-500">*</span></label>
                  <input 
                    type="text" 
                    id="p-name" 
                    required 
                    value="${p.name || ''}" 
                    placeholder="Ví dụ: Áo Sơ Mi French Linen Cổ Trụ Regular Fit" 
                    class="w-full px-4 py-3 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-ink font-medium placeholder:text-stone-400 bg-white" 
                  />
                </div>

                <!-- Gender Segmented Radio Buttons -->
                <div>
                  <label class="block text-sm font-bold text-ink mb-2">Bộ sưu tập thời trang (Giới tính)</label>
                  <div class="grid grid-cols-3 gap-2.5" id="gender-btn-group">
                    <button type="button" data-gender="MEN" class="gender-btn py-3 px-4 rounded-xl border text-sm font-bold transition cursor-pointer ${state.gender === 'MEN' ? 'bg-ink text-white border-ink shadow-2xs' : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'}">
                      Nam (Men)
                    </button>
                    <button type="button" data-gender="WOMEN" class="gender-btn py-3 px-4 rounded-xl border text-sm font-bold transition cursor-pointer ${state.gender === 'WOMEN' ? 'bg-ink text-white border-ink shadow-2xs' : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'}">
                      Nữ (Women)
                    </button>
                    <button type="button" data-gender="UNISEX" class="gender-btn py-3 px-4 rounded-xl border text-sm font-bold transition cursor-pointer ${state.gender === 'UNISEX' ? 'bg-ink text-white border-ink shadow-2xs' : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'}">
                      Phụ Kiện / Unisex
                    </button>
                  </div>
                </div>

                <!-- Category Dropdown (Liên kết động với Giới tính) -->
                <div>
                  <label class="block text-sm font-bold text-ink mb-2">Phân loại danh mục LifeWear <span class="text-rose-500">*</span></label>
                  <select id="p-category" required class="w-full px-4 py-3 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-ink bg-white font-medium cursor-pointer">
                    ${renderCategoryOptions(state.gender)}
                  </select>
                </div>
              </div>

              <!-- Section 2: Định giá, Tồn kho & Chất liệu -->
              <div class="space-y-4.5">
                <div class="border-b border-stone-200 pb-2.5 flex items-center gap-2.5">
                  <span class="w-6 h-6 rounded-lg bg-stone-100 text-stone-700 text-xs font-bold font-mono flex items-center justify-center">02</span>
                  <h4 class="text-sm font-bold uppercase tracking-wider text-ink">Định Giá, Tồn Kho & Chất Liệu</h4>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <!-- Giá bán -->
                  <div>
                    <label class="block text-sm font-bold text-ink mb-2">Giá bán hiện tại (VNĐ) <span class="text-rose-500">*</span></label>
                    <div class="relative">
                      <input 
                        type="number" 
                        id="p-price" 
                        required 
                        min="1000" 
                        step="1000" 
                        value="${p.price || ''}" 
                        placeholder="499000" 
                        class="w-full pl-4 pr-12 py-3 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-ink font-mono font-bold text-ink" 
                      />
                      <span class="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 text-sm font-mono font-bold">₫</span>
                    </div>
                    <span id="p-price-preview" class="text-xs text-emerald-700 font-mono font-bold block mt-1.5">
                      ${p.price ? formatPriceVND(p.price) : ''}
                    </span>
                  </div>

                  <!-- Giá gốc niêm yết -->
                  <div>
                    <label class="block text-sm font-bold text-ink mb-2">Giá gốc niêm yết (nếu có giảm giá)</label>
                    <div class="relative">
                      <input 
                        type="number" 
                        id="p-orig-price" 
                        min="1000" 
                        step="1000" 
                        value="${p.originalPrice || ''}" 
                        placeholder="599000" 
                        class="w-full pl-4 pr-12 py-3 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-ink font-mono text-stone-600" 
                      />
                      <span class="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 text-sm font-mono">₫</span>
                    </div>
                    <div class="flex items-center justify-between text-xs text-stone-400 font-mono mt-1.5">
                      <span id="p-orig-price-preview">${p.originalPrice ? formatPriceVND(p.originalPrice) : 'Không giảm giá'}</span>
                      <span id="p-discount-badge" class="font-bold text-rose-600 hidden">Giảm 0%</span>
                    </div>
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                  <div>
                    <label class="block text-sm font-bold text-ink mb-2">Số lượng tồn kho</label>
                    <div class="flex items-center gap-2">
                      <input 
                        type="number" 
                        id="p-stock" 
                        required 
                        min="0" 
                        value="${p.stockQuantity !== undefined ? p.stockQuantity : 100}" 
                        class="w-full px-4 py-3 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-ink font-mono font-bold text-ink" 
                      />
                      <button type="button" id="btn-quick-add-stock" class="px-3.5 py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 font-mono font-bold rounded-xl text-sm transition shrink-0 cursor-pointer">+50</button>
                    </div>
                  </div>

                  <div>
                    <label class="block text-sm font-bold text-ink mb-2">Chất liệu vải LifeWear</label>
                    <input 
                      type="text" 
                      id="p-material" 
                      value="${p.material || '100% Supima Cotton'}" 
                      placeholder="Ví dụ: 100% Supima Cotton" 
                      class="w-full px-4 py-3 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-ink font-medium" 
                    />
                  </div>

                  <div>
                    <label class="flex items-center gap-3 px-4 py-3 rounded-xl border border-stone-200 bg-stone-50/50 hover:bg-stone-100/70 transition cursor-pointer select-none h-[48px]">
                      <input type="checkbox" id="p-is-new" ${p.isNew ? 'checked' : ''} class="w-4 h-4 rounded text-ink focus:ring-ink" />
                      <span class="text-sm font-bold text-ink">New Arrival (Mới)</span>
                    </label>
                  </div>
                </div>
              </div>

              <!-- Section 3: Kích thước & Màu sắc -->
              <div class="space-y-4.5">
                <div class="border-b border-stone-200 pb-2.5 flex items-center gap-2.5">
                  <span class="w-6 h-6 rounded-lg bg-stone-100 text-stone-700 text-xs font-bold font-mono flex items-center justify-center">03</span>
                  <h4 class="text-sm font-bold uppercase tracking-wider text-ink">Kích Cỡ (Sizes) & Bảng Màu (Colors)</h4>
                </div>

                <!-- Size Selector -->
                <div>
                  <label class="block text-sm font-bold text-ink mb-2">Kích thước sản phẩm (Bấm để chọn/bỏ chọn)</label>
                  <div class="flex flex-wrap gap-2.5 mb-3" id="size-chips-container">
                    ${PRESET_SIZES.map(sz => {
                      const active = state.selectedSizes.includes(sz);
                      return `
                        <button type="button" data-size="${sz}" class="size-toggle-btn min-w-[48px] py-2 px-3.5 rounded-xl border text-sm font-bold font-mono transition cursor-pointer ${active ? 'bg-ink text-white border-ink shadow-2xs' : 'bg-stone-50 text-stone-600 border-stone-200 hover:border-stone-400'}">
                          ${sz}
                        </button>
                      `;
                    }).join('')}
                  </div>
                  <div class="flex items-center gap-2.5">
                    <input type="text" id="custom-size-input" placeholder="Thêm size tùy chỉnh (ví dụ: 29, 30, XXL...)" class="flex-1 px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-ink placeholder:text-stone-400" />
                    <button type="button" id="btn-add-custom-size" class="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-sm transition cursor-pointer">+ Thêm Size</button>
                  </div>
                </div>

                <!-- Color Palette Selector -->
                <div>
                  <label class="block text-sm font-bold text-ink mb-2">Màu sắc sản phẩm (Bấm chọn bảng màu LifeWear hoặc thêm mã hex)</label>
                  
                  <!-- Color Presets -->
                  <div class="flex flex-wrap gap-2 mb-3" id="color-chips-container">
                    ${PRESET_COLORS.map(col => {
                      const active = state.selectedColors.includes(col.hex);
                      return `
                        <button type="button" data-hex="${col.hex}" data-name="${col.name}" class="color-toggle-btn inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition cursor-pointer ${active ? 'border-ink bg-stone-100 font-bold shadow-2xs' : 'border-stone-200 hover:border-stone-300 bg-white text-stone-600'}">
                          <span class="w-4 h-4 rounded-full border border-black/15 shrink-0" style="background-color: ${col.hex}"></span>
                          <span>${col.name}</span>
                          ${active ? '<span class="text-ink text-xs ml-0.5 font-bold">✓</span>' : ''}
                        </button>
                      `;
                    }).join('')}
                  </div>

                  <!-- Selected Colors Active Badges -->
                  <div class="p-3 rounded-xl bg-stone-50 border border-stone-200 flex flex-wrap items-center gap-2" id="selected-colors-list">
                    <!-- Injected via JS -->
                  </div>
                </div>

                <!-- Description -->
                <div>
                  <label class="block text-sm font-bold text-ink mb-2">Mô tả đặc tính & triết lý thiết kế</label>
                  <textarea 
                    id="p-desc" 
                    rows="3" 
                    placeholder="Mô tả thông tin chất liệu, form dáng, tính năng thoáng khí hoặc cản gió..." 
                    class="w-full px-4 py-3 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-ink font-medium placeholder:text-stone-400 bg-white"
                  >${p.description || ''}</textarea>
                </div>
              </div>

            </div>

            <!-- CỘT PHẢI (5 COLS): HÌNH ẢNH SẢN PHẨM (ẢNH ĐẠI DIỆN & ẢNH PHỤ) -->
            <div class="lg:col-span-5 space-y-6 lg:sticky lg:top-0">
              
              <!-- Section 4: Hình Ảnh Sản Phẩm -->
              <div class="p-6 rounded-3xl bg-stone-50/90 border border-stone-200 shadow-xs space-y-5">
                <div class="border-b border-stone-200 pb-2.5 flex items-center justify-between">
                  <div class="flex items-center gap-2.5">
                    <span class="w-6 h-6 rounded-lg bg-stone-200 text-stone-700 text-xs font-bold font-mono flex items-center justify-center">04</span>
                    <h4 class="text-sm font-bold uppercase tracking-wider text-ink">Hình Ảnh Sản Phẩm</h4>
                  </div>
                  <span class="text-xs text-stone-500 font-medium">Bìa & ảnh phụ</span>
                </div>

                <!-- Khối 1: Ảnh đại diện (URL) & Preview Lớn -->
                <div class="space-y-3">
                  <label class="block text-sm font-bold text-ink">Ảnh đại diện (URL) <span class="text-rose-500">*</span></label>
                  
                  <!-- Live Preview Khung Lớn Rõ Nét -->
                  <div class="w-full aspect-[3/4] max-w-[280px] mx-auto rounded-2xl border-2 border-stone-200 bg-white overflow-hidden shadow-sm flex items-center justify-center relative group">
                    <img id="image-preview" src="${state.image}" alt="Preview" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" onerror="this.src='https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=400'" />
                    <div class="absolute bottom-2.5 inset-x-2.5 bg-stone-900/85 backdrop-blur-xs py-1.5 px-3 rounded-xl text-center text-xs font-mono font-bold text-white shadow-xs">
                      Ảnh bìa đại diện
                    </div>
                  </div>

                  <input 
                    type="url" 
                    id="p-image" 
                    required 
                    value="${state.image}" 
                    placeholder="https://images.unsplash.com/photo-..." 
                    class="w-full px-4 py-3 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-ink font-mono text-stone-700 bg-white" 
                  />
                  <p class="text-xs text-stone-500">Ảnh này là ảnh đầu tiên trong mảng images, dùng hiển thị ở thẻ sản phẩm và trang chủ.</p>
                </div>

                <!-- Khối 2: Danh sách Ảnh phụ -->
                <div class="pt-4 border-t border-stone-200 space-y-3">
                  <div class="flex items-center justify-between">
                    <div>
                      <label class="block text-sm font-bold text-ink">Danh sách ảnh phụ (Tùy chọn)</label>
                      <p class="text-xs text-stone-500">Các ảnh chi tiết trong trang chi tiết sản phẩm.</p>
                    </div>
                    <span class="text-xs font-mono font-bold px-3 py-1 rounded-full bg-stone-200 text-stone-700" id="secondary-images-count">
                      0 ảnh phụ
                    </span>
                  </div>

                  <!-- Danh sách dòng URL ảnh phụ -->
                  <div class="space-y-2.5 max-h-[280px] overflow-y-auto pr-1" id="secondary-images-list">
                    <!-- Injected dynamically via JS -->
                  </div>

                  <!-- Hai lựa chọn thêm ảnh phụ: Lựa chọn 1 (Link URL) và Lựa chọn 2 (File từ máy tính) -->
                  <div class="space-y-2.5 pt-3 border-t border-stone-200">
                    <div class="flex items-center justify-between">
                      <span class="text-xs font-bold text-stone-700 uppercase tracking-wider">Phương thức thêm ảnh phụ:</span>
                      <span class="text-[11px] text-stone-400 font-medium">Chọn 1 trong 2 cách</span>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <!-- Lựa chọn 1: Thêm bằng link URL -->
                      <button 
                        type="button" 
                        id="btn-add-secondary-image" 
                        class="py-3 px-3.5 rounded-xl border border-stone-300 hover:border-ink bg-white text-stone-700 hover:text-ink text-xs font-bold transition cursor-pointer flex items-center justify-center gap-2 active:scale-95 shadow-2xs group"
                        title="Lựa chọn 1: Thêm ô nhập đường dẫn URL ảnh trực tuyến"
                      >
                        <span class="w-5 h-5 rounded-full bg-stone-100 text-stone-700 group-hover:bg-ink group-hover:text-white flex items-center justify-center text-[10px] font-mono font-bold transition shrink-0">1</span>
                        <svg class="w-4 h-4 text-stone-500 group-hover:text-ink shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244"/></svg>
                        <span>LC 1: Thêm link URL</span>
                      </button>

                      <!-- Lựa chọn 2: Tải file từ máy tính -->
                      <label 
                        for="input-secondary-files" 
                        id="label-upload-file"
                        class="py-3 px-3.5 rounded-xl border-2 border-dashed border-stone-300 hover:border-ink bg-stone-100/70 hover:bg-white text-stone-700 hover:text-ink text-xs font-bold transition cursor-pointer flex items-center justify-center gap-2 active:scale-95 shadow-2xs group select-none"
                        title="Lựa chọn 2: Chọn tệp ảnh từ máy tính của bạn (hỗ trợ chọn nhiều ảnh cùng lúc)"
                      >
                        <span class="w-5 h-5 rounded-full bg-stone-200 text-stone-800 group-hover:bg-ink group-hover:text-white flex items-center justify-center text-[10px] font-mono font-bold transition shrink-0">2</span>
                        <svg class="w-4 h-4 text-stone-600 group-hover:text-ink shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"/></svg>
                        <span id="label-upload-file-text">LC 2: Tải file từ máy</span>
                      </label>
                      <input 
                        type="file" 
                        id="input-secondary-files" 
                        accept="image/png,image/jpeg,image/webp,image/gif,image/avif" 
                        multiple 
                        class="hidden" 
                      />
                    </div>
                    <div class="flex items-center gap-1.5 text-[11px] text-stone-500 bg-white/70 p-2 rounded-lg border border-stone-200">
                      <span class="text-emerald-600 font-bold">📁 Lựa chọn 2:</span>
                      <span>Nhấn để chọn 1 hoặc nhiều ảnh có sẵn trên máy tính (.jpg, .png, .webp...).</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>

          <!-- Footer Actions -->
          <div class="mt-8 pt-5 border-t border-stone-200 flex items-center justify-between">
            <span class="text-xs text-stone-400 font-medium hidden sm:inline-block">Hệ thống sản phẩm chuẩn LifeWear 2026</span>
            <div class="flex items-center gap-3 w-full sm:w-auto justify-end">
              <button 
                type="button" 
                id="btn-cancel-admin-prod" 
                class="px-6 py-3 rounded-full border border-stone-200 text-sm font-bold text-stone-600 hover:bg-stone-100 cursor-pointer transition active:scale-95"
              >
                Hủy Bỏ
              </button>
              <button 
                type="submit" 
                id="btn-submit-admin-prod" 
                class="px-8 py-3 rounded-full bg-ink hover:bg-neutral-800 text-white text-sm font-bold transition flex items-center gap-2.5 shadow-sm cursor-pointer active:scale-95"
              >
                <svg class="w-4 h-4 fill-none stroke-current" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                <span>${isEdit ? 'Lưu Thay Đổi' : 'Thêm Vào Kho Hàng'}</span>
              </button>
            </div>
          </div>

        </form>
      </div>
    `;

    document.body.appendChild(modalEl);

    // Kích hoạt animation mờ dần
    requestAnimationFrame(() => {
      modalEl.classList.remove('opacity-0');
      modalEl.classList.add('opacity-100');
    });

    // ---------------------------------------------
    // GẮN CÁC SỰ KIỆN TƯƠNG TÁC (EVENT LISTENERS)
    // ---------------------------------------------

    const close = () => {
      if (!modalEl) return;
      modalEl.classList.remove('opacity-100');
      modalEl.classList.add('opacity-0');
      setTimeout(() => {
        if (modalEl && modalEl.parentNode) {
          modalEl.parentNode.removeChild(modalEl);
        }
        modalEl = null;
      }, 250);
    };

    modalEl.querySelector('#close-admin-prod-modal')?.addEventListener('click', close);
    modalEl.querySelector('#btn-cancel-admin-prod')?.addEventListener('click', close);
    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) close();
    });

    // 1. Phân loại Giới tính & Tự động đổi danh mục con
    const categorySelect = modalEl.querySelector('#p-category');
    modalEl.querySelectorAll('.gender-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const selectedG = btn.getAttribute('data-gender');
        state.gender = selectedG;

        modalEl.querySelectorAll('.gender-btn').forEach(b => {
          b.classList.remove('bg-ink', 'text-white', 'border-ink', 'shadow-2xs');
          b.classList.add('bg-stone-50', 'text-stone-600', 'border-stone-200');
        });
        btn.classList.remove('bg-stone-50', 'text-stone-600', 'border-stone-200');
        btn.classList.add('bg-ink', 'text-white', 'border-ink', 'shadow-2xs');

        if (categorySelect) {
          categorySelect.innerHTML = renderCategoryOptions(selectedG);
        }
      });
    });

    // 2. Định dạng & Xem trước Giá bán & Giá gốc
    const priceInput = modalEl.querySelector('#p-price');
    const origPriceInput = modalEl.querySelector('#p-orig-price');
    const pricePreview = modalEl.querySelector('#p-price-preview');
    const origPricePreview = modalEl.querySelector('#p-orig-price-preview');
    const discountBadge = modalEl.querySelector('#p-discount-badge');

    const updatePricePreviews = () => {
      const pVal = Number(priceInput?.value) || 0;
      const oVal = Number(origPriceInput?.value) || 0;

      if (pricePreview) {
        pricePreview.textContent = pVal > 0 ? formatPriceVND(pVal) : '';
      }

      if (origPricePreview) {
        origPricePreview.textContent = oVal > 0 ? formatPriceVND(oVal) : 'Không giảm giá';
      }

      if (discountBadge) {
        if (oVal > pVal && pVal > 0) {
          const pct = Math.round(((oVal - pVal) / oVal) * 100);
          discountBadge.textContent = `Giảm ${pct}%`;
          discountBadge.classList.remove('hidden');
        } else {
          discountBadge.classList.add('hidden');
        }
      }
    };

    priceInput?.addEventListener('input', updatePricePreviews);
    origPriceInput?.addEventListener('input', updatePricePreviews);
    updatePricePreviews();

    // 3. Tăng nhanh số lượng tồn kho +50
    const stockInput = modalEl.querySelector('#p-stock');
    modalEl.querySelector('#btn-quick-add-stock')?.addEventListener('click', () => {
      if (stockInput) {
        stockInput.value = (Number(stockInput.value) || 0) + 50;
      }
    });

    // 4. Chọn Kích cỡ (Sizes) & Thêm size tùy chỉnh
    modalEl.querySelectorAll('.size-toggle-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const sz = btn.getAttribute('data-size');
        const idx = state.selectedSizes.indexOf(sz);
        if (idx !== -1) {
          state.selectedSizes.splice(idx, 1);
          btn.classList.remove('bg-ink', 'text-white', 'border-ink', 'shadow-2xs');
          btn.classList.add('bg-stone-50', 'text-stone-600', 'border-stone-200');
        } else {
          state.selectedSizes.push(sz);
          btn.classList.remove('bg-stone-50', 'text-stone-600', 'border-stone-200');
          btn.classList.add('bg-ink', 'text-white', 'border-ink', 'shadow-2xs');
        }
      });
    });

    const customSizeInput = modalEl.querySelector('#custom-size-input');
    modalEl.querySelector('#btn-add-custom-size')?.addEventListener('click', () => {
      const val = (customSizeInput?.value || '').trim().toUpperCase();
      if (!val) return;
      if (!state.selectedSizes.includes(val)) {
        state.selectedSizes.push(val);
        const container = modalEl.querySelector('#size-chips-container');
        if (container) {
          const newBtn = document.createElement('button');
          newBtn.type = 'button';
          newBtn.setAttribute('data-size', val);
          newBtn.className = 'size-toggle-btn min-w-[48px] px-4 py-2.5 rounded-xl border text-sm font-bold font-mono transition cursor-pointer bg-ink text-white border-ink shadow-2xs';
          newBtn.textContent = val;
          newBtn.addEventListener('click', () => {
            const i = state.selectedSizes.indexOf(val);
            if (i !== -1) {
              state.selectedSizes.splice(i, 1);
              newBtn.remove();
            }
          });
          container.appendChild(newBtn);
        }
      }
      customSizeInput.value = '';
    });

    // 5. Chọn Bảng màu (Colors) & Badges
    const updateSelectedColorsUI = () => {
      const listContainer = modalEl.querySelector('#selected-colors-list');
      if (!listContainer) return;
      if (state.selectedColors.length === 0) {
        listContainer.innerHTML = '<span class="text-stone-400 text-xs py-1">Chưa chọn màu nào. Hãy bấm chọn ít nhất 1 màu bên trên.</span>';
        return;
      }
      listContainer.innerHTML = state.selectedColors.map(hex => {
        const preset = PRESET_COLORS.find(c => c.hex.toLowerCase() === hex.toLowerCase());
        const name = preset ? preset.name : hex;
        return `
          <span class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-stone-200 shadow-2xs text-sm font-medium text-ink">
            <span class="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0" style="background-color: ${hex}"></span>
            <span>${name}</span>
            <button type="button" data-remove-hex="${hex}" class="btn-remove-color text-stone-400 hover:text-rose-600 font-bold ml-1 text-sm cursor-pointer" title="Bỏ chọn">&times;</button>
          </span>
        `;
      }).join('');

      listContainer.querySelectorAll('.btn-remove-color').forEach(b => {
        b.addEventListener('click', () => {
          const hexToRemove = b.getAttribute('data-remove-hex');
          state.selectedColors = state.selectedColors.filter(h => h !== hexToRemove);
          modalEl.querySelectorAll('.color-toggle-btn').forEach(btn => {
            if (btn.getAttribute('data-hex') === hexToRemove) {
              btn.classList.remove('border-ink', 'bg-stone-100', 'font-bold', 'shadow-2xs');
              btn.classList.add('border-stone-200', 'bg-white', 'text-stone-600');
              const check = btn.querySelector('span:last-child');
              if (check && check.textContent === '✓') check.remove();
            }
          });
          updateSelectedColorsUI();
        });
      });
    };

    modalEl.querySelectorAll('.color-toggle-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const hex = btn.getAttribute('data-hex');
        const idx = state.selectedColors.indexOf(hex);
        if (idx !== -1) {
          state.selectedColors.splice(idx, 1);
          btn.classList.remove('border-ink', 'bg-stone-100', 'font-bold', 'shadow-2xs');
          btn.classList.add('border-stone-200', 'bg-white', 'text-stone-600');
          const check = btn.querySelector('span:last-child');
          if (check && check.textContent === '✓') check.remove();
        } else {
          state.selectedColors.push(hex);
          btn.classList.add('border-ink', 'bg-stone-100', 'font-bold', 'shadow-2xs');
          btn.classList.remove('border-stone-200', 'bg-white', 'text-stone-600');
          const check = document.createElement('span');
          check.className = 'text-ink text-xs ml-1 font-bold';
          check.textContent = '✓';
          btn.appendChild(check);
        }
        updateSelectedColorsUI();
      });
    });

    updateSelectedColorsUI();

    // 6. Live Image Preview & Secondary Images List
    const imageInput = modalEl.querySelector('#p-image');
    const imagePreview = modalEl.querySelector('#image-preview');
    const secondaryImagesList = modalEl.querySelector('#secondary-images-list');
    const secondaryCountBadge = modalEl.querySelector('#secondary-images-count');
    const btnAddSecondary = modalEl.querySelector('#btn-add-secondary-image');

    const updateSecondaryImagesUI = () => {
      if (!secondaryImagesList) return;

      if (secondaryCountBadge) {
        secondaryCountBadge.textContent = `${state.secondaryImages.length} ảnh phụ`;
      }

      if (state.secondaryImages.length === 0) {
        secondaryImagesList.innerHTML = `
          <div class="text-stone-400 text-sm py-3 italic text-center sm:text-left bg-stone-50/60 rounded-xl p-3 border border-dashed border-stone-200">
            Chưa có ảnh phụ nào. Chọn <b>"LC 1: Thêm link URL"</b> hoặc <b>"LC 2: Tải file từ máy"</b> bên dưới để thêm ảnh.
          </div>
        `;
        return;
      }

      secondaryImagesList.innerHTML = state.secondaryImages.map((url, idx) => {
        const isFile = url && url.startsWith('data:');
        return `
        <div class="flex items-center gap-2.5 p-2 rounded-xl border border-stone-200 bg-white hover:border-stone-300 transition" data-row-idx="${idx}">
          <div class="w-11 h-11 rounded-lg bg-stone-100 overflow-hidden shrink-0 border border-stone-200 flex items-center justify-center relative">
            ${url ? `<img src="${url}" alt="Ảnh ${idx + 1}" class="w-full h-full object-cover" onerror="this.style.display='none'" />` : '<span class="text-stone-300 text-xs">Ảnh</span>'}
            ${isFile ? '<span class="absolute bottom-0 inset-x-0 bg-amber-600/90 text-white text-[9px] font-bold text-center py-0.5">FILE</span>' : ''}
          </div>
          <input 
            type="text" 
            data-secondary-idx="${idx}"
            value="${url}" 
            placeholder="Dán link ảnh hoặc tải tệp từ máy..." 
            class="secondary-img-input flex-1 px-3.5 py-2 text-sm rounded-lg border border-stone-200 focus:outline-none focus:border-ink font-mono text-stone-700 ${isFile ? 'bg-amber-50/40 text-stone-600 text-xs' : ''}"
          />
          <button 
            type="button" 
            data-remove-secondary="${idx}"
            class="btn-remove-secondary w-8 h-8 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-stone-100 flex items-center justify-center text-sm font-bold transition cursor-pointer shrink-0"
            title="Xóa ảnh này"
            aria-label="Xóa ảnh này"
          >
            ✕
          </button>
        </div>
      `;
      }).join('');

      // Gắn sự kiện sửa URL ảnh phụ
      secondaryImagesList.querySelectorAll('.secondary-img-input').forEach(input => {
        input.addEventListener('input', (e) => {
          const idx = parseInt(e.target.getAttribute('data-secondary-idx'), 10);
          if (!isNaN(idx) && state.secondaryImages[idx] !== undefined) {
            state.secondaryImages[idx] = e.target.value.trim();
            const row = e.target.closest('[data-row-idx]');
            const thumbImg = row?.querySelector('img');
            if (thumbImg) {
              thumbImg.src = state.secondaryImages[idx];
              thumbImg.style.display = 'block';
            }
          }
        });
      });

      // Gắn sự kiện xóa dòng ảnh phụ
      secondaryImagesList.querySelectorAll('.btn-remove-secondary').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = parseInt(btn.getAttribute('data-remove-secondary'), 10);
          if (!isNaN(idx) && idx >= 0 && idx < state.secondaryImages.length) {
            state.secondaryImages.splice(idx, 1);
            updateSecondaryImagesUI();
          }
        });
      });
    };

    imageInput?.addEventListener('input', () => {
      const val = imageInput.value.trim();
      state.image = val;
      if (imagePreview && val) {
        imagePreview.src = val;
      }
    });

    // 6.1 Xử lý Lựa chọn 1: Thêm bằng URL
    btnAddSecondary?.addEventListener('click', () => {
      state.secondaryImages.push('');
      updateSecondaryImagesUI();
      const inputs = secondaryImagesList?.querySelectorAll('.secondary-img-input');
      if (inputs && inputs.length > 0) {
        inputs[inputs.length - 1].focus();
      }
    });

    // Helper đọc file thành Data URL an toàn
    const readFileAsDataURL = (file) => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    };

    // 6.2 Xử lý Lựa chọn 2: Tải file từ máy tính
    const fileInput = modalEl.querySelector('#input-secondary-files');
    const labelUploadText = modalEl.querySelector('#label-upload-file-text');

    fileInput?.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      if (files.length === 0) return;

      if (labelUploadText) labelUploadText.textContent = `Đang tải ${files.length} ảnh...`;

      let uploadedCount = 0;
      for (const file of files) {
        if (!file.type.startsWith('image/')) continue;

        try {
          // 1. Thử tải lên backend Spring Boot /api/upload
          const formData = new FormData();
          formData.append('file', file);

          const token = localStorage.getItem('token') || localStorage.getItem('h2t_token');
          const headers = {};
          if (token) headers['Authorization'] = `Bearer ${token}`;

          const resp = await fetch('http://localhost:8080/api/upload', {
            method: 'POST',
            headers,
            body: formData
          });

          if (resp.ok) {
            const resJson = await resp.json();
            if (resJson.success && resJson.data?.url) {
              state.secondaryImages.push(resJson.data.url);
              uploadedCount++;
              continue;
            }
          }

          // 2. Dự phòng an toàn nếu endpoint chưa khả dụng: FileReader Data URL
          const dataUrl = await readFileAsDataURL(file);
          state.secondaryImages.push(dataUrl);
          uploadedCount++;
        } catch (err) {
          console.warn('Lỗi kết nối upload file, tự động dùng Data URL:', err);
          const dataUrl = await readFileAsDataURL(file);
          state.secondaryImages.push(dataUrl);
          uploadedCount++;
        }
      }

      updateSecondaryImagesUI();
      fileInput.value = '';
      if (labelUploadText) labelUploadText.textContent = 'LC 2: Tải file từ máy';
      if (uploadedCount > 0) {
        showToast(`Đã thêm thành công ${uploadedCount} ảnh phụ từ máy tính!`, 'success');
      }
    });

    updateSecondaryImagesUI();

    // 7. Form Submission (Gửi trực tiếp REST API Backend Spring Boot)
    modalEl.querySelector('#admin-prod-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (state.isSubmitting) return;

      const errorBox = modalEl.querySelector('#admin-form-error');
      if (errorBox) {
        errorBox.classList.add('hidden');
        errorBox.textContent = '';
      }

      const name = modalEl.querySelector('#p-name')?.value.trim();
      const price = Number(priceInput?.value) || 0;
      const originalPriceVal = Number(origPriceInput?.value) || null;
      const originalPrice = originalPriceVal && originalPriceVal > price ? originalPriceVal : null;
      const stock = Math.max(0, Number(modalEl.querySelector('#p-stock')?.value) || 0);
      const material = modalEl.querySelector('#p-material')?.value.trim() || '100% Supima Cotton';
      const isNew = Boolean(modalEl.querySelector('#p-is-new')?.checked);
      const image = imageInput?.value.trim();
      const desc = modalEl.querySelector('#p-desc')?.value.trim();

      const selectedOption = categorySelect?.options[categorySelect.selectedIndex];
      const subCategory = categorySelect?.value || 'ao-so-mi-nam';
      const subCategoryName = selectedOption?.getAttribute('data-name') || 'Áo Sơ Mi';
      const group = selectedOption?.getAttribute('data-group') || 'Áo Nam';
      const groupSlug = selectedOption?.getAttribute('data-groupslug') || 'ao-nam';

      // Validation
      if (!name) {
        showToast('Vui lòng nhập tên sản phẩm!', 'warning');
        return;
      }
      if (price <= 0) {
        showToast('Giá bán sản phẩm phải lớn hơn 0đ!', 'warning');
        return;
      }
      if (!image) {
        showToast('Vui lòng nhập đường dẫn ảnh sản phẩm!', 'warning');
        return;
      }
      if (state.selectedSizes.length === 0) {
        showToast('Vui lòng chọn ít nhất 1 kích thước (size)!', 'warning');
        return;
      }
      if (state.selectedColors.length === 0) {
        showToast('Vui lòng chọn ít nhất 1 màu sắc!', 'warning');
        return;
      }

      // Mảng images: ảnh đại diện ở vị trí đầu tiên, tiếp theo là các ảnh phụ
      const validSecondary = (state.secondaryImages || [])
        .map(u => (u || '').trim())
        .filter(u => u.length > 0 && u !== image);
      const finalImages = [image, ...validSecondary];

      // Chuẩn bị payload chuẩn khớp CreateProductAdminRequest / UpdateProductAdminRequest
      const payload = {
        name,
        price,
        originalPrice,
        gender: state.gender,
        group,
        groupSlug,
        subCategory,
        subCategoryName,
        image,
        images: finalImages,
        material,
        description: desc || `Chất liệu ${material} cao cấp theo phong cách LifeWear tối giản Nhật Bản.`,
        isNew,
        stockQuantity: stock,
        sizes: state.selectedSizes,
        colors: state.selectedColors
      };

      const submitBtn = modalEl.querySelector('#btn-submit-admin-prod');
      try {
        state.isSubmitting = true;
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = `
            <svg class="animate-spin w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            <span>Đang lưu sản phẩm...</span>
          `;
        }

        let res = null;
        if (isEdit && p.id) {
          res = await apiClient.put(`${API_ENDPOINTS.ADMIN.PRODUCTS}/${p.id}`, payload);
        } else {
          res = await apiClient.post(API_ENDPOINTS.ADMIN.PRODUCTS, payload);
        }

        if (res && res.data && res.data.success) {
          const savedData = res.data.data;
          
          // Cập nhật tồn kho vào inventoryService và lưu bộ sưu tập ảnh góc chụp
          if (savedData && savedData.id) {
            inventoryService.setStock(savedData.id, stock);
            try {
              const galleryMap = JSON.parse(localStorage.getItem('h2t_product_galleries') || '{}');
              galleryMap[savedData.id] = finalImages;
              localStorage.setItem('h2t_product_galleries', JSON.stringify(galleryMap));
            } catch (e) {}
          }

          // Xóa cache cũ để đồng bộ mới
          if (typeof window !== 'undefined') {
            sessionStorage.removeItem('h2t_real_products_cache');
          }
          await productService.fetchAllProducts({ page: 0, size: 100 });

          showToast(isEdit ? `Đã cập nhật sản phẩm "${name}" thành công!` : `Đã thêm sản phẩm "${name}" vào kho hàng thành công!`, 'success');
          close();
          if (typeof onSavedCallback === 'function') onSavedCallback();
        } else {
          const msg = (res && res.data && res.data.message) || 'Không thể lưu sản phẩm vào hệ thống';
          throw new Error(msg);
        }
      } catch (err) {
        console.error('[addProductModal] Lỗi khi lưu sản phẩm:', err);
        const errMsg = err.message || 'Lỗi kết nối tới máy chủ Backend';
        if (errorBox) {
          errorBox.textContent = errMsg;
          errorBox.classList.remove('hidden');
        }
        showToast(errMsg, 'error');
      } finally {
        state.isSubmitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `
            <svg class="w-3.5 h-3.5 fill-none stroke-current" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
            <span>${isEdit ? 'Lưu Thay Đổi' : 'Thêm Vào Kho Hàng'}</span>
          `;
        }
      }
    });
  },

  close() {
    if (modalEl) {
      if (modalEl.parentNode) {
        modalEl.parentNode.removeChild(modalEl);
      }
      modalEl = null;
    }
  }
};

export default addProductModal;
