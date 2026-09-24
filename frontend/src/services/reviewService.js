/**
 * H2T LifeWear - Review Service
 * Quản lý gửi và tra cứu đánh giá, xếp hạng sao của sản phẩm từ CSDL SQLite Backend
 */

import { apiClient } from './apiClient.js';

export const reviewService = {
  /**
   * Lấy danh sách đánh giá theo ID sản phẩm từ SQLite Backend
   * @param {string} productId
   * @returns {Promise<Array>}
   */
  async getReviewsByProductId(productId) {
    if (!productId) return [];
    try {
      const res = await apiClient.get(
        `/reviews/product/${encodeURIComponent(productId)}?_t=${Date.now()}`
      );
      if (res && res.success && res.data && Array.isArray(res.data.reviews)) {
        return res.data.reviews;
      }
      return [];
    } catch (err) {
      console.warn('[reviewService] Lỗi khi tải đánh giá từ database:', err);
      return [];
    }
  },

  /**
   * Tính toán thống kê đánh giá của sản phẩm (Điểm trung bình, số lượng theo sao) từ SQLite Backend
   * @param {string} productId
   * @returns {Promise<object>}
   */
  async getProductRatingSummary(productId) {
    const defaultSummary = {
      totalReviews: 0,
      averageRating: 5.0,
      starCounts: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
      starPercentages: { 5: 100, 4: 0, 3: 0, 2: 0, 1: 0 },
    };

    if (!productId) return defaultSummary;

    try {
      const res = await apiClient.get(
        `/reviews/product/${encodeURIComponent(productId)}?_t=${Date.now()}`
      );
      if (res && res.success && res.data) {
        return {
          totalReviews: res.data.totalReviews || 0,
          averageRating: res.data.averageRating || 5.0,
          starCounts: res.data.starCounts || defaultSummary.starCounts,
          starPercentages: res.data.starPercentages || defaultSummary.starPercentages,
          reviews: res.data.reviews || [],
        };
      }
      return defaultSummary;
    } catch (err) {
      console.warn('[reviewService] Lỗi khi lấy thống kê rating từ database:', err);
      return defaultSummary;
    }
  },

  /**
   * Thêm một đánh giá mới vào CSDL SQLite Backend
   * @param {object} reviewData
   * @returns {Promise<object>} Review vừa tạo
   */
  async addReview(reviewData) {
    const payload = {
      productId: reviewData.productId,
      stars: Number(reviewData.stars) || 5,
      comment: (reviewData.comment || '').trim(),
      category: reviewData.variant || reviewData.category || '',
      customerName: reviewData.name || reviewData.customerName || 'Khách Hàng H2T',
    };

    try {
      const res = await apiClient.post('/reviews', payload);
      if (res && res.success && res.data) {
        return res.data;
      }
      throw new Error(res?.message || 'Không thể gửi đánh giá');
    } catch (err) {
      console.error('[reviewService] Lỗi khi gửi đánh giá lên database:', err);
      throw err;
    }
  },

  /**
   * Thả tim / Hữu ích cho một đánh giá (Lưu vào SQLite Backend)
   * @param {string|number} reviewId
   * @returns {Promise<number>} Số lượt hữu ích mới
   */
  async voteHelpful(reviewId) {
    if (!reviewId) return 1;
    try {
      const res = await apiClient.post(`/reviews/${reviewId}/helpful`);
      if (res && res.success && typeof res.data === 'number') {
        return res.data;
      }
      return 1;
    } catch (err) {
      console.warn('[reviewService] Lỗi khi bình chọn hữu ích:', err);
      return 1;
    }
  },
};

export default reviewService;
