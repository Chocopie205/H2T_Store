/**
 * H2T LifeWear - Careers Page Controller
 * Danh sách vị trí tuyển dụng, văn hóa doanh nghiệp và form ứng tuyển
 */

import { showToast } from '../../components/toastNotification.js';

export const careersPage = {
  init() {
    const jobs = [
      {
        id: 'job-01',
        title: 'Chuyên Viên Tư Vấn Thời Trang LifeWear (Fashion Stylist)',
        department: 'Khối Cửa Hàng (Showroom Retail)',
        location: 'Hà Nội & TP. Hồ Chí Minh',
        type: 'Toàn thời gian',
        salary: '10.000.000₫ – 15.000.000₫',
        description: 'Tư vấn phom dáng, phối đồ phong cách Nhật Bản và mang lại trải nghiệm ân cần cho khách hàng.'
      },
      {
        id: 'job-02',
        title: 'Quản Lý Cửa Hàng Flagship (Store Manager)',
        department: 'Vận Hành Bán Lẻ',
        location: 'Tràng Tiền, Hoàn Kiếm, Hà Nội',
        type: 'Toàn thời gian',
        salary: '22.000.000₫ – 30.000.000₫',
        description: 'Chịu trách nhiệm doanh số, đào tạo nhân viên và tiêu chuẩn dịch vụ Omotenashi tại showroom.'
      },
      {
        id: 'job-03',
        title: 'Nhà Thiết Kế Thời Trang Tối Giản (Apparel Designer)',
        department: 'Phòng Phát Triển Sản Phẩm (R&D)',
        location: 'Trụ sở chính Hà Nội',
        type: 'Toàn thời gian',
        salary: '18.000.000₫ – 25.000.000₫',
        description: 'Nghiên cứu chất liệu sợi dệt tự nhiên (Linen, Supima, Oxford) và phát triển các mẫu áo quần bền vững.'
      },
      {
        id: 'job-04',
        title: 'Chuyên Viên Chăm Sóc Khách Hàng (Customer Care Specialist)',
        department: 'Khối E-commerce & Vận Hành Trực Tuyến',
        location: 'Hà Nội (Hybrid)',
        type: 'Toàn thời gian',
        salary: '11.000.000₫ – 14.000.000₫',
        description: 'Hỗ trợ khách hàng qua Hotline, Live Chat, xử lý đổi trả và theo dõi hành trình đơn hàng.'
      }
    ];

    this.renderJobs(jobs);
    this.initApplyModal();
  },

  renderJobs(jobs = []) {
    const container = document.getElementById('careers-jobs-list');
    if (!container) return;

    container.innerHTML = jobs.map(j => `
      <div class="p-6 sm:p-7 rounded-3xl bg-white border border-stone-200 shadow-xs hover:border-stone-400 hover:shadow-md transition duration-300 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div class="space-y-2 max-w-xl">
          <div class="flex items-center gap-2.5 flex-wrap">
            <span class="px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 text-[10px] font-semibold uppercase tracking-wider">${j.department}</span>
            <span class="text-xs text-stone-400">·</span>
            <span class="text-xs text-stone-600">${j.location}</span>
            <span class="text-xs text-stone-400">·</span>
            <span class="text-xs text-emerald-700 font-medium">${j.type}</span>
          </div>
          <h3 class="text-base sm:text-lg font-bold text-ink">${j.title}</h3>
          <p class="text-xs text-stone-600 font-light leading-relaxed">${j.description}</p>
          <div class="text-xs font-semibold text-ink pt-1">
            Mức thu nhập: <span class="text-amber-600 font-mono">${j.salary}</span>
          </div>
        </div>
        <button type="button" class="btn-apply-job shrink-0 px-6 py-3 rounded-full bg-ink hover:bg-neutral-800 text-white text-xs font-semibold tracking-wider transition cursor-pointer active:scale-95 shadow-xs" data-job-id="${j.id}" data-job-title="${j.title}">
          Ứng Tuyển Ngay &rarr;
        </button>
      </div>
    `).join('');
  },

  initApplyModal() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-apply-job');
      if (btn) {
        const title = btn.getAttribute('data-job-title');
        const modal = document.getElementById('apply-job-modal');
        const inputRole = document.getElementById('apply-job-role');
        if (inputRole) inputRole.value = title;
        if (modal) {
          modal.classList.remove('hidden');
          setTimeout(() => modal.classList.remove('opacity-0'), 10);
        }
      }
    });

    const closeBtn = document.getElementById('close-apply-modal');
    const modal = document.getElementById('apply-job-modal');
    const form = document.getElementById('form-apply-job');

    const closeModal = () => {
      if (modal) {
        modal.classList.add('opacity-0');
        setTimeout(() => modal.classList.add('hidden'), 200);
      }
    };

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Cảm ơn bạn đã nộp hồ sơ! Bộ phận Nhân sự H2T sẽ liên hệ trong 48 giờ.', 'success');
        form.reset();
        closeModal();
      });
    }
  }
};

export default careersPage;
