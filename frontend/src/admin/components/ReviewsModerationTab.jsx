import React, { useState } from 'react';
import {
  Star,
  CheckCircle2,
  XCircle,
  Trash2,
  Search,
  MessageSquare,
  Sparkles,
  Eye,
  EyeOff,
  Filter,
  Clock
} from 'lucide-react';
import { useShop } from '../../context/ShopContext';

export default function ReviewsModerationTab() {
  const { reviews = [], approveReview, rejectReview, deleteReview, language } = useShop();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL'); // 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'

  const pendingCount = reviews.filter((r) => r.status === 'PENDING').length;
  const approvedCount = reviews.filter((r) => r.status === 'APPROVED').length;
  const rejectedCount = reviews.filter((r) => r.status === 'REJECTED').length;

  const filteredReviews = reviews.filter((r) => {
    const term = searchTerm.toLowerCase();
    const matchSearch =
      r.name?.toLowerCase().includes(term) ||
      r.content?.toLowerCase().includes(term) ||
      r.role?.toLowerCase().includes(term);

    const matchStatus = filterStatus === 'ALL' || r.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6 animate-fadeIn font-sans w-full">
      
      {/* 1. TOP STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Total Reviews */}
        <div className="bg-white p-5 rounded-3xl border border-neutral-200/80 shadow-md space-y-1">
          <div className="flex justify-between items-center text-neutral-400">
            <span className="text-[10px] font-black uppercase tracking-[0.25em]">TỔNG ĐÁNH GIÁ</span>
            <MessageSquare size={16} />
          </div>
          <div className="text-2xl font-black font-mono text-neutral-950">
            {reviews.length}
          </div>
          <span className="text-[10px] font-medium text-neutral-500 block">
            Từ khách hàng mua sắm
          </span>
        </div>

        {/* Card 2: Pending Moderation */}
        <div className="bg-white p-5 rounded-3xl border border-amber-200 shadow-md space-y-1 bg-gradient-to-br from-white to-amber-50/50">
          <div className="flex justify-between items-center text-amber-800">
            <span className="text-[10px] font-black uppercase tracking-[0.25em]">CHỜ KIỂM DUYỆT</span>
            <Clock size={16} className="animate-pulse" />
          </div>
          <div className="text-2xl font-black font-mono text-amber-900">
            {pendingCount}
          </div>
          <span className="text-[10px] font-bold text-amber-800 block">
            {pendingCount > 0 ? 'Cần phê duyệt ngay' : 'Đã duyệt hết'}
          </span>
        </div>

        {/* Card 3: Approved & Live */}
        <div className="bg-white p-5 rounded-3xl border border-emerald-200 shadow-md space-y-1 bg-gradient-to-br from-white to-emerald-50/50">
          <div className="flex justify-between items-center text-emerald-800">
            <span className="text-[10px] font-black uppercase tracking-[0.25em]">ĐÃ HIỂN THỊ</span>
            <CheckCircle2 size={16} />
          </div>
          <div className="text-2xl font-black font-mono text-emerald-700">
            {approvedCount}
          </div>
          <span className="text-[10px] font-bold text-emerald-600 block">
            Đang chạy trên Trang Chủ
          </span>
        </div>

        {/* Card 4: Hidden / Rejected */}
        <div className="bg-white p-5 rounded-3xl border border-neutral-200/80 shadow-md space-y-1">
          <div className="flex justify-between items-center text-neutral-400">
            <span className="text-[10px] font-black uppercase tracking-[0.25em]">ĐÃ TỪ CHỐI / ẨN</span>
            <EyeOff size={16} />
          </div>
          <div className="text-2xl font-black font-mono text-neutral-600">
            {rejectedCount}
          </div>
          <span className="text-[10px] font-medium text-neutral-400 block">
            Không xuất hiện công khai
          </span>
        </div>

      </div>

      {/* 2. CONTROLS & FILTER TABS */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-neutral-200/80 shadow-md flex flex-col md:flex-row justify-between items-center gap-4">
        
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="TÌM THEO TÊN KHÁCH, NỘI DUNG..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-neutral-50 border border-neutral-200 rounded-2xl pl-11 pr-4 py-2.5 text-xs font-bold uppercase focus:border-black focus:bg-white focus:outline-none transition"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 bg-neutral-100 p-1 rounded-2xl w-full md:w-auto overflow-x-auto">
          {[
            { id: 'ALL', label: `TẤT CẢ (${reviews.length})` },
            { id: 'PENDING', label: `CHỜ DUYỆT (${pendingCount})` },
            { id: 'APPROVED', label: `ĐÃ DUYỆT (${approvedCount})` },
            { id: 'REJECTED', label: `ĐÃ ẨN (${rejectedCount})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition whitespace-nowrap ${
                filterStatus === tab.id
                  ? 'bg-neutral-950 text-white shadow-xs'
                  : 'text-neutral-500 hover:text-black hover:bg-neutral-200/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

      </div>

      {/* 3. REVIEWS MODERATION TABLE (100% Fit, Zero Scrollbar) */}
      <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-md overflow-hidden w-full">
        <div className="p-5 sm:p-6 border-b border-neutral-100 flex justify-between items-center bg-gradient-to-r from-neutral-50 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-neutral-950 text-amber-400 flex items-center justify-center shadow-xs shrink-0">
              <Sparkles size={18} />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400 block">
                REPUTATION & FEEDBACK
              </span>
              <h3 className="text-sm font-black uppercase tracking-wider text-neutral-950">
                DANH SÁCH ĐÁNH GIÁ CẦN KIỂM DUYỆT
              </h3>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-amber-900 bg-amber-50 px-3.5 py-1.5 rounded-full border border-amber-200 shadow-2xs">
            {filteredReviews.length} PHẢN HỒI
          </span>
        </div>

        <div className="w-full">
          <table className="w-full text-left border-collapse table-auto">
            <thead>
              <tr className="bg-neutral-950 text-white text-[11px] font-black uppercase tracking-wider">
                <th className="py-3.5 px-4 pl-6">KHÁCH HÀNG & NGÀY</th>
                <th className="py-3.5 px-4">ĐIỂM SAO</th>
                <th className="py-3.5 px-4">NỘI DUNG ĐÁNH GIÁ</th>
                <th className="py-3.5 px-4">TRẠNG THÁI</th>
                <th className="py-3.5 px-4 pr-6 text-right">THAO TÁC DUYỆT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-xs font-medium">
              {filteredReviews.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-12 text-center text-neutral-400 font-bold uppercase">
                    Không có đánh giá nào trong danh mục này.
                  </td>
                </tr>
              ) : (
                filteredReviews.map((rev) => {
                  const isApproved = rev.status === 'APPROVED';
                  const isPending = rev.status === 'PENDING';
                  const isRejected = rev.status === 'REJECTED';

                  return (
                    <tr key={rev.id} className="hover:bg-neutral-50/90 transition group">
                      
                      {/* Customer info */}
                      <td className="py-4 px-4 pl-6">
                        <span className="font-black text-neutral-950 uppercase block text-xs truncate max-w-[160px]">
                          {rev.name}
                        </span>
                        <span className="text-[10px] text-neutral-400 block truncate max-w-[160px]">
                          {rev.role || 'Khách hàng VIP'}
                        </span>
                        <span className="text-[9px] font-mono text-neutral-400 mt-0.5 block">
                          {rev.date || 'Hôm nay'}
                        </span>
                      </td>

                      {/* Rating Stars */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="flex text-amber-400">
                          {[...Array(rev.rating || 5)].map((_, i) => (
                            <Star key={i} size={13} className="fill-amber-400" />
                          ))}
                        </div>
                        <span className="text-[10px] font-mono text-neutral-400 block mt-0.5">
                          {rev.rating || 5}.0 / 5.0
                        </span>
                      </td>

                      {/* Review Content */}
                      <td className="py-4 px-4 text-neutral-700 text-xs max-w-[280px]">
                        <p className="line-clamp-3 italic leading-relaxed">
                          "{rev.content}"
                        </p>
                      </td>

                      {/* Status Badge */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        {isApproved && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 size={11} /> ĐÃ HIỂN THỊ
                          </span>
                        )}
                        {isPending && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-50 text-amber-900 border border-amber-300">
                            <Clock size={11} className="animate-pulse" /> CHỜ DUYỆT
                          </span>
                        )}
                        {isRejected && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-neutral-100 text-neutral-600 border border-neutral-300">
                            <EyeOff size={11} /> ĐÃ ẨN
                          </span>
                        )}
                      </td>

                      {/* Action Buttons */}
                      <td className="py-4 px-4 pr-6 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          
                          {/* Approve button */}
                          {!isApproved && (
                            <button
                              onClick={() => approveReview(rev.id)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition shadow-2xs flex items-center gap-1"
                              title="Duyệt và cho phép hiển thị lên trang chủ"
                            >
                              <CheckCircle2 size={12} />
                              <span>DUYỆT</span>
                            </button>
                          )}

                          {/* Hide/Reject button */}
                          {!isRejected && (
                            <button
                              onClick={() => rejectReview(rev.id)}
                              className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 border border-neutral-300 px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition flex items-center gap-1"
                              title="Ẩn đánh giá này khỏi trang chủ"
                            >
                              <EyeOff size={12} />
                              <span>ẨN</span>
                            </button>
                          )}

                          {/* Delete button */}
                          <button
                            onClick={() => {
                              if (window.confirm("Bạn có chắc chắn muốn xóa vĩnh viễn đánh giá này?")) {
                                deleteReview(rev.id);
                              }
                            }}
                            className="p-1.5 rounded-xl text-red-500 hover:text-red-700 hover:bg-red-50 transition"
                            title="Xóa vĩnh viễn"
                          >
                            <Trash2 size={14} />
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
