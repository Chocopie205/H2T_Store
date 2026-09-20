/**
 * H2T LifeWear - Home Page Script Controller
 * Tiện ích hỗ trợ quản lý video hero, chuyển tab sản phẩm nổi bật và bộ lọc trang chủ
 */

import { productService } from '../../services/productService.js';
import { renderProductCard } from '../../components/productCard.js';

export const homePage = {
  /**
   * Khởi tạo bộ lọc tab sản phẩm trên trang chủ
   * @param {string} gridId
   */
  initProductTabs(gridId = 'products-grid') {
    const grid = document.getElementById(gridId);
    if (!grid) return;

    const filterProducts = (filter = 'all') => {
      const all = productService.getAllProducts();
      let list = [];
      if (filter === 'all') {
        list = all.slice(0, 5);
      } else {
        list = all.filter(p => {
          const name = (p.name || '').toLowerCase();
          const cat = (p.subCategory || '').toLowerCase();
          if (filter === 'tops') return name.includes('sơ mi') || name.includes('polo') || cat.includes('áo');
          if (filter === 'bottoms') return name.includes('quần') || cat.includes('quần');
          if (filter === 'outer') return name.includes('khoác') || name.includes('blazer');
          return true;
        }).slice(0, 5);
      }
      grid.innerHTML = list.map(p => renderProductCard(p)).join('');
    };

    let currentFilter = 'all';
    const tabs = document.querySelectorAll('.filter-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => {
          t.classList.remove('active', 'bg-ink', 'text-white', 'shadow-xs');
          t.classList.add('text-stone');
        });
        tab.classList.add('active', 'bg-ink', 'text-white', 'shadow-xs');
        tab.classList.remove('text-stone');
        currentFilter = tab.getAttribute('data-filter') || 'all';
        filterProducts(currentFilter);
      });
    });

    window.addEventListener('h2t:products-changed', () => {
      filterProducts(currentFilter);
    });
  }
};

export default homePage;
