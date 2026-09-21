import React, { useState, useEffect, useRef } from 'react';
import { apiClient } from '../../../services/apiClient.js';
import { API_ENDPOINTS } from '../../../constants/apiEndpoints.js';
import { showToast } from '../../../components/Toast.jsx';
import { productService } from '../../../services/productService.js';
import { inventoryService } from '../../../services/inventoryService.js';
import { categoryService } from '../../../services/categoryService.js';
import { getAdminAuthHeaders } from '../../../utils/authHelpers.js';
import { formatVND } from '../../../utils/formatters.js';

const PRESET_COLORS = [
  { hex: '#1A1A1A', name: 'Đen Tuyển' },
  { hex: '#FFFFFF', name: 'Trắng Sạch' },
  { hex: '#2D3748', name: 'Xanh Than' },
  { hex: '#9E8A78', name: 'Be Cát Sand' },
  { hex: '#8FA89B', name: 'Xanh Sage' },
  { hex: '#5A4638', name: 'Nâu Đất Mộc' },
  { hex: '#767676', name: 'Xám Tối Giản' },
  { hex: '#D3C5B4', name: 'Chalk Off-White' },
  { hex: '#F3C4C8', name: 'Hồng Pastel' },
];

const PRESET_SIZES = ['S', 'M', 'L', 'XL', 'XXL', '29', '30', '31', '32', 'Freesize'];

export default function AddProductModal({ productToEdit, isOpen, onClose, onSaved }) {
  if (!isOpen) return null;

  const isEdit = Boolean(productToEdit && productToEdit.id);
  const p = productToEdit || {};

  const formatPriceVND = (num) => formatVND(num);

  let initialAllImages = [];
  if (Array.isArray(p.images) && p.images.length > 0) {
    initialAllImages = p.images.filter((img) => img && typeof img === 'string' && img.trim());
  } else if (typeof p.images === 'string' && p.images.trim()) {
    const delimiter = p.images.includes('|||') ? '|||' : p.images.includes(',') ? ',' : '\n';
    initialAllImages = p.images
      .split(delimiter)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  const primaryImg = p.coverImage || p.image || p.thumbnail || initialAllImages[0] || '';
  let initialSecondary = [];
  if (initialAllImages.length > 0) {
    if (initialAllImages[0] === primaryImg) {
      initialSecondary = initialAllImages.slice(1);
    } else {
      initialSecondary = initialAllImages.filter((u) => u !== primaryImg);
    }
  }

  const [name, setName] = useState(p.name || '');
  const [gender, setGender] = useState((p.gender || 'MEN').toUpperCase());
  const [, setCategoryVersion] = useState(0);
  const [isCatDropdownOpen, setIsCatDropdownOpen] = useState(false);
  const catDropdownRef = useRef(null);

  const [currentCategoryList, setCurrentCategoryList] = useState(() =>
    categoryService.getCategoriesByGenderSync(gender)
  );
  const [groupedCategories, setGroupedCategories] = useState(() =>
    categoryService.getGroupedCategoriesSync(gender)
  );

  const [categorySlug, setCategorySlug] = useState(() => {
    if (p.subCategory) return categoryService.getCanonicalSlug(p.subCategory);
    const initialList = categoryService.getCategoriesByGenderSync((p.gender || 'MEN').toUpperCase());
    return initialList[0]?.slug || 'ao-thun';
  });

  useEffect(() => {
    function handleClickOutside(e) {
      if (catDropdownRef.current && !catDropdownRef.current.contains(e.target)) {
        setIsCatDropdownOpen(false);
      }
    }
    if (isCatDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isCatDropdownOpen]);
  const [price, setPrice] = useState(p.price !== undefined && p.price !== null ? p.price : '');
  const [originalPrice, setOriginalPrice] = useState(
    p.originalPrice !== undefined && p.originalPrice !== null ? p.originalPrice : ''
  );
  const [material, setMaterial] = useState(p.material || '100% Supima Cotton');
  const [description, setDescription] = useState(p.description || '');
  const [isNew, setIsNew] = useState(Boolean(p.isNew));
  const [image, setImage] = useState(primaryImg || '');
  const [coverUploadLoading, setCoverUploadLoading] = useState(false);
  const [coverInputMode, setCoverInputMode] = useState('file'); // 'file' | 'url'
  const [isDraggingCover, setIsDraggingCover] = useState(false);
  const coverFileInputRef = useRef(null);
  const [secondaryImages, setSecondaryImages] = useState(initialSecondary || []);
  const [selectedColors, setSelectedColors] = useState(
    Array.isArray(p.colors) && p.colors.length > 0
      ? [...p.colors]
      : typeof p.colors === 'string' && p.colors.trim()
        ? p.colors
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : ['#1A1A1A', '#FFFFFF']
  );
  const [customSize, setCustomSize] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [error, setError] = useState('');

  const initialInv = p.id ? inventoryService.getInventory(p.id, p) : null;
  const initialStock = initialInv
    ? initialInv.stock
    : p.stockQuantity !== undefined && p.stockQuantity !== null
      ? p.stockQuantity
      : 0;
  const [stock, setStock] = useState(initialStock);
  const [selectedSizes, setSelectedSizes] = useState(
    Array.isArray(p.sizes) && p.sizes.length > 0
      ? [...p.sizes]
      : typeof p.sizes === 'string' && p.sizes.trim()
        ? p.sizes
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : ['S', 'M', 'L', 'XL']
  );
  const [sizeStock, setSizeStock] = useState(() => {
    if (initialInv?.sizeStock && Object.keys(initialInv.sizeStock).length > 0) {
      return initialInv.sizeStock;
    }
    const defaultSizes =
      Array.isArray(p.sizes) && p.sizes.length > 0
        ? p.sizes
        : typeof p.sizes === 'string' && p.sizes.trim()
          ? p.sizes
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : ['S', 'M', 'L', 'XL'];
    const initMap = {};
    defaultSizes.forEach((sz) => {
      initMap[sz] = '';
    });
    return initMap;
  });

  const handleGenderChange = async (newGender) => {
    setGender(newGender);
    const list = await categoryService.getCategoriesByGender(newGender);
    setCurrentCategoryList(list);
    setGroupedCategories(categoryService.groupList(list));
    if (list && list.length > 0) {
      setCategorySlug(list[0].slug);
    }
  };

  useEffect(() => {
    let isMounted = true;
    categoryService.getCategoriesByGender(gender).then((list) => {
      if (isMounted) {
        setCurrentCategoryList(list);
        setGroupedCategories(categoryService.groupList(list));
      }
    });
    return () => {
      isMounted = false;
    };
  }, [gender]);

  useEffect(() => {
    if (p && p.id) {
      setName(p.name || '');
      const g = (p.gender || 'MEN').toUpperCase();
      setGender(g);
      categoryService.getCategoriesByGender(g).then((list) => {
        setCurrentCategoryList(list);
        setGroupedCategories(categoryService.groupList(list));
        const canon = categoryService.getCanonicalSlug(p.subCategory);
        const foundCat =
          list.find(
            (c) =>
              (p.categoryId && c.id === p.categoryId) ||
              c.slug === canon ||
              c.slug === p.subCategory
          ) || list[0];
        setCategorySlug(foundCat?.slug || canon || 'ao-thun');
      });
      setPrice(p.price !== undefined && p.price !== null ? p.price : '');
      setOriginalPrice(
        p.originalPrice !== undefined && p.originalPrice !== null ? p.originalPrice : ''
      );
      setMaterial(p.material || '100% Supima Cotton');
      setDescription(p.description || '');
      setIsNew(Boolean(p.isNew));

      let allImgs = [];
      if (Array.isArray(p.images) && p.images.length > 0) {
        allImgs = p.images.filter((img) => img && typeof img === 'string' && img.trim());
      } else if (typeof p.images === 'string' && p.images.trim()) {
        const delimiter = p.images.includes('|||') ? '|||' : p.images.includes(',') ? ',' : '\n';
        allImgs = p.images
          .split(delimiter)
          .map((s) => s.trim())
          .filter(Boolean);
      }
      const prim = p.coverImage || p.image || p.thumbnail || allImgs[0] || '';
      setImage(prim);
      setSecondaryImages(allImgs.filter((u) => u !== prim));

      const parsedColors =
        Array.isArray(p.colors) && p.colors.length > 0
          ? [...p.colors]
          : typeof p.colors === 'string' && p.colors.trim()
            ? p.colors
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
            : ['#1A1A1A', '#FFFFFF'];
      setSelectedColors(parsedColors);

      const parsedSizes =
        Array.isArray(p.sizes) && p.sizes.length > 0
          ? [...p.sizes]
          : typeof p.sizes === 'string' && p.sizes.trim()
            ? p.sizes
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
            : ['S', 'M', 'L', 'XL'];
      setSelectedSizes(parsedSizes);

      const inv = inventoryService.getInventory(p.id, p);
      if (inv.sizeStock && Object.keys(inv.sizeStock).length > 0) {
        setSizeStock(inv.sizeStock);
        const computedTotal = Object.values(inv.sizeStock).reduce(
          (sum, v) => sum + Math.max(0, Number(v) || 0),
          0
        );
        setStock(computedTotal);
      } else {
        const initSizes = {};
        parsedSizes.forEach((sz) => {
          initSizes[sz] = '';
        });
        setSizeStock(initSizes);
        setStock(0);
      }
    } else if (!p.id) {
      setName('');
      setGender('MEN');
      const list = categoryService.getCategoriesByGender('MEN');
      setCategorySlug(list[0]?.slug || 'ao-thun');
      setPrice('');
      setOriginalPrice('');
      setMaterial('100% Supima Cotton');
      setDescription('');
      setIsNew(false);
      setImage('');
      setSecondaryImages([]);
      setSelectedColors(['#1A1A1A', '#FFFFFF']);
      setSelectedSizes(['S', 'M', 'L', 'XL']);
      setStock(0);
      setSizeStock({ S: '', M: '', L: '', XL: '' });
    }
  }, [p.id, productToEdit]);

  const handleSizeQuantityChange = (sz, rawVal) => {
    // Chỉ giữ lại các chữ số 0-9
    const cleanDigits = String(rawVal ?? '').replace(/[^0-9]/g, '');

    // Nếu người dùng xóa trắng -> lưu chuỗi rỗng '' để hiện placeholder="0"
    let formattedVal = '';
    if (cleanDigits !== '') {
      // Tự động bỏ số 0 ở đầu (ví dụ: '025' -> 25)
      const num = parseInt(cleanDigits, 10);
      formattedVal = isNaN(num) ? '' : num;
    }

    const nextSizeStock = {
      ...sizeStock,
      [sz]: formattedVal,
    };
    setSizeStock(nextSizeStock);

    // Tính tổng tồn kho tự động (coi ô rỗng hoặc 0 thì tính là 0)
    const computedTotal = Object.values(nextSizeStock).reduce(
      (sum, v) => sum + Math.max(0, Number(v) || 0),
      0
    );
    setStock(computedTotal);
  };

  const handleSizeToggle = (sz) => {
    if (selectedSizes.includes(sz)) {
      const nextSizes = selectedSizes.filter((s) => s !== sz);
      setSelectedSizes(nextSizes);
      const nextSizeStock = { ...sizeStock };
      delete nextSizeStock[sz];
      setSizeStock(nextSizeStock);
      const newTotal = Object.values(nextSizeStock).reduce(
        (sum, v) => sum + Math.max(0, Number(v) || 0),
        0
      );
      setStock(newTotal);
    } else {
      const nextSizes = [...selectedSizes, sz];
      setSelectedSizes(nextSizes);
      setSizeStock((prev) => ({
        ...prev,
        [sz]: '',
      }));
    }
  };

  const handleAddCustomSize = () => {
    const val = customSize.trim().toUpperCase();
    if (val && !selectedSizes.includes(val)) {
      setSelectedSizes([...selectedSizes, val]);
      setSizeStock((prev) => ({
        ...prev,
        [val]: '',
      }));
      setCustomSize('');
    }
  };

  const handleColorToggle = (hex) => {
    if (selectedColors.includes(hex)) {
      setSelectedColors(selectedColors.filter((h) => h !== hex));
    } else {
      setSelectedColors([...selectedColors, hex]);
    }
  };

  const handleRemoveSecondary = (index) => {
    setSecondaryImages(secondaryImages.filter((_, idx) => idx !== index));
  };

  const handleSecondaryChange = (index, val) => {
    const updated = [...secondaryImages];
    updated[index] = val;
    setSecondaryImages(updated);
  };

  const handleCoverFileUpload = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Vui lòng chọn file hình ảnh hợp lệ (PNG, JPG, WEBP, AVIF)!', 'warning');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast('Kích thước ảnh tối đa là 10MB!', 'warning');
      return;
    }

    setCoverUploadLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const authHeaders = getAdminAuthHeaders() || {};

      const res = await apiClient.uploadFile('/upload', formData, {
        headers: authHeaders,
      });

      const resJson = res.data;
      if (resJson && (resJson.url || resJson.data?.url)) {
        const uploadedUrl = resJson.url || resJson.data?.url;
        setImage(uploadedUrl);
        showToast(`Đã tải lên ảnh đại diện "${file.name}" thành công!`, 'success');
        setCoverUploadLoading(false);
        return;
      }

      // Fallback Data URL nếu server không trả url
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      setImage(dataUrl);
      showToast(`Đã chọn ảnh đại diện "${file.name}" từ máy tính!`, 'success');
    } catch (err) {
      console.warn(
        'Lỗi upload ảnh lên server, tự động lưu offline dưới dạng Base64 Data URL:',
        err
      );
      try {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        setImage(dataUrl);
        showToast(`Đã nạp ảnh đại diện "${file.name}" từ máy tính!`, 'success');
      } catch (fallbackErr) {
        showToast(`Không thể tải ảnh: ${err.message || 'Lỗi không xác định'}`, 'error');
      }
    } finally {
      setCoverUploadLoading(false);
    }
  };

  const handleAddSecondaryUrl = () => {
    setSecondaryImages([...secondaryImages, '']);
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadLoading(true);
    let uploadedCount = 0;
    const newImgs = [...secondaryImages];

    for (const file of files) {
      if (!file.type.startsWith('image/')) continue;
      try {
        const formData = new FormData();
        formData.append('file', file);
        const authHeaders = getAdminAuthHeaders() || {};

        const res = await apiClient.uploadFile('/upload', formData, {
          headers: authHeaders,
        });

        const resJson = res.data;
        if (resJson && (resJson.url || resJson.data?.url)) {
          const uploadedUrl = resJson.url || resJson.data?.url;
          newImgs.push(uploadedUrl);
          uploadedCount++;
          continue;
        }

        // Fallback Data URL
        const dataUrl = await new Promise((res, rej) => {
          const reader = new FileReader();
          reader.onload = () => res(reader.result);
          reader.onerror = rej;
          reader.readAsDataURL(file);
        });
        newImgs.push(dataUrl);
        uploadedCount++;
      } catch (err) {
        console.warn('Lỗi upload file:', err);
        showToast({
          title: 'Tải ảnh thất bại',
          message: `Không thể upload file "${file.name}": ${err.message}`,
          type: 'error',
        });
      }
    }

    setSecondaryImages(newImgs);
    setUploadLoading(false);
    e.target.value = '';
    if (uploadedCount > 0) {
      showToast(`Đã thêm thành công ${uploadedCount} ảnh phụ từ máy tính!`, 'success');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError('');

    const priceNum = Number(price) || 0;
    const origPriceNum = Number(originalPrice) || null;
    const finalOrigPrice = origPriceNum && origPriceNum > priceNum ? origPriceNum : null;

    if (!name.trim()) {
      showToast('Vui lòng nhập tên sản phẩm!', 'warning');
      return;
    }
    if (priceNum <= 0) {
      showToast('Giá bán sản phẩm phải lớn hơn 0đ!', 'warning');
      return;
    }
    if (!image.trim()) {
      showToast('Vui lòng nhập đường dẫn ảnh sản phẩm!', 'warning');
      return;
    }
    if (selectedSizes.length === 0) {
      showToast('Vui lòng chọn ít nhất 1 kích thước (size)!', 'warning');
      return;
    }
    if (selectedColors.length === 0) {
      showToast('Vui lòng chọn ít nhất 1 màu sắc!', 'warning');
      return;
    }

    const selectedItem =
      currentCategoryList.find((c) => c.slug === categorySlug || c.id === categorySlug) ||
      currentCategoryList[0] ||
      {};
    const validSecondary = secondaryImages
      .map((u) => (u || '').trim())
      .filter((u) => u.length > 0 && u !== image.trim());
    const finalImages = [image.trim(), ...validSecondary];

    const cleanedSizeStock = {};
    selectedSizes.forEach((sz) => {
      cleanedSizeStock[sz] = Math.max(0, Number(sizeStock[sz]) || 0);
    });

    const payload = {
      name: name.trim(),
      price: priceNum,
      originalPrice: finalOrigPrice,
      gender,
      categoryId: selectedItem.id, // Khóa ngoại thật liên kết bảng categories
      group: selectedItem.group || 'Áo Nam',
      groupSlug: selectedItem.groupSlug || 'ao-nam',
      subCategory: selectedItem.slug || 'ao-thun',
      subCategoryName: selectedItem.name || 'Áo Thun & Polo',
      image: image.trim(),
      images: finalImages,
      material: material.trim() || '100% Supima Cotton',
      description:
        description.trim() ||
        `Chất liệu ${material} cao cấp theo phong cách LifeWear tối giản Nhật Bản.`,
      isNew,
      stockQuantity: Math.max(0, Number(stock) || 0),
      sizes: selectedSizes,
      sizeStock: JSON.stringify(cleanedSizeStock),
      colors: selectedColors,
    };

    try {
      setIsSubmitting(true);
      let res = null;
      if (isEdit && p.id) {
        res = await apiClient.put(`${API_ENDPOINTS.ADMIN.PRODUCTS}/${p.id}`, payload);
      } else {
        res = await apiClient.post(API_ENDPOINTS.ADMIN.PRODUCTS, payload);
      }

      if (res && res.data && res.data.success) {
        categoryService.clearCache();
        const savedData = res.data.data;
        if (savedData && savedData.id) {
          await inventoryService.setSizeStock(
            savedData.id,
            cleanedSizeStock,
            Math.max(0, Number(stock) || 0)
          );
        }
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem('h2t_real_products_cache');
        }
        await productService.fetchAllProducts({ page: 0, size: 100 });
        showToast(
          isEdit
            ? `Đã cập nhật sản phẩm "${name}" thành công!`
            : `Đã thêm sản phẩm "${name}" vào kho hàng thành công!`,
          'success'
        );
        onClose();
        if (typeof onSaved === 'function') onSaved();
      } else {
        const msg = (res && res.data && res.data.message) || 'Không thể lưu sản phẩm vào hệ thống';
        throw new Error(msg);
      }
    } catch (err) {
      console.error('[AddProductModal] Lỗi khi lưu sản phẩm:', err);
      const errMsg = err.message || 'Lỗi kết nối tới máy chủ Backend';
      setError(errMsg);
      showToast(errMsg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const pVal = Number(price) || 0;
  const oVal = Number(originalPrice) || 0;
  const hasDiscount = oVal > pVal && pVal > 0;
  const discountPct = hasDiscount ? Math.round(((oVal - pVal) / oVal) * 100) : 0;

  return (
    <div
      id="admin-product-modal"
      className="fixed inset-0 z-[9999] bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 transition-opacity duration-300 opacity-100 overflow-y-auto"
      onClick={(e) => {
        if (e.target.id === 'admin-product-modal') onClose();
      }}
    >
      <div className="bg-white w-full max-w-6xl rounded-3xl border border-stone-200 shadow-2xl overflow-hidden my-auto flex flex-col max-h-[94vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 sm:px-8 py-5 border-b border-stone-100 flex items-center justify-between bg-stone-50/70">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span className="text-xs font-mono font-bold text-stone-500 uppercase tracking-widest">
                H2T LifeWear · Quản Lý Sản Phẩm
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-ink mt-1">
              {isEdit ? (
                <>
                  Chỉnh Sửa Sản Phẩm:{' '}
                  <span className="text-stone-600 font-semibold">{p.name || p.id}</span>
                </>
              ) : (
                'Thêm Sản Phẩm Mới Vào Kho Hàng'
              )}
            </h3>
          </div>
          <button
            type="button"
            id="close-admin-prod-modal"
            onClick={onClose}
            aria-label="Đóng cửa sổ"
            className="w-10 h-10 rounded-full bg-white border border-stone-200 hover:bg-stone-100 text-stone-500 hover:text-ink flex items-center justify-center text-base font-bold cursor-pointer transition shadow-2xs"
          >
            ✕
          </button>
        </div>

        {/* Body Form */}
        <form
          onSubmit={handleSubmit}
          id="admin-prod-form"
          className="p-6 sm:p-8 overflow-y-auto flex-1 text-ink text-sm"
        >
          {error && (
            <div
              id="admin-form-error"
              className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* CỘT TRÁI (7 COLS) */}
            <div className="lg:col-span-7 space-y-7">
              {/* Section 1 */}
              <div className="space-y-4.5">
                <div className="border-b border-stone-200 pb-2.5 flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-stone-100 text-stone-700 text-xs font-bold font-mono flex items-center justify-center">
                    01
                  </span>
                  <h4 className="text-sm font-bold uppercase tracking-wider text-ink">
                    Thông Tin Nhận Diện & Phân Loại
                  </h4>
                </div>

                <div>
                  <label className="block text-sm font-bold text-ink mb-2">
                    Tên sản phẩm chính thức <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="p-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ví dụ: Áo Sơ Mi French Linen Cổ Trụ Regular Fit"
                    className="w-full px-4 py-3 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-ink font-medium placeholder:text-stone-400 bg-white"
                  />
                </div>

                {/* Gender Segmented */}
                <div>
                  <label className="block text-sm font-bold text-ink mb-2">
                    Bộ sưu tập thời trang (Giới tính)
                  </label>
                  <div className="grid grid-cols-3 gap-2.5" id="gender-btn-group">
                    {['MEN', 'WOMEN', 'UNISEX'].map((g) => (
                      <button
                        key={g}
                        type="button"
                        data-gender={g}
                        onClick={() => handleGenderChange(g)}
                        className={`gender-btn py-3 px-4 rounded-xl border text-sm font-bold transition cursor-pointer ${gender === g ? 'bg-ink text-white border-ink shadow-2xs' : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'}`}
                      >
                        {g === 'MEN'
                          ? 'Nam (Men)'
                          : g === 'WOMEN'
                            ? 'Nữ (Women)'
                            : 'Phụ Kiện / Unisex'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Category Dropdown - Thu nhỏ chiều cao và menu thả xuống nhỏ gọn */}
                <div className="relative" ref={catDropdownRef}>
                  <label className="block text-sm font-bold text-ink mb-1.5">
                    Phân loại danh mục LifeWear <span className="text-rose-500">*</span>
                  </label>

                  {(() => {
                    const canon = categoryService.getCanonicalSlug(categorySlug);
                    const currentItem =
                      currentCategoryList.find(
                        (c) => c.slug === categorySlug || c.slug === canon
                      ) ||
                      currentCategoryList[0] ||
                      {};
                    return (
                      <>
                        <button
                          type="button"
                          id="p-category-trigger"
                          onClick={() => setIsCatDropdownOpen((prev) => !prev)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-ink bg-white font-medium cursor-pointer flex items-center justify-between hover:border-stone-400 transition shadow-2xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-600 text-xs font-semibold shrink-0">
                              {currentItem.group || 'Danh mục'}
                            </span>
                            <span className="font-bold text-ink truncate text-sm">
                              {currentItem.name || 'Chọn danh mục'}
                            </span>
                          </div>
                          <span
                            className={`text-stone-400 text-xs transition-transform duration-200 shrink-0 ml-2 ${isCatDropdownOpen ? 'rotate-180' : ''}`}
                          >
                            ▼
                          </span>
                        </button>

                        <input type="hidden" id="p-category" value={categorySlug} required />

                        {/* Menu thả xuống nhỏ gọn với max-height vừa vặn (~190px), cuộn mượt mà */}
                        {isCatDropdownOpen && (
                          <div className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white rounded-xl border border-stone-200 shadow-xl overflow-hidden max-h-48 overflow-y-auto custom-scrollbar animate-in fade-in zoom-in-95 duration-150">
                            {Object.entries(groupedCategories).map(([groupName, items]) => (
                              <div
                                key={groupName}
                                className="border-b border-stone-100 last:border-b-0"
                              >
                                <div className="px-3 py-1 text-[10.5px] font-bold text-stone-500 bg-stone-50 uppercase tracking-wider sticky top-0 z-10 border-b border-stone-100/60">
                                  {groupName}
                                </div>
                                <div className="py-0.5">
                                  {items.map((item) => {
                                    const isSelected = item.slug === categorySlug || item.slug === canon;
                                    return (
                                      <button
                                        key={item.slug}
                                        type="button"
                                        onClick={() => {
                                          setCategorySlug(item.slug);
                                          setIsCatDropdownOpen(false);
                                        }}
                                        className={`w-full text-left px-3.5 py-1.5 text-xs transition flex items-center justify-between cursor-pointer ${
                                          isSelected
                                            ? 'bg-ink text-white font-bold'
                                            : 'hover:bg-stone-100/80 text-stone-700'
                                        }`}
                                      >
                                        <span>{item.name}</span>
                                        {isSelected && (
                                          <span className="text-xs font-mono font-bold">✓</span>
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Section 2 */}
              <div className="space-y-4.5">
                <div className="border-b border-stone-200 pb-2.5 flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-stone-100 text-stone-700 text-xs font-bold font-mono flex items-center justify-center">
                    02
                  </span>
                  <h4 className="text-sm font-bold uppercase tracking-wider text-ink">
                    Định Giá, Tồn Kho & Chất Liệu
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-ink mb-2">
                      Giá bán hiện tại (VNĐ) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        id="p-price"
                        required
                        min="1000"
                        step="1000"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="499000"
                        className="w-full pl-4 pr-12 py-3 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-ink font-mono font-bold text-ink"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 text-sm font-mono font-bold">
                        ₫
                      </span>
                    </div>
                    {pVal > 0 && (
                      <span
                        id="p-price-preview"
                        className="text-xs text-emerald-700 font-mono font-bold block mt-1.5"
                      >
                        {formatPriceVND(pVal)}
                      </span>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-ink mb-2">
                      Giá gốc niêm yết (nếu có giảm giá)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        id="p-orig-price"
                        min="1000"
                        step="1000"
                        value={originalPrice}
                        onChange={(e) => setOriginalPrice(e.target.value)}
                        placeholder="599000"
                        className="w-full pl-4 pr-12 py-3 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-ink font-mono text-stone-600"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 text-sm font-mono">
                        ₫
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-stone-400 font-mono mt-1.5">
                      <span id="p-orig-price-preview">
                        {oVal > 0 ? formatPriceVND(oVal) : 'Không giảm giá'}
                      </span>
                      {hasDiscount && (
                        <span id="p-discount-badge" className="font-bold text-rose-600">
                          Giảm {discountPct}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Dòng Chất liệu & Tag New Arrival */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                  <div className="sm:col-span-8">
                    <label className="block text-sm font-bold text-ink mb-2">
                      Chất liệu vải LifeWear
                    </label>
                    <input
                      type="text"
                      id="p-material"
                      value={material}
                      onChange={(e) => setMaterial(e.target.value)}
                      placeholder="Ví dụ: Wind-Proof Cotton Blend, 100% Supima Cotton..."
                      className="w-full px-4 py-3 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-ink font-medium bg-white"
                    />
                    <span className="text-[11px] text-stone-400 mt-1 block">
                      Chất liệu cấu thành sản phẩm theo chuẩn LifeWear
                    </span>
                  </div>

                  <div className="sm:col-span-4">
                    <label className="block text-sm font-bold text-ink mb-2">
                      Trạng thái gắn tag
                    </label>
                    <label className="flex items-center gap-3 px-4 py-3 rounded-xl border border-stone-200 bg-stone-50/60 hover:bg-stone-100/70 transition cursor-pointer select-none">
                      <input
                        type="checkbox"
                        id="p-is-new"
                        checked={isNew}
                        onChange={(e) => setIsNew(e.target.checked)}
                        className="w-4 h-4 rounded text-ink focus:ring-ink"
                      />
                      <span className="text-sm font-bold text-ink">New Arrival (Mới)</span>
                    </label>
                    <span className="text-[11px] text-stone-400 mt-1 block">
                      Gắn huy hiệu MỚI trên trang chủ
                    </span>
                  </div>
                </div>

                {/* Bố cục chia số lượng theo từng Size */}
                <div className="p-5 bg-stone-50/90 rounded-2xl border border-stone-200/90 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-200/70">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                        <h5 className="text-sm font-bold text-ink">
                          Phân bổ số lượng tồn kho theo từng Size
                        </h5>
                      </div>
                      <p className="text-xs text-stone-500 mt-0.5">
                        Nhập số lượng thực tế của từng size khi hàng về kho. Tổng tồn kho được tự
                        động tính toán.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-stone-200/90 shadow-2xs self-start sm:self-auto shrink-0">
                      <span className="text-xs font-medium text-stone-500">Tổng tồn kho:</span>
                      <span className="text-base font-bold font-mono text-emerald-600">
                        {stock}
                      </span>
                      <span className="text-xs font-mono text-stone-400">chiếc</span>
                    </div>
                  </div>

                  {/* Hidden field for form semantic compatibility */}
                  <input type="hidden" id="p-stock" value={stock} />

                  {selectedSizes.length === 0 ? (
                    <div className="p-6 text-center text-xs text-stone-400 italic bg-white rounded-xl border border-dashed border-stone-200">
                      Chưa chọn kích thước nào. Vui lòng bấm chọn kích thước ở mục 03 bên dưới.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
                      {selectedSizes.map((sz) => {
                        const rawVal = sizeStock[sz];
                        const qtyNum = Math.max(0, Number(rawVal) || 0);
                        // Chỉ hiển thị giá trị nếu khác rỗng và khác 0, ngược lại hiển thị rỗng để lộ placeholder="0"
                        const displayVal =
                          rawVal === 0 ||
                          rawVal === '0' ||
                          rawVal === '' ||
                          rawVal === undefined ||
                          rawVal === null
                            ? ''
                            : rawVal;

                        return (
                          <div
                            key={sz}
                            className={`p-3 rounded-2xl border transition-all duration-200 flex flex-col justify-between gap-2.5 ${
                              qtyNum === 0
                                ? 'bg-stone-50/80 border-stone-200/90'
                                : 'bg-white border-stone-200 hover:border-stone-400 shadow-2xs'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1.5 min-w-0">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-ink text-white font-mono font-bold text-xs tracking-wider shrink-0 shadow-2xs">
                                  {sz}
                                </span>
                                <span className="text-xs font-bold text-ink whitespace-nowrap">
                                  Size {sz}
                                </span>
                              </div>
                              <span
                                className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap ${
                                  qtyNum > 0
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                                    : 'bg-stone-100 text-stone-400'
                                }`}
                              >
                                {qtyNum > 0 ? 'Còn hàng' : 'Hết'}
                              </span>
                            </div>

                            <div className="relative">
                              <input
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                value={displayVal}
                                onChange={(e) => handleSizeQuantityChange(sz, e.target.value)}
                                placeholder="0"
                                className="w-full pl-3 pr-12 py-2 text-left font-mono font-bold text-sm rounded-xl border border-stone-200 focus:outline-none focus:border-ink focus:bg-white bg-stone-50/50 hover:bg-white transition placeholder:text-stone-300 placeholder:font-normal"
                              />
                              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono font-medium text-stone-400 pointer-events-none select-none">
                                chiếc
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Section 3 */}
              <div className="space-y-4.5">
                <div className="border-b border-stone-200 pb-2.5 flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-stone-100 text-stone-700 text-xs font-bold font-mono flex items-center justify-center">
                    03
                  </span>
                  <h4 className="text-sm font-bold uppercase tracking-wider text-ink">
                    Kích Cỡ (Sizes) & Bảng Màu (Colors)
                  </h4>
                </div>

                {/* Size Selector */}
                <div>
                  <label className="block text-sm font-bold text-ink mb-2">
                    Kích thước sản phẩm (Bấm để chọn/bỏ chọn)
                  </label>
                  <div className="flex flex-wrap gap-2.5 mb-3" id="size-chips-container">
                    {PRESET_SIZES.map((sz) => {
                      const active = selectedSizes.includes(sz);
                      return (
                        <button
                          key={sz}
                          type="button"
                          data-size={sz}
                          onClick={() => handleSizeToggle(sz)}
                          className={`size-toggle-btn min-w-[48px] py-2 px-3.5 rounded-xl border text-sm font-bold font-mono transition cursor-pointer ${active ? 'bg-ink text-white border-ink shadow-2xs' : 'bg-stone-50 text-stone-600 border-stone-200 hover:border-stone-400'}`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2.5">
                    <input
                      type="text"
                      id="custom-size-input"
                      value={customSize}
                      onChange={(e) => setCustomSize(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustomSize();
                        }
                      }}
                      placeholder="Thêm size tùy chỉnh (ví dụ: 29, 30, XXL...)"
                      className="flex-1 px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-ink placeholder:text-stone-400"
                    />
                    <button
                      type="button"
                      id="btn-add-custom-size"
                      onClick={handleAddCustomSize}
                      className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-sm transition cursor-pointer"
                    >
                      + Thêm Size
                    </button>
                  </div>
                </div>

                {/* Colors */}
                <div>
                  <label className="block text-sm font-bold text-ink mb-2">
                    Màu sắc sản phẩm (Bấm chọn bảng màu LifeWear hoặc thêm mã hex)
                  </label>
                  <div className="flex flex-wrap gap-2 mb-3" id="color-chips-container">
                    {PRESET_COLORS.map((col) => {
                      const active = selectedColors.includes(col.hex);
                      return (
                        <button
                          key={col.hex}
                          type="button"
                          data-hex={col.hex}
                          data-name={col.name}
                          onClick={() => handleColorToggle(col.hex)}
                          className={`color-toggle-btn inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition cursor-pointer ${active ? 'border-ink bg-stone-100 font-bold shadow-2xs' : 'border-stone-200 hover:border-stone-300 bg-white text-stone-600'}`}
                        >
                          <span
                            className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                            style={{ backgroundColor: col.hex }}
                          ></span>
                          <span>{col.name}</span>
                          {active && <span className="text-ink text-xs ml-0.5 font-bold">✓</span>}
                        </button>
                      );
                    })}
                  </div>

                  <div
                    className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex flex-wrap items-center gap-2"
                    id="selected-colors-list"
                  >
                    {selectedColors.length === 0 ? (
                      <span className="text-stone-400 text-xs py-1">
                        Chưa chọn màu nào. Hãy bấm chọn ít nhất 1 màu bên trên.
                      </span>
                    ) : (
                      selectedColors.map((hex) => {
                        const preset = PRESET_COLORS.find(
                          (c) => c.hex.toLowerCase() === hex.toLowerCase()
                        );
                        const colName = preset ? preset.name : hex;
                        return (
                          <span
                            key={hex}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-stone-200 shadow-2xs text-sm font-medium text-ink"
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: hex }}
                            ></span>
                            <span>{colName}</span>
                            <button
                              type="button"
                              onClick={() => handleColorToggle(hex)}
                              className="btn-remove-color text-stone-400 hover:text-rose-600 font-bold ml-1 text-sm cursor-pointer"
                              title="Bỏ chọn"
                            >
                              &times;
                            </button>
                          </span>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-bold text-ink mb-2">
                    Mô tả đặc tính & triết lý thiết kế
                  </label>
                  <textarea
                    id="p-desc"
                    rows="3"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Mô tả thông tin chất liệu, form dáng, tính năng thoáng khí hoặc cản gió..."
                    className="w-full px-4 py-3 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-ink font-medium placeholder:text-stone-400 bg-white"
                  />
                </div>
              </div>
            </div>

            {/* CỘT PHẢI (5 COLS) */}
            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-0">
              <div className="p-6 rounded-3xl bg-stone-50/90 border border-stone-200 shadow-xs space-y-5">
                <div className="border-b border-stone-200 pb-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-stone-200 text-stone-700 text-xs font-bold font-mono flex items-center justify-center">
                      04
                    </span>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-ink">
                      Hình Ảnh Sản Phẩm
                    </h4>
                  </div>
                  <span className="text-xs text-stone-500 font-medium">Bìa & ảnh phụ</span>
                </div>

                {/* Cover Image */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-sm font-bold text-ink">
                      Ảnh đại diện <span className="text-rose-500">*</span>
                    </label>
                    <div className="flex items-center bg-stone-200/80 p-0.5 rounded-xl text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => setCoverInputMode('file')}
                        className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                          coverInputMode === 'file'
                            ? 'bg-white text-ink shadow-2xs font-bold'
                            : 'text-stone-500 hover:text-ink'
                        }`}
                      >
                        📁 Tải từ máy
                      </button>
                      <button
                        type="button"
                        onClick={() => setCoverInputMode('url')}
                        className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                          coverInputMode === 'url'
                            ? 'bg-white text-ink shadow-2xs font-bold'
                            : 'text-stone-500 hover:text-ink'
                        }`}
                      >
                        🔗 Dán link URL
                      </button>
                    </div>
                  </div>

                  {/* Khung Preview & Bấm để chọn file hoặc kéo thả */}
                  <div
                    onClick={() => coverFileInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingCover(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      setIsDraggingCover(false);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingCover(false);
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        handleCoverFileUpload(e.dataTransfer.files[0]);
                      }
                    }}
                    className={`w-full aspect-[3/4] max-w-[280px] mx-auto rounded-2xl border-2 transition-all duration-200 bg-white overflow-hidden shadow-sm flex items-center justify-center relative group cursor-pointer ${
                      isDraggingCover
                        ? 'border-ink ring-4 ring-stone-300 scale-[1.02]'
                        : 'border-stone-200 hover:border-ink hover:shadow-md'
                    }`}
                    title="Nhấp vào đây hoặc kéo thả ảnh từ máy tính để đổi ảnh bìa"
                  >
                    <img
                      id="image-preview"
                      src={
                        image ||
                        'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=400'
                      }
                      alt="Preview"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.src =
                          'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=400';
                      }}
                    />

                    {/* Overlay khi đang tải lên */}
                    {coverUploadLoading && (
                      <div className="absolute inset-0 bg-black/65 backdrop-blur-xs flex flex-col items-center justify-center gap-2 text-white z-20">
                        <svg
                          className="animate-spin w-8 h-8 text-white"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          />
                        </svg>
                        <span className="text-xs font-bold font-mono">Đang tải ảnh lên...</span>
                      </div>
                    )}

                    {/* Overlay khi rê chuột (Hover) */}
                    {!coverUploadLoading && (
                      <div className="absolute inset-0 bg-stone-900/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 text-white p-4 text-center z-10">
                        <div className="w-11 h-11 rounded-full bg-white/25 backdrop-blur-xs flex items-center justify-center shadow-xs">
                          <svg
                            className="w-5 h-5 text-white"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z"
                            />
                          </svg>
                        </div>
                        <span className="text-xs font-bold">Bấm hoặc kéo thả ảnh</span>
                        <span className="text-[10px] text-stone-200">để đổi ảnh từ máy tính</span>
                      </div>
                    )}

                    <div className="absolute bottom-2.5 inset-x-2.5 bg-stone-900/85 backdrop-blur-xs py-1.5 px-3 rounded-xl text-center text-xs font-mono font-bold text-white shadow-xs z-10 flex items-center justify-between">
                      <span>Ảnh bìa đại diện</span>
                      {image && (image.includes('/uploads/') || image.startsWith('data:image/')) ? (
                        <span className="text-[9px] bg-emerald-500 text-white px-2 py-0.5 rounded-full font-bold">
                          TỪ MÁY
                        </span>
                      ) : (
                        <span className="text-[9px] bg-stone-600 text-stone-200 px-2 py-0.5 rounded-full font-bold">
                          URL
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Input ẩn để chọn file máy tính */}
                  <input
                    ref={coverFileInputRef}
                    type="file"
                    id="input-cover-file"
                    accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleCoverFileUpload(e.target.files[0]);
                        e.target.value = '';
                      }
                    }}
                    className="hidden"
                  />

                  {/* Bảng tương tác theo Mode */}
                  {coverInputMode === 'file' ? (
                    <div className="space-y-2">
                      <button
                        type="button"
                        id="btn-trigger-cover-upload"
                        onClick={() => coverFileInputRef.current?.click()}
                        disabled={coverUploadLoading}
                        className="w-full py-3 px-4 rounded-xl border-2 border-dashed border-stone-300 hover:border-ink bg-white hover:bg-stone-50 text-stone-700 hover:text-ink text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer active:scale-95 shadow-2xs group select-none"
                      >
                        <svg
                          className="w-4 h-4 text-stone-600 group-hover:text-ink shrink-0"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                          />
                        </svg>
                        <span>
                          {coverUploadLoading
                            ? 'Đang tải ảnh lên máy chủ...'
                            : 'Chọn tệp ảnh từ máy tính'}
                        </span>
                      </button>

                      <div className="flex items-center justify-between text-[11px] text-stone-500 px-1">
                        <span>Hỗ trợ: JPG, PNG, WEBP, AVIF (Tối đa 10MB)</span>
                        {image && (
                          <button
                            type="button"
                            onClick={() => setImage('')}
                            className="text-rose-500 hover:text-rose-700 font-semibold cursor-pointer"
                          >
                            Xóa ảnh
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <input
                        type="url"
                        id="p-image"
                        required
                        value={image}
                        onChange={(e) => setImage(e.target.value)}
                        placeholder="https://images.unsplash.com/photo-..."
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-ink font-mono text-stone-700 bg-white"
                      />
                      <p className="text-[11px] text-stone-500">
                        Dán liên kết ảnh trực tuyến. Bạn có thể chuyển sang tab <b>"Tải từ máy"</b>{' '}
                        để chọn ảnh từ máy tính.
                      </p>
                    </div>
                  )}
                </div>

                {/* Secondary Images */}
                <div className="pt-4 border-t border-stone-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="block text-sm font-bold text-ink">
                        Danh sách ảnh phụ (Tùy chọn)
                      </label>
                      <p className="text-xs text-stone-500">
                        Các ảnh chi tiết trong trang chi tiết sản phẩm.
                      </p>
                    </div>
                    <span
                      className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-stone-200 text-stone-700"
                      id="secondary-images-count"
                    >
                      {secondaryImages.length} ảnh phụ
                    </span>
                  </div>

                  <div
                    className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1"
                    id="secondary-images-list"
                  >
                    {secondaryImages.length === 0 ? (
                      <div className="text-stone-400 text-sm py-3 italic text-center sm:text-left bg-stone-50/60 rounded-xl p-3 border border-dashed border-stone-200">
                        Chưa có ảnh phụ nào. Chọn <b>"LC 1: Thêm link URL"</b> hoặc{' '}
                        <b>"LC 2: Tải file từ máy"</b> bên dưới để thêm ảnh.
                      </div>
                    ) : (
                      secondaryImages.map((url, idx) => {
                        const isFile = url && url.startsWith('data:');
                        return (
                          <div
                            key={idx}
                            className="flex items-center gap-2.5 p-2 rounded-xl border border-stone-200 bg-white hover:border-stone-300 transition"
                            data-row-idx={idx}
                          >
                            <div className="w-11 h-11 rounded-lg bg-stone-100 overflow-hidden shrink-0 border border-stone-200 flex items-center justify-center relative">
                              {url ? (
                                <img
                                  src={url}
                                  alt={`Ảnh ${idx + 1}`}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                  }}
                                />
                              ) : (
                                <span className="text-stone-300 text-xs">Ảnh</span>
                              )}
                              {isFile && (
                                <span className="absolute bottom-0 inset-x-0 bg-amber-600/90 text-white text-[9px] font-bold text-center py-0.5">
                                  FILE
                                </span>
                              )}
                            </div>
                            <input
                              type="text"
                              value={url}
                              onChange={(e) => handleSecondaryChange(idx, e.target.value)}
                              placeholder="Dán link ảnh hoặc tải tệp từ máy..."
                              className={`secondary-img-input flex-1 px-3.5 py-2 text-sm rounded-lg border border-stone-200 focus:outline-none focus:border-ink font-mono text-stone-700 ${isFile ? 'bg-amber-50/40 text-stone-600 text-xs' : ''}`}
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveSecondary(idx)}
                              className="btn-remove-secondary w-8 h-8 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-stone-100 flex items-center justify-center text-sm font-bold transition cursor-pointer shrink-0"
                              title="Xóa ảnh này"
                              aria-label="Xóa ảnh này"
                            >
                              ✕
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="space-y-2.5 pt-3 border-t border-stone-200">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                        Phương thức thêm ảnh phụ:
                      </span>
                      <span className="text-[11px] text-stone-400 font-medium">
                        Chọn 1 trong 2 cách
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        id="btn-add-secondary-image"
                        onClick={handleAddSecondaryUrl}
                        className="py-3 px-3.5 rounded-xl border border-stone-300 hover:border-ink bg-white text-stone-700 hover:text-ink text-xs font-bold transition cursor-pointer flex items-center justify-center gap-2 active:scale-95 shadow-2xs group"
                        title="Lựa chọn 1: Thêm ô nhập đường dẫn URL ảnh trực tuyến"
                      >
                        <span className="w-5 h-5 rounded-full bg-stone-100 text-stone-700 group-hover:bg-ink group-hover:text-white flex items-center justify-center text-[10px] font-mono font-bold transition shrink-0">
                          1
                        </span>
                        <svg
                          className="w-4 h-4 text-stone-500 group-hover:text-ink shrink-0"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244"
                          />
                        </svg>
                        <span>LC 1: Thêm link URL</span>
                      </button>

                      <label
                        htmlFor="input-secondary-files"
                        id="label-upload-file"
                        className="py-3 px-3.5 rounded-xl border-2 border-dashed border-stone-300 hover:border-ink bg-stone-100/70 hover:bg-white text-stone-700 hover:text-ink text-xs font-bold transition cursor-pointer flex items-center justify-center gap-2 active:scale-95 shadow-2xs group select-none"
                        title="Lựa chọn 2: Chọn tệp ảnh từ máy tính của bạn (hỗ trợ chọn nhiều ảnh cùng lúc)"
                      >
                        <span className="w-5 h-5 rounded-full bg-stone-200 text-stone-800 group-hover:bg-ink group-hover:text-white flex items-center justify-center text-[10px] font-mono font-bold transition shrink-0">
                          2
                        </span>
                        <svg
                          className="w-4 h-4 text-stone-600 group-hover:text-ink shrink-0"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                          />
                        </svg>
                        <span id="label-upload-file-text">
                          {uploadLoading ? 'Đang tải file...' : 'LC 2: Tải file từ máy'}
                        </span>
                      </label>
                      <input
                        type="file"
                        id="input-secondary-files"
                        accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                        multiple
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-stone-500 bg-white/70 p-2 rounded-lg border border-stone-200">
                      <span className="text-emerald-600 font-bold">📁 Lựa chọn 2:</span>
                      <span>
                        Nhấn để chọn 1 hoặc nhiều ảnh có sẵn trên máy tính (.jpg, .png, .webp...).
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="mt-8 pt-5 border-t border-stone-200 flex items-center justify-between">
            <span className="text-xs text-stone-400 font-medium hidden sm:inline-block">
              Hệ thống sản phẩm chuẩn LifeWear 2026
            </span>
            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <button
                type="button"
                id="btn-cancel-admin-prod"
                onClick={onClose}
                className="px-6 py-3 rounded-full border border-stone-200 text-sm font-bold text-stone-600 hover:bg-stone-100 cursor-pointer transition active:scale-95"
              >
                Hủy Bỏ
              </button>
              <button
                type="submit"
                id="btn-submit-admin-prod"
                disabled={isSubmitting}
                className="px-8 py-3 rounded-full bg-ink hover:bg-neutral-800 text-white text-sm font-bold transition flex items-center gap-2.5 shadow-sm cursor-pointer active:scale-95"
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin w-3.5 h-3.5 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    <span>Đang lưu...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 fill-none stroke-current" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <span>{isEdit ? 'Lưu Thay Đổi' : 'Thêm Vào Kho Hàng'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
