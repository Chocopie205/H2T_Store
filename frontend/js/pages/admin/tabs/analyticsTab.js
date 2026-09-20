/**
 * H2T LifeWear - Admin Analytics & Sales Reports Tab
 * Biểu đồ doanh thu theo tuần/tháng, cơ cấu danh mục và tỉ lệ chuyển đổi
 */

import { formatVND } from '../../../utils/formatters.js';

export const analyticsTab = {
  render(container) {
    if (!container) return;

    const monthlySales = [
      { month: 'T4/26', revenue: 78000000, height: '55%' },
      { month: 'T5/26', revenue: 92000000, height: '65%' },
      { month: 'T6/26', revenue: 110000000, height: '78%' },
      { month: 'T7/26', revenue: 105000000, height: '74%' },
      { month: 'T8/26', revenue: 122000000, height: '86%' },
      { month: 'T9/26', revenue: 142000000, height: '100%' }
    ];

    const categoryBreakdown = [
      { name: 'Áo Sơ Mi & Polo Supima', percent: 38, color: 'bg-ink' },
      { name: 'Quần Âu Smart-Fit & Kaki', percent: 28, color: 'bg-stone-600' },
      { name: 'Đầm & Chân Váy French Linen', percent: 20, color: 'bg-amber-500' },
      { name: 'Áo Khoác & Phụ Kiện', percent: 14, color: 'bg-emerald-600' }
    ];

    container.innerHTML = `
      <div class="space-y-8 w-full">
        
        <!-- Revenue Bar Chart Card -->
        <div class="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200 shadow-xs">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
            <div>
              <span class="text-xs font-semibold text-stone-400 uppercase tracking-wider block mb-1">Tăng Trưởng Doanh Số</span>
              <h3 class="text-lg font-bold text-ink">Doanh Thu 6 Tháng Gần Nhất (2026)</h3>
            </div>
            <div class="text-right">
              <span class="text-xs text-stone-400">Doanh thu tháng 9:</span>
              <div class="text-xl font-bold text-emerald-700 font-mono">${formatVND(142000000)}</div>
            </div>
          </div>

          <!-- Pure Tailwind CSS Visual Bar Chart -->
          <div class="h-56 flex items-end justify-between gap-4 pt-8 pb-2 border-b border-stone-200">
            ${monthlySales.map(m => `
              <div class="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                <div class="text-[11px] font-bold text-ink opacity-0 group-hover:opacity-100 transition duration-200 font-mono">
                  ${(m.revenue / 1000000).toFixed(0)}Tr
                </div>
                <div class="w-full max-w-[48px] bg-stone-100 rounded-t-xl group-hover:bg-ink transition-all duration-300" style="height: ${m.height}"></div>
                <span class="text-xs font-semibold text-stone-500 font-mono mt-1">${m.month}</span>
              </div>
            `).join('')}
          </div>
          <div class="flex items-center justify-between text-xs text-stone-400 pt-3">
            <span>Đơn vị tính: Triệu VNĐ</span>
            <span>Tăng trưởng trung bình: +12.8% / tháng</span>
          </div>
        </div>

        <!-- 2 Columns: Category Breakdown & Conversion Metrics -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <!-- Category Sales Breakdown -->
          <div class="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-5">
            <h3 class="text-base font-bold text-ink">Cơ Cấu Doanh Thu Theo Danh Mục</h3>
            
            <div class="space-y-4">
              ${categoryBreakdown.map(c => `
                <div class="space-y-1.5">
                  <div class="flex items-center justify-between text-xs">
                    <span class="font-medium text-ink">${c.name}</span>
                    <span class="font-bold text-stone-700 font-mono">${c.percent}%</span>
                  </div>
                  <div class="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                    <div class="h-full ${c.color} rounded-full" style="width: ${c.percent}%"></div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- E-Commerce Performance Metrics -->
          <div class="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4">
            <h3 class="text-base font-bold text-ink">Chỉ Số Vận Hành Bán Lẻ</h3>
            
            <div class="grid grid-cols-2 gap-4 pt-2">
              <div class="p-4 rounded-2xl bg-stone-50 border border-stone-200/60">
                <span class="text-[11px] text-stone-500 font-medium block mb-1">Tỉ Lệ Chuyển Đổi</span>
                <span class="text-xl font-bold text-ink font-mono">4.8%</span>
                <span class="text-[10px] text-emerald-700 block mt-0.5">Cao hơn TB ngành (+1.6%)</span>
              </div>
              <div class="p-4 rounded-2xl bg-stone-50 border border-stone-200/60">
                <span class="text-[11px] text-stone-500 font-medium block mb-1">Giá Trị Trung Bình/Đơn</span>
                <span class="text-xl font-bold text-ink font-mono">820.000₫</span>
                <span class="text-[10px] text-stone-400 block mt-0.5">~1.8 sản phẩm/đơn</span>
              </div>
              <div class="p-4 rounded-2xl bg-stone-50 border border-stone-200/60">
                <span class="text-[11px] text-stone-500 font-medium block mb-1">Tỉ Lệ Đổi Trả</span>
                <span class="text-xl font-bold text-emerald-700 font-mono">1.2%</span>
                <span class="text-[10px] text-stone-400 block mt-0.5">Rất thấp nhờ chuẩn phom size</span>
              </div>
              <div class="p-4 rounded-2xl bg-stone-50 border border-stone-200/60">
                <span class="text-[11px] text-stone-500 font-medium block mb-1">Tỉ Lệ Hài Lòng 5★</span>
                <span class="text-xl font-bold text-amber-500 font-mono">98.6%</span>
                <span class="text-[10px] text-stone-400 block mt-0.5">Từ 12.400+ đánh giá thực</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    `;
  }
};

export default analyticsTab;
