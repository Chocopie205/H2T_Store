import React, { useState, useEffect } from 'react';
import { reviewService } from '../services/reviewService.js';
import { membershipService } from '../services/membershipService.js';
import { authService } from '../services/authService.js';
import { showToast } from '../utils/toast.js';

export default function ReviewModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [modalOptions, setModalOptions] = useState(null);
  const [rating, setRating] = useState(5);
  const [fit, setFit] = useState('Vừa vặn chuẩn');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const handleOpen = (opts = {}) => {
      const user = authService.getCurrentUser();
      if (!user) {
        showToast({
          title: 'Yêu cầu đăng nhập',
          message: 'Vui lòng đăng nhập để gửi đánh giá sản phẩm.',
          type: 'warning',
          duration: 3000,
        });
        if (typeof window.openAuthModal === 'function') {
          window.openAuthModal({ mode: 'login' });
        }
        return;
      }

      setModalOptions(opts);
      setRating(5);
      setFit('Vừa vặn chuẩn');
      setComment('');
      setIsOpen(true);
      document.body.style.overflow = 'hidden';
    };

    window.openReviewModal = handleOpen;
    window.reviewModal = { open: handleOpen };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      delete window.openReviewModal;
      delete window.reviewModal;
    };
  }, [isOpen]);

  const handleClose = () => {
    setIsOpen(false);
    document.body.style.overflow = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const user = authService.getCurrentUser();
    if (!user) {
      showToast({
        title: 'Phiên đăng nhập hết hạn',
        message: 'Vui lòng đăng nhập lại để gửi đánh giá.',
        type: 'error',
        duration: 3500,
      });
      handleClose();
      if (typeof window.openAuthModal === 'function') {
        window.openAuthModal({ mode: 'login' });
      }
      return;
    }

    try {
      setSubmitting(true);
      const {
        productId = 'prod-01',
        productName = 'Trang phục H2T LifeWear',
        variant = 'Tiêu chuẩn',
        onSubmitted,
      } = modalOptions || {};

      const userAvatar =
        user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150';
      const userName = user.name || 'Khách hàng H2T';

      await reviewService.addReview({
        productId,
        productName,
        stars: rating,
        comment: comment.trim(),
        variant: `${variant} • ${fit}`,
        name: userName,
        avatar: userAvatar,
      });

      membershipService.addPoints(50);

      if (rating === 5) {
        showToast({
          title: 'Đánh giá 5 sao thành công!',
          message:
            'Tuyệt vời! Đánh giá 5★ từ đơn mua của bạn đã được đưa lên hiển thị ở vị trí đầu tiên trên Trang Chủ!',
          type: 'success',
          duration: 4500,
        });
      } else {
        showToast({
          title: 'Đánh giá thành công!',
          message: 'Cảm ơn bạn! Đã ghi nhận đánh giá và bạn được cộng +50 điểm H2T Club!',
          type: 'success',
          duration: 4000,
        });
      }

      handleClose();
      if (typeof onSubmitted === 'function') onSubmitted();
    } catch (err) {
      console.warn('Lỗi khi lưu đánh giá lên CSDL:', err);
      showToast({
        title: 'Không thể gửi đánh giá',
        message: err?.message || 'Có lỗi xảy ra khi lưu đánh giá vào CSDL.',
        type: 'error',
        duration: 3500,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen || !modalOptions) return null;

  const {
    productName = 'Trang phục H2T LifeWear',
    productImage = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=200',
    variant = 'Tiêu chuẩn',
  } = modalOptions;

  const labels = [
    '',
    'Chưa hài lòng (1/5)',
    'Tạm ổn (2/5)',
    'Bình thường (3/5)',
    'Hài lòng (4/5)',
    'Rất hài lòng (5/5 sao)',
  ];

  return (
    <div
      id="h2t-review-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs transition-opacity duration-300"
      onClick={(e) => {
        if (e.target.id === 'h2t-review-modal') handleClose();
      }}
    >
      <div
        id="review-modal-dialog"
        className="bg-white w-full max-w-lg rounded-3xl border border-subtle shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto transform transition-all duration-300"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-subtle mb-5">
          <div>
            <span className="text-[10px] text-sand uppercase tracking-wider font-semibold block">
              Đánh Giá Sản Phẩm
            </span>
            <h3 className="text-base sm:text-lg font-bold text-ink">Chia Sẻ Trải Nghiệm Mua Sắm</h3>
          </div>
          <button
            type="button"
            id="close-review-modal"
            onClick={handleClose}
            className="text-stone hover:text-ink p-1 cursor-pointer text-lg font-bold"
          >
            ✕
          </button>
        </div>

        {/* Product Preview Card */}
        <div className="flex items-center gap-3.5 p-3 bg-washi rounded-2xl border border-subtle mb-6">
          <img
            src={productImage}
            alt={productName}
            className="w-12 h-16 object-cover rounded-xl bg-stone/10 shrink-0"
          />
          <div className="min-w-0">
            <h4 className="text-xs font-semibold text-ink leading-snug line-clamp-1">
              {productName}
            </h4>
            <span className="text-[11px] text-stone font-mono block mt-0.5">
              Phân loại đã mua: {variant}
            </span>
          </div>
        </div>

        {/* Review Form */}
        <form id="submit-review-form" onSubmit={handleSubmit} className="space-y-5">
          {/* 1. Star Rating Picker */}
          <div className="text-center py-2 bg-stone-50/70 rounded-2xl border border-stone-200/60">
            <span className="text-xs font-semibold text-stone block mb-1">
              Chất lượng sản phẩm tổng thể:
            </span>
            <div
              className="flex items-center justify-center gap-2 text-2xl text-stone-300 cursor-pointer"
              id="stars-picker"
            >
              {[1, 2, 3, 4, 5].map((val) => (
                <span
                  key={val}
                  onClick={() => setRating(val)}
                  className={`star-item hover:scale-125 transition ${val <= rating ? 'text-amber-500' : 'text-stone-300'}`}
                >
                  ★
                </span>
              ))}
            </div>
            <span id="star-rating-label" className="text-xs font-bold text-amber-600 mt-1 block">
              {labels[rating]}
            </span>
          </div>

          {/* 2. Fit Evaluation Pills */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-2">
              Độ vừa vặn của phom dáng:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: 'tight', label: 'Hơi chật' },
                { key: 'perfect', label: 'Vừa vặn chuẩn' },
                { key: 'loose', label: 'Hơi rộng rãi' },
              ].map((pill) => (
                <button
                  key={pill.key}
                  type="button"
                  onClick={() => setFit(pill.label)}
                  className={`fit-pill py-2 text-xs rounded-xl border transition cursor-pointer text-center ${
                    fit === pill.label
                      ? 'active border-ink bg-ink text-white font-medium'
                      : 'border-subtle bg-white text-stone hover:text-ink'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Review Comment Textarea */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-2">
              Chia sẻ trải nghiệm thực tế của bạn:
            </label>
            <textarea
              id="review-comment-input"
              rows="3"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Chất vải mềm mịn thế nào? Độ hoàn thiện đường may ra sao? Bạn mặc đi làm hay đi chơi..."
              className="w-full bg-washi/50 border border-subtle rounded-2xl p-3.5 text-xs text-ink placeholder-neutral-400 focus:outline-none focus:border-ink resize-none"
              required
            />
          </div>

          {/* Reward Note */}
          <div className="p-3 bg-amber-50/70 border border-amber-200/60 rounded-xl flex items-center gap-2.5 text-[11px] text-amber-800">
            <span>🎁</span>
            <span>
              Gửi đánh giá để nhận ngay <strong>+50 Điểm thưởng H2T Club</strong> tích lũy đổi
              Voucher!
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              id="cancel-review-btn"
              onClick={handleClose}
              className="w-1/3 py-3 rounded-xl border border-subtle text-xs font-medium text-stone hover:text-ink hover:border-stone-400 transition cursor-pointer"
            >
              Hủy Bỏ
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="w-2/3 py-3 rounded-xl bg-ink text-white text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800 transition cursor-pointer shadow-sm"
            >
              {submitting ? 'Đang gửi...' : 'Gửi Đánh Giá Ngay'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
