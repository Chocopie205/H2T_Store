/**
 * H2T LifeWear - User Profile Page Controller
 * Quản lý thông tin tài khoản khách hàng, đổi mật khẩu, sổ địa chỉ và cấp bậc thành viên
 */

import { authService, resolveAvatarUrl, cleanAvatarPath, DEFAULT_AVATARS } from '../../services/authService.js';
import { membershipService } from '../../services/membershipService.js';
import { showToast } from '../../components/toastNotification.js';
import { storageService } from '../../services/storageService.js';
import { STORAGE_KEYS } from '../../constants/storageKeys.js';
import { formatVND, formatDate } from '../../utils/formatters.js';
import { apiClient } from '../../services/apiClient.js';

// Khởi tạo fallback sớm cho window.openAvatarModal
if (typeof window !== 'undefined') {
  window.openAvatarModal = function(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    const m = document.getElementById('avatar-modal');
    if (m) {
      m.classList.remove('hidden');
      m.style.display = 'flex';
      const md = document.getElementById('avatar-modal-dialog');
      if (md) {
        md.classList.remove('scale-95');
        md.classList.add('scale-100');
      }
    }
  };
}

export const userProfilePage = {
  async init() {
    let user = authService.getCurrentUser();
    if (authService.fetchCurrentUser) {
      try {
        const freshUser = await authService.fetchCurrentUser();
        if (freshUser) user = freshUser;
      } catch (e) {}
    }

    if (!user) {
      const mainEl = document.querySelector('main');
      if (mainEl) mainEl.style.display = 'none';
      showToast('Vui lòng đăng nhập để xem thông tin tài khoản.', 'info');
      setTimeout(() => {
        window.location.replace('./login.html?redirect=profile.html');
      }, 200);
      return;
    }

    // Bảo đảm thứ tự an toàn: render thông tin cơ bản & gắn sự kiện avatar NGAY ĐẦU TIÊN
    try { this.renderUserInfo(user); } catch (e) { console.error('Lỗi renderUserInfo:', e); }
    try { this.initAvatarManagement(user); } catch (e) { console.error('Lỗi initAvatarManagement:', e); }
    try { this.renderMembershipCard(user); } catch (e) { console.error('Lỗi renderMembershipCard:', e); }
    try { this.initFormHandlers(user); } catch (e) { console.error('Lỗi initFormHandlers:', e); }
    try { this.initAddressBook(user); } catch (e) { console.error('Lỗi initAddressBook:', e); }
    try { this.initVouchers(user); } catch (e) { console.error('Lỗi initVouchers:', e); }
    try { this.initLogoutHandler(); } catch (e) { console.error('Lỗi initLogoutHandler:', e); }

    // Lắng nghe sự kiện đăng xuất từ bất kỳ nơi nào (Header, menu, tab khác)
    if (!this._authListenerRegistered) {
      this._authListenerRegistered = true;
      authService.onAuthChange((currentUser) => {
        if (!currentUser) {
          const mainEl = document.querySelector('main');
          if (mainEl) mainEl.style.display = 'none';
          document.querySelectorAll('input').forEach(inp => {
            if (inp.type !== 'submit' && inp.type !== 'button') inp.value = '';
          });
          const nameDisplay = document.getElementById('profile-name-display');
          if (nameDisplay) nameDisplay.textContent = '';
          const emailDisplay = document.getElementById('profile-email-display');
          if (emailDisplay) emailDisplay.textContent = '';
          window.location.replace('./login.html?redirect=profile.html');
        }
      });
    }
  },

  initLogoutHandler() {
    const logoutBtn = document.getElementById('btn-profile-logout');
    if (logoutBtn) {
      logoutBtn.onclick = (e) => {
        if (e) e.preventDefault();
        const mainEl = document.querySelector('main');
        if (mainEl) mainEl.style.display = 'none';
        document.querySelectorAll('input').forEach(inp => {
          if (inp.type !== 'submit' && inp.type !== 'button') inp.value = '';
        });
        authService.logout(false);
        showToast({
          title: 'Đã đăng xuất',
          message: 'Hẹn gặp lại bạn tại H2T LifeWear!',
          type: 'info'
        });
        setTimeout(() => {
          window.location.replace('./login.html');
        }, 200);
      };
    }
  },

  renderUserInfo(user) {
    const avatarImg = document.getElementById('profile-avatar');
    const nameDisplay = document.getElementById('profile-name-display');
    const emailDisplay = document.getElementById('profile-email-display');
    const nameInput = document.getElementById('input-profile-name');
    const emailInput = document.getElementById('input-profile-email');
    const phoneInput = document.getElementById('input-profile-phone');
    const subtitleEl = document.getElementById('profile-badge-subtitle');
    const titleEl = document.getElementById('profile-main-title');
    const ordersBtn = document.getElementById('btn-profile-orders');

    const isAdmin = (user.role || '').toLowerCase() === 'admin' || 
      user.email === 'admin@h2tstore.vn' || 
      user.username === 'admin';

    if (avatarImg) avatarImg.src = resolveAvatarUrl(user.avatar || 'assets/images/avatar/35cd0ce6fa57dc66713a53cba8cf36f4.jpg');
    if (nameDisplay) {
      nameDisplay.textContent = user.name || (isAdmin ? 'Quản Trị Viên H2T' : 'Khách Hàng H2T');
      nameDisplay.classList.add('!text-white');
      nameDisplay.style.color = '#FFFFFF';
    }
    if (emailDisplay) emailDisplay.textContent = user.email || '';
    if (nameInput) nameInput.value = user.name || (isAdmin ? 'Quản Trị Viên H2T' : '');
    if (emailInput) emailInput.value = user.email || '';
    if (phoneInput) phoneInput.value = user.phone || (isAdmin ? '0988 888 999' : '');

    if (isAdmin) {
      if (subtitleEl) subtitleEl.textContent = 'Tài Khoản Quản Trị Hệ Thống';
      if (titleEl) titleEl.textContent = 'Hồ Sơ Quản Trị Viên H2T';
      if (ordersBtn) {
        ordersBtn.href = './admin.html';
        ordersBtn.innerHTML = '🛡️ Bảng Quản Trị Admin &rarr;';
        ordersBtn.className = 'px-4 py-2 rounded-full bg-stone-900 text-amber-300 font-bold hover:bg-black text-xs transition border border-stone-700 shadow-xs';
      }
    }
  },

  renderMembershipCard(user) {
    const tierNameEl = document.getElementById('profile-tier-name');
    const pointsEl = document.getElementById('profile-loyalty-points');
    const discountEl = document.getElementById('profile-tier-discount');
    const progressEl = document.getElementById('profile-tier-progress');
    const nextTextEl = document.getElementById('profile-tier-next-text');

    const isAdmin = (user.role || '').toLowerCase() === 'admin' || 
      user.email === 'admin@h2tstore.vn' || 
      user.username === 'admin';

    if (isAdmin) {
      if (tierNameEl) {
        tierNameEl.textContent = 'Quản Trị Cấp Cao';
        tierNameEl.className = 'inline-block px-2.5 py-0.5 rounded-full bg-rose-500/30 text-rose-200 text-[10px] font-bold border border-rose-400/40';
      }
      if (pointsEl) pointsEl.textContent = 'Toàn Quyền';
      if (discountEl) discountEl.textContent = 'Toàn quyền kiểm soát & cấu hình hệ thống';
      if (progressEl) {
        progressEl.style.width = '100%';
        const progressContainer = progressEl.parentElement?.nextElementSibling;
        if (progressContainer) {
          progressContainer.innerHTML = `<span>Trạng thái: Trực tuyến</span><span>Cấp quyền: Cao nhất</span>`;
        }
      }
      return;
    }

    const totalSpent = (user.totalSpent != null && Number(user.totalSpent) > 0)
      ? Number(user.totalSpent)
      : (user.points != null ? Number(user.points) * 10000 : 0);
    const points = (user.points != null && Number(user.points) > 0)
      ? Number(user.points)
      : Math.floor(totalSpent / 10000);

    // Tính toán cấp bậc dựa trên điểm số và tổng chi tiêu thực tế từ CSDL SQLite
    let calculatedTier = 'Thành Viên Mới';
    if (points >= 1000 || totalSpent >= 10000000) calculatedTier = 'Bạch Kim (VIP)';
    else if (points >= 500 || totalSpent >= 5000000) calculatedTier = 'Hạng Vàng';
    else if (points >= 100 || totalSpent >= 1000000) calculatedTier = 'Thân Thiết';

    const tierRanks = { 'Thành Viên Mới': 1, 'Thân Thiết': 2, 'Hạng Vàng': 3, 'Vàng': 3, 'Bạch Kim (VIP)': 4 };
    const currentRank = tierRanks[user.membershipTier] || 1;
    const calcRank = tierRanks[calculatedTier] || 1;
    const tierName = calcRank >= currentRank ? calculatedTier : user.membershipTier;

    // Nếu người dùng vừa đạt mốc thăng hạng, cập nhật ngay vào session và đồng bộ
    if (user.membershipTier !== tierName) {
      user.membershipTier = tierName;
      authService.setCurrentUser(user);
    }

    let nextText = '';
    let progress = 0;
    let discountText = 'Tích điểm 1% mỗi đơn hàng (10.000đ = 1 điểm)';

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

    if (tierNameEl) {
      tierNameEl.textContent = tierName;
      const tn = tierName.toLowerCase();
      if (tn.includes('bạch kim') || tn.includes('vip')) {
        tierNameEl.className = 'inline-block px-2.5 py-0.5 rounded-full bg-purple-500/25 text-purple-300 text-[10px] font-bold border border-purple-400/40 shadow-xs';
      } else if (tn.includes('vàng')) {
        tierNameEl.className = 'inline-block px-2.5 py-0.5 rounded-full bg-amber-400/25 text-amber-300 text-[10px] font-bold border border-amber-300/40 shadow-xs';
      } else if (tn.includes('thân thiết')) {
        tierNameEl.className = 'inline-block px-2.5 py-0.5 rounded-full bg-sky-400/25 text-sky-300 text-[10px] font-bold border border-sky-300/40 shadow-xs';
      } else {
        tierNameEl.className = 'inline-block px-2.5 py-0.5 rounded-full bg-stone-500/25 text-stone-300 text-[10px] font-medium border border-stone-400/40 shadow-xs';
      }
    }
    if (pointsEl) pointsEl.textContent = `${points.toLocaleString('vi-VN')} điểm`;
    if (discountEl) discountEl.textContent = discountText;
    if (progressEl) progressEl.style.width = `${progress}%`;
    if (nextTextEl) nextTextEl.textContent = nextText;
  },

  initFormHandlers(currentUser) {
    // Form cập nhật thông tin cá nhân
    const profileForm = document.getElementById('form-edit-profile');
    if (profileForm) {
      profileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const newName = document.getElementById('input-profile-name')?.value.trim();
        const newPhone = document.getElementById('input-profile-phone')?.value.trim();

        if (!newName) {
          showToast('Họ tên không được để trống.', 'error');
          return;
        }

        const province = document.getElementById('profile-address-province')?.value.trim() || '';
        const district = document.getElementById('profile-address-district')?.value.trim() || '';
        const ward = document.getElementById('profile-address-ward')?.value.trim() || '';
        const address = document.getElementById('profile-address-detail')?.value.trim() || '';

        try {
          const updated = await authService.updateProfile({
            name: newName,
            phone: newPhone,
            province,
            district,
            ward,
            address
          });

          if (updated) {
            this.renderUserInfo(updated);
            showToast('Đã cập nhật thông tin cá nhân thành công! ✅', 'success');
          }
        } catch (err) {
          showToast('Lỗi khi cập nhật thông tin: ' + (err.response?.data?.message || err.message), 'error');
        }
      });
    }

    // Form đổi mật khẩu
    const passwordForm = document.getElementById('form-change-password');
    if (passwordForm) {
      passwordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const currentPass = document.getElementById('input-current-password')?.value;
        const newPass = document.getElementById('input-new-password')?.value;
        const confirmPass = document.getElementById('input-confirm-password')?.value;

        if (!currentPass || !newPass) {
          showToast('Vui lòng điền đầy đủ mật khẩu.', 'error');
          return;
        }
        if (newPass.length < 6) {
          showToast('Mật khẩu mới phải có ít nhất 6 ký tự.', 'error');
          return;
        }
        if (newPass !== confirmPass) {
          showToast('Mật khẩu nhập lại không khớp.', 'error');
          return;
        }

        const res = await authService.changePassword(currentPass, newPass);
        if (!res.success) {
          showToast(res.message, 'error');
          return;
        }

        passwordForm.reset();
        showToast('Đổi mật khẩu thành công! Hãy ghi nhớ mật khẩu mới.', 'success');
      });
    }
  },

  initAddressBook(user) {
    const addressForm = document.getElementById('form-profile-address');
    if (!addressForm) return;

    const provinceSelect = document.getElementById('profile-address-province');
    const districtInput = document.getElementById('profile-address-district');
    const wardInput = document.getElementById('profile-address-ward');
    const detailInput = document.getElementById('profile-address-detail');

    if (provinceSelect) {
      const userProvince = user?.province || '';
      if (userProvince) {
        let found = false;
        for (let opt of provinceSelect.options) {
          if (opt.value === userProvince) {
            opt.selected = true;
            found = true;
            break;
          }
        }
        if (!found) {
          const newOpt = document.createElement('option');
          newOpt.value = userProvince;
          newOpt.textContent = userProvince;
          newOpt.selected = true;
          provinceSelect.appendChild(newOpt);
        }
      } else {
        provinceSelect.value = '';
      }
    }

    if (districtInput) districtInput.value = user?.district || '';
    if (wardInput) wardInput.value = user?.ward || '';
    if (detailInput) detailInput.value = user?.address || '';

    addressForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const province = provinceSelect?.value.trim() || '';
      const district = districtInput?.value.trim() || '';
      const ward = wardInput?.value.trim() || '';
      const address = detailInput?.value.trim() || '';

      const name = document.getElementById('input-profile-name')?.value.trim() || user?.name || '';
      const phone = document.getElementById('input-profile-phone')?.value.trim() || user?.phone || '';

      try {
        await authService.updateProfile({
          name,
          phone,
          province,
          district,
          ward,
          address
        });
        showToast('Đã lưu địa chỉ giao hàng thành công! ✅', 'success');
      } catch (err) {
        showToast('Lỗi khi lưu địa chỉ: ' + (err.response?.data?.message || err.message), 'error');
      }
    });
  },

  /**
   * Quản lý đổi ảnh đại diện (chọn từ bộ sưu tập avatar H2T có sẵn, upload từ máy tính hoặc URL)
   */
  initAvatarManagement(user) {
    const modal = document.getElementById('avatar-modal');
    const modalDialog = document.getElementById('avatar-modal-dialog');
    const btnClose = document.getElementById('btn-close-avatar-modal');
    const btnCancel = document.getElementById('btn-cancel-avatar-modal');
    const btnSave = document.getElementById('btn-save-avatar');
    const btnRandom = document.getElementById('btn-avatar-random');
    const btnReset = document.getElementById('btn-reset-avatar-default');
    const previewImg = document.getElementById('avatar-modal-preview');
    const previewName = document.getElementById('avatar-preview-name');
    const previewBadge = document.getElementById('avatar-preview-badge');
    const presetsGrid = document.getElementById('avatar-presets-grid');
    const inputFile = document.getElementById('input-avatar-file');
    const inputUrl = document.getElementById('input-avatar-url');
    const btnPreviewUrl = document.getElementById('btn-preview-avatar-url');

    const triggerBtn1 = document.getElementById('btn-trigger-change-avatar');
    const triggerBtn2 = document.getElementById('btn-change-avatar-text');

    let currentAvatar = user.avatar || DEFAULT_AVATARS[0];
    let tempAvatar = currentAvatar;

    // Helper nén ảnh bằng HTML5 Canvas để không bao giờ vượt quá hạn mức LocalStorage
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

    const updatePreview = (url, badgeText = 'Đang chọn xem thử') => {
      if (previewImg) {
        previewImg.src = resolveAvatarUrl(url);
      }
      if (previewBadge) {
        previewBadge.textContent = badgeText;
      }
    };

    const renderPresets = () => {
      if (!presetsGrid) return;
      const currentFilename = (tempAvatar || '').split('/').pop().split('?')[0];

      presetsGrid.innerHTML = DEFAULT_AVATARS.map((path, idx) => {
        const pathFilename = path.split('/').pop();
        const isSelected = currentFilename === pathFilename;

        return `
          <button type="button" class="preset-avatar-btn relative rounded-2xl p-1 border-2 transition-all cursor-pointer ${
            isSelected 
              ? 'border-amber-400 ring-2 ring-amber-300/70 scale-105 shadow-sm bg-amber-50/30' 
              : 'border-stone-200 hover:border-stone-400 bg-white hover:scale-102'
          }" data-path="${path}" title="Avatar LifeWear ${idx + 1}">
            <img src="${resolveAvatarUrl(path)}" alt="Avatar ${idx + 1}" class="w-full aspect-square rounded-xl object-cover shadow-2xs" />
            ${isSelected ? `
              <span class="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[9px] font-bold shadow-xs">
                ✓
              </span>
            ` : ''}
          </button>
        `;
      }).join('');

      presetsGrid.querySelectorAll('.preset-avatar-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const path = btn.getAttribute('data-path');
          tempAvatar = path;
          updatePreview(tempAvatar, 'Đã chọn ảnh mẫu LifeWear');
          renderPresets();
        });
      });
    };

    const triggerAvatarImg = document.getElementById('profile-avatar');

    const openModal = (e) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      const activeModal = document.getElementById('avatar-modal') || modal;
      const activeDialog = document.getElementById('avatar-modal-dialog') || modalDialog;
      if (!activeModal) {
        console.error('Không tìm thấy #avatar-modal trong DOM!');
        return;
      }

      const currentUser = authService.getCurrentUser() || user;
      tempAvatar = cleanAvatarPath(currentUser.avatar || DEFAULT_AVATARS[0]);
      if (previewName) previewName.textContent = currentUser.name || 'Khách Hàng H2T';
      updatePreview(tempAvatar, 'Ảnh hiện tại');
      renderPresets();

      // Hiển thị modal trực tiếp, tránh rủi ro bị ẩn
      activeModal.classList.remove('hidden');
      activeModal.style.display = 'flex';
      if (activeDialog) {
        activeDialog.classList.remove('scale-95');
        activeDialog.classList.add('scale-100');
      }
    };

    // Gắn handler ra window để fallback cho nút inline onclick
    window.openAvatarModal = openModal;

    const closeModal = () => {
      const activeModal = document.getElementById('avatar-modal') || modal;
      const activeDialog = document.getElementById('avatar-modal-dialog') || modalDialog;
      if (!activeModal) return;
      if (activeDialog) {
        activeDialog.classList.remove('scale-100');
        activeDialog.classList.add('scale-95');
      }
      activeModal.classList.add('hidden');
      activeModal.style.display = 'none';
      if (inputFile) inputFile.value = '';
      if (inputUrl) inputUrl.value = '';
    };

    // Gắn sự kiện mở modal cho avatar card, icon máy ảnh và chữ "Đổi ảnh"
    if (triggerBtn1) {
      triggerBtn1.onclick = openModal;
      triggerBtn1.addEventListener('click', openModal);
    }
    if (triggerBtn2) {
      triggerBtn2.onclick = openModal;
      triggerBtn2.addEventListener('click', openModal);
    }
    if (triggerAvatarImg) {
      triggerAvatarImg.onclick = openModal;
      triggerAvatarImg.addEventListener('click', openModal);
    }

    if (btnClose) btnClose.addEventListener('click', closeModal);
    if (btnCancel) btnCancel.addEventListener('click', closeModal);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    }

    // 1. Nút chọn ngẫu nhiên
    if (btnRandom) {
      btnRandom.addEventListener('click', (e) => {
        e.preventDefault();
        const randIndex = Math.floor(Math.random() * DEFAULT_AVATARS.length);
        tempAvatar = DEFAULT_AVATARS[randIndex];
        updatePreview(tempAvatar, '🎲 Đã chọn ngẫu nhiên');
        renderPresets();
      });
    }

    // 2. Upload file từ máy tính
    if (inputFile) {
      inputFile.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
          showToast('Kích thước ảnh vượt quá 5MB. Vui lòng chọn tệp nhỏ hơn.', 'warning');
          return;
        }

        try {
          // Nén ảnh sang JPEG 320px chất lượng cao để lưu mượt mà
          const compressedDataUrl = await compressImage(file, 320, 0.88);
          tempAvatar = compressedDataUrl;
          updatePreview(tempAvatar, '📁 Ảnh tải từ thiết bị');
          renderPresets();
          showToast('Đã tải ảnh lên! Nhấn "Lưu Ảnh Đại Diện" để hoàn tất.', 'success');
        } catch (err) {
          console.error(err);
          showToast('Không thể xử lý hình ảnh này. Vui lòng thử ảnh khác.', 'error');
        }
      });
    }

    // 3. Xem trước liên kết URL
    if (btnPreviewUrl && inputUrl) {
      btnPreviewUrl.addEventListener('click', (e) => {
        e.preventDefault();
        const url = inputUrl.value.trim();
        if (!url) {
          showToast('Vui lòng dán đường dẫn ảnh hợp lệ.', 'warning');
          return;
        }
        tempAvatar = url;
        updatePreview(tempAvatar, '🔗 Ảnh từ đường dẫn URL');
        renderPresets();
        showToast('Đã nhận liên kết ảnh. Nhấn "Lưu Ảnh Đại Diện" để áp dụng.', 'info');
      });
    }

    // 4. Đặt lại ảnh mặc định
    if (btnReset) {
      btnReset.addEventListener('click', (e) => {
        e.preventDefault();
        tempAvatar = DEFAULT_AVATARS[0];
        updatePreview(tempAvatar, 'Đã đặt về ảnh mặc định');
        renderPresets();
      });
    }

    // 5. Lưu Ảnh Đại Diện
    if (btnSave) {
      btnSave.addEventListener('click', async (e) => {
        e.preventDefault();
        if (!tempAvatar) return;

        const clean = cleanAvatarPath(tempAvatar);

        btnSave.disabled = true;
        btnSave.textContent = 'Đang lưu...';

        try {
          // Lưu vào database backend & session
          await authService.updateAvatar(clean);
          user.avatar = clean;

          // Cập nhật giao diện trang cá nhân ngay lập tức
          const mainAvatar = document.getElementById('profile-avatar');
          if (mainAvatar) {
            mainAvatar.src = resolveAvatarUrl(clean);
          }

          // Đồng bộ avatar trên thanh Header & mobile navigation
          document.querySelectorAll('#header-user-btn img, #header-account-container img, #mobile-account-container img').forEach(img => {
            img.src = resolveAvatarUrl(clean);
          });

          showToast('Cập nhật ảnh đại diện thành công! ✨', 'success');
          closeModal();
        } catch (err) {
          console.error('Lỗi khi lưu avatar:', err);
          showToast(err.response?.data?.message || err.message || 'Không thể lưu ảnh đại diện lên hệ thống.', 'error');
        } finally {
          btnSave.disabled = false;
          btnSave.textContent = 'Lưu Ảnh Đại Diện';
        }
      });
    }
  },

  /**
   * Quản lý Ví Voucher & Mã giảm giá cá nhân (Đồng bộ trực tiếp từ Database qua GET /api/vouchers/my)
   */
  async initVouchers(user) {
    const listContainer = document.getElementById('profile-vouchers-list');
    const countEl = document.getElementById('profile-voucher-count');
    const redeemForm = document.getElementById('form-redeem-voucher');
    const inputCode = document.getElementById('input-voucher-code');

    if (!listContainer) return;

    listContainer.innerHTML = `
      <div class="col-span-full text-center py-8 text-stone-400">
        <svg class="animate-spin w-6 h-6 text-ink mx-auto mb-2" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p class="text-xs">Đang tải danh sách voucher từ hệ thống...</p>
      </div>
    `;

    let vouchers = [];
    try {
      const res = await apiClient.get('/vouchers/my?includeUsed=true');
      const list = res.data?.data || res.data || [];
      if (Array.isArray(list)) {
        vouchers = list;
      }
    } catch (err) {
      console.warn('Không thể tải voucher từ API, thử lấy từ thông tin tài khoản:', err);
      vouchers = user.vouchers || [];
    }

    // Khử trùng lặp mã voucher (chỉ hiển thị 1 bản ghi duy nhất cho mỗi mã)
    const uniqueVoucherMap = new Map();
    (vouchers || []).forEach(v => {
      const codeKey = (v.code || '').trim().toUpperCase();
      if (codeKey) {
        if (!uniqueVoucherMap.has(codeKey) || (!v.isUsed && uniqueVoucherMap.get(codeKey).isUsed)) {
          uniqueVoucherMap.set(codeKey, v);
        }
      }
    });
    vouchers = Array.from(uniqueVoucherMap.values());

    const render = () => {
      const activeCount = vouchers.filter(v => !v.isUsed).length;
      if (countEl) countEl.textContent = activeCount;

      if (vouchers.length === 0) {
        listContainer.innerHTML = `
          <div class="col-span-full text-center py-8 px-4 rounded-2xl bg-stone-50 border border-dashed border-stone-200">
            <span class="text-3xl block mb-2">🎟️</span>
            <p class="text-xs text-stone-500 font-light">Ví của bạn hiện chưa có voucher nào hoặc các voucher đã được sử dụng hết.</p>
          </div>
        `;
        return;
      }

      listContainer.innerHTML = vouchers.map(v => {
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
          : (v.discountAmount ? `-${formatVND(v.discountAmount)}` : 'ƯU ĐÃI');
        const tag = isFreeShip ? 'Free Ship' : (isVip ? 'Hội Viên' : (v.code === 'THANHVIENMOI' ? 'Chào Mừng' : 'Ưu Đãi'));
        const minOrderText = (v.minOrderValue && v.minOrderValue > 0) 
          ? `Đơn từ ${formatVND(v.minOrderValue)}` 
          : 'Áp dụng mọi giá trị đơn';

        return `
        <div class="relative flex flex-col sm:flex-row items-stretch rounded-2xl border transition-all duration-200 ${
          v.isUsed 
            ? 'bg-stone-50 border-stone-200 opacity-60' 
            : `bg-[#FCFBF9] hover:bg-white border-stone-200/90 shadow-2xs hover:shadow-xs ${themeBorder}`
        } overflow-hidden group">
          
          <!-- Left Discount Badge Banner -->
          <div class="w-full sm:w-32 p-4 flex sm:flex-col items-center justify-between sm:justify-center text-center shrink-0 border-b sm:border-b-0 sm:border-r border-dashed ${
            v.isUsed ? 'border-stone-300 bg-stone-100 text-stone-400' : themeBadge
          } select-none">
            <span class="text-sm sm:text-base font-black uppercase tracking-tight leading-tight">
              ${discountLabel}
            </span>
            <span class="text-[10px] uppercase font-semibold sm:mt-1.5 px-2 py-0.5 rounded-full ${
              v.isUsed ? 'bg-stone-200 text-stone-500' : themeTag
            }">
              ${tag}
            </span>
          </div>

          <!-- Middle Details -->
          <div class="flex-1 p-4 sm:p-5 flex flex-col justify-between min-w-0">
            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <h4 class="text-sm sm:text-base font-bold text-ink leading-snug">
                  ${v.title || 'Mã Ưu Đãi H2T'}
                </h4>
                ${v.isUsed ? `
                  <span class="text-[10px] px-2.5 py-0.5 rounded-full bg-stone-200 text-stone-600 font-medium shrink-0">Đã dùng</span>
                ` : `
                  <span class="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-semibold shrink-0">Có hiệu lực</span>
                `}
              </div>
              <p class="text-xs text-stone-500 font-light leading-relaxed">
                ${v.description || ''}
              </p>
              <div class="flex flex-wrap items-center gap-2 text-xs text-stone-400 mt-2 font-light">
                <span>HSD: <strong class="text-stone-600 font-medium">${v.expiry || '31/12/2026'}</strong></span>
                <span class="text-stone-300">•</span>
                <span class="text-stone-500">${minOrderText}</span>
              </div>
            </div>

            <!-- Footer: Code Pill & Copy Button -->
            <div class="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 pt-3.5 mt-3.5 border-t border-dashed border-stone-200/90">
              <div class="flex items-center gap-2">
                <span class="text-xs text-stone-400 font-medium">Mã ưu đãi:</span>
                <span class="px-3 py-1.5 rounded-xl ${codePillBg} border font-mono font-black text-xs sm:text-sm tracking-widest select-all shadow-2xs">
                  ${v.code}
                </span>
              </div>
              <button type="button" class="btn-copy-voucher inline-flex items-center gap-1.5 px-4 py-2 rounded-xl ${
                v.isUsed 
                  ? 'text-stone-400 cursor-not-allowed bg-stone-100' 
                  : 'bg-ink hover:bg-black text-white shadow-xs active:scale-95 cursor-pointer'
              } text-xs font-semibold transition shrink-0" data-code="${v.code}">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184"/></svg>
                <span>Sao chép mã</span>
              </button>
            </div>
          </div>

        </div>
        `;
      }).join('');

      // Gắn sự kiện sao chép mã
      listContainer.querySelectorAll('.btn-copy-voucher').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const code = btn.getAttribute('data-code');
          if (!code) return;
          navigator.clipboard.writeText(code).then(() => {
            const originalText = btn.textContent;
            btn.textContent = '✓ Đã chép!';
            btn.classList.add('bg-emerald-600', 'text-white');
            showToast(`Đã sao chép mã "${code}"! Bạn có thể dán vào trang thanh toán.`, 'success');
            setTimeout(() => {
              btn.textContent = originalText;
              btn.classList.remove('bg-emerald-600', 'text-white');
            }, 2000);
          }).catch(() => {
            showToast(`Mã ưu đãi của bạn: ${code}`, 'info');
          });
        });
      });
    };

    render();

    // Xử lý Form lưu mã mới
    if (redeemForm) {
      redeemForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const rawCode = (inputCode ? inputCode.value : '').trim().toUpperCase();
        if (!rawCode) {
          showToast('Vui lòng nhập mã ưu đãi.', 'warning');
          return;
        }

        try {
          const res = await apiClient.post('/vouchers/redeem', {
            code: rawCode
          });
          const msg = res.data?.message || res.message || `Lưu thành công mã ưu đãi "${rawCode}" vào ví của bạn!`;
          showToast(msg, 'success');

          // Tải lại danh sách voucher ngay lập tức
          const refRes = await apiClient.get('/vouchers/my?includeUsed=true');
          const list = refRes.data?.data || refRes.data || [];
          if (Array.isArray(list)) {
            vouchers = list;
          }
          render();
          if (inputCode) inputCode.value = '';
        } catch (err) {
          const msg = err.data?.message || err.response?.data?.message || err.message || `Mã ưu đãi "${rawCode}" không hợp lệ hoặc đã dùng.`;
          showToast(msg, 'error');
        }
      });
    }
  }
};

export default userProfilePage;
