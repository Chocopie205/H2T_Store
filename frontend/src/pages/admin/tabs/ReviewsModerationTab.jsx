import React, { useState, useEffect, useCallback } from 'react';
import { apiClient } from '../../../services/apiClient.js';
import { STORAGE_KEYS } from '../../../constants/storageKeys.js';
import { showToast } from '../../../components/Toast.jsx';
import { getAdminAuthHeaders, handleAdminSessionExpired } from '../../../utils/authHelpers.js';

export default function ReviewsModerationTab() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentFilter, setCurrentFilter] = useState('all'); // 'all', 'approved', 'hidden'
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  function resolveAvatar(url) {
    if (!url) return '/assets/images/avatar/35cd0ce6fa57dc66713a53cba8cf36f4.jpg';
    if (url.startsWith('data:') || url.startsWith('http')) return url;
    if (url.startsWith('../') || url.startsWith('/')) {
      return url.replace(/^\.\.\//, '/');
    }
    if (url.startsWith('assets/')) return '/' + url;
    return '/' + url;
  }

  function formatReviewDate(dateStr) {
    if (!dateStr) return 'Gần đây';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    } catch {
      return dateStr;
    }
  }

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      const authHeaders = getAdminAuthHeaders();
      if (!authHeaders) {
        handleAdminSessionExpired();
        return;
      }

      const reqHeaders = {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
        ...authHeaders,
      };

      const res = await apiClient.get(`/admin/reviews?_t=${Date.now()}`, {
        headers: reqHeaders,
      });

      const rawList = res?.data?.data || res?.data;
      if (Array.isArray(rawList)) {
        const mapped = rawList.map((r) => ({
          id: r.id,
          name: r.customerName || 'Khách hàng',
          avatar: r.avatar || '/assets/images/avatar/35cd0ce6fa57dc66713a53cba8cf36f4.jpg',
          productId: r.productId,
          productName: r.productName || 'Sản phẩm H2T',
          stars: r.stars || 5,
          comment: r.comment || '',
          category: r.category || '',
          createdAt: r.createdAt,
          isApproved: r.approved !== false,
        }));
        setReviews(mapped);
      } else {
        setReviews([]);
      }
    } catch (err) {
      console.error('Lỗi khi tải danh sách đánh giá từ SQLite:', err);
      setReviews([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchReviews();
    showToast({
      title: 'Đồng bộ thành công! 🔄',
      message: `Đã cập nhật danh sách đánh giá mới nhất.`,
      type: 'success',
    });
  };

  const handleToggleApprove = async (r) => {
    const newApproved = !r.isApproved;
    try {
      const authHeaders = getAdminAuthHeaders();
      if (!authHeaders) {
        handleAdminSessionExpired();
        return;
      }

      await apiClient.patch(
        `/admin/reviews/${r.id}/approve`,
        {
          approved: newApproved,
        },
        {
          headers: authHeaders,
        }
      );

      setReviews((prev) =>
        prev.map((item) => (item.id === r.id ? { ...item, isApproved: newApproved } : item))
      );
      showToast({
        title: newApproved ? 'Đã duyệt hiển thị' : 'Đã ẩn đánh giá',
        message: `Đánh giá ID #${r.id} đã được ${newApproved ? 'duyệt hiển thị' : 'ẩn'}.`,
        type: newApproved ? 'success' : 'info',
      });
    } catch (err) {
      console.error('Lỗi khi cập nhật trạng thái duyệt:', err);
      showToast({
        title: 'Lỗi cập nhật',
        message: 'Không thể cập nhật trạng thái duyệt trên SQLite.',
        type: 'error',
      });
    }
  };

  const q = (searchQuery || '').trim().toLowerCase();
  const filtered = reviews.filter((r) => {
    if (currentFilter === 'approved' && !r.isApproved) return false;
    if (currentFilter === 'hidden' && r.isApproved) return false;
    if (q) {
      const matchName = (r.name || '').toLowerCase().includes(q);
      const matchComment = (r.comment || '').toLowerCase().includes(q);
      const matchProduct = (r.productName || '').toLowerCase().includes(q);
      if (!matchName && !matchComment && !matchProduct) return false;
    }
    return true;
  });

  const approvedCount = reviews.filter((r) => r.isApproved).length;
  const hiddenCount = reviews.length - approvedCount;

  return (
    <div className="space-y-5 w-full max-w-7xl pb-10">
      {/* Control Bar */}
      <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-80 md:w-96">
            <input
              type="text"
              id="reviews-search-input"
              placeholder="Tìm theo khách hàng, sản phẩm, nội dung..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '38px' }}
              className="w-full pl-9 pr-4 py-2.5 bg-stone-50 hover:bg-stone-100/80 focus:bg-white border border-stone-200/80 rounded-2xl text-xs text-ink placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-ink/10 focus:border-ink transition duration-200"
            />
            <svg
              className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              id="admin-refresh-reviews-btn"
              onClick={handleRefresh}
              disabled={refreshing}
              className="px-4 py-2.5 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 cursor-pointer shadow-2xs"
              title="Đồng bộ lại danh sách mới nhất"
            >
              {refreshing ? (
                <svg
                  className="animate-spin w-3.5 h-3.5 text-stone-700"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
              ) : (
                <svg
                  className="w-3.5 h-3.5 text-stone-600"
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
              )}
              <span>{refreshing ? 'Đang tải...' : 'Làm Mới'}</span>
            </button>
          </div>
        </div>

        {/* Row 2 */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-stone-100">
          <div className="flex items-center gap-1.5 p-1 bg-stone-100/70 rounded-2xl border border-stone-200/60 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setCurrentFilter('all')}
              className={`filter-chip px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${currentFilter === 'all' ? 'bg-white text-ink shadow-xs font-semibold' : 'text-stone-600 hover:text-ink'}`}
              data-filter="all"
            >
              <span>Tất Cả</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${currentFilter === 'all' ? 'bg-stone-100 text-ink font-bold' : 'bg-stone-200/70 text-stone-500'}`}
              >
                {reviews.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentFilter('approved')}
              className={`filter-chip px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${currentFilter === 'approved' ? 'bg-white text-ink shadow-xs font-semibold' : 'text-stone-600 hover:text-ink'}`}
              data-filter="approved"
            >
              <span>Đã Duyệt</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${currentFilter === 'approved' ? 'bg-emerald-100 text-emerald-800 font-bold' : 'bg-stone-200/70 text-stone-500'}`}
              >
                {approvedCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentFilter('hidden')}
              className={`filter-chip px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${currentFilter === 'hidden' ? 'bg-white text-ink shadow-xs font-semibold' : 'text-stone-600 hover:text-ink'}`}
              data-filter="hidden"
            >
              <span>Đang Ẩn</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${currentFilter === 'hidden' ? 'bg-rose-100 text-rose-800 font-bold' : 'bg-stone-200/70 text-stone-500'}`}
              >
                {hiddenCount}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto px-3 py-1.5 bg-stone-50 rounded-xl border border-stone-200/50">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[11px] font-medium text-stone-500">Trực Tuyến:</span>
            <span className="text-[11px] font-mono font-semibold text-ink" id="reviews-count-badge">
              {filtered.length} đánh giá
            </span>
          </div>
        </div>
      </div>

      {/* Reviews List */}
      <div id="reviews-list-wrapper">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center text-stone-400 text-xs shadow-xs">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-stone-100 flex items-center justify-center text-xl text-stone-400">
              💬
            </div>
            <p className="font-medium text-stone-600">
              Không có đánh giá nào phù hợp với bộ lọc hiện tại.
            </p>
            <p className="text-[11px] text-stone-400 mt-1">
              Thử đổi từ khóa tìm kiếm hoặc chọn bộ lọc trạng thái khác.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filtered.map((r) => (
              <div
                key={r.id}
                className={`p-5 sm:p-6 rounded-3xl bg-white border ${r.isApproved ? 'border-stone-200' : 'border-rose-200 bg-rose-50/20'} shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5 transition hover:border-stone-300`}
              >
                {/* Review Info */}
                <div className="space-y-2 min-w-0 max-w-2xl">
                  <div className="flex items-center gap-3">
                    <img
                      src={resolveAvatar(r.avatar)}
                      alt={r.name}
                      className="w-10 h-10 rounded-full object-cover border border-stone-200 shrink-0 shadow-2xs"
                      onError={(e) => {
                        e.currentTarget.src =
                          '/assets/images/avatar/35cd0ce6fa57dc66713a53cba8cf36f4.jpg';
                      }}
                    />
                    <div>
                      <div className="text-xs sm:text-sm font-bold text-ink flex items-center gap-2">
                        <span>{r.name}</span>
                        <span className="text-amber-500 text-xs font-mono font-bold">
                          ★ {r.stars}.0
                        </span>
                        <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          Đã mua hàng
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-400 font-mono mt-0.5">
                        {r.productName} · {formatReviewDate(r.createdAt)}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-stone-700 font-light leading-relaxed pl-13">
                    "{r.comment || 'Sản phẩm chất lượng cao, đúng như mô tả.'}"
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                  <button
                    type="button"
                    onClick={() => handleToggleApprove(r)}
                    className={`btn-toggle-approve-review px-4 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer active:scale-95 shadow-2xs ${r.isApproved ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100' : 'bg-stone-100 text-stone-600 border-stone-300 hover:bg-stone-200'}`}
                    data-id={r.id}
                    data-approved={r.isApproved}
                  >
                    {r.isApproved ? '✓ Đã Duyệt' : 'Đang Ẩn'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
