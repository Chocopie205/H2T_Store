import React, { useState, useEffect } from 'react';
import { apiClient } from '../services/apiClient.js';
import { showToast } from '../utils/toast.js';

export default function BackInStockModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState(null);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const handleOpen = (opts = {}) => {
      setOptions(opts);
      setPhone('');
      setEmail('');
      setIsOpen(true);
    };

    window.openBackInStockModal = handleOpen;
    window.backInStockModal = { open: handleOpen };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      delete window.openBackInStockModal;
      delete window.backInStockModal;
    };
  }, [isOpen]);

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!phone.trim()) return;

    try {
      setSubmitting(true);
      const {
        productId = 'prod-01',
        productName = 'Trang phục H2T LifeWear',
        size = 'L',
        color = 'Tiêu chuẩn',
      } = options || {};

      const res = await apiClient.post('/stock-alerts', {
        productId,
        productName,
        size,
        color,
        customerPhone: phone.trim(),
        customerEmail: email.trim(),
      });

      if (res && res.success === false) {
        throw new Error(res.message || 'Không thể gửi yêu cầu');
      }

      showToast(
        `Đã ghi nhận! H2T sẽ gửi tin nhắn đến số ${phone} ngay khi size ${size} có hàng trở lại.`,
        'success'
      );
      handleClose();
    } catch (err) {
      console.warn('Lỗi khi gửi yêu cầu báo hàng về:', err);
      showToast(err.message || 'Không thể gửi yêu cầu, vui lòng thử lại sau.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen || !options) return null;

  const {
    productName = 'Trang phục H2T LifeWear',
    productImage = 'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=300&auto=format&fit=crop',
    size = 'L',
    color = 'Tiêu chuẩn',
  } = options;

  return (
    <div
      id="h2t-stock-alert-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs transition-opacity duration-300"
      onClick={(e) => {
        if (e.target.id === 'h2t-stock-alert-modal') handleClose();
      }}
    >
      <div className="bg-white w-full max-w-md rounded-3xl border border-subtle shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto transform transition-all duration-300">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-subtle mb-5">
          <div className="flex items-center gap-2">
            <span className="text-xl">🔔</span>
            <div>
              <span className="text-[10px] text-sand uppercase tracking-wider font-semibold block">
                Thông Báo Hàng Về
              </span>
              <h3 className="text-base font-bold text-ink">Báo Tôi Khi Có Hàng</h3>
            </div>
          </div>
          <button
            type="button"
            id="close-stock-modal"
            onClick={handleClose}
            className="text-stone hover:text-ink p-1 cursor-pointer text-lg font-bold"
          >
            ✕
          </button>
        </div>

        {/* Product Preview */}
        <div className="flex items-center gap-4 p-3 bg-washi rounded-2xl border border-subtle mb-5">
          <img
            src={productImage}
            alt={productName}
            className="w-14 h-18 object-cover rounded-xl bg-stone/10 shrink-0"
          />
          <div>
            <h4 className="text-xs font-semibold text-ink leading-snug line-clamp-1">
              {productName}
            </h4>
            <span className="text-[11px] text-stone font-mono block mt-0.5">
              Phân loại: Size {size} • {color}
            </span>
            <span className="text-[10px] text-amber-700 font-medium mt-1 inline-block">
              Tình trạng: Tạm hết hàng
            </span>
          </div>
        </div>

        <p className="text-xs text-stone mb-5 leading-relaxed">
          Xưởng may H2T đang tiến hành bổ sung đợt may mới. Để lại thông tin để nhận thông báo sớm
          nhất ngay khi sản phẩm sẵn sàng:
        </p>

        {/* Form */}
        <form id="submit-stock-alert-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="stock-alert-phone"
              className="block text-xs font-semibold text-ink uppercase tracking-wider mb-2"
            >
              Số điện thoại nhận tin (SMS / Zalo) *
            </label>
            <input
              type="tel"
              id="stock-alert-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="09xx xxx xxx"
              className="w-full bg-white border border-subtle rounded-xl px-4 py-3 text-xs text-ink focus:outline-none focus:border-ink"
              required
            />
          </div>

          <div>
            <label
              htmlFor="stock-alert-email"
              className="block text-xs font-semibold text-ink uppercase tracking-wider mb-2"
            >
              Địa chỉ Email (Tùy chọn)
            </label>
            <input
              type="email"
              id="stock-alert-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@gmail.com"
              className="w-full bg-white border border-subtle rounded-xl px-4 py-3 text-xs text-ink focus:outline-none focus:border-ink"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-ink text-white text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800 transition cursor-pointer shadow-sm"
            >
              {submitting ? 'Đang đăng ký...' : 'Đăng Ký Nhận Thông Báo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
