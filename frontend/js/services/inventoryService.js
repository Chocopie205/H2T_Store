/**
 * inventoryService.js
 * Quản lý kho hàng & số lượng bán H2T LifeWear 2026:
 * - Lưu trữ và truy xuất tồn kho (Stock) & số lượng bán (Sales Count) theo từng sản phẩm
 * - Cho phép Quản trị viên cập nhật nhanh tồn kho trực tiếp từ bảng quản trị
 * - Tự động đồng bộ trừ kho khi khách hàng tạo đơn hàng mới
 * - Phát sự kiện 'h2t:stock-updated' để cập nhật giao diện thời gian thực
 */

import { storageService } from './storageService.js';
import { STORAGE_KEYS } from '../constants/storageKeys.js';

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
      window.dispatchEvent(new CustomEvent('h2t:stock-updated', {
        detail: { inventory: this._inventoryMap }
      }));
    }
  }

  /**
   * Lấy thông tin tồn kho và số lượng bán của một sản phẩm
   * @param {string} productId
   * @param {Object} fallbackProduct
   * @returns {{ stock: number, salesCount: number, status: 'in_stock' | 'low_stock' | 'out_of_stock' }}
   */
  getInventory(productId, fallbackProduct = null) {
    if (!this._inventoryMap[productId]) {
      const defaultStock = fallbackProduct?.stockQuantity !== undefined
        ? fallbackProduct.stockQuantity
        : (fallbackProduct?.stock !== undefined ? fallbackProduct.stock : 50);
      const defaultSales = fallbackProduct?.salesCount !== undefined ? fallbackProduct.salesCount : 0;
      this._inventoryMap[productId] = {
        stock: defaultStock,
        salesCount: defaultSales
      };
      this._saveInventory();
    }

    const item = this._inventoryMap[productId];
    const stock = Math.max(0, Number(item.stock) || 0);
    const salesCount = Math.max(0, Number(item.salesCount) || 0);

    let status = 'in_stock';
    if (stock === 0) {
      status = 'out_of_stock';
    } else if (stock <= 10) {
      status = 'low_stock';
    }

    return { stock, salesCount, status };
  }

  /**
   * Cập nhật số lượng tồn kho cho sản phẩm
   * @param {string} productId
   * @param {number} newStock
   */
  setStock(productId, newStock) {
    const current = this.getInventory(productId);
    const stock = Math.max(0, Math.floor(Number(newStock) || 0));
    this._inventoryMap[productId] = {
      ...current,
      stock
    };
    this._saveInventory();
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
      salesCount
    };
    this._saveInventory();
    return this._inventoryMap[productId];
  }

  /**
   * Tự động trừ kho và tăng số lượng bán khi có đơn hàng
   * @param {Array<{id: string, quantity: number}>} items
   */
  recordOrderSale(items = []) {
    if (!Array.isArray(items)) return;
    let changed = false;

    items.forEach(item => {
      const pId = item.id || item.productId;
      const qty = Number(item.quantity) || 1;
      if (pId) {
        const current = this.getInventory(pId);
        const newStock = Math.max(0, current.stock - qty);
        const newSales = current.salesCount + qty;
        this._inventoryMap[pId] = {
          stock: newStock,
          salesCount: newSales
        };
        changed = true;
      }
    });

    if (changed) {
      this._saveInventory();
    }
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
