import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { productService } from '../services/productService.js';

function removeVietnameseTones(str) {
  if (!str) return '';
  str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, 'a');
  str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, 'e');
  str = str.replace(/ì|í|ị|ỉ|ĩ/g, 'i');
  str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, 'o');
  str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, 'u');
  str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, 'y');
  str = str.replace(/đ/g, 'd');
  str = str.replace(/À|Á|Ạ|Ả|Ã|Â|Ầ|Ấ|Ậ|Ẩ|Ẫ|Ă|Ằ|Ắ|Ặ|Ẳ|Ẵ/g, 'A');
  str = str.replace(/È|É|Ẹ|Ẻ|Ẽ|Ê|Ề|Ế|Ệ|Ể|Ễ/g, 'E');
  str = str.replace(/Ì|Í|Ị|Ỉ|Ĩ/g, 'I');
  str = str.replace(/Ò|Ó|Ọ|Ỏ|Õ|Ô|Ồ|Ố|Ộ|Ổ|Ỗ|Ơ|Ờ|Ớ|Ợ|Ở|Ỡ/g, 'O');
  str = str.replace(/Ù|Ú|Ụ|Ủ|Ũ|Ư|Ừ|Ứ|Ự|Ử|Ữ/g, 'U');
  str = str.replace(/Ỳ|Ý|Ỵ|Ỷ|Ỹ/g, 'Y');
  str = str.replace(/Đ/g, 'D');
  return str.toLowerCase().trim();
}

export default function SearchModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const inputRef = useRef(null);

  const formatVND = (num) => new Intl.NumberFormat('vi-VN').format(num) + '₫';

  const filterProducts = (q = '') => {
    const allProducts = productService.getAllProducts();
    if (!q) {
      setResults(allProducts.slice(0, 5));
      return;
    }

    const qLower = q.toLowerCase();
    const qTones = removeVietnameseTones(q);
    const matched = allProducts.filter((p) => {
      const nameLower = (p.name || '').toLowerCase();
      const nameTones = removeVietnameseTones(p.name);
      const catLower = (
        p.subCategory ||
        p.subCategoryName ||
        p.group ||
        p.groupSlug ||
        ''
      ).toLowerCase();
      const catTones = removeVietnameseTones(
        p.subCategory || p.subCategoryName || p.group || p.groupSlug
      );
      const descLower = (p.description || '').toLowerCase();
      const descTones = removeVietnameseTones(p.description);

      return (
        nameLower.includes(qLower) ||
        (qTones && nameTones.includes(qTones)) ||
        catLower.includes(qLower) ||
        (qTones && catTones.includes(qTones)) ||
        descLower.includes(qLower) ||
        (qTones && descTones.includes(qTones)) ||
        (p.materials &&
          p.materials.some(
            (m) =>
              m.toLowerCase().includes(qLower) ||
              (qTones && removeVietnameseTones(m).includes(qTones))
          )) ||
        (p.material &&
          (p.material.toLowerCase().includes(qLower) ||
            (qTones && removeVietnameseTones(p.material).includes(qTones))))
      );
    });

    setResults(matched);
  };

  useEffect(() => {
    const handleOpen = () => {
      setIsOpen(true);
      setQuery('');
      filterProducts('');
      document.body.style.overflow = 'hidden';
      setTimeout(() => inputRef.current?.focus(), 150);
    };

    window.openSearchModal = handleOpen;
    window.searchModal = {
      open: handleOpen,
      close: () => {
        setIsOpen(false);
        document.body.style.overflow = '';
      },
    };

    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        handleOpen();
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        document.body.style.overflow = '';
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      delete window.openSearchModal;
      delete window.searchModal;
    };
  }, [isOpen]);

  const handleClose = () => {
    setIsOpen(false);
    document.body.style.overflow = '';
  };

  const handleQueryChange = (val) => {
    setQuery(val);
    filterProducts(val.trim());
  };

  const handleSelectHotTag = (tag) => {
    setQuery(tag);
    filterProducts(tag);
    inputRef.current?.focus();
  };

  if (!isOpen) return null;

  return (
    <div
      id="h2t-search-modal"
      className="fixed inset-0 z-[9999] bg-black/65 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 px-4 transition-opacity duration-300"
      onClick={(e) => {
        if (e.target.id === 'h2t-search-modal') handleClose();
      }}
    >
      <div
        id="search-modal-dialog"
        className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col transform transition-all duration-300 scale-100 max-h-[80vh]"
      >
        {/* Search Input Bar */}
        <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center gap-3 bg-stone-50/60">
          <svg
            className="w-5 h-5 text-stone-400 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
            />
          </svg>
          <input
            ref={inputRef}
            type="text"
            id="global-search-input"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Tìm kiếm sơ mi, linen, quần âu, áo khoác... (Nhấn ESC để đóng)"
            className="w-full bg-transparent text-sm sm:text-base text-ink placeholder-stone-400 focus:outline-none"
            autoComplete="off"
          />
          <span className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-stone-200/80 text-[10px] font-mono text-stone-600 font-semibold">
            ESC
          </span>
          <button
            type="button"
            id="close-search-modal-btn"
            onClick={handleClose}
            className="text-stone-400 hover:text-ink text-sm p-1 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Hot Search Keywords */}
        <div className="px-5 py-3 bg-white border-b border-stone-100 flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
          <span className="text-stone-400 font-medium shrink-0">Từ khóa hot:</span>
          <button
            type="button"
            onClick={() => handleSelectHotTag('Oxford')}
            className="hot-tag px-2.5 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 cursor-pointer shrink-0 transition"
          >
            Áo Sơ Mi Oxford
          </button>
          <button
            type="button"
            onClick={() => handleSelectHotTag('Linen')}
            className="hot-tag px-2.5 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 cursor-pointer shrink-0 transition"
          >
            French Linen
          </button>
          <button
            type="button"
            onClick={() => handleSelectHotTag('Smart-Fit')}
            className="hot-tag px-2.5 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 cursor-pointer shrink-0 transition"
          >
            Quần Âu Smart-Fit
          </button>
          <button
            type="button"
            onClick={() => handleSelectHotTag('Supima')}
            className="hot-tag px-2.5 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 cursor-pointer shrink-0 transition"
          >
            Polo Supima
          </button>
        </div>

        {/* Search Results List */}
        <div
          id="search-modal-results"
          className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 divide-y divide-stone-100"
        >
          {results.length === 0 ? (
            <div className="py-12 text-center text-stone-400 text-xs">
              <svg
                className="w-8 h-8 mx-auto mb-2 text-stone-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              Không tìm thấy sản phẩm phù hợp với "{query}". Hãy thử tìm kiếm với từ khóa khác!
            </div>
          ) : (
            results.map((p) => (
              <Link
                key={p.id}
                to={`/product-detail?id=${p.id}`}
                onClick={handleClose}
                className="pt-3 first:pt-0 flex items-center justify-between gap-4 p-2 rounded-2xl hover:bg-stone-50 transition group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={p.thumbnail || (p.images && p.images[0]) || ''}
                    alt={p.name}
                    className="w-12 h-14 object-cover rounded-xl bg-stone-100 border border-stone-200 shrink-0"
                    onError={(e) => {
                      e.target.src =
                        'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=150';
                    }}
                  />
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-semibold text-ink group-hover:text-crimson transition truncate">
                      {p.name}
                    </h4>
                    <div className="text-[11px] text-stone font-light truncate mt-0.5">
                      {p.subCategory || 'LifeWear'} · {p.colors ? p.colors.length : 1} màu sắc
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs sm:text-sm font-bold text-ink">{formatVND(p.price)}</div>
                  {p.originalPrice && (
                    <div className="text-[10px] text-stone line-through">
                      {formatVND(p.originalPrice)}
                    </div>
                  )}
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
