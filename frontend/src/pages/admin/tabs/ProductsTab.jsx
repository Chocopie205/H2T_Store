import React, { useState, useEffect, useCallback } from 'react';
import { productService } from '../../../services/productService.js';
import { formatVND } from '../../../utils/formatters.js';
import { inventoryService } from '../../../services/inventoryService.js';
import { showToast } from '../../../components/Toast.jsx';
import { apiClient } from '../../../services/apiClient.js';
import { API_ENDPOINTS } from '../../../constants/apiEndpoints.js';
import AddProductModal from './AddProductModal.jsx';

export default function ProductsTab() {
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentFilter, setCurrentFilter] = useState('all'); // 'all' | 'in_stock' | 'low_stock' | 'out_of_stock'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProductToEdit, setSelectedProductToEdit] = useState(null);
  const [viewingProductStock, setViewingProductStock] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await productService.fetchAllProducts({ page: 0, size: 100 });
      setAllProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Lỗi nạp sản phẩm:', err);
      showToast('Không thể tải danh sách sản phẩm', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    const handleStockUpdate = () => {
      fetchProducts();
    };
    window.addEventListener('h2t:stock-updated', handleStockUpdate);
    return () => window.removeEventListener('h2t:stock-updated', handleStockUpdate);
  }, [fetchProducts]);

  // Totals
  const calculateTotals = () => {
    let totalStock = 0;
    let totalSales = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;
    let inStockCount = 0;

    allProducts.forEach((p) => {
      const inv = inventoryService.getInventory(p.id, p);
      totalStock += inv.stock;
      totalSales += inv.salesCount;
      if (inv.stock === 0) {
        outOfStockCount++;
      } else if (inv.stock <= 10) {
        lowStockCount++;
      } else {
        inStockCount++;
      }
    });

    return { totalStock, totalSales, lowStockCount, outOfStockCount, inStockCount };
  };

  const totals = calculateTotals();

  const handleRefresh = async () => {
    setRefreshing(true);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('h2t_real_products_cache');
    }
    await fetchProducts();
    showToast({
      title: 'Đã làm mới kho hàng!',
      message: 'Danh mục sản phẩm đã được đồng bộ chuẩn xác từ SQLite.',
      type: 'success',
    });
  };

  const handleEdit = (p) => {
    setSelectedProductToEdit(p);
    setIsModalOpen(true);
  };

  const handleDelete = async (id, name) => {
    if (
      window.confirm(
        `Bạn có chắc chắn muốn xóa sản phẩm "${name}" (Mã ID: ${id}) không?\n\nSản phẩm sẽ bị xóa hoàn toàn khỏi hệ thống.`
      )
    ) {
      try {
        await apiClient.delete(`${API_ENDPOINTS.ADMIN.PRODUCTS}/${id}`);
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem('h2t_real_products_cache');
        }
        await fetchProducts();
        showToast(`Đã xóa sản phẩm "${name}" khỏi kho hàng thành công!`, 'info');
      } catch (err) {
        console.error('Lỗi khi xóa sản phẩm:', err);
        showToast(err.message || 'Không thể xóa sản phẩm', 'error');
      }
    }
  };

  const q = searchQuery.toLowerCase().trim();
  const filtered = allProducts.filter((p) => {
    const matchQuery =
      (p.name || '').toLowerCase().includes(q) ||
      (p.id || '').toLowerCase().includes(q) ||
      (p.subCategory && p.subCategory.toLowerCase().includes(q)) ||
      (p.subCategoryName && p.subCategoryName.toLowerCase().includes(q));
    if (!matchQuery) return false;

    const inv = inventoryService.getInventory(p.id, p);
    if (currentFilter === 'in_stock') return inv.stock > 10;
    if (currentFilter === 'low_stock') return inv.stock > 0 && inv.stock <= 10;
    if (currentFilter === 'out_of_stock') return inv.stock === 0;
    return true;
  });

  return (
    <div className="space-y-4 w-full max-w-7xl pb-10">
      {/* Action & Filter Bar */}
      <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-4">
        {/* Hàng 1 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-80 md:w-96">
            <input
              type="text"
              id="admin-product-search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm mã ID, tên, danh mục sản phẩm..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-medium text-ink placeholder:text-stone-400 focus:outline-none focus:border-ink focus:bg-white focus:ring-1 focus:ring-ink/10 transition"
              style={{ paddingLeft: '38px' }}
            />
            <svg
              className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              id="admin-refresh-products-btn"
              onClick={handleRefresh}
              disabled={refreshing}
              className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-95 whitespace-nowrap shadow-2xs"
              title="Làm mới kho sản phẩm từ SQLite"
            >
              {refreshing ? (
                <svg
                  className="animate-spin w-3.5 h-3.5 text-stone-600"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
              ) : (
                <svg
                  className="w-3.5 h-3.5 text-stone-600"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                  />
                </svg>
              )}
              <span>{refreshing ? 'Đang tải...' : 'Làm Mới'}</span>
            </button>
            <button
              type="button"
              id="btn-admin-add-product"
              onClick={() => {
                setSelectedProductToEdit(null);
                setIsModalOpen(true);
              }}
              className="px-5 py-2.5 rounded-xl bg-ink hover:bg-neutral-800 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-xs transition cursor-pointer active:scale-95 whitespace-nowrap"
              title="Thêm sản phẩm mới vào danh mục"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              <span>Thêm Sản Phẩm Mới</span>
            </button>
          </div>
        </div>

        {/* Hàng 2 */}
        <div className="pt-3.5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
          <div
            className="flex flex-wrap items-center gap-1 p-1 bg-stone-100/70 rounded-2xl border border-stone-200/60"
            id="admin-product-filters"
          >
            <button
              type="button"
              onClick={() => setCurrentFilter('all')}
              className={`btn-stock-filter px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${currentFilter === 'all' ? 'bg-ink text-white shadow-xs' : 'text-stone-600 hover:text-ink hover:bg-white/60'}`}
              data-filter="all"
            >
              <span>Tất cả</span>
              <span
                className={`stock-badge min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-mono font-bold inline-flex items-center justify-center ${currentFilter === 'all' ? 'bg-white/20 text-white' : 'bg-stone-200 text-stone-700'}`}
              >
                {allProducts.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentFilter('in_stock')}
              className={`btn-stock-filter px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${currentFilter === 'in_stock' ? 'bg-ink text-white shadow-xs' : 'text-stone-600 hover:text-ink hover:bg-white/60'}`}
              data-filter="in_stock"
            >
              <span>Còn hàng</span>
              <span
                className={`stock-badge min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-mono font-bold inline-flex items-center justify-center ${currentFilter === 'in_stock' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'}`}
              >
                {totals.inStockCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentFilter('low_stock')}
              className={`btn-stock-filter px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${currentFilter === 'low_stock' ? 'bg-ink text-white shadow-xs' : 'text-stone-600 hover:text-ink hover:bg-white/60'}`}
              data-filter="low_stock"
            >
              <span>Sắp hết</span>
              <span
                className={`stock-badge min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-mono font-bold inline-flex items-center justify-center ${currentFilter === 'low_stock' ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800'}`}
              >
                {totals.lowStockCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentFilter('out_of_stock')}
              className={`btn-stock-filter px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${currentFilter === 'out_of_stock' ? 'bg-ink text-white shadow-xs' : 'text-stone-600 hover:text-ink hover:bg-white/60'}`}
              data-filter="out_of_stock"
            >
              <span>Hết hàng</span>
              <span
                className={`stock-badge min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-mono font-bold inline-flex items-center justify-center ${currentFilter === 'out_of_stock' ? 'bg-white/20 text-white' : 'bg-rose-100 text-rose-800'}`}
              >
                {totals.outOfStockCount}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-stone-500 font-medium">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-stone-600 font-medium">Hệ thống kho hàng</span>
            <span className="text-stone-300">•</span>
            <span className="text-stone-400 text-[11px]">Đồng bộ thời gian thực</span>
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden flex flex-col">
        <div
          className="overflow-x-auto overflow-y-auto max-h-[580px] custom-scrollbar scroll-smooth"
          id="admin-products-scroll-container"
        >
          <table className="w-full text-left text-xs border-collapse" id="admin-products-table">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500 uppercase tracking-wider text-[10px] font-bold bg-stone-50/80">
                <th className="py-3.5 px-4 min-w-[260px] text-left">Sản phẩm</th>
                <th className="py-3.5 px-3 min-w-[130px] text-left">Danh mục</th>
                <th className="py-3.5 px-3 min-w-[100px] text-right whitespace-nowrap">Giá bán</th>
                <th className="py-3.5 px-3 min-w-[100px] text-center whitespace-nowrap">Tồn kho</th>
                <th className="py-3.5 px-3 min-w-[110px] text-center whitespace-nowrap">
                  Trạng thái
                </th>
                <th className="py-3.5 px-4 min-w-[130px] text-right whitespace-nowrap">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 bg-white" id="admin-products-tbody">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-16 px-4 text-center">
                    <div className="max-w-sm mx-auto flex flex-col items-center">
                      <div className="w-16 h-16 rounded-3xl bg-stone-100 border border-stone-200/80 flex items-center justify-center text-stone-400 mb-3 shadow-2xs">
                        <svg
                          className="w-8 h-8 text-stone-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.5"
                            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                          />
                        </svg>
                      </div>
                      <h4 className="text-sm font-bold text-ink mb-1.5">
                        {allProducts.length === 0
                          ? 'Kho Hàng Chưa Có Sản Phẩm Nào'
                          : 'Không tìm thấy sản phẩm phù hợp'}
                      </h4>
                      <p className="text-xs text-stone-500 mb-5 leading-relaxed">
                        {allProducts.length === 0
                          ? 'Kho hàng đang trống. Hãy bấm nút bên dưới để bắt đầu tự tay thêm sản phẩm của bạn!'
                          : 'Thử thay đổi từ khóa tìm kiếm hoặc bấm nút "Tất cả" để xem danh sách sản phẩm.'}
                      </p>
                      {allProducts.length === 0 && (
                        <button
                          type="button"
                          id="btn-empty-add-product"
                          onClick={() => {
                            setSelectedProductToEdit(null);
                            setIsModalOpen(true);
                          }}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink hover:bg-neutral-800 text-white text-xs font-semibold cursor-pointer shadow-xs transition active:scale-95"
                        >
                          <svg className="w-4 h-4 fill-none stroke-current" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M12 4v16m8-8H4"
                            />
                          </svg>
                          <span>+ Thêm Sản Phẩm Mới Ngay</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const inv = inventoryService.getInventory(p.id, p);
                  const sizesList = Array.isArray(p.sizes)
                    ? p.sizes.join(', ')
                    : typeof p.sizes === 'string'
                      ? p.sizes
                      : 'Tiêu chuẩn';

                  let statusBadge = null;
                  if (inv.stock === 0) {
                    statusBadge = (
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-700 bg-rose-100 px-2.5 py-1 rounded-full border border-rose-300 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse"></span>
                        🚫 HẾT HÀNG
                      </span>
                    );
                  } else if (inv.stock <= 10) {
                    statusBadge = (
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-1 rounded-full border border-amber-200 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                        Sắp Hết ({inv.stock})
                      </span>
                    );
                  } else {
                    statusBadge = (
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        Còn Hàng
                      </span>
                    );
                  }

                  return (
                    <tr
                      key={p.id}
                      className={`${inv.stock === 0 ? 'bg-rose-50/25 hover:bg-rose-50/40' : 'hover:bg-stone-50/80'} transition group/row`}
                      data-product-id={p.id}
                    >
                      {/* 1. Sản phẩm */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative w-10 h-12 shrink-0">
                            <img
                              src={p.image || p.thumbnail || (p.images && p.images[0]) || ''}
                              alt={p.name}
                              className={`w-10 h-12 object-cover rounded-lg border border-stone-200 bg-stone-100 ${inv.stock === 0 ? 'grayscale opacity-75' : ''}`}
                              onError={(e) => {
                                e.currentTarget.src =
                                  'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=150';
                              }}
                            />
                            {inv.stock === 0 && (
                              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-600 text-white flex items-center justify-center text-[8px] font-bold shadow-xs">
                                ✕
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => setViewingProductStock(p)}
                              className="font-bold text-ink truncate text-left max-w-xs md:max-w-sm lg:max-w-md xl:max-w-xl hover:text-stone-600 hover:underline cursor-pointer block transition"
                              title="Bấm để xem chi tiết số lượng còn của từng size"
                            >
                              {p.name}
                            </button>
                            <div className="text-[10px] text-stone-400 font-mono flex items-center gap-1.5 mt-0.5">
                              <span>ID: {p.id}</span>
                              <span>•</span>
                              <span
                                className="text-stone-500 truncate max-w-[180px]"
                                title={`Kích thước: ${sizesList}`}
                              >
                                Size: {sizesList}
                              </span>
                              {inv.salesCount > 0 && (
                                <>
                                  <span>•</span>
                                  <span className="text-stone-500 font-sans font-normal whitespace-nowrap">
                                    Đã bán:{' '}
                                    <strong className="text-stone-700 font-mono font-bold">
                                      {inv.salesCount.toLocaleString('vi-VN')}
                                    </strong>
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* 2. Danh mục */}
                      <td className="py-3 px-3 text-stone-600 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 text-[11px] font-medium border border-stone-200/60">
                          {p.subCategoryName || p.subCategory || 'LifeWear'}
                        </span>
                      </td>

                      {/* 3. Giá bán */}
                      <td className="py-3 px-3 text-right font-bold text-ink font-mono whitespace-nowrap text-xs">
                        {formatVND(p.price)}
                      </td>

                      {/* 4. Tồn kho - Chỉ hiển thị mình số tổng */}
                      <td className="py-3 px-3 whitespace-nowrap text-center">
                        <button
                          type="button"
                          onClick={() => setViewingProductStock(p)}
                          className={`inline-flex items-center justify-center font-mono font-bold text-xs min-w-[36px] px-3 py-1 rounded-full shadow-2xs transition cursor-pointer hover:scale-105 active:scale-95 ${
                            inv.stock === 0
                              ? 'text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100'
                              : inv.stock <= 10
                                ? 'text-amber-800 bg-amber-50 border border-amber-200 hover:bg-amber-100'
                                : 'text-stone-700 bg-stone-100 border border-stone-200/80 hover:bg-stone-200/80'
                          }`}
                          title="Bấm để xem chi tiết số lượng còn lại của từng size"
                        >
                          {inv.stock}
                        </button>
                      </td>

                      {/* 5. Trạng thái */}
                      <td className="py-3 px-3 text-center whitespace-nowrap">{statusBadge}</td>

                      {/* 6. Thao tác */}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEdit(p)}
                            className="btn-edit-prod inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-ink hover:text-white text-stone-700 text-xs font-semibold transition border border-stone-200 cursor-pointer shadow-2xs"
                            title="Chỉnh sửa thông tin chi tiết sản phẩm"
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                              />
                            </svg>
                            <span>Sửa</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(p.id, p.name)}
                            className="btn-delete-prod inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-600 text-xs font-semibold transition border border-rose-200 cursor-pointer shadow-2xs"
                            title="Xóa vĩnh viễn sản phẩm khỏi hệ thống"
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                            <span>Xóa</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-stone-50/80 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span id="admin-products-count-text">
              Hiển thị {filtered.length} / {allProducts.length} sản phẩm trong kho
            </span>
          </div>
          <span className="text-[11px] text-stone-400 font-mono">
            ↕️ Cuộn từ trên xuống để duyệt toàn bộ danh mục sản phẩm
          </span>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      <AddProductModal
        isOpen={isModalOpen}
        productToEdit={selectedProductToEdit}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedProductToEdit(null);
        }}
        onSaved={fetchProducts}
      />

      {/* Modal Xem Chi Tiết Tồn Kho Theo Size (Khi ấn vào sản phẩm) */}
      {viewingProductStock && (
        <div
          className="fixed inset-0 z-[9999] bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewingProductStock(null);
          }}
        >
          <div className="bg-white w-full max-w-lg rounded-3xl border border-stone-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col">
            {/* Header */}
            <div className="p-5 sm:p-6 border-b border-stone-100 flex items-start justify-between bg-stone-50/70">
              <div className="flex items-center gap-3.5">
                <img
                  src={viewingProductStock.image || viewingProductStock.thumbnail || ''}
                  alt={viewingProductStock.name}
                  className="w-14 h-16 object-cover rounded-xl border border-stone-200 bg-white shrink-0 shadow-2xs"
                  onError={(e) => {
                    e.currentTarget.src =
                      'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=150';
                  }}
                />
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-stone-500 uppercase tracking-wider mb-1">
                    <span>{viewingProductStock.subCategoryName || 'LifeWear'}</span>
                    <span>•</span>
                    <span>ID: {viewingProductStock.id}</span>
                  </div>
                  <h3 className="font-bold text-ink text-base leading-snug line-clamp-2">
                    {viewingProductStock.name}
                  </h3>
                  <div className="text-xs font-mono font-bold text-stone-700 mt-1">
                    {formatVND(viewingProductStock.price)}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingProductStock(null)}
                className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500 hover:text-ink flex items-center justify-center transition cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="p-5 sm:p-6 space-y-5">
              {/* Tổng tồn kho */}
              {(() => {
                const inv = inventoryService.getInventory(
                  viewingProductStock.id,
                  viewingProductStock
                );
                const sizeEntries = Object.entries(inv.sizeStock || {});
                return (
                  <>
                    <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-medium text-stone-500 block mb-0.5">
                          Tổng số lượng tồn kho
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-2xl font-bold font-mono text-ink">{inv.stock}</span>
                          <span className="text-xs text-stone-400">sản phẩm</span>
                        </div>
                      </div>
                      <div>
                        {inv.stock === 0 ? (
                          <span className="px-3 py-1 rounded-full text-xs font-bold text-rose-700 bg-rose-100 border border-rose-200">
                            🚫 Hết Hàng
                          </span>
                        ) : inv.stock <= 10 ? (
                          <span className="px-3 py-1 rounded-full text-xs font-bold text-amber-800 bg-amber-100 border border-amber-200">
                            ⚠️ Sắp Hết Hàng
                          </span>
                        ) : (
                          <span className="px-3 py-1 rounded-full text-xs font-bold text-emerald-800 bg-emerald-100 border border-emerald-200">
                            ✓ Đang Còn Hàng
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Chi tiết từng Size */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                          Chi Tiết Từng Kích Cỡ (Sizes)
                        </h4>
                        <span className="text-[11px] text-stone-400 font-mono">
                          {sizeEntries.length} size khả dụng
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {sizeEntries.map(([sz, qty]) => {
                          const pct = inv.stock > 0 ? Math.round((qty / inv.stock) * 100) : 0;
                          return (
                            <div
                              key={sz}
                              className={`p-3.5 rounded-2xl border transition-all ${
                                qty === 0
                                  ? 'bg-rose-50/50 border-rose-200/80'
                                  : qty <= 3
                                    ? 'bg-amber-50/40 border-amber-200/80'
                                    : 'bg-white border-stone-200 hover:border-stone-300 shadow-2xs'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-2">
                                <span className="w-8 h-8 rounded-xl bg-stone-100 text-ink font-mono font-bold text-sm flex items-center justify-center border border-stone-200/60 shadow-2xs">
                                  {sz}
                                </span>
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                    qty === 0
                                      ? 'bg-rose-100 text-rose-700'
                                      : qty <= 3
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-emerald-100 text-emerald-800'
                                  }`}
                                >
                                  {qty === 0 ? 'Hết hàng' : `Còn ${qty}`}
                                </span>
                              </div>
                              <div className="space-y-1">
                                <div className="flex justify-between text-[11px] font-mono">
                                  <span className="text-stone-400">Số lượng:</span>
                                  <span className="font-bold text-ink">{qty} cái</span>
                                </div>
                                <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full transition-all duration-500 ${qty === 0 ? 'bg-rose-400' : qty <= 3 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                    style={{ width: `${Math.min(100, pct)}%` }}
                                  ></div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>

            {/* Footer */}
            <div className="p-4 px-6 border-t border-stone-100 bg-stone-50/50 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setViewingProductStock(null)}
                className="px-4 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-xs font-semibold text-stone-700 transition cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={() => {
                  const pToEdit = viewingProductStock;
                  setViewingProductStock(null);
                  handleEdit(pToEdit);
                }}
                className="px-5 py-2.5 rounded-xl bg-ink hover:bg-neutral-800 text-xs font-semibold text-white transition cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
                <span>Chỉnh Sửa Kho Hàng</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
