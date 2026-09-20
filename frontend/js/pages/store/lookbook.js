/**
 * Trang Lookbook — Shop The Look H2T LifeWear 2026
 * Khám phá các set đồ phối sẵn và mua trọn bộ phong cách chỉ với 1-Click
 */

import { cartService } from '../../services/cartService.js';
import { cartDrawer } from '../../components/cartDrawer.js';
import { showToast } from '../../components/toastNotification.js';

export function initLookbookPage(containerId = 'lookbook-root') {
  const container = document.getElementById(containerId);
  if (!container) return;

  const LOOKS = [
    {
      id: 'look-01',
      title: 'Phong Cách Công Sở Tối Giản (Minimal Office)',
      category: 'office',
      season: 'Thu Đông 2026',
      description: 'Sự kết hợp hoàn hảo giữa áo khoác cản gió tối giản, áo thun Supima trắng mộc và quần âu xếp ly ống suông. Lịch lãm, trang nhã nhưng giải phóng tuyệt đối sự gò bó chốn văn phòng.',
      image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop',
      items: [
        {
          id: 'prod-01',
          name: 'Áo Khoác Blouson Cản Gió Cổ Đứng',
          price: 980000,
          color: 'Trắng Sữa',
          size: 'L',
          image: 'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=300&auto=format&fit=crop'
        },
        {
          id: 'prod-03',
          name: 'Áo Thun Cổ Tròn Supima Cotton 100%',
          price: 392000,
          color: 'Trắng Washi',
          size: 'L',
          image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=300&auto=format&fit=crop'
        },
        {
          id: 'prod-09',
          name: 'Quần Tây Xếp Ly Ống Suông Tapered',
          price: 784000,
          color: 'Xám Đá Stone',
          size: '31',
          image: 'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?q=80&w=300&auto=format&fit=crop'
        }
      ]
    },
    {
      id: 'look-02',
      title: 'Dạo Phố Cuối Tuần (Weekend Casual Wabi-Sabi)',
      category: 'weekend',
      season: 'Xuân Hè 2026',
      description: 'Chất liệu French Linen dệt thoáng mộc mạc đi cùng quần đũi tự nhiên. Mang lại cảm giác nhẹ nhõm, phóng khoáng cho những buổi dạo phố cà phê hay dã ngoại.',
      image: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?q=80&w=800&auto=format&fit=crop',
      items: [
        {
          id: 'prod-05',
          name: 'Áo Sơ Mi Dài Tay French Linen Cao Cấp',
          price: 686000,
          color: 'Be Hạt Cát Sand',
          size: 'L',
          image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=300&auto=format&fit=crop'
        },
        {
          id: 'prod-07',
          name: 'Quần Short Kaki Co Giãn Easy Shorts',
          price: 441000,
          color: 'Xanh Rêu Mộc',
          size: 'L',
          image: 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?q=80&w=300&auto=format&fit=crop'
        },
        {
          id: 'prod-25',
          name: 'Túi Tote Canvas Dệt Dày Đa Năng',
          price: 245000,
          color: 'Trắng Ngà',
          size: 'Free Size',
          image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=300&auto=format&fit=crop'
        }
      ]
    },
    {
      id: 'look-03',
      title: 'Thu Đông Ấm Áp Hiện Đại (Modern Warmth)',
      category: 'winter',
      season: 'Thu Đông 2026',
      description: 'Lớp áo giữ ấm đa tầng siêu nhẹ. Thiết kế cổ đứng cản gió kết hợp len dệt cao cấp giúp giữ ấm cơ thể tuyệt đối mà vẫn đảm bảo tính thẩm mỹ thanh thoát.',
      image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=800&auto=format&fit=crop',
      items: [
        {
          id: 'prod-02',
          name: 'Áo Parka Hai Mặt Chống Thấm',
          price: 784000,
          color: 'Đen Sumi Ink',
          size: 'M',
          image: 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?q=80&w=300&auto=format&fit=crop'
        },
        {
          id: 'prod-08',
          name: 'Áo Len Dệt Kim Cổ Lọ Siêu Mịn',
          price: 850000,
          color: 'Xám Khói',
          size: 'M',
          image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=300&auto=format&fit=crop'
        },
        {
          id: 'prod-10',
          name: 'Quần Jeans Slim Tối Giản Co Giãn',
          price: 720000,
          color: 'Xanh Indigo Đậm',
          size: '30',
          image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=300&auto=format&fit=crop'
        }
      ]
    }
  ];

  const html = `
    <!-- HEADER -->
    <section class="bg-washi border-b border-subtle py-12 sm:py-16">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <span class="text-xs uppercase tracking-[0.25em] text-sand font-semibold block mb-2">
          H2T Editorial Collection 2026
        </span>
        <h1 class="text-3xl sm:text-5xl font-light text-ink tracking-tight mb-4">
          Lookbook — Nghệ Thuật Phối Đồ
        </h1>
        <p class="text-stone text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
          Khám phá các bản phối trang phục chuẩn tinh thần LifeWear. Bạn có thể chọn mua từng món đồ riêng lẻ hoặc thêm trọn bộ set đồ vào giỏ hàng chỉ với 1 cú nhấp chuột.
        </p>

        <!-- Concept Filters -->
        <div class="flex flex-wrap items-center justify-center gap-2 mt-8 text-xs">
          <button type="button" data-filter="all" class="look-filter-btn active px-4 py-2 rounded-full border border-ink bg-ink text-white font-medium transition cursor-pointer">
            Tất Cả Bản Phối (${LOOKS.length})
          </button>
          <button type="button" data-filter="office" class="look-filter-btn px-4 py-2 rounded-full border border-subtle bg-white text-stone hover:text-ink font-medium transition cursor-pointer">
            Công Sở Tối Giản
          </button>
          <button type="button" data-filter="weekend" class="look-filter-btn px-4 py-2 rounded-full border border-subtle bg-white text-stone hover:text-ink font-medium transition cursor-pointer">
            Dạo Phố Cuối Tuần
          </button>
          <button type="button" data-filter="winter" class="look-filter-btn px-4 py-2 rounded-full border border-subtle bg-white text-stone hover:text-ink font-medium transition cursor-pointer">
            Thu Đông Ấm Áp
          </button>
        </div>
      </div>
    </section>

    <!-- LOOKBOOK SETS CONTAINER -->
    <section class="py-12 sm:py-20 bg-white">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16" id="looks-list-container">
        <!-- Rendered dynamically -->
      </div>
    </section>
  `;

  container.innerHTML = html;

  const looksList = container.querySelector('#looks-list-container');
  const filterBtns = container.querySelectorAll('.look-filter-btn');

  function renderLooks(category = 'all') {
    const filtered = category === 'all' ? LOOKS : LOOKS.filter(l => l.category === category);

    looksList.innerHTML = filtered.map(look => {
      const setTotal = look.items.reduce((sum, it) => sum + it.price, 0);

      return `
        <div class="look-card bg-washi/30 rounded-3xl border border-subtle overflow-hidden p-6 sm:p-10 shadow-xs">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            <!-- Left 5 cols: Full Model Look -->
            <div class="lg:col-span-5 relative group">
              <div class="aspect-[3/4] rounded-2xl overflow-hidden bg-stone/20 relative shadow-md">
                <img src="${look.image}" alt="${look.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-700" />
                <span class="absolute top-3 left-3 bg-white/95 text-ink text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-xs">
                  ${look.season}
                </span>
              </div>
            </div>

            <!-- Right 7 cols: Items breakdown & 1-Click Buy Set -->
            <div class="lg:col-span-7 flex flex-col justify-between h-full space-y-6">
              
              <div>
                <span class="text-xs uppercase tracking-[0.2em] text-sand font-semibold block mb-1">
                  Bản Phối Chuẩn Mực
                </span>
                <h2 class="text-xl sm:text-2xl font-bold text-ink tracking-tight mb-2">
                  ${look.title}
                </h2>
                <p class="text-xs sm:text-sm text-stone leading-relaxed font-light mb-6">
                  ${look.description}
                </p>

                <!-- List of items in this look -->
                <div class="border-t border-b border-subtle py-4 space-y-3">
                  <span class="text-[11px] font-bold text-ink uppercase tracking-wider block">Các món đồ trong set:</span>
                  
                  <div class="space-y-3">
                    ${look.items.map(item => `
                      <div class="flex items-center justify-between gap-3 text-xs bg-white p-2.5 rounded-xl border border-subtle hover:border-ink transition">
                        <div class="flex items-center gap-3">
                          <img src="${item.image}" alt="${item.name}" class="w-12 h-14 object-cover rounded-lg bg-stone/10 shrink-0" />
                          <div>
                            <h3 class="font-medium text-ink leading-snug">${item.name}</h3>
                            <span class="text-[10px] text-stone">Phân loại gợi ý: Size ${item.size} • ${item.color}</span>
                          </div>
                        </div>
                        <div class="text-right shrink-0">
                          <span class="font-semibold text-ink block">${item.price.toLocaleString('vi-VN')}₫</span>
                          <a href="./product-detail.html?id=${item.id}" class="text-[10px] text-sand hover:underline">Chi tiết →</a>
                        </div>
                      </div>
                    `).join('')}
                  </div>
                </div>
              </div>

              <!-- Set Total & CTA Button -->
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <div>
                  <span class="text-xs text-stone block">Tổng giá trị trọn bộ set (${look.items.length} món):</span>
                  <span class="text-xl font-bold text-ink">${setTotal.toLocaleString('vi-VN')}₫</span>
                </div>

                <button 
                  type="button" 
                  data-look-id="${look.id}"
                  class="btn-buy-full-set px-6 py-3.5 rounded-full bg-ink text-white text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800 transition cursor-pointer shadow-md flex items-center justify-center gap-2"
                >
                  <span>🛍️ Thêm Toàn Bộ Set Vào Giỏ</span>
                </button>
              </div>

            </div>

          </div>
        </div>
      `;
    }).join('');

    // Attach buy full set handlers
    looksList.querySelectorAll('.btn-buy-full-set').forEach(btn => {
      btn.addEventListener('click', async () => {
        const lookId = btn.dataset.lookId;
        const targetLook = LOOKS.find(l => l.id === lookId);
        if (!targetLook) return;

        try {
          for (const item of targetLook.items) {
            await cartService.addItem({
              id: item.id,
              name: item.name,
              price: item.price,
              size: item.size,
              color: item.color,
              image: item.image,
              quantity: 1
            });
          }

          showToast(`Đã thêm trọn bộ ${targetLook.items.length} món đồ vào giỏ hàng!`, 'success');
          cartDrawer.open();
        } catch (err) {
          showToast(err.message || 'Vui lòng đăng nhập để thêm vào giỏ hàng', 'info');
        }
      });
    });
  }

  // Initial render
  renderLooks('all');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.remove('active', 'border-ink', 'bg-ink', 'text-white');
        b.classList.add('border-subtle', 'bg-white', 'text-stone');
      });
      btn.classList.add('active', 'border-ink', 'bg-ink', 'text-white');
      btn.classList.remove('border-subtle', 'bg-white', 'text-stone');
      renderLooks(btn.dataset.filter);
    });
  });
}
