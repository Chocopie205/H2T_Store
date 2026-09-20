/**
 * H2T LifeWear - Admin Products Management Tab
 * Quản lý danh mục kho sản phẩm, xem số lượng bán, cập nhật và điều chỉnh tồn kho tức thì
 */

import { productService } from '../../../services/productService.js';
import { formatVND } from '../../../utils/formatters.js';
import { addProductModal } from './addProductModal.js';
import { inventoryService } from '../../../services/inventoryService.js';
import { showToast } from '../../../components/toastNotification.js';
import { apiClient } from '../../../services/apiClient.js';
import { API_ENDPOINTS } from '../../../constants/apiEndpoints.js';

export const productsTab = {
  async render(container) {
    if (!container) return;

    // Lấy toàn bộ danh sách sản phẩm hợp nhất trực tiếp từ SQLite backend mỗi lần vào tab
    const allProducts = await productService.fetchAllProducts({ page: 0, size: 100 });

    let currentFilter = 'all'; // 'all' | 'in_stock' | 'low_stock' | 'out_of_stock'
    let currentQuery = '';

    // Tính toán tổng quan kho
    const calculateTotals = () => {
      let totalStock = 0;
      let totalSales = 0;
      let lowStockCount = 0;
      let outOfStockCount = 0;

      allProducts.forEach(p => {
        const inv = inventoryService.getInventory(p.id, p);
        totalStock += inv.stock;
        totalSales += inv.salesCount;
        if (inv.stock === 0) {
          outOfStockCount++;
        } else if (inv.stock <= 10) {
          lowStockCount++;
        }
      });

      return { totalStock, totalSales, lowStockCount, outOfStockCount };
    };

    const totals = calculateTotals();

    container.innerHTML = `
      <div class="space-y-4 w-full max-w-7xl pb-10">
        
        <!-- Action & Filter Bar: Bố cục 2 hàng cân đối chuẩn UI/UX Pro Max -->
        <div class="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-4">
          
          <!-- Hàng 1: Tìm kiếm (trái) & Nút hành động chính (phải) -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <!-- Search input -->
            <div class="relative w-full sm:w-80 md:w-96">
              <input 
                type="text" 
                id="admin-product-search" 
                placeholder="Tìm mã ID, tên, danh mục sản phẩm..." 
                class="w-full pl-9 pr-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-medium text-ink placeholder:text-stone-400 focus:outline-none focus:border-ink focus:bg-white focus:ring-1 focus:ring-ink/10 transition" 
                style="padding-left: 38px !important;"
              />
              <svg class="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            </div>

            <!-- Nút hành động: Làm Mới & Thêm Sản Phẩm Mới -->
            <div class="flex items-center gap-2.5 shrink-0">
              <button 
                type="button" 
                id="admin-refresh-products-btn" 
                class="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-95 whitespace-nowrap shadow-2xs"
                title="Làm mới kho sản phẩm từ SQLite"
              >
                <svg class="w-3.5 h-3.5 text-stone-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"/></svg>
                <span>Làm Mới</span>
              </button>
              <button 
                type="button" 
                id="btn-admin-add-product" 
                class="px-5 py-2.5 rounded-xl bg-ink hover:bg-neutral-800 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-xs transition cursor-pointer active:scale-95 whitespace-nowrap"
                title="Thêm sản phẩm mới vào danh mục"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/></svg>
                <span>Thêm Sản Phẩm Mới</span>
              </button>
            </div>
          </div>

          <!-- Hàng 2: Bộ lọc tồn kho (trái) & Trạng thái kết nối CSDL (phải) -->
          <div class="pt-3.5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
            <!-- Filter chips -->
            <div class="flex flex-wrap items-center gap-1 p-1 bg-stone-100/70 rounded-2xl border border-stone-200/60" id="admin-product-filters">
              <button type="button" class="btn-stock-filter px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-ink text-white shadow-xs transition cursor-pointer whitespace-nowrap flex items-center gap-1.5" data-filter="all">
                <span>Tất cả</span>
                <span class="stock-badge px-1.5 py-0.2 rounded-md text-[10px] bg-white/20 text-white font-mono">${allProducts.length}</span>
              </button>
              <button type="button" class="btn-stock-filter px-3.5 py-1.5 rounded-xl text-xs font-medium text-stone-600 hover:text-ink hover:bg-white/60 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5" data-filter="in_stock">
                <span>Còn hàng</span>
              </button>
              <button type="button" class="btn-stock-filter px-3.5 py-1.5 rounded-xl text-xs font-medium text-stone-600 hover:text-ink hover:bg-white/60 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5" data-filter="low_stock">
                <span>Sắp hết</span>
                <span class="stock-badge px-1.5 py-0.2 rounded-md text-[10px] bg-amber-100 text-amber-700 font-mono font-bold">${totals.lowStockCount}</span>
              </button>
              <button type="button" class="btn-stock-filter px-3.5 py-1.5 rounded-xl text-xs font-medium text-stone-600 hover:text-ink hover:bg-white/60 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5" data-filter="out_of_stock">
                <span>Hết hàng</span>
                <span class="stock-badge px-1.5 py-0.2 rounded-md text-[10px] bg-rose-100 text-rose-700 font-mono font-bold">${totals.outOfStockCount}</span>
              </button>
            </div>

            <!-- Live Status with Pulsing Dot -->
            <div class="flex items-center gap-2 text-xs text-stone-500 font-medium">
              <span class="relative flex h-2 w-2">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span class="text-stone-600 font-medium">Hệ thống kho hàng</span>
              <span class="text-stone-300">•</span>
              <span class="text-stone-400 text-[11px]">Đồng bộ thời gian thực</span>
            </div>
          </div>

        </div>

        <!-- Products Table Container with Vertical Top-to-Bottom Scroll -->
        <div class="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden flex flex-col">
          <div class="overflow-x-auto overflow-y-auto max-h-[580px] custom-scrollbar scroll-smooth" id="admin-products-scroll-container">
            <table class="w-full text-left text-xs border-collapse" id="admin-products-table">
                <tr class="border-b border-stone-200 text-stone-500 uppercase tracking-wider text-[10px] font-bold bg-stone-50/80">
                  <th class="py-3.5 px-4 min-w-[260px] text-left">Sản phẩm</th>
                  <th class="py-3.5 px-3 min-w-[130px] text-left">Danh mục</th>
                  <th class="py-3.5 px-3 min-w-[100px] text-right whitespace-nowrap">Giá bán</th>
                  <th class="py-3.5 px-3 min-w-[170px] text-center whitespace-nowrap">Tồn kho & Điều chỉnh</th>
                  <th class="py-3.5 px-3 min-w-[110px] text-center whitespace-nowrap">Trạng thái</th>
                  <th class="py-3.5 px-4 min-w-[130px] text-right whitespace-nowrap">Thao tác</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-100 bg-white" id="admin-products-tbody">
                <!-- Rendered dynamically -->
              </tbody>
            </table>
          </div>

          <!-- Bottom Footer Bar -->
          <div class="px-5 py-3 bg-stone-50/80 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span id="admin-products-count-text">Hiển thị danh sách sản phẩm trong kho</span>
            </div>
            <span class="text-[11px] text-stone-400 font-mono">↕️ Cuộn từ trên xuống để duyệt toàn bộ danh mục sản phẩm</span>
          </div>
        </div>

      </div>
    `;

    // Hàm render bảng sản phẩm
    const renderTable = () => {
      const tbody = container.querySelector('#admin-products-tbody');
      const countEl = container.querySelector('#admin-products-count-text');
      if (!tbody) return;

      const q = currentQuery.toLowerCase();
      let filtered = allProducts.filter(p => {
        const matchQuery = p.name.toLowerCase().includes(q) || 
                           p.id.toLowerCase().includes(q) ||
                           (p.subCategory && p.subCategory.toLowerCase().includes(q)) ||
                           (p.subCategoryName && p.subCategoryName.toLowerCase().includes(q));
        if (!matchQuery) return false;

        const inv = inventoryService.getInventory(p.id, p);
        if (currentFilter === 'in_stock') return inv.stock > 10;
        if (currentFilter === 'low_stock') return inv.stock > 0 && inv.stock <= 10;
        if (currentFilter === 'out_of_stock') return inv.stock === 0;
        return true;
      });

      if (countEl) {
        countEl.textContent = `Hiển thị ${filtered.length} / ${allProducts.length} sản phẩm trong kho`;
      }

      if (filtered.length === 0) {
        if (countEl) countEl.textContent = `0 sản phẩm (Không tìm thấy kết quả)`;
        tbody.innerHTML = `
          <tr>
            <td colspan="6" class="py-16 px-4 text-center">
              <div class="max-w-sm mx-auto flex flex-col items-center">
                <div class="w-16 h-16 rounded-3xl bg-stone-100 border border-stone-200/80 flex items-center justify-center text-stone-400 mb-3 shadow-2xs">
                  <svg class="w-8 h-8 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
                </div>
                <h4 class="text-sm font-bold text-ink mb-1.5">${allProducts.length === 0 ? 'Kho Hàng Chưa Có Sản Phẩm Nào' : 'Không tìm thấy sản phẩm phù hợp'}</h4>
                <p class="text-xs text-stone-500 mb-5 leading-relaxed">
                  ${allProducts.length === 0 
                    ? 'Kho hàng đang trống. Hãy bấm nút bên dưới để bắt đầu tự tay thêm sản phẩm của bạn!' 
                    : 'Thử thay đổi từ khóa tìm kiếm hoặc bấm nút "Tất cả" để xem danh sách sản phẩm.'}
                </p>
                ${allProducts.length === 0 ? `
                  <button type="button" id="btn-empty-add-product" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink hover:bg-neutral-800 text-white text-xs font-semibold cursor-pointer shadow-xs transition active:scale-95">
                    <svg class="w-4 h-4 fill-none stroke-current" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                    <span>+ Thêm Sản Phẩm Mới Ngay</span>
                  </button>
                ` : ''}
              </div>
            </td>
          </tr>
        `;
        tbody.querySelector('#btn-empty-add-product')?.addEventListener('click', () => {
          addProductModal.open(null, () => this.render(container));
        });
        return;
      }

      tbody.innerHTML = filtered.map(p => {
        const inv = inventoryService.getInventory(p.id, p);
        const sizesList = (p.sizes || []).join(', ') || 'Tiêu chuẩn';

        let statusBadge = '';
        if (inv.stock === 0) {
          statusBadge = `
            <span class="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-700 bg-rose-100 px-2.5 py-1 rounded-full border border-rose-300 shrink-0">
              <span class="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse"></span>
              🚫 HẾT HÀNG
            </span>
          `;
        } else if (inv.stock <= 10) {
          statusBadge = `
            <span class="inline-flex items-center gap-1.5 text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-1 rounded-full border border-amber-200 shrink-0">
              <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
              Sắp Hết (${inv.stock})
            </span>
          `;
        } else {
          statusBadge = `
            <span class="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 shrink-0">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Còn Hàng
            </span>
          `;
        }

        return `
          <tr class="${inv.stock === 0 ? 'bg-rose-50/25 hover:bg-rose-50/40' : 'hover:bg-stone-50/80'} transition group/row" data-product-id="${p.id}">
            
            <!-- 1. Sản phẩm: Ảnh + Tên + ID, Size & Đã bán -->
            <td class="py-3 px-4">
              <div class="flex items-center gap-3 min-w-0">
                <div class="relative w-10 h-12 shrink-0">
                  <img 
                    src="${p.image || p.thumbnail || (p.images && p.images[0]) || ''}" 
                    alt="${p.name}" 
                    class="w-10 h-12 object-cover rounded-lg border border-stone-200 bg-stone-100 ${inv.stock === 0 ? 'grayscale opacity-75' : ''}" 
                    onerror="this.src='https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=150'" 
                  />
                  ${inv.stock === 0 ? `
                    <span class="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-600 text-white flex items-center justify-center text-[8px] font-bold shadow-xs">✕</span>
                  ` : ''}
                </div>
                <div class="min-w-0">
                  <div class="font-bold text-ink truncate max-w-xs md:max-w-sm lg:max-w-md xl:max-w-xl" title="${p.name}">
                    ${p.name}
                  </div>
                  <div class="text-[10px] text-stone-400 font-mono flex items-center gap-1.5 mt-0.5">
                    <span>ID: ${p.id}</span>
                    <span>•</span>
                    <span class="text-stone-500 truncate max-w-[180px]" title="Kích thước: ${sizesList}">Size: ${sizesList}</span>
                    ${inv.salesCount > 0 ? `
                      <span>•</span>
                      <span class="text-stone-500 font-sans font-normal whitespace-nowrap">Đã bán: <strong class="text-stone-700 font-mono font-bold">${inv.salesCount.toLocaleString('vi-VN')}</strong></span>
                    ` : ''}
                  </div>
                </div>
              </div>
            </td>

            <!-- 2. Danh mục -->
            <td class="py-3 px-3 text-stone-600 whitespace-nowrap">
              <span class="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 text-[11px] font-medium border border-stone-200/60">
                ${p.subCategoryName || p.subCategory || 'LifeWear'}
              </span>
            </td>

            <!-- 3. Giá bán -->
            <td class="py-3 px-3 text-right font-bold text-ink font-mono whitespace-nowrap text-xs">
              ${formatVND(p.price)}
            </td>

            <!-- 4. Tồn kho & Cập nhật nhanh -->
            <td class="py-3 px-3 whitespace-nowrap text-center">
              <div class="inline-flex items-center justify-center gap-1">
                <button 
                  type="button" 
                  class="btn-stock-adjust w-6 h-6 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold flex items-center justify-center transition cursor-pointer select-none active:scale-95 text-xs border border-stone-200/60" 
                  data-id="${p.id}" 
                  data-delta="-1" 
                  title="Giảm 1 chiếc"
                >
                  -
                </button>
                
                <input 
                  type="number" 
                  min="0" 
                  value="${inv.stock}" 
                  class="input-stock-quick w-14 py-1 px-1 text-center font-mono font-bold text-xs ${inv.stock === 0 ? 'bg-rose-50 border-rose-300 text-rose-700' : 'bg-stone-50 hover:bg-white focus:bg-white border-stone-200'} focus:border-ink rounded-md focus:outline-none transition border shadow-2xs" 
                  data-id="${p.id}" 
                  data-name="${p.name}" 
                  title="Gõ số lượng và nhấn Enter hoặc rời chuột để cập nhật"
                />

                <button 
                  type="button" 
                  class="btn-stock-adjust w-6 h-6 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold flex items-center justify-center transition cursor-pointer select-none active:scale-95 text-xs border border-stone-200/60" 
                  data-id="${p.id}" 
                  data-delta="1" 
                  title="Tăng 1 chiếc"
                >
                  +
                </button>

                <button 
                  type="button" 
                  class="btn-stock-adjust px-1.5 py-1 text-[10px] rounded-md bg-stone-100 hover:bg-stone-200 text-stone-600 font-semibold transition cursor-pointer select-none active:scale-95 border border-stone-200/60" 
                  data-id="${p.id}" 
                  data-delta="10" 
                  title="Nhập thêm 10 chiếc vào kho"
                >
                  +10
                </button>
              </div>
            </td>

            <!-- 5. Trạng thái -->
            <td class="py-3 px-3 text-center whitespace-nowrap">
              ${statusBadge}
            </td>

            <!-- 6. Thao tác -->
            <td class="py-3 px-4 text-right whitespace-nowrap">
              <div class="inline-flex items-center justify-end gap-1.5">
                <button 
                  type="button" 
                  class="btn-edit-prod inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-ink hover:text-white text-stone-700 text-xs font-semibold transition border border-stone-200 cursor-pointer shadow-2xs" 
                  data-id="${p.id}" 
                  title="Chỉnh sửa thông tin chi tiết sản phẩm"
                >
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                  <span>Sửa</span>
                </button>
                <button 
                  type="button" 
                  class="btn-delete-prod inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-600 text-xs font-semibold transition border border-rose-200 cursor-pointer shadow-2xs" 
                  data-id="${p.id}" 
                  data-name="${p.name}" 
                  title="Xóa vĩnh viễn sản phẩm khỏi hệ thống"
                >
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                  <span>Xóa</span>
                </button>
              </div>
            </td>

          </tr>
        `;
      }).join('');
    };

    renderTable();

    // 4. Lắng nghe sự kiện Tìm kiếm
    container.querySelector('#admin-product-search')?.addEventListener('input', (e) => {
      currentQuery = e.target.value.trim();
      renderTable();
    });

    // 5. Lắng nghe sự kiện Bộ lọc trạng thái tồn kho
    container.querySelectorAll('.btn-stock-filter').forEach(btn => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.btn-stock-filter').forEach(b => {
          b.className = 'btn-stock-filter px-3.5 py-1.5 rounded-xl text-xs font-medium text-stone-600 hover:text-ink hover:bg-white/60 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5';
          const badge = b.querySelector('.stock-badge');
          if (badge && b.getAttribute('data-filter') === 'all') {
            badge.className = 'stock-badge px-1.5 py-0.2 rounded-md text-[10px] bg-stone-200/70 text-stone-600 font-mono';
          }
        });

        btn.className = 'btn-stock-filter px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-ink text-white shadow-xs transition cursor-pointer whitespace-nowrap flex items-center gap-1.5';
        const activeBadge = btn.querySelector('.stock-badge');
        if (activeBadge && btn.getAttribute('data-filter') === 'all') {
          activeBadge.className = 'stock-badge px-1.5 py-0.2 rounded-md text-[10px] bg-white/20 text-white font-mono';
        }

        currentFilter = btn.getAttribute('data-filter');
        renderTable();
      });
    });

    // 6. Nút Thêm sản phẩm mới
    container.querySelector('#btn-admin-add-product')?.addEventListener('click', () => {
      addProductModal.open(null, () => this.render(container));
    });

    // 7. Thao tác điều chỉnh tồn kho trực tiếp trên bảng
    container.addEventListener('click', (e) => {
      // Nút +/- hoặc +10 tồn kho
      const adjustBtn = e.target.closest('.btn-stock-adjust');
      if (adjustBtn) {
        const id = adjustBtn.getAttribute('data-id');
        const delta = Number(adjustBtn.getAttribute('data-delta')) || 0;
        if (id && delta) {
          const updated = inventoryService.adjustStock(id, delta);
          showToast(`Đã cập nhật tồn kho mã ${id}: ${updated.stock} chiếc`, 'info');
          this.render(container);
        }
        return;
      }

      // Nút sửa chi tiết
      const editBtn = e.target.closest('.btn-edit-prod');
      if (editBtn) {
        const id = editBtn.getAttribute('data-id');
        const target = allProducts.find(p => p.id === id);
        if (target) {
          addProductModal.open(target, () => this.render(container));
        }
        return;
      }

      // Nút xóa sản phẩm
      const delBtn = e.target.closest('.btn-delete-prod');
      if (delBtn) {
        const id = delBtn.getAttribute('data-id');
        const name = delBtn.getAttribute('data-name') || 'này';
        if (confirm(`Bạn có chắc chắn muốn xóa sản phẩm "${name}" (Mã ID: ${id}) không?\n\nSản phẩm sẽ bị xóa hoàn toàn khỏi hệ thống.`)) {
          (async () => {
            try {
              await apiClient.delete(`${API_ENDPOINTS.ADMIN.PRODUCTS}/${id}`);
              if (typeof window !== 'undefined') {
                sessionStorage.removeItem('h2t_real_products_cache');
              }
              await productService.fetchAllProducts({ page: 0, size: 100 });
              showToast(`Đã xóa sản phẩm "${name}" khỏi kho hàng thành công!`, 'info');
              this.render(container);
            } catch (err) {
              console.error('Lỗi khi xóa sản phẩm:', err);
              showToast(err.message || 'Không thể xóa sản phẩm', 'error');
            }
          })();
        }
        return;
      }
    });

    // 8. Nhập trực tiếp số lượng tồn kho vào ô input
    container.addEventListener('change', (e) => {
      const stockInput = e.target.closest('.input-stock-quick');
      if (stockInput) {
        const id = stockInput.getAttribute('data-id');
        const name = stockInput.getAttribute('data-name') || id;
        const newStock = Math.max(0, parseInt(stockInput.value, 10) || 0);
        stockInput.value = newStock;
        
        inventoryService.setStock(id, newStock);
        showToast(`Đã cập nhật tồn kho cho "${name}": ${newStock} chiếc`, 'success');
        this.render(container);
      }
    });

    container.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const stockInput = e.target.closest('.input-stock-quick');
        if (stockInput) {
          stockInput.blur(); // Trigger change event
        }
      }
    });

    // 9. Nút Làm Mới kho sản phẩm
    const refreshBtn = container.querySelector('#admin-refresh-products-btn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', async () => {
        refreshBtn.disabled = true;
        refreshBtn.innerHTML = `
          <svg class="animate-spin w-3.5 h-3.5 text-stone-600" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          <span>Đang tải...</span>
        `;
        await this.render(container);
        showToast({
          title: 'Đã làm mới kho hàng!',
          message: 'Danh mục sản phẩm đã được đồng bộ chuẩn xác từ SQLite.',
          type: 'success'
        });
      });
    }
  }
};

export default productsTab;
