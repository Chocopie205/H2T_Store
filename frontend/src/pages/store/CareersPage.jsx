import React, { useState } from 'react';
import usePageMeta from '../../hooks/usePageMeta';
import { showToast } from '../../utils/toast';

const JOBS = [
  {
    id: 'job-01',
    title: 'Chuyên Viên Tư Vấn Thời Trang LifeWear (Fashion Stylist)',
    department: 'Khối Cửa Hàng (Showroom Retail)',
    location: 'Hà Nội & TP. Hồ Chí Minh',
    type: 'Toàn thời gian',
    salary: '10.000.000₫ – 15.000.000₫',
    description:
      'Tư vấn phom dáng, phối đồ phong cách Nhật Bản và mang lại trải nghiệm ân cần cho khách hàng.',
  },
  {
    id: 'job-02',
    title: 'Quản Lý Cửa Hàng Flagship (Store Manager)',
    department: 'Vận Hành Bán Lẻ',
    location: 'Tràng Tiền, Hoàn Kiếm, Hà Nội',
    type: 'Toàn thời gian',
    salary: '22.000.000₫ – 30.000.000₫',
    description:
      'Chịu trách nhiệm doanh số, đào tạo nhân viên và tiêu chuẩn dịch vụ Omotenashi tại showroom.',
  },
  {
    id: 'job-03',
    title: 'Nhà Thiết Kế Thời Trang Tối Giản (Apparel Designer)',
    department: 'Phòng Phát Triển Sản Phẩm (R&D)',
    location: 'Trụ sở chính Hà Nội',
    type: 'Toàn thời gian',
    salary: '18.000.000₫ – 25.000.000₫',
    description:
      'Nghiên cứu chất liệu sợi dệt tự nhiên (Linen, Supima, Oxford) và phát triển các mẫu áo quần bền vững.',
  },
  {
    id: 'job-04',
    title: 'Chuyên Viên Chăm Sóc Khách Hàng (Customer Care Specialist)',
    department: 'Khối E-commerce & Vận Hành Trực Tuyến',
    location: 'Hà Nội (Hybrid)',
    type: 'Toàn thời gian',
    salary: '11.000.000₫ – 14.000.000₫',
    description:
      'Hỗ trợ khách hàng qua Hotline, Live Chat, xử lý đổi trả và theo dõi hành trình đơn hàng.',
  },
];

export default function CareersPage() {
  usePageMeta({
    title: 'Cơ Hội Nghề Nghiệp | H2T LifeWear 2026',
    description:
      'Gia nhập đội ngũ H2T Store - Cùng lan tỏa phong cách thời trang tối giản, bền vững và trải nghiệm phục vụ tận tâm.',
    htmlClass: 'scroll-smooth',
    bodyClass: 'bg-[#FAFAF9] text-ink font-sans antialiased min-h-screen flex flex-col',
  });

  const [selectedJob, setSelectedJob] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    cvUrl: '',
  });

  const handleOpenApply = (job) => {
    setSelectedJob(job);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    showToast('Cảm ơn bạn đã nộp hồ sơ! Bộ phận Nhân sự H2T sẽ liên hệ trong 48 giờ.', 'success');
    setFormData({ fullName: '', phone: '', email: '', cvUrl: '' });
    setModalOpen(false);
  };

  return (
    <main className="flex-grow pt-24 sm:pt-28 pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Banner */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-sand block mb-2 font-semibold">
            Gia Nhập Đội Ngũ H2T LifeWear
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-light italic text-ink tracking-tight mb-4">
            Cùng Tạo Nên Trang Phục Của Tương Lai
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 font-light leading-relaxed">
            Tại H2T, chúng tôi tôn trọng tính chân thật, sự tỉ mỉ của văn hóa Nhật Bản và luôn trao
            quyền cho mỗi cá nhân phát triển vượt bậc trong sự nghiệp thời trang bán lẻ.
          </p>
        </div>

        {/* Core Values 3 Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="p-6 rounded-3xl bg-white border border-stone-200/80 shadow-xs">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold mb-4">
              01
            </div>
            <h3 className="text-sm font-bold text-ink mb-2">Tinh Thần Omotenashi</h3>
            <p className="text-xs text-stone-600 font-light leading-relaxed">
              Phục vụ khách hàng bằng sự chân thành, tinh tế và chu đáo từ những chi tiết nhỏ nhất.
            </p>
          </div>
          <div className="p-6 rounded-3xl bg-white border border-stone-200/80 shadow-xs">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold mb-4">
              02
            </div>
            <h3 className="text-sm font-bold text-ink mb-2">Môi Trường Bình Đẳng</h3>
            <p className="text-xs text-stone-600 font-light leading-relaxed">
              Lộ trình thăng tiến minh bạch, đào tạo chuyên sâu về chất liệu sợi dệt và kỹ năng bán
              lẻ hiện đại.
            </p>
          </div>
          <div className="p-6 rounded-3xl bg-white border border-stone-200/80 shadow-xs">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold mb-4">
              03
            </div>
            <h3 className="text-sm font-bold text-ink mb-2">Đãi Ngộ Hấp Dẫn</h3>
            <p className="text-xs text-stone-600 font-light leading-relaxed">
              Chế độ thưởng doanh số theo tháng, bảo hiểm sức khỏe toàn diện và voucher mua sắm
              trang phục ưu đãi.
            </p>
          </div>
        </div>

        {/* Open Job Positions Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-stone-200">
            <h2 className="text-xl sm:text-2xl font-bold text-ink">Vị Trí Đang Mở Tuyển Dụng</h2>
            <span className="text-xs text-stone-500 font-mono">Cập nhật tháng 09/2026</span>
          </div>

          <div id="careers-jobs-list" className="space-y-4">
            {JOBS.map((j) => (
              <div
                key={j.id}
                className="p-6 sm:p-7 rounded-3xl bg-white border border-stone-200 shadow-xs hover:border-stone-400 hover:shadow-md transition duration-300 flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="space-y-2 max-w-xl">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 text-[10px] font-semibold uppercase tracking-wider">
                      {j.department}
                    </span>
                    <span className="text-xs text-stone-400">·</span>
                    <span className="text-xs text-stone-600">{j.location}</span>
                    <span className="text-xs text-stone-400">·</span>
                    <span className="text-xs text-emerald-700 font-medium">{j.type}</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-ink">{j.title}</h3>
                  <p className="text-xs text-stone-600 font-light leading-relaxed">
                    {j.description}
                  </p>
                  <div className="text-xs font-semibold text-ink pt-1">
                    Mức thu nhập: <span className="text-amber-600 font-mono">{j.salary}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenApply(j)}
                  className="btn-apply-job shrink-0 px-6 py-3 rounded-full bg-ink hover:bg-neutral-800 text-white text-xs font-semibold tracking-wider transition cursor-pointer active:scale-95 shadow-xs"
                  data-job-id={j.id}
                  data-job-title={j.title}
                >
                  Ứng Tuyển Ngay →
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Apply Job Modal */}
      {modalOpen && (
        <div
          id="apply-job-modal"
          className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 transition-opacity duration-300"
          onClick={(e) => {
            if (e.target.id === 'apply-job-modal') handleCloseModal();
          }}
        >
          <div className="bg-white w-full max-w-lg rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-stone-200 mb-5">
              <h3 className="text-base font-bold text-ink">Nộp Hồ Sơ Ứng Tuyển</h3>
              <button
                type="button"
                id="close-apply-modal"
                onClick={handleCloseModal}
                className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500 hover:text-ink flex items-center justify-center text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form id="form-apply-job" className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Vị trí ứng tuyển
                </label>
                <input
                  type="text"
                  id="apply-job-role"
                  readOnly
                  value={selectedJob ? selectedJob.title : ''}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs text-ink font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Họ và tên *</label>
                <input
                  type="text"
                  required
                  placeholder="Nguyễn Văn A"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-xs text-ink focus:outline-none focus:border-ink"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Số điện thoại *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="0988..."
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-xs text-ink focus:outline-none focus:border-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="name@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-xs text-ink focus:outline-none focus:border-ink"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Link CV / Hồ sơ ứng tuyển (Drive/Dropbox/PDF) *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://..."
                  value={formData.cvUrl}
                  onChange={(e) => setFormData({ ...formData, cvUrl: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-xs text-ink focus:outline-none focus:border-ink"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-ink hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-wider transition cursor-pointer shadow-xs mt-2"
              >
                Gửi Hồ Sơ Ứng Tuyển
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
