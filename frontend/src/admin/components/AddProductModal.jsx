import React, { useState, useRef } from 'react';
import { X, Sparkles, Plus, Image as ImageIcon, Tag, DollarSign, Upload, Camera, Link, Check, RefreshCw } from 'lucide-react';
import { useShop } from '../../context/ShopContext';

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
  const { formatVND, showToast } = useShop();
  const fileInputRef = useRef(null);

  const [imageUploadType, setImageUploadType] = useState('FILE'); // 'FILE' | 'URL'
  const [fileName, setFileName] = useState('');

  const categories = [
    { id: 'shirts', label: 'Sơ Mi & Blazer' },
    { id: 't-shirts', label: 'Áo Thun & Polo' },
    { id: 'pants', label: 'Quần Âu & Kaki' },
    { id: 'jeans', label: 'Quần Jeans' },
    { id: 'men', label: 'Thời Trang Nam' },
    { id: 'women', label: 'Thời Trang Nữ' }
  ];

  const tags = [
    'NEW 2026',
    'BEST SELLER',
    'SALE 20%',
    'LIMITED EDITION',
    'ORGANIC SUPIMA'
  ];

  // Handle Local File or Mobile Camera Upload
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit (e.g. 5MB)
    if (file.size > 5 * 1024 * 1024) {
      showToast('KÍCH THƯỚC ẢNH NÊN NHỎ HƠN 5MB ĐỂ TỐI ƯU TỐC ĐỘ');
    }

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setNewProductImage(event.target.result);
        showToast('ĐÃ TẢI ẢNH TỪ THIẾT BỊ THÀNH CÔNG!');
      }
    };
    reader.readAsDataURL(file);
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm animate-fadeIn font-sans">
      <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-neutral-200 overflow-hidden space-y-4 sm:space-y-6 relative max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-neutral-100 flex justify-between items-center bg-gradient-to-r from-[#FFFDF9] via-[#FAF6F0] to-[#F4EFE6]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-black text-amber-400 flex items-center justify-center shadow-md shrink-0">
              <Sparkles size={20} />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.25em] text-amber-800 block">
                ATELIER CREATION
              </span>
              <h3 className="text-sm sm:text-lg font-black uppercase tracking-tight text-neutral-950">
                THÊM SẢN PHẨM MỚI VÀO HỆ THỐNG
              </h3>
            </div>
          </div>
          <button
            onClick={() => setIsAddModalOpen(false)}
            className="p-2 text-neutral-400 hover:text-black rounded-full hover:bg-white/80 transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleCreateProduct} className="p-5 sm:p-8 overflow-y-auto space-y-6 flex-1">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8">
            
            {/* Left Inputs (7 Cols) */}
            <div className="md:col-span-7 space-y-4">
              
              {/* Name */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1.5">
                  TÊN SẢN PHẨM MAY ĐO *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Áo Blazer Tailored Wool Form Suông"
                  value={newProductName}
                  onChange={(e) => setNewProductName(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3.5 rounded-xl text-xs font-bold uppercase transition outline-none"
                />
              </div>

              {/* Price & Category Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1.5">
                    GIÁ BÁN (VND) *
                  </label>
                  <input
                    type="number"
                    required
                    min="10000"
                    step="1000"
                    placeholder="1450000"
                    value={newProductPrice}
                    onChange={(e) => setNewProductPrice(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3.5 rounded-xl text-xs font-mono font-black transition outline-none"
                  />
                  {newProductPrice && (
                    <span className="text-[10px] font-mono text-amber-800 font-bold mt-1 block">
                      = {formatVND(Number(newProductPrice))}
                    </span>
                  )}
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1.5">
                    DANH MỤC SẢN PHẨM *
                  </label>
                  <select
                    value={newProductCategory}
                    onChange={(e) => setNewProductCategory(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3.5 rounded-xl text-xs font-bold uppercase transition outline-none cursor-pointer"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Enhanced Image Upload Section (Mobile/Desktop File + URL) */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600">
                    HÌNH ẢNH SẢN PHẨM *
                  </label>
                  <div className="flex items-center gap-1 bg-neutral-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setImageUploadType('FILE')}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition ${
                        imageUploadType === 'FILE'
                          ? 'bg-black text-white shadow-xs'
                          : 'text-neutral-500 hover:text-black'
                      }`}
                    >
                      📁 Từ Thiết Bị / Camera
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageUploadType('URL')}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition ${
                        imageUploadType === 'URL'
                          ? 'bg-black text-white shadow-xs'
                          : 'text-neutral-500 hover:text-black'
                      }`}
                    >
                      🔗 Dán Link URL
                    </button>
                  </div>
                </div>

                {/* Option 1: File / Camera Upload Area */}
                {imageUploadType === 'FILE' && (
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    <div
                      onClick={triggerFileInput}
                      className="w-full border-2 border-dashed border-neutral-300 hover:border-black bg-neutral-50/80 hover:bg-white p-5 rounded-2xl cursor-pointer transition flex flex-col items-center justify-center text-center space-y-2 group"
                    >
                      <div className="w-12 h-12 rounded-2xl bg-white border border-neutral-200 shadow-xs flex items-center justify-center text-neutral-700 group-hover:scale-110 group-hover:bg-black group-hover:text-white transition">
                        <Camera size={22} />
                      </div>
                      <div>
                        <span className="text-xs font-black uppercase text-neutral-950 block">
                          CHỌN ẢNH TỪ ĐIỆN THOẠI / MÁY TÍNH
                        </span>
                        <p className="text-[10px] text-neutral-500 mt-0.5">
                          Hỗ trợ JPG, PNG, WEBP từ thư viện ảnh hoặc chụp trực tiếp
                        </p>
                      </div>

                      {fileName && (
                        <div className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                          <Check size={11} /> {fileName}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Option 2: Image URL Input */}
                {imageUploadType === 'URL' && (
                  <div>
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/photo-..."
                      value={newProductImage}
                      onChange={(e) => setNewProductImage(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3.5 rounded-xl text-xs font-medium transition outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Tag Selector */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1.5">
                  NHÃN NỔI BẬT (TAG BADGE)
                </label>
                <div className="flex flex-wrap gap-2">
                  {tags.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setNewProductTag(t)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition ${
                        newProductTag === t
                          ? 'bg-black text-white shadow-xs'
                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Right Live Preview Card (5 Cols) */}
            <div className="md:col-span-5 flex flex-col items-center justify-center bg-neutral-50 p-5 sm:p-6 rounded-3xl border border-neutral-200 space-y-3">
              <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-neutral-400 block">
                LIVE CARD PREVIEW
              </span>

              <div className="w-full max-w-[220px] bg-white rounded-2xl border border-neutral-200/80 shadow-md overflow-hidden space-y-2.5 p-3">
                <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-neutral-100 flex items-center justify-center">
                  <img
                    src={
                      newProductImage ||
                      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop"
                    }
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  {newProductTag && (
                    <span className="absolute top-2 left-2 bg-black/80 text-white text-[9px] font-black px-2 py-0.5 rounded-md uppercase shadow-xs">
                      {newProductTag}
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-neutral-400 uppercase block">
                    {newProductCategory}
                  </span>
                  <span className="text-xs font-black uppercase text-neutral-950 block truncate">
                    {newProductName || "TÊN SẢN PHẨM MỚI"}
                  </span>
                  <span className="text-xs font-mono font-black text-amber-900 block">
                    {formatVND(Number(newProductPrice) || 1450000)}
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-neutral-100">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-6 py-3 rounded-xl border border-neutral-300 text-xs font-bold uppercase tracking-wider text-neutral-700 hover:bg-neutral-100 transition"
            >
              HỦY BỎ
            </button>
            <button
              type="submit"
              className="bg-black hover:bg-neutral-800 text-white px-8 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition shadow-md flex items-center gap-2 hover:scale-105"
            >
              <Plus size={15} />
              <span>XÁC NHẬN TẠO SẢN PHẨM</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
