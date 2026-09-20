import React from 'react';
import { useShop } from '../context/ShopContext';
import ProductCard from '../components/ProductCard';
import {
  Heart,
  ShoppingBag,
  ArrowRight,
  Sparkles,
  Share2,
  Trash2,
  CheckCircle2
} from 'lucide-react';

export default function WishlistPage() {
  const { wishlist, products, PRODUCTS, addToCart, showToast, navigateTo, language } = useShop();

  const allProducts = products || PRODUCTS || [];
  const favoriteProducts = allProducts.filter((p) => (wishlist || []).includes(p.id));

  const handleAddAllToCart = () => {
    if (favoriteProducts.length === 0) return;
    favoriteProducts.forEach((p) => {
      addToCart(p, p.sizes?.[0] || 'M', p.colors?.[0] || 'Đen', 1);
    });
    showToast(
      language === 'vi'
        ? `ĐÃ THÊM TẤT CẢ ${favoriteProducts.length} SẢN PHẨM VÀO GIỎ HÀNG`
        : `ADDED ALL ${favoriteProducts.length} ITEMS TO CART`
    );
  };

  const handleShareWishlist = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast(language === 'vi' ? 'ĐÃ SAO CHÉP LIÊN KẾT DANH SÁCH YÊU THÍCH' : 'WISHLIST LINK COPIED');
    }
  };

  return (
    <div className="bg-[#F8F9FB] text-neutral-900 min-h-screen font-sans selection:bg-black selection:text-white pb-24">
      
      {/* 1. HERO HEADER - LIGHT LUXURY */}
      <div className="relative bg-gradient-to-b from-[#FFFDF9] via-[#FAF6F0] to-[#F4EFE6] text-neutral-900 pt-16 pb-28 px-4 md:px-8 border-b border-amber-200/60 overflow-hidden shadow-xs">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-red-100/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-amber-100/50 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-[1240px] mx-auto text-center relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-[0.25em] shadow-2xs">
            <Heart size={13} className="text-red-500 fill-red-500" />
            <span>SAVED CURATED PIECES ({favoriteProducts.length})</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-neutral-950 leading-tight">
            {language === 'vi' ? 'DANH SÁCH SẢN PHẨM YÊU THÍCH' : 'YOUR CURATED WISHLIST'}
          </h1>

          <p className="text-xs sm:text-sm text-neutral-600 max-w-2xl mx-auto leading-relaxed font-medium">
            {language === 'vi'
              ? 'Lưu giữ những thiết kế may đo cao cấp mà bạn yêu thích để dễ dàng theo dõi khuyến mãi và đặt mua bất kỳ lúc nào.'
              : 'Curate and save your favorite bespoke garments to track seasonal drops and purchase whenever you wish.'}
          </p>
        </div>
      </div>

      {/* 2. ACTION CONTROLS BAR (FLOATING) */}
      {favoriteProducts.length > 0 && (
        <div className="max-w-[1240px] mx-auto px-4 md:px-8 -mt-14 relative z-20 mb-12">
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-neutral-200/80 shadow-lg flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center">
                <Heart size={20} className="fill-red-500" />
              </div>
              <div>
                <span className="text-sm font-black uppercase tracking-tight text-neutral-950 block">
                  {favoriteProducts.length} {language === 'vi' ? 'Món Đồ Đã Lưu' : 'Saved Items'}
                </span>
                <span className="text-xs text-neutral-500 font-medium">
                  {language === 'vi' ? 'Sẵn sàng thêm vào giỏ hàng hoặc chia sẻ' : 'Ready to checkout or share'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleShareWishlist}
                className="bg-neutral-100 hover:bg-neutral-200 text-neutral-900 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition flex items-center gap-2"
              >
                <Share2 size={14} />
                <span>{language === 'vi' ? 'CHIA SẺ' : 'SHARE'}</span>
              </button>

              <button
                onClick={handleAddAllToCart}
                className="bg-black hover:bg-neutral-800 text-white px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition shadow-md flex items-center gap-2 hover:scale-[1.02]"
              >
                <ShoppingBag size={14} />
                <span>{language === 'vi' ? 'THÊM TẤT CẢ VÀO GIỎ HÀNG' : 'ADD ALL TO CART'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. PRODUCT GRID OR EMPTY STATE */}
      <div className="max-w-[1240px] mx-auto px-4 md:px-8">
        {favoriteProducts.length === 0 ? (
          <div className="bg-white p-12 sm:p-16 rounded-3xl border border-neutral-200/80 shadow-md text-center space-y-6 max-w-lg mx-auto -mt-10 relative z-20">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <Heart size={36} className="stroke-[1.5]" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-black uppercase tracking-tight text-neutral-950">
                {language === 'vi' ? 'DANH SÁCH YÊU THÍCH ĐANG TRỐNG' : 'YOUR WISHLIST IS CURRENTLY EMPTY'}
              </h3>
              <p className="text-xs text-neutral-500 leading-relaxed max-w-sm mx-auto font-medium">
                {language === 'vi'
                  ? 'Hãy nhấn vào biểu tượng trái tim trên các sản phẩm bạn yêu thích để lưu lại và theo dõi ưu đãi.'
                  : 'Tap the heart icon on any piece you love to save it to your bespoke wishlist.'}
              </p>
            </div>
            <button
              onClick={() => navigateTo('catalog', 'all')}
              className="bg-black hover:bg-neutral-800 text-white px-8 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition shadow-md inline-flex items-center gap-2 hover:scale-105"
            >
              <span>{language === 'vi' ? 'KHÁM PHÁ BỘ SƯU TẬP' : 'EXPLORE COLLECTION'}</span>
              <ArrowRight size={14} />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {favoriteProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
