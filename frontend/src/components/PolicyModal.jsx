import React, { useState, useEffect } from 'react';

export default function PolicyModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [modalType, setModalType] = useState('privacy'); // 'privacy' | 'terms'

  useEffect(() => {
    const handleOpen = (type = 'privacy') => {
      setModalType(type);
      setIsOpen(true);
      document.body.classList.add('overflow-hidden');
    };

    window.openPolicyModal = handleOpen;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleClose = () => {
    setIsOpen(false);
    document.body.classList.remove('overflow-hidden');
  };

  if (!isOpen) return null;

  return (
    <div
      id="footer-policy-modal"
      className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target.id === 'footer-policy-modal') handleClose();
      }}
    >
      <div className="bg-white text-ink w-full max-w-2xl rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in duration-200">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-subtle flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-crimson"></div>
            <h3 id="footer-modal-title" className="font-bold text-base tracking-tight">
              {modalType === 'privacy'
                ? 'Chính Sách Bảo Mật H2T LifeWear'
                : 'Điều Khoản Dịch Vụ H2T LifeWear'}
            </h3>
          </div>
          <button
            type="button"
            id="footer-modal-close"
            onClick={handleClose}
            className="p-1.5 rounded-full hover:bg-neutral-100 text-stone hover:text-ink transition cursor-pointer"
            aria-label="Đóng"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Modal Body (Scrollable) */}
        <div
          id="footer-modal-content"
          className="p-6 sm:p-8 overflow-y-auto text-xs sm:text-sm text-stone leading-relaxed space-y-4 font-light"
        >
          {modalType === 'privacy' ? (
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-ink text-sm mb-1">
                  1. Thu thập thông tin cá nhân
                </h4>
                <p>
                  H2T Store thu thập thông tin của quý khách (Họ tên, Số điện thoại, Email, Địa chỉ
                  nhận hàng) chỉ nhằm mục đích xử lý đơn hàng, tích lũy điểm hội viên và nâng cao
                  chất lượng trải nghiệm thời trang LifeWear.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-ink text-sm mb-1">2. Bảo vệ và mã hóa dữ liệu</h4>
                <p>
                  Toàn bộ thông tin tài khoản được lưu trữ an toàn theo tiêu chuẩn bảo mật. H2T cam
                  kết tuyệt đối không bán, chia sẻ hay trao đổi thông tin khách hàng cho bất kỳ bên
                  thứ ba nào vì mục đích thương mại.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-ink text-sm mb-1">3. Quyền của khách hàng</h4>
                <p>
                  Quý khách có toàn quyền xem, chỉnh sửa thông tin cá nhân trong mục Hồ sơ, cập nhật
                  sổ địa chỉ hoặc yêu cầu hỗ trợ xóa tài khoản bất cứ lúc nào qua Hotline 1800 8829
                  hoặc email cskh@h2tstore.vn.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-ink text-sm mb-1">
                  4. Lưu trữ cục bộ (Local Storage &amp; Cookies)
                </h4>
                <p>
                  Hệ thống sử dụng bộ nhớ cục bộ trên trình duyệt để ghi nhớ giỏ hàng, danh sách yêu
                  thích và phiên đăng nhập nhằm mang lại trải nghiệm mua sắm liền mạch nhất.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-ink text-sm mb-1">1. Quy định chung</h4>
                <p>
                  Khi truy cập và đặt hàng tại H2T Store, quý khách đồng ý tuân thủ các điều khoản
                  dịch vụ và chính sách bán hàng hiện hành của thương hiệu thời trang H2T LifeWear
                  2026.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-ink text-sm mb-1">
                  2. Chính sách Đổi trả 30 ngày
                </h4>
                <p>
                  Khách hàng được quyền đổi size, đổi mẫu trong vòng 30 ngày kể từ ngày nhận hàng
                  với điều kiện sản phẩm còn nguyên tem mác, chưa qua giặt ủi và không có mùi lạ. Hỗ
                  trợ đổi hàng tận nơi trên toàn quốc.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-ink text-sm mb-1">3. Giá cả &amp; Thanh toán</h4>
                <p>
                  Giá niêm yết trên website là giá thanh toán cuối cùng đã bao gồm thuế GTGT. Chúng
                  tôi hỗ trợ đa dạng phương thức thanh toán: COD (Thanh toán khi nhận hàng), Chuyển
                  khoản ngân hàng VietQR, và Ví điện tử (Momo, VNPay).
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-ink text-sm mb-1">
                  4. Bảo hành may đo &amp; Lên gấu
                </h4>
                <p>
                  Toàn bộ sản phẩm quần âu, quần jean tại H2T Store được bảo hành đường may trọn đời
                  và hỗ trợ lên gấu miễn phí tại toàn bộ hệ thống Flagship Store trên toàn quốc.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-washi border-t border-subtle flex items-center justify-between text-xs">
          <span className="text-stone">Áp dụng từ: 01/01/2026</span>
          <button
            type="button"
            id="footer-modal-ok"
            onClick={handleClose}
            className="px-6 py-2 rounded-full bg-ink text-white font-semibold hover:bg-neutral-800 transition cursor-pointer"
          >
            Đã Hiểu &amp; Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
