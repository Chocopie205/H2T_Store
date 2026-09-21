import React from 'react';

/**
 * ErrorBoundary.jsx - Bắt tất cả lỗi giao diện React
 * Ngăn chặn tuyệt đối tình trạng trắng màn hình (White Screen of Death).
 * Hiển thị giao diện thông báo lỗi thẩm mỹ phong cách LifeWear kèm nút Tải lại trang.
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[H2T LifeWear ErrorBoundary caught an error]:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4 sm:p-6 select-none">
          <div className="bg-white max-w-lg w-full rounded-3xl border border-stone-200/90 shadow-xl p-6 sm:p-8 text-center animate-in fade-in zoom-in-95 duration-200">
            {/* Icon */}
            <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center mx-auto mb-5 shadow-xs">
              <svg
                className="w-8 h-8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                />
              </svg>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-100 text-stone-600 font-mono text-[11px] font-bold uppercase tracking-wider mb-2">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              <span>H2T LifeWear 2026</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight mb-2">
              Đã Xảy Ra Sự Cố Hiển Thị
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 leading-relaxed mb-6 max-w-sm mx-auto">
              Hệ thống vừa ngăn chặn thành công lỗi trắng trang. Dữ liệu của bạn không bị mất, hãy
              nhấn nút bên dưới để tải lại giao diện bình thường.
            </p>

            {this.state.error && (
              <details className="mb-6 text-left bg-stone-50 p-3 rounded-xl border border-stone-200/70 text-[11px] font-mono text-stone-600">
                <summary className="cursor-pointer font-bold text-stone-700 hover:text-stone-900 select-none">
                  Chi tiết kỹ thuật (dành cho quản trị viên)
                </summary>
                <div className="mt-2 text-rose-700 font-semibold break-all">
                  {this.state.error?.toString()}
                </div>
              </details>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReload}
                className="w-full sm:w-auto px-6 py-3 rounded-full bg-stone-900 hover:bg-neutral-800 text-white text-xs font-bold transition shadow-sm cursor-pointer active:scale-95 flex items-center justify-center gap-2"
              >
                <svg
                  className="w-4 h-4"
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
                <span>Tải Lại Trang Ngay</span>
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                className="w-full sm:w-auto px-6 py-3 rounded-full border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 text-xs font-bold transition cursor-pointer active:scale-95"
              >
                Về Trang Chủ
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
