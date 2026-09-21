/**
 * inventoryService.js
 * Quản lý kho hàng & số lượng bán H2T LifeWear 2026:
 * - Lưu trữ và truy xuất tồn kho (Stock) & số lượng bán (Sales Count) theo từng sản phẩm
 * - Bổ sung quản lý chi tiết tồn kho theo từng Size (Size-based Inventory Breakdown)
 * - Tự động đồng bộ trừ kho khi khách hàng tạo đơn hàng hoặc khi hoàn thành đơn
 * - Đối soát chính xác các đơn hàng trước đó (Reconcile Orders)
 * - Phát sự kiện 'h2t:stock-updated' để cập nhật giao diện thời gian thực
 */

import { storageService } from './storageService.js';
import { STORAGE_KEYS } from '../constants/storageKeys.js';
import { apiClient } from './apiClient.js';
import { getAdminAuthHeaders } from '../utils/authHelpers.js';

class InventoryService {
  constructor() {
    this._inventoryMap = this._loadInventory();
  }

  /**
   * Tải bản đồ kho từ LocalStorage hoặc khởi tạo giá trị ban đầu
   */
  _loadInventory() {
    const saved = storageService.get(STORAGE_KEYS.PRODUCT_INVENTORY, null);
    if (saved && typeof saved === 'object') {
      return saved;
    }
    return {};
  }

  /**
   * Lưu toàn bộ bản đồ kho vào LocalStorage
   */
  _saveInventory() {
    storageService.set(STORAGE_KEYS.PRODUCT_INVENTORY, this._inventoryMap);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('h2t:stock-updated', {
          detail: { inventory: this._inventoryMap },
        })
      );
    }
  }

  /**
   * Phân bổ đều số lượng tồn kho cho danh sách các kích cỡ (Sizes)
   * @param {number} totalStock
   * @param {Array<string>|string} sizes
   * @returns {Object.<string, number>}
   */
  distributeStockToSizes(totalStock, sizes = []) {
    let list = [];
    if (Array.isArray(sizes)) {
      list = sizes.filter(Boolean);
    } else if (typeof sizes === 'string') {
      list = sizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }

    if (list.length === 0) {
      list = ['S', 'M', 'L'];
    }

    const total = Math.max(0, Math.floor(Number(totalStock) || 0));
    const count = list.length;
    const base = Math.floor(total / count);
    const remainder = total % count;

    const result = {};
    list.forEach((sz, idx) => {
      result[sz] = base + (idx < remainder ? 1 : 0);
    });
    return result;
  }

  /**
   * Lấy thông tin tồn kho, số lượng bán và phân bổ theo size của sản phẩm
   * @param {string} productId
   * @param {Object} fallbackProduct
   * @returns {{ stock: number, salesCount: number, status: 'in_stock' | 'low_stock' | 'out_of_stock', sizeStock: Object.<string, number> }}
   */
  getInventory(productId, fallbackProduct = null) {
    let sizes = fallbackProduct?.sizes;
    if (typeof sizes === 'string') {
      sizes = sizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }

    if (!this._inventoryMap[productId]) {
      const defaultStock =
        fallbackProduct?.stockQuantity !== undefined
          ? fallbackProduct.stockQuantity
          : fallbackProduct?.stock !== undefined
            ? fallbackProduct.stock
            : 50;
      const defaultSales =
        fallbackProduct?.salesCount !== undefined ? fallbackProduct.salesCount : 0;

      const backendSizeStock =
        fallbackProduct?.sizeStock &&
        typeof fallbackProduct.sizeStock === 'object' &&
        Object.keys(fallbackProduct.sizeStock).length > 0
          ? fallbackProduct.sizeStock
          : null;
      const sizeStock = backendSizeStock || this.distributeStockToSizes(defaultStock, sizes);

      this._inventoryMap[productId] = {
        stock: defaultStock,
        salesCount: defaultSales,
        sizeStock,
      };
      this._saveInventory();
    } else {
      const item = this._inventoryMap[productId];
      const backendSizeStock =
        fallbackProduct?.sizeStock &&
        typeof fallbackProduct.sizeStock === 'object' &&
        Object.keys(fallbackProduct.sizeStock).length > 0
          ? fallbackProduct.sizeStock
          : null;
      if (backendSizeStock) {
        item.sizeStock = { ...backendSizeStock };
      } else if (!item.sizeStock || Object.keys(item.sizeStock).length === 0) {
        item.sizeStock = this.distributeStockToSizes(
          item.stock !== undefined ? item.stock : 50,
          sizes
        );
        this._saveInventory();
      }
    }

    const item = this._inventoryMap[productId];
    const sizeStock = item.sizeStock ? { ...item.sizeStock } : {};

    // Tổng tồn kho được tính chuẩn xác từ tổng các size nếu có
    const computedStock =
      Object.keys(sizeStock).length > 0
        ? Object.values(sizeStock).reduce((sum, v) => sum + Math.max(0, Number(v) || 0), 0)
        : Math.max(0, Number(item.stock) || 0);

    const stock = computedStock;
    const salesCount = Math.max(0, Number(item.salesCount) || 0);

    let status = 'in_stock';
    if (stock === 0) {
      status = 'out_of_stock';
    } else if (stock <= 10) {
      status = 'low_stock';
    }

    return { stock, salesCount, status, sizeStock };
  }

  /**
   * Cập nhật số lượng tồn kho cho sản phẩm (và tự động chia đều lại cho các size nếu chưa có chi tiết)
   * @param {string} productId
   * @param {number} newStock
   * @param {Array<string>} availableSizes
   */
  setStock(productId, newStock, availableSizes = null) {
    const current = this.getInventory(productId);
    const stock = Math.max(0, Math.floor(Number(newStock) || 0));

    // Tái phân bổ theo size
    const sizes =
      availableSizes || (current.sizeStock ? Object.keys(current.sizeStock) : ['S', 'M', 'L']);
    const sizeStock = this.distributeStockToSizes(stock, sizes);

    this._inventoryMap[productId] = {
      ...current,
      stock,
      sizeStock,
    };
    this._saveInventory();
    return this._inventoryMap[productId];
  }

  /**
   * Cập nhật chi tiết số lượng theo từng size cụ thể
   * @param {string} productId
   * @param {Object.<string, number>} newSizeStock
   * @param {number|null} explicitTotal
   */
  async setSizeStock(productId, newSizeStock = {}, explicitTotal = null) {
    const current = this.getInventory(productId);
    const cleanedSizeStock = {};
    let sumSizes = 0;

    Object.entries(newSizeStock).forEach(([sz, val]) => {
      const q = Math.max(0, Math.floor(Number(val) || 0));
      cleanedSizeStock[sz] = q;
      sumSizes += q;
    });

    const finalStock =
      explicitTotal !== null && explicitTotal !== undefined
        ? Math.max(0, Math.floor(Number(explicitTotal) || 0))
        : sumSizes;

    this._inventoryMap[productId] = {
      ...current,
      stock: finalStock,
      sizeStock: cleanedSizeStock,
    };
    this._saveInventory();

    // Đồng bộ lên SQLite backend
    try {
      const authHeaders = getAdminAuthHeaders();
      if (authHeaders) {
        await apiClient
          .put(
            `/admin/products/${productId}`,
            {
              stockQuantity: finalStock,
              sizeStock: JSON.stringify(cleanedSizeStock),
            },
            { headers: authHeaders }
          )
          .catch(() => {});
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem('h2t_real_products_cache');
        }
      }
    } catch (e) {}

    return this._inventoryMap[productId];
  }

  /**
   * Điều chỉnh tăng/giảm số lượng tồn kho (delta có thể âm hoặc dương)
   * @param {string} productId
   * @param {number} delta
   */
  adjustStock(productId, delta) {
    const current = this.getInventory(productId);
    const newStock = Math.max(0, current.stock + delta);
    return this.setStock(productId, newStock);
  }

  /**
   * Cập nhật số lượng đã bán cho sản phẩm
   * @param {string} productId
   * @param {number} newSalesCount
   */
  setSalesCount(productId, newSalesCount) {
    const current = this.getInventory(productId);
    const salesCount = Math.max(0, Math.floor(Number(newSalesCount) || 0));
    this._inventoryMap[productId] = {
      ...current,
      salesCount,
    };
    this._saveInventory();
    return this._inventoryMap[productId];
  }

  /**
   * Tự động trừ kho (cả tổng và chi tiết từng size) khi đặt hàng hoặc khách nhận hàng
   * @param {Array<{id: string, productId: string, quantity: number, size: string}>} items
   * @param {string} orderId Mã đơn hàng để tránh trừ trùng lặp
   */
  async deductOrderItems(items = [], orderId = null) {
    if (!Array.isArray(items) || items.length === 0) return;

    let deductedOrders = [];
    try {
      deductedOrders = JSON.parse(localStorage.getItem('h2t_deducted_orders') || '[]');
    } catch {}

    if (orderId && Array.isArray(deductedOrders) && deductedOrders.includes(orderId)) {
      return;
    }

    let changed = false;
    const updatedList = [];

    items.forEach((item) => {
      const pId = item.productId || item.id;
      const qty = Math.max(1, Number(item.quantity) || 1);
      const itemSize = item.size ? String(item.size).trim() : null;

      if (pId) {
        const current = this.getInventory(pId);
        const sizeStock = current.sizeStock ? { ...current.sizeStock } : {};

        // 1. Trừ chi tiết size
        if (itemSize && sizeStock[itemSize] !== undefined) {
          sizeStock[itemSize] = Math.max(0, sizeStock[itemSize] - qty);
        } else {
          // Nếu không chỉ định size, trừ vào size còn nhiều nhất
          const availableSizes = Object.keys(sizeStock);
          if (availableSizes.length > 0) {
            let maxSz = availableSizes[0];
            availableSizes.forEach((s) => {
              if ((sizeStock[s] || 0) > (sizeStock[maxSz] || 0)) {
                maxSz = s;
              }
            });
            sizeStock[maxSz] = Math.max(0, (sizeStock[maxSz] || 0) - qty);
          }
        }

        // 2. Tính lại tổng tồn kho từ các size
        const newStock =
          Object.keys(sizeStock).length > 0
            ? Object.values(sizeStock).reduce((sum, v) => sum + Math.max(0, Number(v) || 0), 0)
            : Math.max(0, current.stock - qty);

        const newSales = current.salesCount + qty;

        this._inventoryMap[pId] = {
          ...current,
          stock: newStock,
          salesCount: newSales,
          sizeStock,
        };
        changed = true;
        updatedList.push({ id: pId, stock: newStock, sizeStock });
      }
    });

    if (changed) {
      if (orderId) {
        deductedOrders.push(orderId);
        try {
          localStorage.setItem('h2t_deducted_orders', JSON.stringify(deductedOrders.slice(-200)));
        } catch {}
      }
      this._saveInventory();

      // Đồng bộ cập nhật thẳng vào CSDL SQLite Backend nếu có quyền Admin
      try {
        const authHeaders = getAdminAuthHeaders();
        if (authHeaders) {
          for (const u of updatedList) {
            await apiClient
              .put(
                `/admin/products/${u.id}`,
                {
                  stockQuantity: u.stock,
                  sizeStock: JSON.stringify(u.sizeStock),
                },
                { headers: authHeaders }
              )
              .catch(() => {});
          }
          if (typeof window !== 'undefined') {
            sessionStorage.removeItem('h2t_real_products_cache');
          }
        }
      } catch (e) {}
    }
  }

  /**
   * Đối soát và trừ kho chuẩn xác cho toàn bộ các đơn hàng thực tế
   * @param {Array} orders Danh sách đơn hàng từ CSDL
   */
  async reconcileOrders(orders = []) {
    if (!Array.isArray(orders) || orders.length === 0) return;

    let deductedOrders = [];
    try {
      deductedOrders = JSON.parse(localStorage.getItem('h2t_deducted_orders') || '[]');
    } catch {}

    for (const o of orders) {
      if (!deductedOrders.includes(o.id) && o.items && o.items.length > 0) {
        await this.deductOrderItems(o.items, o.id);
      }
    }
  }

  recordOrderSale(items = [], orderId = null) {
    return this.deductOrderItems(items, orderId);
  }

  /**
   * Lấy toàn bộ bản đồ tồn kho
   */
  getAllInventory() {
    return { ...this._inventoryMap };
  }
}

export const inventoryService = new InventoryService();
export default inventoryService;
