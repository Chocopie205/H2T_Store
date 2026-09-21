import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  authService,
  resolveAvatarUrl,
  cleanAvatarPath,
  DEFAULT_AVATARS,
} from '../../services/authService.js';
import { showToast } from '../../utils/toast.js';
import { apiClient } from '../../services/apiClient.js';
import { formatVND } from '../../utils/formatters.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { isUserAdmin } from '../../utils/authHelpers.js';

export default function ProfilePage() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(() => authService.getCurrentUser());

  // Personal info state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  // Address state
  const [province, setProvince] = useState('');
  const [district, setDistrict] = useState('');
  const [ward, setWard] = useState('');
  const [addressDetail, setAddressDetail] = useState('');

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Vouchers state
  const [vouchers, setVouchers] = useState([]);
  const [loadingVouchers, setLoadingVouchers] = useState(true);
  const [copiedCode, setCopiedCode] = useState(null);

  // Avatar modal state
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [tempAvatar, setTempAvatar] = useState('');
  const [previewBadge, setPreviewBadge] = useState('Ảnh hiện tại');
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [avatarUrlInput, setAvatarUrlInput] = useState('');
  const fileInputRef = useRef(null);

  usePageMeta({
    title: 'Hồ Sơ Cá Nhân & Hội Viên | H2T LifeWear 2026',
    description:
      'Quản lý thông tin tài khoản cá nhân, sổ địa chỉ nhận hàng và cấp bậc thành viên tại H2T Store.',
    htmlClass: 'scroll-smooth',
    bodyClass: 'bg-[#FAFAF9] text-ink font-sans antialiased min-h-screen flex flex-col',
  });

  // Guard: if not logged in, redirect to login
  useEffect(() => {
    const user = authService.getCurrentUser();
    if (!user) {
      showToast({
        title: 'Thông báo',
        message: 'Vui lòng đăng nhập để xem thông tin tài khoản.',
        type: 'info',
      });
      navigate('/login?redirect=profile.html');
      return;
    }

    async function loadFresh() {
      if (authService.fetchCurrentUser) {
        try {
          const fresh = await authService.fetchCurrentUser();
          if (fresh) {
            setCurrentUser(fresh);
            populateFields(fresh);
            return;
          }
        } catch {}
      }
      setCurrentUser(user);
      populateFields(user);
    }

    loadFresh();
    loadVouchers(user);

    const unbind = authService.onAuthChange((u) => {
      if (!u) {
        navigate('/login?redirect=profile.html');
      } else {
        setCurrentUser(u);
        populateFields(u);
      }
    });

    return () => {
      if (typeof unbind === 'function') unbind();
    };
  }, [navigate]);

  const populateFields = (user) => {
    setName(user.name || '');
    setPhone(user.phone || '');
    setProvince(user.province || '');
    setDistrict(user.district || '');
    setWard(user.ward || '');
    setAddressDetail(user.address || '');
    setTempAvatar(cleanAvatarPath(user.avatar || DEFAULT_AVATARS[0]));
  };

  const loadVouchers = async (user) => {
    setLoadingVouchers(true);
    let list = [];
    try {
      const res = await apiClient.get('/vouchers/my?includeUsed=true');
      const resList = res.data?.data || res.data || [];
      if (Array.isArray(resList)) {
        list = resList;
      }
    } catch {
      list = user?.vouchers || [];
    }

    // Deduplicate
    const uniqueMap = new Map();
    (list || []).forEach((v) => {
      const codeKey = (v.code || '').trim().toUpperCase();
      if (codeKey) {
        if (!uniqueMap.has(codeKey) || (!v.isUsed && uniqueMap.get(codeKey).isUsed)) {
          uniqueMap.set(codeKey, v);
        }
      }
    });
    setVouchers(Array.from(uniqueMap.values()));
    setLoadingVouchers(false);
  };

  const handleLogout = () => {
    authService.logout(false);
    showToast({
      title: 'Đã đăng xuất',
      message: 'Hẹn gặp lại bạn tại H2T LifeWear!',
      type: 'info',
    });
    setTimeout(() => {
      navigate('/login');
    }, 200);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast({ title: 'Lỗi', message: 'Họ tên không được để trống.', type: 'error' });
      return;
    }

    try {
      const updated = await authService.updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        province: province.trim(),
        district: district.trim(),
        ward: ward.trim(),
        address: addressDetail.trim(),
      });
      if (updated) {
        setCurrentUser(updated);
        showToast({
          title: 'Thành công',
          message: 'Đã cập nhật thông tin cá nhân thành công! ✅',
          type: 'success',
        });
      }
    } catch (err) {
      showToast({
        title: 'Lỗi',
        message: 'Lỗi khi cập nhật thông tin: ' + (err.response?.data?.message || err.message),
        type: 'error',
      });
    }
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    try {
      const updated = await authService.updateProfile({
        name: name.trim() || currentUser?.name || '',
        phone: phone.trim() || currentUser?.phone || '',
        province: province.trim(),
        district: district.trim(),
        ward: ward.trim(),
        address: addressDetail.trim(),
      });
      if (updated) {
        setCurrentUser(updated);
        showToast({
          title: 'Thành công',
          message: 'Đã lưu địa chỉ giao hàng thành công! ✅',
          type: 'success',
        });
      }
    } catch (err) {
      showToast({
        title: 'Lỗi',
        message: 'Lỗi khi lưu địa chỉ: ' + (err.response?.data?.message || err.message),
        type: 'error',
      });
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      showToast({ title: 'Lỗi', message: 'Vui lòng điền đầy đủ mật khẩu.', type: 'error' });
      return;
    }
    if (newPassword.length < 6) {
      showToast({ title: 'Lỗi', message: 'Mật khẩu mới phải có ít nhất 6 ký tự.', type: 'error' });
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast({ title: 'Lỗi', message: 'Mật khẩu nhập lại không khớp.', type: 'error' });
      return;
    }

    const res = await authService.changePassword(currentPassword, newPassword);
    if (!res.success) {
      showToast({ title: 'Lỗi', message: res.message, type: 'error' });
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    showToast({
      title: 'Thành công',
      message: 'Đổi mật khẩu thành công! Hãy ghi nhớ mật khẩu mới.',
      type: 'success',
    });
  };

  const handleCopyVoucher = (code) => {
    if (!code) return;
    navigator.clipboard
      .writeText(code)
      .then(() => {
        setCopiedCode(code);
        showToast({
          title: 'Đã sao chép',
          message: `Đã sao chép mã "${code}"! Bạn có thể dán vào trang thanh toán.`,
          type: 'success',
        });
        setTimeout(() => setCopiedCode(null), 2000);
      })
      .catch(() => {
        showToast({ title: 'Thông báo', message: `Mã ưu đãi của bạn: ${code}`, type: 'info' });
      });
  };

  // Avatar Modal Handlers
  const openAvatarModal = () => {
    setTempAvatar(cleanAvatarPath(currentUser?.avatar || DEFAULT_AVATARS[0]));
    setPreviewBadge('Ảnh hiện tại');
    setAvatarUrlInput('');
    setIsAvatarModalOpen(true);
  };

  const closeAvatarModal = () => {
    setIsAvatarModalOpen(false);
  };

  const compressImage = (file, maxSize = 320, quality = 0.88) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          let width = img.width;
          let height = img.height;
          if (width > height) {
            if (width > maxSize) {
              height = Math.round((height * maxSize) / width);
              width = maxSize;
            }
          } else {
            if (height > maxSize) {
              width = Math.round((width * maxSize) / height);
              height = maxSize;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = () => reject(new Error('Không thể tải ảnh.'));
        img.src = e.target.result;
      };
      reader.onerror = () => reject(new Error('Không thể đọc tệp.'));
      reader.readAsDataURL(file);
    });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast({
        title: 'Cảnh báo',
        message: 'Kích thước ảnh vượt quá 5MB. Vui lòng chọn tệp nhỏ hơn.',
        type: 'warning',
      });
      return;
    }

    try {
      const compressed = await compressImage(file, 320, 0.88);
      setTempAvatar(compressed);
      setPreviewBadge('📁 Ảnh tải từ thiết bị');
      showToast({
        title: 'Đã nhận ảnh',
        message: 'Đã tải ảnh lên! Nhấn "Lưu Ảnh Đại Diện" để hoàn tất.',
        type: 'success',
      });
    } catch {
      showToast({
        title: 'Lỗi',
        message: 'Không thể xử lý hình ảnh này. Vui lòng thử ảnh khác.',
        type: 'error',
      });
    }
  };

  const handlePreviewUrl = () => {
    const url = avatarUrlInput.trim();
    if (!url) {
      showToast({
        title: 'Cảnh báo',
        message: 'Vui lòng dán đường dẫn ảnh hợp lệ.',
        type: 'warning',
      });
      return;
    }
    setTempAvatar(url);
    setPreviewBadge('🔗 Ảnh từ đường dẫn URL');
    showToast({
      title: 'Xem trước',
      message: 'Đã nhận liên kết ảnh. Nhấn "Lưu Ảnh Đại Diện" để áp dụng.',
      type: 'info',
    });
  };

  const handleSaveAvatar = async () => {
    if (!tempAvatar) return;
    const clean = cleanAvatarPath(tempAvatar);
    setSavingAvatar(true);

    try {
      await authService.updateAvatar(clean);
      if (currentUser) {
        currentUser.avatar = clean;
        setCurrentUser({ ...currentUser, avatar: clean });
      }
      showToast({
        title: 'Thành công',
        message: 'Cập nhật ảnh đại diện thành công! ✨',
        type: 'success',
      });
      closeAvatarModal();
    } catch (err) {
      showToast({
        title: 'Lỗi',
        message:
          err.response?.data?.message || err.message || 'Không thể lưu ảnh đại diện lên hệ thống.',
        type: 'error',
      });
    } finally {
      setSavingAvatar(false);
    }
  };

  if (!currentUser) return null;

  const isAdmin = isUserAdmin(currentUser);

  // Calculate membership tier & points
  const totalSpent =
    currentUser.totalSpent != null && Number(currentUser.totalSpent) > 0
      ? Number(currentUser.totalSpent)
      : currentUser.points != null
        ? Number(currentUser.points) * 10000
        : 0;

  const points =
    currentUser.points != null && Number(currentUser.points) > 0
      ? Number(currentUser.points)
      : Math.floor(totalSpent / 10000);

  let calculatedTier = 'Thành Viên Mới';
  if (points >= 1000 || totalSpent >= 10000000) calculatedTier = 'Bạch Kim (VIP)';
  else if (points >= 500 || totalSpent >= 5000000) calculatedTier = 'Hạng Vàng';
  else if (points >= 100 || totalSpent >= 1000000) calculatedTier = 'Thân Thiết';

  const tierRanks = {
    'Thành Viên Mới': 1,
    'Thân Thiết': 2,
    'Hạng Vàng': 3,
    Vàng: 3,
    'Bạch Kim (VIP)': 4,
  };
  const currentRank = tierRanks[currentUser.membershipTier] || 1;
  const calcRank = tierRanks[calculatedTier] || 1;
  const tierName = isAdmin
    ? 'Quản Trị Cấp Cao'
    : calcRank >= currentRank
      ? calculatedTier
      : currentUser.membershipTier;

  let nextText = '';
  let progress = 0;
  let discountText = 'Tích điểm 1% mỗi đơn hàng (10.000đ = 1 điểm)';

  if (isAdmin) {
    progress = 100;
    discountText = 'Toàn quyền kiểm soát & cấu hình hệ thống';
  } else {
    const tn = tierName.toLowerCase();
    if (tn.includes('bạch kim') || tn.includes('vip') || points >= 1000 || totalSpent >= 10000000) {
      progress = 100;
      nextText = 'Đã đạt cấp bậc cao nhất (Bạch Kim VIP)';
      discountText = 'Đặc quyền VIP: Giảm 10% cho mọi đơn hàng';
    } else if (tn.includes('vàng') || points >= 500 || totalSpent >= 5000000) {
      const needed = Math.max(0, 10000000 - totalSpent);
      progress = Math.min(100, Math.max(5, Math.round(((totalSpent - 5000000) / 5000000) * 100)));
      nextText = `Lên hạng Bạch Kim (VIP): còn ${needed.toLocaleString('vi-VN')}₫`;
      discountText = 'Đặc quyền Vàng: Giảm 7% cho mọi đơn hàng';
    } else if (tn.includes('thân thiết') || points >= 100 || totalSpent >= 1000000) {
      const needed = Math.max(0, 5000000 - totalSpent);
      progress = Math.min(100, Math.max(5, Math.round(((totalSpent - 1000000) / 4000000) * 100)));
      nextText = `Lên hạng Vàng: còn ${needed.toLocaleString('vi-VN')}₫`;
      discountText = 'Đặc quyền Thân Thiết: Giảm 5% cho mọi đơn hàng';
    } else {
      const needed = Math.max(0, 1000000 - totalSpent);
      progress = Math.min(100, Math.max(0, Math.round((totalSpent / 1000000) * 100)));
      nextText = `Lên hạng Thân Thiết: còn ${needed.toLocaleString('vi-VN')}₫`;
      discountText = 'Tích điểm 1% mỗi đơn hàng (10.000đ = 1 điểm)';
    }
  }

  const standardProvinces = [
    'Hà Nội',
    'Hồ Chí Minh',
    'Đà Nẵng',
    'Hải Phòng',
    'Cần Thơ',
    'Bình Dương',
    'Đồng Nai',
    'Quảng Ninh',
  ];

  return (
    <main className="flex-grow pt-24 sm:pt-28 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Title & Breadcrumb */}
        <div className="mb-8 border-b border-stone-200 pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span
              id="profile-badge-subtitle"
              className="text-[10px] font-mono uppercase tracking-widest text-stone-500 block mb-1"
            >
              {isAdmin ? 'Tài Khoản Quản Trị Hệ Thống' : 'Tài Khoản Khách Hàng'}
            </span>
            <h1
              id="profile-main-title"
              className="font-editorial text-3xl sm:text-4xl font-light italic text-ink"
            >
              {isAdmin ? 'Hồ Sơ Quản Trị Viên H2T' : 'Hồ Sơ Cá Nhân & Đặc Quyền Hội Viên'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {isAdmin ? (
              <Link
                id="btn-profile-orders"
                to="/admin"
                className="px-4 py-2 rounded-full bg-stone-900 text-amber-300 font-bold hover:bg-black text-xs transition border border-stone-700 shadow-xs"
              >
                🛡️ Bảng Quản Trị Admin &rarr;
              </Link>
            ) : (
              <Link
                id="btn-profile-orders"
                to="/orders"
                className="px-4 py-2 rounded-full border border-stone-300 text-xs font-semibold text-ink hover:bg-stone-50 transition"
              >
                Lịch Sử Đơn Hàng &rarr;
              </Link>
            )}
            <button
              type="button"
              id="btn-profile-logout"
              onClick={handleLogout}
              className="px-4 py-2 rounded-full bg-stone-100 hover:bg-rose-50 text-rose-700 text-xs font-semibold transition cursor-pointer"
            >
              Đăng Xuất
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Col: Member Card & Quick Stats */}
          <div className="space-y-6">
            {/* Membership Tier Card */}
            <div className="bg-gradient-to-br from-ink to-neutral-800 text-white rounded-3xl p-6 sm:p-7 shadow-lg relative overflow-hidden">
              <div className="absolute -right-8 -bottom-8 w-36 h-36 bg-amber-400/10 rounded-full blur-2xl pointer-events-none"></div>

              <div className="flex items-center gap-4 mb-6">
                <div
                  className="relative group cursor-pointer"
                  id="btn-trigger-change-avatar"
                  onClick={openAvatarModal}
                  title="Nhấn để đổi ảnh đại diện"
                >
                  <img
                    id="profile-avatar"
                    src={resolveAvatarUrl(currentUser.avatar || DEFAULT_AVATARS[0])}
                    alt="Avatar"
                    className="w-16 h-16 rounded-full object-cover border-2 border-amber-300/90 shadow-md group-hover:brightness-90 transition bg-stone-700"
                  />
                  <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                    <svg
                      className="w-5 h-5"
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
                  <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-amber-400 text-ink flex items-center justify-center shadow-xs border-2 border-neutral-900">
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
                      />
                    </svg>
                  </span>
                </div>
                <div className="min-w-0">
                  <h3
                    id="profile-name-display"
                    className="text-base font-bold truncate text-white !text-white"
                    style={{ color: '#FFFFFF' }}
                  >
                    {currentUser.name || (isAdmin ? 'Quản Trị Viên H2T' : 'Khách Hàng H2T')}
                  </h3>
                  <p id="profile-email-display" className="text-xs text-stone-300 truncate">
                    {currentUser.email || ''}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span
                      id="profile-tier-name"
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        isAdmin
                          ? 'bg-rose-500/30 text-rose-200 border-rose-400/40'
                          : tierName.toLowerCase().includes('bạch kim')
                            ? 'bg-purple-500/25 text-purple-300 border-purple-400/40 shadow-xs'
                            : tierName.toLowerCase().includes('vàng')
                              ? 'bg-amber-400/25 text-amber-300 border-amber-300/40 shadow-xs'
                              : tierName.toLowerCase().includes('thân thiết')
                                ? 'bg-sky-400/25 text-sky-300 border-sky-300/40 shadow-xs'
                                : 'bg-amber-400/20 text-amber-300 border-amber-300/30'
                      }`}
                    >
                      {isAdmin ? '🛡️ Quản Trị Cấp Cao' : `🌱 ${tierName}`}
                    </span>
                    <button
                      type="button"
                      id="btn-change-avatar-text"
                      onClick={openAvatarModal}
                      className="text-[11px] text-amber-300/90 hover:text-amber-200 underline cursor-pointer flex items-center gap-1 font-medium"
                    >
                      Đổi ảnh
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-neutral-700/80">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-300">Điểm tích lũy:</span>
                  <span id="profile-loyalty-points" className="font-bold text-amber-300 text-sm">
                    {isAdmin ? 'Toàn Quyền' : `${points.toLocaleString('vi-VN')} điểm`}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-300">Đặc quyền:</span>
                  <span id="profile-tier-discount" className="font-medium text-white">
                    {discountText}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="pt-1">
                  <div className="w-full h-1.5 bg-neutral-700 rounded-full overflow-hidden">
                    <div
                      id="profile-tier-progress"
                      className="h-full bg-gradient-to-r from-amber-400 to-amber-300 rounded-full"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-[10px] text-stone-400 mt-1">
                    {isAdmin ? (
                      <>
                        <span>Trạng thái: Trực tuyến</span>
                        <span>Cấp quyền: Cao nhất</span>
                      </>
                    ) : (
                      <>
                        <span>Hạng hiện tại</span>
                        <span id="profile-tier-next-text">{nextText}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Single Delivery Address Card */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200 shadow-xs">
              <div className="flex items-center justify-between pb-3.5 border-b border-stone-100 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-stone-100 flex items-center justify-center text-ink shrink-0">
                    <svg
                      className="w-4 h-4 text-ink"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-ink uppercase tracking-wider">
                      Địa Chỉ Giao Hàng
                    </h3>
                    <p className="text-[11px] text-stone-400 font-light">
                      Địa chỉ nhận hàng duy nhất của bạn
                    </p>
                  </div>
                </div>
              </div>

              <form id="form-profile-address" className="space-y-3.5" onSubmit={handleSaveAddress}>
                <div>
                  <label
                    htmlFor="profile-address-province"
                    className="block text-[11px] font-semibold text-ink mb-1"
                  >
                    Tỉnh / Thành phố
                  </label>
                  <select
                    id="profile-address-province"
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-ink focus:outline-none focus:border-ink bg-stone-50/50 cursor-pointer"
                  >
                    <option value="">-- Chọn Tỉnh / Thành phố --</option>
                    {standardProvinces.map((p) => (
                      <option key={p} value={p}>
                        {p === 'Hồ Chí Minh' ? 'TP. Hồ Chí Minh' : p}
                      </option>
                    ))}
                    {province && !standardProvinces.includes(province) && province !== 'Khác' && (
                      <option value={province}>{province}</option>
                    )}
                    <option value="Khác">Tỉnh / Thành khác</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="profile-address-district"
                    className="block text-[11px] font-semibold text-ink mb-1"
                  >
                    Quận / Huyện
                  </label>
                  <input
                    type="text"
                    id="profile-address-district"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="Ví dụ: Cầu Giấy, Hoàn Kiếm..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-ink focus:outline-none focus:border-ink"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-address-ward"
                    className="block text-[11px] font-semibold text-ink mb-1"
                  >
                    Phường / Xã
                  </label>
                  <input
                    type="text"
                    id="profile-address-ward"
                    value={ward}
                    onChange={(e) => setWard(e.target.value)}
                    placeholder="Ví dụ: Hàng Bài, Dịch Vọng..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-ink focus:outline-none focus:border-ink"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-address-detail"
                    className="block text-[11px] font-semibold text-ink mb-1"
                  >
                    Địa chỉ cụ thể (Số nhà, tên ngõ, đường)
                  </label>
                  <input
                    type="text"
                    id="profile-address-detail"
                    value={addressDetail}
                    onChange={(e) => setAddressDetail(e.target.value)}
                    placeholder="Ví dụ: Số 48 Phố Huế..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-ink focus:outline-none focus:border-ink"
                  />
                </div>

                <div className="pt-1.5">
                  <button
                    type="submit"
                    id="btn-save-profile-address"
                    className="w-full py-2.5 rounded-full bg-ink hover:bg-neutral-800 text-white text-xs font-semibold transition cursor-pointer shadow-xs"
                  >
                    Lưu Địa Chỉ Giao Hàng
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Col: Forms (Edit Profile & Change Password) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Edit Personal Info Form */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs">
              <h3 className="text-base font-bold text-ink mb-1">Thông Tin Cá Nhân</h3>
              <p className="text-xs text-stone-500 font-light mb-6">
                Cập nhật họ tên và thông tin liên lạc để đơn hàng được giao chính xác.
              </p>

              <form id="form-edit-profile" className="space-y-4" onSubmit={handleSaveProfile}>
                <div>
                  <label
                    htmlFor="input-profile-name"
                    className="block text-xs font-semibold text-ink mb-1.5"
                  >
                    Họ và tên *
                  </label>
                  <input
                    type="text"
                    id="input-profile-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-xs text-ink focus:outline-none focus:border-ink"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="input-profile-email"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Địa chỉ Email
                    </label>
                    <input
                      type="email"
                      id="input-profile-email"
                      disabled
                      value={currentUser.email || ''}
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs text-stone-500 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="input-profile-phone"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Số điện thoại *
                    </label>
                    <input
                      type="tel"
                      id="input-profile-phone"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-xs text-ink focus:outline-none focus:border-ink"
                    />
                  </div>
                </div>
                <div className="pt-2">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-ink hover:bg-neutral-800 text-white text-xs font-semibold transition cursor-pointer shadow-xs"
                  >
                    Lưu Thay Đổi
                  </button>
                </div>
              </form>
            </div>

            {/* My Vouchers Section */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-xl shrink-0 shadow-2xs">
                    🎟️
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-ink flex items-center gap-2">
                      <span>Kho Voucher & Mã Giảm Giá</span>
                      <span
                        id="profile-voucher-count"
                        className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-mono font-semibold"
                      >
                        {vouchers.filter((v) => !v.isUsed).length}
                      </span>
                    </h3>
                    <p className="text-xs text-stone-500 font-light mt-0.5">
                      Các mã khuyến mãi đang sở hữu có thể dùng khi mua sắm và thanh toán.
                    </p>
                  </div>
                </div>
              </div>

              {/* Vouchers Grid */}
              <div id="profile-vouchers-list" className="grid grid-cols-1 gap-4">
                {loadingVouchers ? (
                  <div className="col-span-full text-center py-8 text-stone-400">
                    <svg
                      className="animate-spin w-6 h-6 text-ink mx-auto mb-2"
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
                    <p className="text-xs">Đang tải danh sách voucher từ hệ thống...</p>
                  </div>
                ) : vouchers.length === 0 ? (
                  <div className="col-span-full text-center py-8 px-4 rounded-2xl bg-stone-50 border border-dashed border-stone-200">
                    <span className="text-3xl block mb-2">🎟️</span>
                    <p className="text-xs text-stone-500 font-light">
                      Ví của bạn hiện chưa có voucher nào hoặc các voucher đã được sử dụng hết.
                    </p>
                  </div>
                ) : (
                  vouchers.map((v) => {
                    const isFreeShip = (v.code || '').toUpperCase() === 'FREESHIP';
                    const isVip = (v.code || '').toUpperCase() === 'H2TVIP';

                    let themeBadge = 'border-amber-200 bg-amber-500/10 text-amber-900';
                    let themeTag = 'bg-amber-200/80 text-amber-800';
                    let themeBorder = 'hover:border-amber-300';
                    let codePillBg = 'bg-amber-50 text-amber-950 border-amber-200/90';

                    if (isFreeShip) {
                      themeBadge = 'border-emerald-200 bg-emerald-500/10 text-emerald-900';
                      themeTag = 'bg-emerald-200/80 text-emerald-800';
                      themeBorder = 'hover:border-emerald-300';
                      codePillBg = 'bg-emerald-50 text-emerald-950 border-emerald-200/90';
                    } else if (isVip) {
                      themeBadge = 'border-purple-200 bg-purple-500/10 text-purple-900';
                      themeTag = 'bg-purple-200/80 text-purple-800';
                      themeBorder = 'hover:border-purple-300';
                      codePillBg = 'bg-purple-50 text-purple-950 border-purple-200/90';
                    }

                    const discountLabel = v.discountPercent
                      ? `GIẢM ${v.discountPercent}%`
                      : v.discountAmount
                        ? `-${formatVND(v.discountAmount)}`
                        : 'ƯU ĐÃI';
                    const tag = isFreeShip
                      ? 'Free Ship'
                      : isVip
                        ? 'Hội Viên'
                        : v.code === 'THANHVIENMOI'
                          ? 'Chào Mừng'
                          : 'Ưu Đãi';
                    const minOrderText =
                      v.minOrderValue && v.minOrderValue > 0
                        ? `Đơn từ ${formatVND(v.minOrderValue)}`
                        : 'Áp dụng mọi giá trị đơn';

                    return (
                      <div
                        key={v.code}
                        className={`relative flex flex-col sm:flex-row items-stretch rounded-2xl border transition-all duration-200 ${
                          v.isUsed
                            ? 'bg-stone-50 border-stone-200 opacity-60'
                            : `bg-[#FCFBF9] hover:bg-white border-stone-200/90 shadow-2xs hover:shadow-xs ${themeBorder}`
                        } overflow-hidden group`}
                      >
                        <div
                          className={`w-full sm:w-32 p-4 flex sm:flex-col items-center justify-between sm:justify-center text-center shrink-0 border-b sm:border-b-0 sm:border-r border-dashed ${
                            v.isUsed ? 'border-stone-300 bg-stone-100 text-stone-400' : themeBadge
                          } select-none`}
                        >
                          <span className="text-sm sm:text-base font-black uppercase tracking-tight leading-tight">
                            {discountLabel}
                          </span>
                          <span
                            className={`text-[10px] uppercase font-semibold sm:mt-1.5 px-2 py-0.5 rounded-full ${
                              v.isUsed ? 'bg-stone-200 text-stone-500' : themeTag
                            }`}
                          >
                            {tag}
                          </span>
                        </div>

                        <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between min-w-0">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                              <h4 className="text-sm sm:text-base font-bold text-ink leading-snug">
                                {v.title || 'Mã Ưu Đãi H2T'}
                              </h4>
                              {v.isUsed ? (
                                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-stone-200 text-stone-600 font-medium shrink-0">
                                  Đã dùng
                                </span>
                              ) : (
                                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-semibold shrink-0">
                                  Có hiệu lực
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-stone-500 font-light leading-relaxed">
                              {v.description || ''}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-400 mt-2 font-light">
                              <span>
                                HSD:{' '}
                                <strong className="text-stone-600 font-medium">
                                  {v.expiry || '31/12/2026'}
                                </strong>
                              </span>
                              <span className="text-stone-300">•</span>
                              <span className="text-stone-500">{minOrderText}</span>
                            </div>
                          </div>

                          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 pt-3.5 mt-3.5 border-t border-dashed border-stone-200/90">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-stone-400 font-medium">Mã ưu đãi:</span>
                              <span
                                className={`px-3 py-1.5 rounded-xl ${codePillBg} border font-mono font-black text-xs sm:text-sm tracking-widest select-all shadow-2xs`}
                              >
                                {v.code}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => !v.isUsed && handleCopyVoucher(v.code)}
                              className={`btn-copy-voucher inline-flex items-center gap-1.5 px-4 py-2 rounded-xl ${
                                v.isUsed
                                  ? 'text-stone-400 cursor-not-allowed bg-stone-100'
                                  : copiedCode === v.code
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : 'bg-ink hover:bg-black text-white shadow-xs active:scale-95 cursor-pointer'
                              } text-xs font-semibold transition shrink-0`}
                            >
                              <svg
                                className="w-3.5 h-3.5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184"
                                />
                              </svg>
                              <span>{copiedCode === v.code ? '✓ Đã chép!' : 'Sao chép mã'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Change Password Form */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs">
              <h3 className="text-base font-bold text-ink mb-1">Đổi Mật Khẩu Đăng Nhập</h3>
              <p className="text-xs text-stone-500 font-light mb-6">
                Đảm bảo an toàn tài khoản với mật khẩu tối thiểu 6 ký tự.
              </p>

              <form id="form-change-password" className="space-y-4" onSubmit={handleChangePassword}>
                <div>
                  <label
                    htmlFor="input-current-password"
                    className="block text-xs font-semibold text-ink mb-1.5"
                  >
                    Mật khẩu hiện tại *
                  </label>
                  <input
                    type="password"
                    id="input-current-password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-xs text-ink focus:outline-none focus:border-ink"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="input-new-password"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Mật khẩu mới *
                    </label>
                    <input
                      type="password"
                      id="input-new-password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-xs text-ink focus:outline-none focus:border-ink"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="input-confirm-password"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Xác nhận mật khẩu mới *
                    </label>
                    <input
                      type="password"
                      id="input-confirm-password"
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-xs text-ink focus:outline-none focus:border-ink"
                    />
                  </div>
                </div>
                <div className="pt-2">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-white hover:bg-stone-50 text-ink border border-stone-300 text-xs font-semibold transition cursor-pointer shadow-xs"
                  >
                    Đổi Mật Khẩu
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Avatar Change Modal */}
      {isAvatarModalOpen && (
        <div
          id="avatar-modal"
          className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            id="avatar-modal-dialog"
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-stone-200 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3.5 border-b border-stone-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-ink text-white flex items-center justify-center text-xs shrink-0">
                  📷
                </div>
                <div>
                  <h4 className="text-sm font-bold text-ink uppercase tracking-wider">
                    Đổi Ảnh Đại Diện
                  </h4>
                  <p className="text-[11px] text-stone-400 font-light">
                    Chọn avatar có sẵn hoặc tải ảnh mới từ máy tính
                  </p>
                </div>
              </div>
              <button
                type="button"
                id="btn-close-avatar-modal"
                onClick={closeAvatarModal}
                className="text-stone-400 hover:text-ink p-1 rounded-full hover:bg-stone-100 transition cursor-pointer"
                title="Đóng"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Live Preview */}
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#FCFBF9] border border-stone-200/80 mb-5">
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-2 border-amber-400 shrink-0 shadow-sm bg-neutral-100">
                <img
                  id="avatar-modal-preview"
                  src={resolveAvatarUrl(tempAvatar)}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200/60 px-2 py-0.5 rounded-full">
                    Xem trước hiển thị
                  </span>
                  <span id="avatar-preview-badge" className="text-[10px] text-stone-400">
                    {previewBadge}
                  </span>
                </div>
                <h5 id="avatar-preview-name" className="text-sm font-bold text-ink truncate mt-1">
                  {currentUser.name || 'Khách Hàng H2T'}
                </h5>
                <p className="text-xs text-stone-500 font-light">
                  Ảnh đại diện mới sẽ hiển thị đồng bộ trên toàn bộ hệ thống.
                </p>
              </div>
            </div>

            {/* Option 1: Preset Avatars */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-ink">
                  1. Bộ sưu tập Avatar LifeWear có sẵn
                </label>
                <button
                  type="button"
                  id="btn-avatar-random"
                  onClick={() => {
                    const rand =
                      DEFAULT_AVATARS[Math.floor(Math.random() * DEFAULT_AVATARS.length)];
                    setTempAvatar(rand);
                    setPreviewBadge('🎲 Đã chọn ngẫu nhiên');
                  }}
                  className="text-[11px] font-semibold text-amber-600 hover:text-amber-700 hover:underline flex items-center gap-1 cursor-pointer transition"
                >
                  <span>🎲 Chọn ngẫu nhiên</span>
                </button>
              </div>
              <div id="avatar-presets-grid" className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {DEFAULT_AVATARS.map((path, idx) => {
                  const currentFilename = (tempAvatar || '').split('/').pop().split('?')[0];
                  const pathFilename = path.split('/').pop();
                  const isSelected = currentFilename === pathFilename;

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setTempAvatar(path);
                        setPreviewBadge('Đã chọn ảnh mẫu LifeWear');
                      }}
                      className={`preset-avatar-btn relative rounded-2xl p-1 border-2 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-amber-400 ring-2 ring-amber-300/70 scale-105 shadow-sm bg-amber-50/30'
                          : 'border-stone-200 hover:border-stone-400 bg-white hover:scale-102'
                      }`}
                      title={`Avatar LifeWear ${idx + 1}`}
                    >
                      <img
                        src={resolveAvatarUrl(path)}
                        alt={`Avatar ${idx + 1}`}
                        className="w-full aspect-square rounded-xl object-cover shadow-2xs"
                      />
                      {isSelected && (
                        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[9px] font-bold shadow-xs">
                          ✓
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Option 2: Upload from Local Machine */}
            <div className="mb-5 pt-4 border-t border-stone-100">
              <div className="flex items-center justify-between mb-2.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-ink">
                  2. Tải ảnh từ máy tính của bạn
                </label>
                <span className="text-[10px] text-stone-400">JPG, PNG, WebP • Tối đa 5MB</span>
              </div>
              <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-stone-200 hover:border-ink rounded-2xl cursor-pointer bg-stone-50/50 hover:bg-stone-50 transition group">
                <svg
                  className="w-7 h-7 text-stone-400 group-hover:text-ink transition mb-1.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z"
                  />
                </svg>
                <span className="text-xs font-semibold text-ink group-hover:underline">
                  Bấm vào đây để chọn tệp ảnh từ thiết bị
                </span>
                <span className="text-[10px] text-stone-400 mt-0.5">
                  Hệ thống tự động nén tối ưu hiển thị sắc nét
                </span>
                <input
                  type="file"
                  id="input-avatar-file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Option 3: Image URL */}
            <div className="mb-6 pt-4 border-t border-stone-100">
              <label
                htmlFor="input-avatar-url"
                className="block text-xs font-bold uppercase tracking-wider text-ink mb-2"
              >
                3. Hoặc dán đường dẫn ảnh bên ngoài (URL)
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  id="input-avatar-url"
                  value={avatarUrlInput}
                  onChange={(e) => setAvatarUrlInput(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="flex-1 px-3.5 py-2 rounded-xl border border-stone-200 text-xs text-ink focus:outline-none focus:border-ink placeholder:text-stone-400"
                />
                <button
                  type="button"
                  id="btn-preview-avatar-url"
                  onClick={handlePreviewUrl}
                  className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-ink text-xs font-semibold transition cursor-pointer shrink-0"
                >
                  Xem thử
                </button>
              </div>
            </div>

            {/* Action Footer */}
            <div className="flex items-center justify-between gap-2.5 pt-4 border-t border-stone-100">
              <button
                type="button"
                id="btn-reset-avatar-default"
                onClick={() => {
                  setTempAvatar(DEFAULT_AVATARS[0]);
                  setPreviewBadge('Đã đặt về ảnh mặc định');
                }}
                className="text-[11px] text-stone-400 hover:text-rose-600 transition cursor-pointer"
              >
                Đặt lại ảnh gốc
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  id="btn-cancel-avatar-modal"
                  onClick={closeAvatarModal}
                  className="px-4 py-2 rounded-full border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 transition cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="button"
                  id="btn-save-avatar"
                  disabled={savingAvatar}
                  onClick={handleSaveAvatar}
                  className="px-5 py-2 rounded-full bg-ink text-white hover:bg-black text-xs font-semibold transition cursor-pointer shadow-xs"
                >
                  {savingAvatar ? 'Đang lưu...' : 'Lưu Ảnh Đại Diện'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
