/**
 * orderService.js
 * Quản lý đơn hàng H2T LifeWear:
 * - Tạo đơn hàng mới, sinh mã định danh H2T-XXXXXX
 * - Lưu trữ LocalStorage với key 'h2t_orders'
 * - Cập nhật trạng thái sử dụng của Voucher sau khi đặt hàng
 * - Tra cứu lịch sử đơn hàng theo email khách hàng
 */

import { authService } from './authService.js';
import { cartService } from './cartService.js';
import { inventoryService } from './inventoryService.js';
import { apiClient } from './apiClient.js';
import { STORAGE_KEYS } from '../constants/storageKeys.js';

const ORDERS_STORAGE_KEY = 'h2t_orders';

function getDefaultMockOrders() {
  return [];
}

export const orderService = {
  /**
   * Lấy toàn bộ đơn hàng trong hệ thống (100% dữ liệu thực từ SQLite / LocalStorage)
   * Tuyệt đối không tự động sinh đơn hàng giả lập
   * @returns {Array}
   */
  getAllOrders() {
    try {
      const data = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (!data) return [];
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error('Lỗi khi đọc đơn hàng:', e);
      return [];
    }
  },

  /**
   * Lấy danh sách đơn hàng theo email khách hàng
   * @param {string} email
   * @returns {Array}
   */
  getOrdersByEmail(email) {
    if (!email) return [];
    const all = this.getAllOrders();
    const cleanEmail = email.trim().toLowerCase();
    return all.filter((o) => (o.customer?.email || '').trim().toLowerCase() === cleanEmail);
  },

  /**
   * Lấy danh sách đơn hàng cho người dùng hiện tại
   * @param {Object} user
   * @returns {Array}
   */
  getOrdersForUser(user) {
    if (!user) return [];
    const all = this.getAllOrders();

    const email = (user.email || '').trim().toLowerCase();
    const userId = user.id || null;

    // Lọc đơn theo đúng userId hoặc email của tài khoản
    return (all || []).filter((o) => {
      if (!o || typeof o !== 'object') return false;

      // Khớp theo userId
      if (userId && (o.userId === userId || o.customerId === userId)) return true;

      // Khớp theo email
      const orderEmail = (o.customer?.email || '').trim().toLowerCase();
      if (email && orderEmail && orderEmail === email) return true;

      return false;
    });
  },

  /**
   * Đồng bộ danh sách đơn hàng mới nhất từ SQLite backend API (/api/orders/my-orders)
   * @param {Object} user
   */
  async syncMyOrders(user) {
    if (!user) return [];
    try {
      const token =
        localStorage.getItem('h2t_auth_token') || localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      if (!token) return [];

      const resp = await apiClient.get(`/orders/my-orders?_t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const backendOrders = resp.data?.data || resp.data || [];
      if (Array.isArray(backendOrders)) {
        const mapped = backendOrders.map((bo) => {
          const rawStatus = (bo.status || 'PENDING').toLowerCase();
          return {
            ...bo,
            status: rawStatus,
            statusLabel:
              bo.statusLabel ||
              (rawStatus === 'confirmed'
                ? 'Đã xác nhận'
                : rawStatus === 'shipping'
                  ? 'Đang giao hàng'
                  : rawStatus === 'completed'
                    ? 'Đã giao thành công'
                    : 'Chờ xác nhận'),
            userId: bo.userId || user.id,
            total: bo.summary?.total || bo.total || 0,
            createdAt: bo.createdAt || new Date().toISOString(),
          };
        });
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(mapped));
        return mapped;
      }
    } catch (e) {
      console.warn('Không thể đồng bộ my-orders từ SQLite backend:', e);
    }
    return [];
  },

  /**
   * Lấy chi tiết một đơn hàng theo mã
   * @param {string} orderId
   */
  getOrderById(orderId) {
    if (!orderId) return null;
    const all = this.getAllOrders();
    return all.find((o) => o.id === orderId) || null;
  },

  /**
   * Tạo đơn hàng mới từ giỏ hàng hiện tại
   * @param {Object} payload
   * @returns {Object} Đơn hàng vừa tạo
   */
  async createOrder({
    customer = {},
    shippingMethod = 'standard',
    paymentMethod = 'cod',
    note = '',
    customItems = null,
    isBuyNow = false,
  } = {}) {
    const items =
      customItems ||
      (isBuyNow ? [cartService.getBuyNowItem()].filter(Boolean) : cartService.getItems());
    if (!items || items.length === 0) {
      throw new Error('Không có sản phẩm nào để tạo đơn hàng');
    }

    // 1. Tính toán tài chính
    const subtotal = cartService.getSubtotal(items);
    const appliedVoucher = cartService.getAppliedVoucher();
    const discount = cartService.getDiscountAmount(subtotal);
    const shippingFee = cartService.getShippingFee(subtotal, shippingMethod);
    const total = Math.max(0, subtotal - discount + shippingFee);

    // 2. Tạo mã đơn hàng độc bản
    const randomDigits = Math.floor(100000 + Math.random() * 900000);
    const orderId = `H2T-${randomDigits}`;

    // 3. Chuẩn bị đối tượng đơn hàng
    const currentUser = authService.getCurrentUser();
    const order = {
      id: orderId,
      userId: customer.userId || currentUser?.id || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'pending', // 'pending' | 'confirmed' | 'shipping' | 'completed' | 'cancelled'
      statusLabel: 'Chờ xác nhận',
      customer: {
        fullName: customer.fullName || 'Khách hàng H2T',
        phone: customer.phone || '',
        email: customer.email || '',
        province: customer.province || '',
        district: customer.district || '',
        ward: customer.ward || '',
        address: customer.address || '',
        fullAddress: [customer.address, customer.ward, customer.district, customer.province]
          .filter(Boolean)
          .join(', '),
        notes: note || '',
      },
      items: [...items],
      shipping: {
        method: shippingMethod,
        label: shippingMethod === 'express' ? 'Giao Hỏa Tốc 2H' : 'Giao Tiêu Chuẩn Toàn Quốc',
        fee: shippingFee,
        estimatedDays: shippingMethod === 'express' ? 'Trong ngày' : '2 - 4 ngày',
      },
      payment: {
        method: paymentMethod,
        label:
          paymentMethod === 'bank_transfer'
            ? 'Chuyển khoản QR Ngân hàng (VietQR)'
            : paymentMethod === 'momo'
              ? 'Ví Điện Tử MoMo'
              : 'Thanh toán tiền mặt khi nhận hàng (COD)',
        isPaid: false,
      },
      summary: {
        subtotal,
        discount,
        shippingFee,
        total,
        voucherCode: appliedVoucher ? appliedVoucher.code : null,
        voucherTitle: appliedVoucher ? appliedVoucher.title : null,
      },
    };

    // 4. Đồng bộ tạo đơn hàng với backend API (cập nhật DB SQLite và đánh dấu user_vouchers isUsed)
    try {
      const backendItems = items.map((it) => ({
        productId: it.id || it.productId || 'prod-01',
        quantity: Number(it.quantity) || 1,
        size: it.size || 'M',
        color: it.color || '#000000',
      }));

      const backendReq = {
        fullName: customer.fullName || 'Khách hàng H2T',
        phone: customer.phone || '',
        email: customer.email || '',
        province: customer.province || '',
        district: customer.district || '',
        ward: customer.ward || '',
        address: customer.address || '',
        notes: note || '',
        shippingMethod: shippingMethod || 'standard',
        paymentMethod: paymentMethod || 'cod',
        voucherCode: appliedVoucher ? appliedVoucher.code : null,
        items: backendItems,
      };

      const resp = await apiClient.post('/orders', backendReq);
      if (resp && resp.data && resp.data.data) {
        const bo = resp.data.data;
        order.id = bo.id || order.id;
        order.createdAt = bo.createdAt || order.createdAt;
        if (bo.summary) {
          order.summary = {
            subtotal: bo.summary.subtotal != null ? bo.summary.subtotal : order.summary.subtotal,
            discount: bo.summary.discount != null ? bo.summary.discount : order.summary.discount,
            shippingFee:
              bo.summary.shippingFee != null ? bo.summary.shippingFee : order.summary.shippingFee,
            total: bo.summary.total != null ? bo.summary.total : order.summary.total,
            voucherCode: bo.summary.voucherCode || order.summary.voucherCode,
            voucherTitle: bo.summary.voucherTitle || order.summary.voucherTitle,
          };
        }
      }
    } catch (e) {
      console.error('Lỗi khi tạo đơn hàng trên server:', e);
      const msg =
        e.data?.message || e.message || 'Không thể tạo đơn hàng trên hệ thống. Vui lòng thử lại!';
      throw new Error(msg);
    }

    // 5. Tự động trừ kho và cập nhật số lượng đã bán
    try {
      await inventoryService.deductOrderItems(order.items, order.id);
    } catch (e) {
      console.warn('Lỗi trừ kho khi tạo đơn hàng:', e);
    }

    // 6. Xóa giỏ hàng & voucher sau khi đặt thành công
    if (isBuyNow) {
      cartService.clearBuyNowItem();
    } else {
      cartService.clearCart();
    }
    cartService.removeVoucher();

    // 7. Bắn sự kiện đơn hàng được tạo
    window.dispatchEvent(new CustomEvent('h2t:order-created', { detail: { order } }));

    return order;
  },

  /**
   * Khách hàng xác nhận đã nhận hàng - Cập nhật trực tiếp lên SQLite CSDL và đồng bộ sang Admin
   * @param {string} orderId
   */
  async confirmOrderReceived(orderId) {
    if (!orderId) throw new Error('Mã đơn hàng không hợp lệ');

    const token =
      localStorage.getItem('h2t_auth_token') || localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    const res = await apiClient.put(
      `/orders/${encodeURIComponent(orderId)}/received`,
      {},
      { headers }
    );
    const updatedOrder = res.data?.data || res.data;

    // Cập nhật local storage
    const all = this.getAllOrders();
    const idx = all.findIndex((o) => o.id === orderId);
    if (idx !== -1) {
      all[idx].status = 'completed';
      all[idx].statusLabel = 'Đã giao thành công';
      all[idx].completedAt = new Date().toISOString();
      if (all[idx].payment) {
        all[idx].payment.isPaid = true;
      }
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(all));

      // Tự động đảm bảo trừ kho và cập nhật số lượng bán
      if (all[idx].items && all[idx].items.length > 0) {
        try {
          await inventoryService.deductOrderItems(all[idx].items, orderId);
        } catch (e) {
          console.warn('Lỗi trừ kho khi xác nhận nhận hàng:', e);
        }
      }
    }

    // Kích hoạt realtime sync cho cả trang Admin và Store
    localStorage.setItem('h2t_order_sync_trigger', Date.now().toString());
    window.dispatchEvent(
      new CustomEvent('h2t:order-updated', { detail: { order: updatedOrder || all[idx] } })
    );

    return updatedOrder;
  },

  /**
   * Cập nhật trạng thái một đơn hàng
   * @param {string} orderId
   * @param {string} status 'pending' | 'shipping' | 'completed' | 'cancelled'
   * @param {string} statusLabel
   */
  async updateOrderStatus(orderId, status = 'completed', statusLabel = 'Đã giao thành công') {
    if (status === 'completed') {
      return await this.confirmOrderReceived(orderId);
    }
    const all = this.getAllOrders();
    const idx = all.findIndex((o) => o.id === orderId);
    if (idx !== -1) {
      all[idx].status = status;
      all[idx].statusLabel = statusLabel;
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(all));
      localStorage.setItem('h2t_order_sync_trigger', Date.now().toString());
      window.dispatchEvent(new CustomEvent('h2t:order-updated', { detail: { order: all[idx] } }));
      return all[idx];
    }
    return null;
  },

  /**
   * Đánh dấu tất cả đơn hàng thành Đã Giao Thành Công - Gọi backend SQLite
   */
  async completeAllOrders() {
    const token =
      localStorage.getItem('h2t_auth_token') || localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    try {
      await apiClient.put('/orders/receive-all', {}, { headers });
    } catch (e) {
      console.warn('Lỗi khi gọi API receive-all:', e);
    }

    const all = this.getAllOrders();
    all.forEach((o) => {
      o.status = 'completed';
      o.statusLabel = 'Đã giao thành công';
      o.completedAt = o.completedAt || new Date().toISOString();
      if (o.payment) {
        o.payment.isPaid = true;
      }
    });
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(all));
    localStorage.setItem('h2t_order_sync_trigger', Date.now().toString());
    window.dispatchEvent(new CustomEvent('h2t:order-updated'));
    return all;
  },
};
