import React from "react";
import { X } from "lucide-react";

export default function AddProductModal({
  setIsAddModalOpen,
  handleCreateProduct,
  newProductName,
  setNewProductName,
  newProductCategory,
  setNewProductCategory,
  newProductPrice,
  setNewProductPrice,
  newProductTag,
  setNewProductTag,
  newProductImage,
  setNewProductImage,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={() => setIsAddModalOpen(false)}
      />

      <div className="relative bg-white w-full max-w-md p-6 shadow-2xl z-10 border border-h2t-border space-y-6 animate-fadeIn">
        <div className="flex justify-between items-center border-b border-h2t-border pb-4">
          <h3 className="text-sm font-black uppercase tracking-widest text-h2t-dark">
            THÊM SẢN PHẨM MỚI
          </h3>
          <button onClick={() => setIsAddModalOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleCreateProduct} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-[11px] font-extrabold uppercase tracking-widest text-h2t-dark">
              TÊN SẢN PHẨM *
            </label>
            <input
              type="text"
              placeholder="VD: ÁO BLAZER SILK BLACK"
              value={newProductName}
              onChange={(e) => setNewProductName(e.target.value)}
              required
              className="w-full border-b border-h2t-border py-2 text-xs font-bold uppercase focus:border-h2t-gold focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-[11px] font-extrabold uppercase tracking-widest text-h2t-dark">
                DANH MỤC *
              </label>
              <select
                value={newProductCategory}
                onChange={(e) => setNewProductCategory(e.target.value)}
                className="w-full border-b border-h2t-border py-2 text-xs font-bold uppercase focus:border-h2t-gold focus:outline-none bg-transparent"
              >
                <option value="jackets">JACKETS &amp; BLAZERS</option>
                <option value="shirts">SHIRTS</option>
                <option value="tshirts">T-SHIRTS</option>
                <option value="dresses">DRESSES</option>
                <option value="jeans">JEANS &amp; PANTS</option>
                <option value="accessories">ACCESSORIES</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-extrabold uppercase tracking-widest text-h2t-dark">
                GIÁ BÁN (VNĐ) *
              </label>
              <input
                type="number"
                placeholder="1250000"
                value={newProductPrice}
                onChange={(e) => setNewProductPrice(e.target.value)}
                required
                className="w-full border-b border-h2t-border py-2 text-xs font-bold uppercase focus:border-h2t-gold focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-extrabold uppercase tracking-widest text-h2t-dark">
              BADGE TAG
            </label>
            <select
              value={newProductTag}
              onChange={(e) => setNewProductTag(e.target.value)}
              className="w-full border-b border-h2t-border py-2 text-xs font-bold uppercase focus:border-h2t-gold focus:outline-none bg-transparent"
            >
              <option value="NEW 2026">NEW 2026</option>
              <option value="BEST SELLER">BEST SELLER</option>
              <option value="LIMITED DROP">LIMITED DROP</option>
              <option value="HOT EDIT">HOT EDIT</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-extrabold uppercase tracking-widest text-h2t-dark">
              LINK HÌNH ẢNH (IMAGE URL)
            </label>
            <input
              type="url"
              placeholder="https://images.unsplash.com/..."
              value={newProductImage}
              onChange={(e) => setNewProductImage(e.target.value)}
              className="w-full border-b border-h2t-border py-2 text-xs font-bold focus:border-h2t-gold focus:outline-none"
            />
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="w-full bg-[#111111] text-white py-3.5 text-xs font-extrabold uppercase tracking-[0.25em] hover:bg-h2t-gold hover:text-h2t-dark transition-all duration-300"
            >
              LƯU SẢN PHẨM VÀO STORE
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
