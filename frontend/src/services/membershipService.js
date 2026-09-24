/**
 * Quản lý Hạng Thành Viên & Điểm Tích Lũy H2T Membership Club 2026
 * Tự động tính điểm từ lịch sử đơn hàng của từng tài khoản người dùng
 */

import { authService } from './authService.js';
import { orderService } from './orderService.js';
import { apiClient } from './apiClient.js';

const GLOBAL_STORAGE_KEY = 'h2t_membership';

function getStorageKey(user) {
  const currentUser =
    user || (typeof authService !== 'undefined' ? authService.getCurrentUser() : null);
  if (currentUser && (currentUser.id || currentUser.email)) {
    return `${GLOBAL_STORAGE_KEY}_${(currentUser.id || currentUser.email).trim().toLowerCase()}`;
  }
  return GLOBAL_STORAGE_KEY;
}

export const membershipService = {
  /**
   * Lấy dữ liệu thành viên theo tài khoản (đồng bộ với CSDL SQLite Backend)
   */
  getData(user) {
    const currentUser =
      user || (typeof authService !== 'undefined' ? authService.getCurrentUser() : null);
    const key = getStorageKey(currentUser);

    // Kích hoạt đồng bộ ngầm từ API SQLite nếu có token
    if (typeof window !== 'undefined' && apiClient.getToken() && !this._syncing) {
      this._syncing = true;
      apiClient
        .get('/membership')
        .then((res) => {
          const serverData = res.data?.data || res.data;
          if (serverData && typeof serverData === 'object') {
            const current = this.getData(currentUser);
            const updated = {
              ...current,
              points: serverData.points ?? current.points,
              bonusPoints: serverData.bonusPoints ?? current.bonusPoints,
              spentPoints: serverData.spentPoints ?? current.spentPoints,
              totalSpent: serverData.totalSpent ?? current.totalSpent,
            };
            this.saveData(updated, currentUser);
          }
        })
        .catch(() => {})
        .finally(() => {
          this._syncing = false;
        });
    }

    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {}

    const initial = {
      points: 0,
      totalSpent: 0,
      claimedVouchers: [],
    };
    this.saveData(initial, currentUser);
    return initial;
  },

  /**
   * Tải trực tiếp dữ liệu thành viên từ API backend SQLite
   */
  async fetchData(user) {
    const currentUser =
      user || (typeof authService !== 'undefined' ? authService.getCurrentUser() : null);
    try {
      const res = await apiClient.get('/membership');
      const serverData = res.data?.data || res.data;
      if (serverData && typeof serverData === 'object') {
        const current = this.getData(currentUser);
        const updated = {
          ...current,
          points: serverData.points ?? current.points,
          bonusPoints: serverData.bonusPoints ?? current.bonusPoints,
          spentPoints: serverData.spentPoints ?? current.spentPoints,
          totalSpent: serverData.totalSpent ?? current.totalSpent,
        };
        this.saveData(updated, currentUser);
        return updated;
      }
    } catch (e) {
      console.warn('Lỗi khi tải dữ liệu membership từ backend:', e);
    }
    return this.getData(currentUser);
  },

  /**
   * Lưu dữ liệu thành viên theo tài khoản
   */
  saveData(data, user) {
    const key = getStorageKey(user);
    try {
      localStorage.setItem(key, JSON.stringify(data));
      window.dispatchEvent(new CustomEvent('h2t:membership-updated', { detail: { key, data } }));
    } catch (e) {
      console.warn('Lỗi khi lưu dữ liệu membership:', e);
    }
  },

  /**
   * Tính toán cấp bậc dựa trên lịch sử đơn hàng THỰC TẾ của người dùng đó
   */
  getTier(user) {
    const currentUser =
      user || (typeof authService !== 'undefined' ? authService.getCurrentUser() : null);

    // Lấy các đơn hàng thuộc về chính người dùng này
    let orders = [];
    if (currentUser && typeof orderService !== 'undefined' && orderService.getOrdersForUser) {
      orders = orderService.getOrdersForUser(currentUser) || [];
    }

    // Tổng chi tiêu thực tế lấy trực tiếp từ backend (chỉ tính các đơn COMPLETED)
    const loggedUser =
      (typeof authService !== 'undefined' ? authService.getCurrentUser() : null) || currentUser;
    const totalSpent = Number(loggedUser?.totalSpent || 0);

    // Tính điểm tích lũy: Cứ mỗi 10.000đ giá trị thanh toán thực tế = 1 điểm tích lũy
    // (Áp dụng cho mọi đơn hàng, kể cả đơn hàng có áp dụng mã giảm giá / Voucher)
    const earnedFromOrders = orders.reduce((sum, o) => {
      const val = o.total ?? o.summary?.total ?? 0;
      return sum + Math.max(0, Math.floor(Number(val || 0) / 10000));
    }, 0);

    const baseBonus = 0;

    const data = this.getData(currentUser);
    let changed = false;

    if (data.totalSpent !== totalSpent) {
      data.totalSpent = totalSpent;
      changed = true;
    }

    // Luôn đảm bảo điểm tích lũy phản ánh chuẩn xác số điểm kiếm được từ các đơn hàng
    // cộng với điểm thưởng bổ sung (review, minigame) trừ đi điểm đã tiêu
    const currentPoints = Math.max(
      0,
      earnedFromOrders + baseBonus + (data.bonusPoints || 0) - (data.spentPoints || 0)
    );
    if (data.points !== currentPoints) {
      data.points = currentPoints;
      changed = true;
    }

    if (changed) {
      this.saveData(data, currentUser);
    }

    if (totalSpent >= 5000000) {
      return {
        name: 'Kim Cương (Diamond)',
        color: 'from-amber-400 to-amber-600 text-white',
        badge: '💎 Kim Cương',
        nextTier: null,
        needed: 0,
        progress: 100,
        nextTierText: 'Đã đạt cấp bậc cao nhất',
        perks: [
          'Tích điểm 5% mọi đơn',
          'Freeship mọi đơn hàng',
          'Ưu tiên trải nghiệm BST mới trước 48h',
        ],
      };
    } else if (totalSpent >= 3000000) {
      const needed = 5000000 - totalSpent;
      return {
        name: 'Vàng (Gold)',
        color: 'from-amber-300 to-yellow-500 text-ink',
        badge: '🥇 Hạng Vàng',
        nextTier: 'Kim Cương (5.000.000đ)',
        needed,
        progress: Math.min(100, Math.round((totalSpent / 5000000) * 100)),
        nextTierText: `Lên hạng Kim Cương: còn ${needed.toLocaleString('vi-VN')}₫`,
        perks: ['Tích điểm 3% mọi đơn', 'Freeship mọi đơn hàng', 'Quà tặng sinh nhật độc quyền'],
      };
    } else if (totalSpent >= 1000000) {
      const needed = 3000000 - totalSpent;
      return {
        name: 'Bạc (Silver)',
        color: 'from-slate-200 to-stone-400 text-ink',
        badge: '🥈 Hạng Bạc',
        nextTier: 'Vàng (3.000.000đ)',
        needed,
        progress: Math.min(100, Math.round((totalSpent / 3000000) * 100)),
        nextTierText: `Lên hạng Vàng: còn ${needed.toLocaleString('vi-VN')}₫`,
        perks: [
          'Tích điểm 2% mọi đơn',
          'Voucher sinh nhật 100.000đ',
          'Đổi trả 30 ngày miễn phí tận nơi',
        ],
      };
    } else {
      const needed = 1000000 - totalSpent;
      return {
        name: 'Thành Viên Mới (Member)',
        color: 'from-stone-700 to-ink text-white',
        badge: '🌱 Thành Viên Mới',
        nextTier: 'Bạc (1.000.000đ)',
        needed,
        progress: totalSpent > 0 ? Math.min(100, Math.round((totalSpent / 1000000) * 100)) : 0,
        nextTierText: `Lên hạng Bạc: còn ${needed.toLocaleString('vi-VN')}₫`,
        perks: [
          'Tích điểm 1% mọi đơn',
          'Freeship đơn từ 499.000đ',
          'Sửa gấu quần miễn phí trọn đời',
        ],
      };
    }
  },

  /**
   * Lấy thông tin cấp bậc hiện tại của người dùng (tương thích cho Profile và Store)
   */
  getCurrentTier(user) {
    const currentUser =
      user || (typeof authService !== 'undefined' ? authService.getCurrentUser() : null);
    const tier = this.getTier(currentUser);
    const data = this.getData(currentUser);

    let discountPercent = 0;
    if (tier.name.includes('Kim Cương')) discountPercent = 10;
    else if (tier.name.includes('Vàng')) discountPercent = 7;
    else if (tier.name.includes('Bạc')) discountPercent = 5;
    else discountPercent = 0;

    return {
      name: tier.name,
      tierName: tier.name,
      badge: tier.badge,
      color: tier.color,
      points: data.points ?? 0,
      totalSpent: data.totalSpent ?? 0,
      needed: tier.needed ?? 0,
      nextTier: tier.nextTier,
      nextTierText: tier.nextTierText,
      discountPercent,
      progress: tier.progress ?? 0,
      perks: tier.perks,
    };
  },

  /**
   * Alias tương thích cho getUserTier
   */
  getUserTier(user) {
    return this.getCurrentTier(user);
  },

  async addPoints(amount, user) {
    const currentUser =
      user || (typeof authService !== 'undefined' ? authService.getCurrentUser() : null);
    const data = this.getData(currentUser);
    const add = Number(amount || 0);
    data.bonusPoints = (data.bonusPoints || 0) + add;
    data.points = (data.points || 0) + add;
    this.saveData(data, currentUser);

    // Đồng bộ lên SQLite Backend
    try {
      if (apiClient.getToken()) {
        const res = await apiClient.post('/membership/add-points', { amount: add });
        const serverData = res.data?.data || res.data;
        if (serverData) {
          data.points = serverData.points ?? data.points;
          data.bonusPoints = serverData.bonusPoints ?? data.bonusPoints;
          data.spentPoints = serverData.spentPoints ?? data.spentPoints;
          data.totalSpent = serverData.totalSpent ?? data.totalSpent;
          this.saveData(data, currentUser);
        }
      }
    } catch (e) {
      console.warn('[membershipService] Lỗi khi cộng điểm lên SQLite:', e);
    }
  },

  async redeemPoints(pointsCost, voucherCode, discountAmount, user) {
    const currentUser =
      user || (typeof authService !== 'undefined' ? authService.getCurrentUser() : null);
    const data = this.getData(currentUser);
    if ((data.points || 0) < pointsCost) {
      return { success: false, message: 'Bạn không đủ điểm thưởng để quy đổi voucher này.' };
    }

    // Gửi yêu cầu trừ điểm lên CSDL SQLite
    try {
      if (apiClient.getToken()) {
        await apiClient.post('/membership/redeem-points', { pointsCost });
      }
    } catch (err) {
      console.warn('[membershipService] Lỗi khi trừ điểm trên SQLite:', err);
    }

    // Gửi yêu cầu lưu voucher vào CSDL SQLite (user_vouchers)
    try {
      await apiClient.post('/vouchers/redeem', { code: voucherCode });
    } catch (err) {
      console.warn('[membershipService] Lưu voucher vào SQLite:', err);
    }

    data.points -= pointsCost;
    data.spentPoints = (data.spentPoints || 0) + pointsCost;
    if (!data.claimedVouchers) data.claimedVouchers = [];
    data.claimedVouchers.push({
      code: voucherCode,
      amount: discountAmount,
      date: new Date().toLocaleDateString('vi-VN'),
    });

    this.saveData(data, currentUser);
    return {
      success: true,
      message: `Quy đổi thành công mã ưu đãi ${voucherCode} (-${discountAmount.toLocaleString('vi-VN')}₫)! Mã đã được lưu vào Ví Ưu Đãi của bạn.`,
    };
  },
};

// Tự động lắng nghe khi có đơn hàng mới được tạo để cập nhật điểm ngay lập tức
if (typeof window !== 'undefined') {
  window.addEventListener('h2t:order-created', (e) => {
    try {
      const currentUser = typeof authService !== 'undefined' ? authService.getCurrentUser() : null;
      if (currentUser) {
        membershipService.getTier(currentUser);
      }
    } catch (err) {
      console.warn('Lỗi cập nhật điểm sau khi đặt hàng:', err);
    }
  });
}
