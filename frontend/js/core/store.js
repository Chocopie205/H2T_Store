/**
 * H2T LifeWear - Reactive Global State Store
 * Kiến trúc Publish/Subscribe (Pub/Sub) quản lý đồng bộ trạng thái giỏ hàng, người dùng, wishlist
 */

class Store {
  constructor() {
    this.state = {
      user: null,
      cartCount: 0,
      wishlistCount: 0,
      isCartDrawerOpen: false,
      isSearchModalOpen: false,
      activeCategory: 'all'
    };
    this.listeners = new Map();
  }

  /**
   * Lấy giá trị hiện tại của một trường trong State
   * @param {string} key
   * @returns {any}
   */
  getState(key) {
    return key ? this.state[key] : this.state;
  }

  /**
   * Cập nhật một hoặc nhiều trường trong State và phát sự kiện thông báo
   * @param {object} partialState
   */
  setState(partialState = {}) {
    const prevState = { ...this.state };
    this.state = { ...this.state, ...partialState };

    Object.keys(partialState).forEach(key => {
      if (this.listeners.has(key)) {
        this.listeners.get(key).forEach(callback => {
          try {
            callback(this.state[key], prevState[key]);
          } catch (err) {
            console.error(`[Store] Lỗi listener cho key "${key}":`, err);
          }
        });
      }
    });

    // Phát sự kiện toàn cục 'change'
    if (this.listeners.has('*')) {
      this.listeners.get('*').forEach(cb => cb(this.state, prevState));
    }
  }

  /**
   * Đăng ký lắng nghe thay đổi của một trường trong State
   * @param {string} key - Tên trường ('cartCount', 'user', '*' cho toàn bộ)
   * @param {Function} callback
   * @returns {Function} Hàm unsubscribe để hủy lắng nghe khi unmount
   */
  subscribe(key, callback) {
    if (!this.listeners.has(key)) {
      this.listeners.set(key, new Set());
    }
    this.listeners.get(key).add(callback);

    // Trả về hàm hủy đăng ký
    return () => {
      if (this.listeners.has(key)) {
        this.listeners.get(key).delete(callback);
      }
    };
  }
}

export const store = new Store();
export default store;
