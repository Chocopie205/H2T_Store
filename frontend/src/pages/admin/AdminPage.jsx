import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import usePageMeta from '../../hooks/usePageMeta.js';
import { authService } from '../../services/authService.js';
import { isUserAdmin } from '../../utils/authHelpers.js';
import AdminLayout from '../../layouts/AdminLayout.jsx';

import DashboardTab from './tabs/DashboardTab.jsx';
import ProductsTab from './tabs/ProductsTab.jsx';
import OrdersTab from './tabs/OrdersTab.jsx';
import CustomersTab from './tabs/CustomersTab.jsx';
import EmployeesTab from './tabs/EmployeesTab.jsx';
import SupportTab from './tabs/SupportTab.jsx';
import ReviewsModerationTab from './tabs/ReviewsModerationTab.jsx';
import AnalyticsTab from './tabs/AnalyticsTab.jsx';
import SecurityTab from './tabs/SecurityTab.jsx';
import ErrorBoundary from '../../components/ErrorBoundary.jsx';

const VALID_TABS = [
  'dashboard',
  'products',
  'orders',
  'customers',
  'employees',
  'support',
  'reviews',
  'analytics',
  'security',
];

export default function AdminPage() {
  const navigate = useNavigate();
  const location = useLocation();

  usePageMeta({
    title: 'Admin Portal | H2T LifeWear 2026',
    description:
      'Cổng quản trị toàn diện hệ thống H2T Store - Quản lý kho hàng, đơn hàng, khách hàng và doanh số.',
    htmlClass: 'scroll-smooth',
    bodyClass: 'bg-stone-100/70 text-ink font-sans antialiased min-h-screen',
  });

  const [currentUser, setCurrentUser] = useState(() => authService.getCurrentUser());
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Tab state synced with hash
  const getInitialTab = () => {
    const hash = window.location.hash.replace('#', '');
    return VALID_TABS.includes(hash) ? hash : 'dashboard';
  };
  const [activeTab, setActiveTab] = useState(getInitialTab);

  useEffect(() => {
    async function checkAuth() {
      let u = authService.getCurrentUser();
      if (!u) {
        u = await authService.fetchCurrentUser();
      }
      setCurrentUser(u);
      setCheckingAuth(false);
    }
    checkAuth();
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (VALID_TABS.includes(hash)) {
        setActiveTab(hash);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleTabChange = (tabId) => {
    if (VALID_TABS.includes(tabId)) {
      setActiveTab(tabId);
      window.location.hash = tabId;
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-100/70">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-ink border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-semibold text-stone-500">
            Đang kiểm tra quyền quản trị...
          </span>
        </div>
      </div>
    );
  }

  // Not logged in -> Redirect to login
  if (!currentUser) {
    navigate('/login?redirect=admin.html', { replace: true });
    return null;
  }

  // Logged in as CUSTOMER -> Show permission warning screen matching legacy
  if (!isUserAdmin(currentUser)) {
    return (
      <div className="min-h-screen bg-stone-100/90 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-xl border border-stone-200 text-center space-y-5 animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto text-3xl shadow-xs">
            🛡️
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-ink">Yêu Cầu Quyền Quản Trị Viên</h2>
            <p className="text-xs text-stone-600 leading-relaxed">
              Tài khoản <strong>{currentUser.email || currentUser.name}</strong> hiện tại là tài
              khoản Khách hàng (Role: CUSTOMER) và không có quyền truy cập Cổng Quản Trị H2T
              LifeWear.
            </p>
            <p className="text-[11px] text-stone-500 bg-stone-50 p-2.5 rounded-xl border border-stone-200/60">
              Vui lòng đăng nhập bằng tài khoản có quyền Quản trị viên để tiếp tục.
            </p>
          </div>
          <div className="pt-2 flex flex-col gap-2.5">
            <button
              type="button"
              id="btn-switch-to-admin"
              onClick={() => {
                authService.logout(false);
                navigate('/login?redirect=admin.html');
              }}
              className="w-full py-3 bg-ink hover:bg-neutral-800 text-white font-semibold text-xs rounded-xl uppercase tracking-wider transition shadow-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Đăng xuất & Đăng nhập Quản Trị</span>
              <span>&rarr;</span>
            </button>
            <Link
              to="/"
              className="w-full py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-xs rounded-xl transition flex items-center justify-center cursor-pointer"
            >
              Quay về Cửa hàng
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminLayout activeTab={activeTab} onTabChange={handleTabChange}>
      <ErrorBoundary>
        {activeTab === 'dashboard' && <DashboardTab onNavigateTab={handleTabChange} />}
        {activeTab === 'products' && <ProductsTab />}
        {activeTab === 'orders' && <OrdersTab />}
        {activeTab === 'customers' && <CustomersTab />}
        {activeTab === 'employees' && <EmployeesTab />}
        {activeTab === 'support' && <SupportTab />}
        {activeTab === 'reviews' && <ReviewsModerationTab />}
        {activeTab === 'analytics' && <AnalyticsTab onNavigateTab={handleTabChange} />}
        {activeTab === 'security' && (
          <SecurityTab onLogout={() => navigate('/login?redirect=admin.html')} />
        )}
      </ErrorBoundary>
    </AdminLayout>
  );
}
