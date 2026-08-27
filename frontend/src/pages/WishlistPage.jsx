import React from 'react';
import { useShop } from '../context/ShopContext';
import ProductCard from '../components/ProductCard';
import { Heart, ShoppingBag, ArrowRight } from 'lucide-react';

export default function WishlistPage() {
  const { wishlist, PRODUCTS, navigateTo, language } = useShop();

  const favoriteProducts = PRODUCTS.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-10 font-sans">
      {/* Header */}
      <div className="mb-10 text-center pb-8 border-b border-neutral-200">
        <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-neutral-400 block mb-2">
          H2T FASHION WISHLIST
        </span>
        <h1 className="text-3xl font-black uppercase tracking-normal leading-[1.4] py-1 text-black">
          {language === 'vi' ? `Danh Sách Yêu Thích (${favoriteProducts.length})` : `My Wishlist (${favoriteProducts.length})`}
        </h1>
        <p className="text-xs text-neutral-500 max-w-xl mx-auto mt-2">
          {language === 'vi'
            ? 'Lưu giữ các thiết kế yêu thích của bạn để dễ dàng theo dõi & mua sắm bất cứ khi nào.'
            : 'Save your favorite luxury pieces to curate and purchase whenever you wish.'}
        </p>
      </div>

      {favoriteProducts.length === 0 ? (
        <div className="text-center py-20 bg-white border border-neutral-200 p-8 max-w-md mx-auto space-y-4">
          <Heart size={48} className="mx-auto text-neutral-400 stroke-[1]" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-black">
            {language === 'vi' ? 'Danh sách yêu thích của bạn chưa có sản phẩm nào' : 'Your wishlist is currently empty'}
          </h3>
          <p className="text-xs text-neutral-500">
            {language === 'vi'
              ? 'Nhấn vào biểu tượng trái tim ở góc sản phẩm để lưu lại những mẫu bạn yêu thích nhất.'
              : 'Click the heart icon on any product card to save your favorite items.'}
          </p>
          <button
            onClick={() => navigateTo('catalog', 'all')}
            className="bg-black text-white py-3 px-8 text-xs font-bold uppercase tracking-widest hover:bg-neutral-800 transition inline-flex items-center gap-2"
          >
            {language === 'vi' ? 'Khám Phá Cửa Hàng' : 'Explore Catalog'} <ArrowRight size={16} />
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
  );
}
