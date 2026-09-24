import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { formatVND, formatDate } from '../../../utils/formatters.js';
import { apiClient } from '../../../services/apiClient.js';
import { showToast } from '../../../components/Toast.jsx';
import { getAdminAuthHeaders, handleAdminSessionExpired } from '../../../utils/authHelpers.js';

const CATEGORY_PALETTES = [
  {
    color: '#EC4899',
    gradient: 'from-pink-500 to-rose-500',
    barBg: 'bg-gradient-to-t from-pink-600 via-pink-500 to-rose-400',
    dotClass: 'bg-pink-500',
    lightBg: 'bg-pink-50 text-pink-700 border-pink-200/80',
    textColor: 'text-pink-600',
  },
  {
    color: '#8B5CF6',
    gradient: 'from-purple-500 to-indigo-500',
    barBg: 'bg-gradient-to-t from-purple-600 via-purple-500 to-indigo-400',
    dotClass: 'bg-purple-500',
    lightBg: 'bg-purple-50 text-purple-700 border-purple-200/80',
    textColor: 'text-purple-600',
  },
  {
    color: '#06B6D4',
    gradient: 'from-cyan-500 to-sky-500',
    barBg: 'bg-gradient-to-t from-cyan-600 via-cyan-500 to-sky-400',
    dotClass: 'bg-cyan-500',
    lightBg: 'bg-cyan-50 text-cyan-700 border-cyan-200/80',
    textColor: 'text-cyan-600',
  },
  {
    color: '#F59E0B',
    gradient: 'from-amber-500 to-orange-500',
    barBg: 'bg-gradient-to-t from-amber-600 via-amber-500 to-orange-400',
    dotClass: 'bg-amber-500',
    lightBg: 'bg-amber-50 text-amber-700 border-amber-200/80',
    textColor: 'text-amber-600',
  },
  {
    color: '#10B981',
    gradient: 'from-emerald-500 to-teal-500',
    barBg: 'bg-gradient-to-t from-emerald-600 via-emerald-500 to-teal-400',
    dotClass: 'bg-emerald-500',
    lightBg: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    textColor: 'text-emerald-600',
  },
  {
    color: '#3B82F6',
    gradient: 'from-blue-500 to-indigo-600',
    barBg: 'bg-gradient-to-t from-blue-600 via-blue-500 to-indigo-400',
    dotClass: 'bg-blue-500',
    lightBg: 'bg-blue-50 text-blue-700 border-blue-200/80',
    textColor: 'text-blue-600',
  },
];

function normalizeCategoryName(rawName) {
  if (!rawName) return 'Trang Phục Khác';
  const n = String(rawName).trim();
  const lower = n.toLowerCase();

  // Bỏ hậu tố giới tính Nam/Nữ để nhóm chuẩn theo danh mục sản phẩm (ngành hàng)
  let cleaned = n.replace(/\s+(Nam|Nữ|Unisex)$/i, '').trim();

  if (lower === 'áo nam' || lower === 'áo thun & croptop') return 'Áo Thun & Polo';
  if (lower === 'áo khoác nữ' || lower === 'áo khoác nam') return 'Áo Khoác';
  if (lower === 'quần nam' || lower === 'quần nữ') return 'Quần Thời Trang';
  if (lower === 'áo & đầm nữ') return 'Đầm Liền & Chân Váy';
  if (lower === 'áo sơ mi & áo kiểu') return 'Áo Sơ Mi';
  if (lower === 'quần kaki & baggy' || lower === 'quần tây & ống rộng') return 'Quần Kaki & Quần Âu';
  if (lower === 'áo khoác cardigan') return 'Áo Len & Cardigan';

  return cleaned || 'Trang Phục Khác';
}

function getProductCategoryLabel(product, fallbackName = '') {
  const pName = (fallbackName || product?.name || '').trim();
  const subName = (product?.subCategoryName || '').trim();
  const subSlug = (product?.subCategory || '').trim().toLowerCase();

  // 1. Phân loại theo subCategoryName chuẩn (loại bỏ hậu tố Nam/Nữ)
  if (subName) {
    let cleaned = subName.replace(/\s+(Nam|Nữ|Unisex)$/i, '').trim();
    if (cleaned.toLowerCase() === 'áo thun & croptop') cleaned = 'Áo Thun & Polo';
    if (cleaned.toLowerCase() === 'áo sơ mi & áo kiểu') cleaned = 'Áo Sơ Mi';
    if (cleaned.toLowerCase() === 'quần kaki & baggy' || cleaned.toLowerCase() === 'quần tây & ống rộng') cleaned = 'Quần Kaki & Quần Âu';
    if (cleaned.toLowerCase() === 'áo khoác cardigan') cleaned = 'Áo Len & Cardigan';
    if (cleaned) return cleaned;
  }

  // 2. Phân loại theo subSlug
  if (subSlug.includes('blazer') || subSlug.includes('vest')) return 'Áo Blazer & Vest';
  if (subSlug.includes('khoac') || subSlug.includes('jacket') || subSlug.includes('phao')) return 'Áo Khoác Gió & Phao';
  if (subSlug.includes('thun') || subSlug.includes('polo') || subSlug.includes('tshirt')) return 'Áo Thun & Polo';
  if (subSlug.includes('so-mi') || subSlug.includes('shirt')) return 'Áo Sơ Mi';
  if (subSlug.includes('jean') || subSlug.includes('denim')) return 'Quần Jean & Denim';
  if (subSlug.includes('kaki') || subSlug.includes('chino') || subSlug.includes('tay')) return 'Quần Kaki & Quần Âu';
  if (subSlug.includes('short')) return 'Quần Short';
  if (subSlug.includes('dam') || subSlug.includes('dress') || subSlug.includes('vay')) return 'Đầm Liền & Chân Váy';
  if (subSlug.includes('hoodie') || subSlug.includes('sweat')) return 'Áo Nỉ & Hoodie';
  if (subSlug.includes('len') || subSlug.includes('knit')) return 'Áo Len & Cardigan';

  // 3. Phân loại theo từ khóa tên sản phẩm
  const n = pName.toLowerCase();
  if (n.includes('blazer') || n.includes('vest')) return 'Áo Blazer & Vest';
  if (n.includes('khoác') || n.includes('jacket') || n.includes('parka') || n.includes('phao') || n.includes('bomber')) return 'Áo Khoác Gió & Phao';
  if (n.includes('polo') || n.includes('thun') || n.includes('t-shirt') || n.includes('bồ đào nha') || n.includes('croptop')) return 'Áo Thun & Polo';
  if (n.includes('sơ mi') || n.includes('shirt')) return 'Áo Sơ Mi';
  if (n.includes('jean') || n.includes('denim') || n.includes('bò')) return 'Quần Jean & Denim';
  if (n.includes('kaki') || n.includes('âu') || n.includes('tây') || n.includes('chino')) return 'Quần Kaki & Quần Âu';
  if (n.includes('short') || n.includes('soóc') || n.includes('lửng')) return 'Quần Short';
  if (n.includes('đầm') || n.includes('váy') || n.includes('dress') || n.includes('skirt')) return 'Đầm Liền & Chân Váy';
  if (n.includes('hoodie') || n.includes('nỉ')) return 'Áo Nỉ & Hoodie';
  if (n.includes('len') || n.includes('cardigan')) return 'Áo Len & Cardigan';
  if (n.includes('túi') || n.includes('balo') || n.includes('mũ') || n.includes('nón') || n.includes('thắt lưng') || n.includes('ví') || n.includes('tất') || n.includes('giày')) return 'Phụ Kiện';

  return 'Trang Phục Khác';
}

function createSplinePath(points) {
  if (!points || points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x},${points[0].y}`;

  let d = `M ${points[0].x.toFixed(1)},${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return d;
}

function createAreaPath(points, height) {
  if (!points || points.length === 0) return '';
  const spline = createSplinePath(points);
  const first = points[0];
  const last = points[points.length - 1];
  return `${spline} L ${last.x.toFixed(1)},${height} L ${first.x.toFixed(1)},${height} Z`;
}

function createLinePath(points) {
  if (!points || points.length === 0) return '';
  return points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

function calculateSQLiteAnalytics(orders, products, period, isCustomActive, startDateStr, endDateStr) {
  const safeOrders = Array.isArray(orders) ? orders : [];
  const productMap = new Map();
  if (Array.isArray(products)) {
    products.forEach((p) => {
      if (p && p.id) productMap.set(p.id, p);
    });
  }

  const parseOrderDate = (o) => {
    if (!o) return null;
    const raw = o.createdAt || o.created_at || o.date;
    if (!raw) return null;
    const d = new Date(raw);
    return isNaN(d.getTime()) ? null : d;
  };

  let filteredOrders = safeOrders;
  let labels = [];
  let revenueSeries = [];
  let orderSeries = [];
  let completedRevenueSeries = [];

  const now = new Date();

  if (isCustomActive && startDateStr && endDateStr) {
    const sDate = new Date(startDateStr + 'T00:00:00');
    const eDate = new Date(endDateStr + 'T23:59:59');

    filteredOrders = safeOrders.filter((o) => {
      const d = parseOrderDate(o);
      if (!d) return false;
      return d >= sDate && d <= eDate;
    });

    const dayDiff = Math.max(1, Math.round((eDate.getTime() - sDate.getTime()) / (1000 * 60 * 60 * 24)));
    if (dayDiff <= 14) {
      for (let i = 0; i <= dayDiff; i++) {
        const cur = new Date(sDate.getTime() + i * 24 * 60 * 60 * 1000);
        const dayStr = `${cur.getDate().toString().padStart(2, '0')}/${(cur.getMonth() + 1).toString().padStart(2, '0')}`;
        labels.push(dayStr);

        const bucket = filteredOrders.filter((o) => {
          const od = parseOrderDate(o);
          return (
            od &&
            od.getDate() === cur.getDate() &&
            od.getMonth() === cur.getMonth() &&
            od.getFullYear() === cur.getFullYear()
          );
        });

        const rev = bucket.reduce((sum, o) => sum + Number(o.summary?.total || o.total || 0), 0);
        const compRev = bucket
          .filter((o) => (o.status || '').toUpperCase() === 'COMPLETED')
          .reduce((sum, o) => sum + Number(o.summary?.total || o.total || 0), 0);

        revenueSeries.push(Math.round((rev / 1000000) * 100) / 100);
        completedRevenueSeries.push(Math.round((compRev / 1000000) * 100) / 100);
        orderSeries.push(bucket.length);
      }
    } else {
      const segments = 7;
      const stepMs = (eDate.getTime() - sDate.getTime()) / segments;
      for (let i = 0; i < segments; i++) {
        const bStart = new Date(sDate.getTime() + i * stepMs);
        const bEnd = new Date(sDate.getTime() + (i + 1) * stepMs);
        const dayStr = `${bStart.getDate().toString().padStart(2, '0')}/${(bStart.getMonth() + 1).toString().padStart(2, '0')}`;
        labels.push(dayStr);

        const bucket = filteredOrders.filter((o) => {
          const od = parseOrderDate(o);
          return od && od >= bStart && od <= bEnd;
        });

        const rev = bucket.reduce((sum, o) => sum + Number(o.summary?.total || o.total || 0), 0);
        const compRev = bucket
          .filter((o) => (o.status || '').toUpperCase() === 'COMPLETED')
          .reduce((sum, o) => sum + Number(o.summary?.total || o.total || 0), 0);

        revenueSeries.push(Math.round((rev / 1000000) * 100) / 100);
        completedRevenueSeries.push(Math.round((compRev / 1000000) * 100) / 100);
        orderSeries.push(bucket.length);
      }
    }
  } else if (period === 'DAILY') {
    const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      labels.push(dayNames[d.getDay()]);

      const bucket = safeOrders.filter((o) => {
        const od = parseOrderDate(o);
        return (
          od &&
          od.getDate() === d.getDate() &&
          od.getMonth() === d.getMonth() &&
          od.getFullYear() === d.getFullYear()
        );
      });

      const rev = bucket.reduce((sum, o) => sum + Number(o.summary?.total || o.total || 0), 0);
      const compRev = bucket
        .filter((o) => (o.status || '').toUpperCase() === 'COMPLETED')
        .reduce((sum, o) => sum + Number(o.summary?.total || o.total || 0), 0);

      revenueSeries.push(Math.round((rev / 1000000) * 100) / 100);
      completedRevenueSeries.push(Math.round((compRev / 1000000) * 100) / 100);
      orderSeries.push(bucket.length);
    }
  } else if (period === 'WEEKLY') {
    for (let w = 1; w <= 4; w++) {
      labels.push(`Tuần ${w}`);

      const bucket = safeOrders.filter((o) => {
        const od = parseOrderDate(o);
        if (!od) return false;
        if (od.getFullYear() !== now.getFullYear() || od.getMonth() !== now.getMonth()) return false;
        const orderWeek = Math.min(4, Math.floor((od.getDate() - 1) / 7) + 1);
        return orderWeek === w;
      });

      const rev = bucket.reduce((sum, o) => sum + Number(o.summary?.total || o.total || 0), 0);
      const compRev = bucket
        .filter((o) => (o.status || '').toUpperCase() === 'COMPLETED')
        .reduce((sum, o) => sum + Number(o.summary?.total || o.total || 0), 0);

      revenueSeries.push(Math.round((rev / 1000000) * 100) / 100);
      completedRevenueSeries.push(Math.round((compRev / 1000000) * 100) / 100);
      orderSeries.push(bucket.length);
    }
  } else if (period === 'YEARLY') {
    const curYear = now.getFullYear();
    for (let y = curYear - 3; y <= curYear; y++) {
      labels.push(String(y));

      const bucket = safeOrders.filter((o) => {
        const od = parseOrderDate(o);
        return od && od.getFullYear() === y;
      });

      const rev = bucket.reduce((sum, o) => sum + Number(o.summary?.total || o.total || 0), 0);
      const compRev = bucket
        .filter((o) => (o.status || '').toUpperCase() === 'COMPLETED')
        .reduce((sum, o) => sum + Number(o.summary?.total || o.total || 0), 0);

      revenueSeries.push(Math.round((rev / 1000000) * 100) / 100);
      completedRevenueSeries.push(Math.round((compRev / 1000000) * 100) / 100);
      orderSeries.push(bucket.length);
    }
  } else {
    // MONTHLY default (6 months)
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      labels.push(`T${d.getMonth() + 1}/${String(d.getFullYear()).slice(-2)}`);

      const bucket = safeOrders.filter((o) => {
        const od = parseOrderDate(o);
        return od && od.getFullYear() === d.getFullYear() && od.getMonth() === d.getMonth();
      });

      const rev = bucket.reduce((sum, o) => sum + Number(o.summary?.total || o.total || 0), 0);
      const compRev = bucket
        .filter((o) => (o.status || '').toUpperCase() === 'COMPLETED')
        .reduce((sum, o) => sum + Number(o.summary?.total || o.total || 0), 0);

      revenueSeries.push(Math.round((rev / 1000000) * 100) / 100);
      completedRevenueSeries.push(Math.round((compRev / 1000000) * 100) / 100);
      orderSeries.push(bucket.length);
    }
  }

  const completedOrders = filteredOrders.filter((o) => (o.status || '').toUpperCase() === 'COMPLETED');
  const currentEarning = completedOrders.reduce((sum, o) => sum + Number(o.summary?.total || o.total || 0), 0);
  const currentSales = filteredOrders.length;
  const voucherDiscount = filteredOrders.reduce((sum, o) => sum + Number(o.summary?.discount || o.discount || 0), 0);
  const netRevenue = Math.max(0, currentEarning - voucherDiscount);
  const avgOrderValue = currentSales > 0 ? Math.round(currentEarning / currentSales) : 0;
  const successRate = currentSales > 0 ? Math.round((completedOrders.length / currentSales) * 1000) / 10 : 100.0;

  const categoryQty = new Map();
  const categoryRev = new Map();

  filteredOrders.forEach((o) => {
    const items = o.items || [];
    items.forEach((it) => {
      const p = it.productId && productMap.has(it.productId) ? productMap.get(it.productId) : null;
      const cat = getProductCategoryLabel(p, it.productName || it.title || '');

      const q = Number(it.quantity || 1);
      const price = Number(it.price || 0);
      categoryQty.set(cat, (categoryQty.get(cat) || 0) + q);
      categoryRev.set(cat, (categoryRev.get(cat) || 0) + q * price);
    });
  });

  const totalQty = Array.from(categoryQty.values()).reduce((sum, v) => sum + v, 0);

  const categoryBreakdown = [];
  if (totalQty > 0) {
    categoryQty.forEach((qty, name) => {
      const pct = Math.round((qty / totalQty) * 1000) / 10;
      categoryBreakdown.push({
        name,
        percent: pct,
        quantity: qty,
        revenue: categoryRev.get(name) || 0,
      });
    });

    // Sắp xếp giảm dần theo tỷ trọng và số lượng bán
    categoryBreakdown.sort((a, b) => b.quantity - a.quantity || b.percent - a.percent);

    categoryBreakdown.forEach((item, idx) => {
      const palette = CATEGORY_PALETTES[idx % CATEGORY_PALETTES.length];
      item.color = palette.color;
      item.gradient = palette.gradient;
      item.barBg = palette.barBg;
      item.dotClass = palette.dotClass;
      item.lightBg = palette.lightBg;
      item.textColor = palette.textColor;
    });
  }
  // Nếu không có sản phẩm nào bán ra, giữ categoryBreakdown rỗng, không tạo số liệu giả

  return {
    labels,
    revenueSeries,
    orderSeries,
    completedRevenueSeries,
    currentEarning,
    currentSales,
    prevSummary: `Đồng bộ thời gian thực (${completedOrders.length} đơn hoàn tất)`,
    categoryBreakdown,
    netRevenue,
    voucherDiscount,
    avgOrderValue,
    successRate,
  };
}

export default function AnalyticsTab({ onNavigateTab }) {
  const [activePeriod, setActivePeriod] = useState('MONTHLY');
  const [chartType, setChartType] = useState('area'); // 'area' | 'bar' | 'line'
  const [categoryViewMode, setCategoryViewMode] = useState('column'); // 'column' | 'bar'
  const [hoveredCatIndex, setHoveredCatIndex] = useState(null);
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [isCustomDateActive, setIsCustomDateActive] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [serverAnalytics, setServerAnalytics] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;
  const [loading, setLoading] = useState(true);

  const [rawStats, setRawStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);

  const loadRealData = useCallback(async (customFilter = null) => {
    setLoading(true);
    const authHeaders = getAdminAuthHeaders();
    if (!authHeaders) {
      handleAdminSessionExpired();
      return;
    }

    const headers = {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      Pragma: 'no-cache',
      ...authHeaders,
    };

    const isCustom = customFilter !== null ? customFilter.isCustom : isCustomDateActive;
    const startD = customFilter !== null ? customFilter.startDate : customStartDate;
    const endD = customFilter !== null ? customFilter.endDate : customEndDate;
    const p = customFilter !== null ? customFilter.period : activePeriod;

    let analyticsUrl = `/admin/analytics/revenue?period=${encodeURIComponent(p)}&_t=${Date.now()}`;
    if (isCustom && startD && endD) {
      analyticsUrl = `/admin/analytics/revenue?period=CUSTOM&startDate=${encodeURIComponent(startD)}&endDate=${encodeURIComponent(endD)}&_t=${Date.now()}`;
    }

    try {
      const [statsRes, ordersRes, reviewsRes, productsRes, customersRes, analyticsRes] = await Promise.allSettled(
        [
          apiClient.get(`/admin/stats?_t=${Date.now()}`, { headers }),
          apiClient.get(`/admin/orders?_t=${Date.now()}`, { headers }),
          apiClient.get(`/admin/reviews?_t=${Date.now()}`, { headers }),
          apiClient.get(`/products?size=100&_t=${Date.now()}`),
          apiClient.get(`/admin/customers?_t=${Date.now()}`, { headers }),
          apiClient.get(analyticsUrl, { headers }),
        ]
      );

      if (statsRes.status === 'fulfilled' && statsRes.value?.data) {
        setRawStats(statsRes.value.data.data || statsRes.value.data);
      }

      let backendOrders = [];
      if (ordersRes.status === 'fulfilled' && ordersRes.value?.data) {
        backendOrders = ordersRes.value.data.data || ordersRes.value.data || [];
      }

      setOrders(Array.isArray(backendOrders) ? backendOrders : []);

      if (reviewsRes.status === 'fulfilled' && reviewsRes.value?.data) {
        setReviews(reviewsRes.value.data.data || reviewsRes.value.data || []);
      }

      let loadedProducts = [];
      if (productsRes.status === 'fulfilled' && productsRes.value?.data) {
        const pData = productsRes.value.data.data || productsRes.value.data;
        loadedProducts = Array.isArray(pData) ? pData : pData?.content || [];
        setProducts(loadedProducts);
      }

      if (customersRes.status === 'fulfilled' && customersRes.value?.data) {
        setCustomers(customersRes.value.data.data || customersRes.value.data || []);
      }

      if (analyticsRes.status === 'fulfilled' && analyticsRes.value?.data) {
        const aData = analyticsRes.value.data.data || analyticsRes.value.data;
        if (aData && Array.isArray(aData.labels) && aData.labels.length > 0) {
          setServerAnalytics(aData);
        }
      }
    } catch (err) {
      console.error('[analyticsTab] Lỗi nạp dữ liệu:', err);
    } finally {
      setLoading(false);
    }
  }, [activePeriod, isCustomDateActive, customStartDate, customEndDate]);

  useEffect(() => {
    loadRealData();
  }, [loadRealData]);

  const handlePeriodChange = (period) => {
    setActivePeriod(period);
    setIsCustomDateActive(false);
    setHoveredIndex(null);
    loadRealData({ isCustom: false, period, startDate: '', endDate: '' });
  };

  const handleApplyCustomDate = (e) => {
    e?.preventDefault();
    if (!customStartDate || !customEndDate) {
      showToast('Vui lòng chọn đầy đủ cả Ngày Bắt Đầu và Ngày Kết Thúc!', 'warning');
      return;
    }
    if (new Date(customStartDate) > new Date(customEndDate)) {
      showToast('Ngày bắt đầu không được lớn hơn ngày kết thúc!', 'warning');
      return;
    }
    setIsCustomDateActive(true);
    setHoveredIndex(null);
    showToast(`Đang lọc số liệu từ ${customStartDate} đến ${customEndDate}...`, 'info');
    loadRealData({ isCustom: true, period: 'CUSTOM', startDate: customStartDate, endDate: customEndDate });
  };

  const handleResetCustomDate = () => {
    setCustomStartDate('');
    setCustomEndDate('');
    setIsCustomDateActive(false);
    setHoveredIndex(null);
    showToast('Đã đặt lại về chu kỳ định sẵn', 'info');
    loadRealData({ isCustom: false, period: activePeriod, startDate: '', endDate: '' });
  };

  const handleRefresh = async () => {
    showToast('Đang làm mới dữ liệu thống kê...', 'info');
    await loadRealData();
    showToast('Đã đồng bộ số liệu mới nhất thành công!', 'success');
  };

  // Tính toán kết hợp dữ liệu máy chủ hoặc fallback CSDL SQLite trực tiếp
  const fallbackAnalytics = calculateSQLiteAnalytics(
    orders,
    products,
    activePeriod,
    isCustomDateActive,
    customStartDate,
    customEndDate
  );

  const currentAnalytics = (serverAnalytics && serverAnalytics.labels && serverAnalytics.labels.length > 0)
    ? serverAnalytics
    : fallbackAnalytics;

  const totalOrdersCount = orders.length > 0 ? orders.length : rawStats?.totalOrders || 0;
  const completedOrders = orders.filter((o) => (o.status || '').toUpperCase() === 'COMPLETED');
  const totalRevenue = currentAnalytics.currentEarning > 0
    ? currentAnalytics.currentEarning
    : completedOrders.reduce((sum, o) => sum + Number(o.summary?.total || o.total || 0), 0);

  const totalCustomers = customers.length > 0 ? customers.length : (rawStats?.totalCustomers || 0);
  const totalProducts = products.length > 0 ? products.length : (rawStats?.totalProducts || 0);

  const totalVoucherDiscount = currentAnalytics.voucherDiscount;
  const netRevenue = currentAnalytics.netRevenue;
  const avgOrderValue = currentAnalytics.avgOrderValue;
  const successRate = currentAnalytics.successRate;

  // SVG metrics
  const svgWidth = 620;
  const svgHeight = 230;
  const paddingX = 40;
  const paddingY = 30;
  const graphWidth = svgWidth - paddingX * 2;
  const graphHeight = svgHeight - paddingY * 2;
  const baselineY = svgHeight - paddingY + 12;

  const revSeries = currentAnalytics.revenueSeries || [];
  const ordSeries = currentAnalytics.orderSeries || [];
  const labels = currentAnalytics.labels || [];

  const maxVal1 = Math.max(...revSeries, 1);
  const range1 = maxVal1 || 1;

  const points1 = revSeries.map((val, idx) => {
    const x = paddingX + (idx / Math.max(1, revSeries.length - 1)) * graphWidth;
    const y = baselineY - (val / range1) * graphHeight;
    return { x, y, val, label: labels[idx] || '' };
  });

  const maxVal2 = Math.max(...ordSeries, 1);
  const range2 = maxVal2 || 1;

  const points2 = ordSeries.map((val, idx) => {
    const x = paddingX + (idx / Math.max(1, ordSeries.length - 1)) * graphWidth;
    const y = baselineY - (val / range2) * graphHeight;
    return { x, y, val, label: labels[idx] || '' };
  });

  const spline1 = createSplinePath(points1);
  const area1 = createAreaPath(points1, baselineY);
  const spline2 = createSplinePath(points2);
  const area2 = createAreaPath(points2, baselineY);

  const linePath1 = createLinePath(points1);
  const linePath2 = createLinePath(points2);

  // Dữ liệu cơ cấu bán hàng theo danh mục sản phẩm (Column / Bar Chart)
  const categoryData = useMemo(() => {
    const rawList = (currentAnalytics.categoryBreakdown && currentAnalytics.categoryBreakdown.length > 0)
      ? currentAnalytics.categoryBreakdown
      : (fallbackAnalytics.categoryBreakdown || []);

    if (!rawList || rawList.length === 0) return [];

    // Nhóm và chuẩn hoá tên danh mục sản phẩm (không phân biệt nam/nữ)
    const aggMap = new Map();
    rawList.forEach((item) => {
      const name = normalizeCategoryName(item.name);
      const prev = aggMap.get(name) || { quantity: 0, revenue: 0 };
      aggMap.set(name, {
        name,
        quantity: prev.quantity + Number(item.quantity || 0),
        revenue: prev.revenue + Number(item.revenue || 0),
      });
    });

    const totalQty = Array.from(aggMap.values()).reduce((sum, v) => sum + v.quantity, 0);

    const list = Array.from(aggMap.values()).map((item) => ({
      ...item,
      percent: totalQty > 0 ? Math.round((item.quantity / totalQty) * 1000) / 10 : 0,
    }));

    // Sắp xếp giảm dần theo số lượng / tỷ trọng bán
    list.sort((a, b) => b.quantity - a.quantity || b.percent - a.percent);

    // Gán bảng màu và hiệu ứng gradient cao cấp
    return list.map((item, idx) => {
      const palette = CATEGORY_PALETTES[idx % CATEGORY_PALETTES.length];
      return {
        ...item,
        color: item.color || palette.color,
        gradient: palette.gradient,
        barBg: palette.barBg,
        dotClass: palette.dotClass,
        lightBg: palette.lightBg,
        textColor: palette.textColor,
      };
    });
  }, [currentAnalytics.categoryBreakdown, fallbackAnalytics.categoryBreakdown]);

  // Orders Table mapping
  const normalizedOrders =
    orders.length > 0
      ? orders.map((o) => {
          const rawStatus = (o.status || 'PENDING').toUpperCase();
          let statusKey = 'PENDING';
          let statusLabel = 'Chờ Duyệt';
          let badgeStyle = 'bg-sky-500/10 text-sky-600 border border-sky-300/40';

          if (rawStatus === 'COMPLETED' || rawStatus === 'DELIVERED') {
            statusKey = 'COMPLETED';
            statusLabel = 'Hoàn Tất';
            badgeStyle = 'bg-pink-500/15 text-pink-600 border border-pink-300/60 shadow-2xs';
          } else if (rawStatus === 'CONFIRMED' || rawStatus === 'PROCESSING') {
            statusKey = 'CONFIRMED';
            statusLabel = 'Đã Xác Nhận';
            badgeStyle = 'bg-purple-500/15 text-purple-600 border border-purple-300/60 shadow-2xs';
          } else if (rawStatus === 'SHIPPING') {
            statusKey = 'SHIPPING';
            statusLabel = 'Đang Giao';
            badgeStyle = 'bg-amber-500/15 text-amber-700 border border-amber-300/60 shadow-2xs';
          } else if (rawStatus === 'CANCELLED') {
            statusKey = 'CANCELLED';
            statusLabel = 'Đã Hủy';
            badgeStyle = 'bg-rose-500/10 text-rose-600 border border-rose-300/40';
          }

          return {
            id: o.id || 'H2T-000000',
            customerName: o.customer?.fullName || o.customerName || 'Khách Hàng H2T',
            from: o.customer?.province || o.province || o.customer?.phone || 'Hà Nội',
            total: Number(o.summary?.total || o.total || 0),
            statusKey,
            statusLabel,
            badgeStyle,
            createdAt: o.createdAt || Date.now(),
          };
        })
      : [];

  const q = searchQuery.toLowerCase().trim();
  const filteredOrders = normalizedOrders.filter((o) => {
    if (!q) return true;
    return (
      o.id.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.from.toLowerCase().includes(q)
    );
  });

  const totalEntries = filteredOrders.length;
  const totalPages = Math.ceil(totalEntries / pageSize) || 1;
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pageOrders = filteredOrders.slice(startIndex, startIndex + pageSize);

  // Hoạt động gần đây sinh hoàn toàn từ CSDL SQLite thực tế
  const recentActivities = [];

  if (normalizedOrders.length > 0) {
    const latestOrder = normalizedOrders[0];
    recentActivities.push({
      time: 'Mới nhất',
      iconBg: 'bg-pink-500',
      iconSvg: (
        <svg
          className="w-3.5 h-3.5 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
          />
        </svg>
      ),
      title: 'Đơn hàng mới tạo',
      desc: `${latestOrder.customerName} vừa đặt đơn #${latestOrder.id} (${formatVND(latestOrder.total)})`,
    });

    if (normalizedOrders.length > 1) {
      const secondOrder = normalizedOrders[1];
      recentActivities.push({
        time: 'Gần đây',
        iconBg: 'bg-purple-600',
        iconSvg: (
          <svg
            className="w-3.5 h-3.5 text-white"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        ),
        title: `Đơn #${secondOrder.id} - ${secondOrder.statusLabel}`,
        desc: `Khách hàng ${secondOrder.customerName} (${secondOrder.from}) - ${formatVND(secondOrder.total)}`,
      });
    }
  }

  if (reviews.length > 0) {
    const latestRev = reviews[0];
    recentActivities.push({
      time: 'Đánh giá',
      iconBg: 'bg-sky-500',
      iconSvg: (
        <svg
          className="w-3.5 h-3.5 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
          />
        </svg>
      ),
      title: 'Đánh giá thực tế',
      desc: latestRev.comment
        ? `"${latestRev.customerName || 'Khách hàng'}: ${latestRev.comment.substring(0, 48)}..."`
        : `Đánh giá từ ${latestRev.customerName || 'Khách hàng'}`,
    });
  }

  if (totalProducts > 0) {
    recentActivities.push({
      time: 'Kho hàng',
      iconBg: 'bg-amber-500',
      iconSvg: (
        <svg
          className="w-3.5 h-3.5 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
          />
        </svg>
      ),
      title: 'Kho sản phẩm thời gian thực',
      desc: `Kho LifeWear hiện có ${totalProducts} sản phẩm sẵn sàng phục vụ`,
    });
  }

  if (customers.length > 0) {
    const latestCust = customers[0];
    const cName = latestCust.fullName || latestCust.name || latestCust.phone || 'Khách hàng';
    recentActivities.push({
      time: 'Khách hàng',
      iconBg: 'bg-emerald-500',
      iconSvg: (
        <svg
          className="w-3.5 h-3.5 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
          />
        </svg>
      ),
      title: 'Thành viên hệ thống',
      desc: `Khách hàng ${cName} (${customers.length} tài khoản trong hệ thống)`,
    });
  }

  return (
    <div className="space-y-6 w-full max-w-7xl mx-auto pb-12 font-sans animate-fadeIn">
      {/* HEADER TOOLBAR */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-stone-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <h2 className="text-lg font-bold text-stone-900 tracking-tight">
              Báo Cáo Doanh Thu & Phân Tích Bán Lẻ
            </h2>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Hệ Thống Trực Tuyến
            </span>
          </div>
          <p className="text-xs text-stone-500 font-normal">
            Hệ Thống Bán Lẻ LifeWear 2026 • Dữ liệu đơn hàng & doanh thu đồng bộ trực tiếp thời gian thực
          </p>
        </div>

        {/* BỘ LỌC NGÀY THÁNG NĂM TÙY CHỌN */}
        <form
          onSubmit={handleApplyCustomDate}
          className="flex flex-wrap items-center gap-2 bg-stone-50 p-2 rounded-2xl border border-stone-200/80 text-xs"
        >
          <span className="font-semibold text-stone-700 text-xs flex items-center gap-1.5 pl-1">
            <svg className="w-3.5 h-3.5 text-pink-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Khoảng ngày:</span>
          </span>
          <div className="flex items-center gap-1">
            <span className="text-stone-400 text-[11px]">Từ:</span>
            <input
              type="date"
              id="custom-start-date"
              value={customStartDate}
              onChange={(e) => setCustomStartDate(e.target.value)}
              className="px-2.5 py-1 bg-white border border-stone-200 rounded-xl text-stone-800 text-xs font-semibold focus:outline-none focus:border-pink-500 shadow-2xs"
            />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-stone-400 text-[11px]">Đến:</span>
            <input
              type="date"
              id="custom-end-date"
              value={customEndDate}
              onChange={(e) => setCustomEndDate(e.target.value)}
              className="px-2.5 py-1 bg-white border border-stone-200 rounded-xl text-stone-800 text-xs font-semibold focus:outline-none focus:border-pink-500 shadow-2xs"
            />
          </div>
          <button
            type="submit"
            id="btn-apply-custom-date"
            className="px-3.5 py-1.5 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white rounded-xl text-xs font-bold shadow-2xs transition cursor-pointer active:scale-95 flex items-center gap-1.5"
            title="Lọc doanh thu theo khoảng ngày đã chọn"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <span>Lọc Ngày</span>
          </button>
          {isCustomDateActive && (
            <button
              type="button"
              id="btn-reset-custom-date"
              onClick={handleResetCustomDate}
              className="px-3 py-1.5 bg-stone-200 hover:bg-stone-300 text-stone-700 rounded-xl text-xs font-semibold transition cursor-pointer"
              title="Hủy lọc ngày tùy chỉnh, quay lại chu kỳ định sẵn"
            >
              ✕ Đặt lại
            </button>
          )}
          <button
            type="button"
            id="btn-refresh-analytics"
            onClick={handleRefresh}
            className="px-3 py-1.5 rounded-xl bg-white hover:bg-stone-100 text-stone-700 text-xs font-semibold flex items-center gap-1.5 border border-stone-200 transition cursor-pointer active:scale-95 shadow-2xs ml-auto sm:ml-0"
            title="Làm mới dữ liệu hệ thống"
          >
            <svg className="w-3.5 h-3.5 text-stone-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
            <span>Làm Mới</span>
          </button>
        </form>
      </div>

      {/* HÀNG 1: BIỂU ĐỒ DOANH THU & CƠ CẤU BÁN HÀNG */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Biểu đồ chính (8 cols) với Chuyển Đổi Dạng Biểu Đồ */}
        <div className="lg:col-span-8 bg-white p-6 sm:p-7 rounded-3xl border border-stone-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-stone-400 block tracking-wide">
                  Dashboard
                </span>
                {isCustomDateActive && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-pink-50 text-pink-600 border border-pink-200">
                    Khoảng: {customStartDate} → {customEndDate}
                  </span>
                )}
              </div>
              <h3 className="text-base font-bold text-stone-800">
                {isCustomDateActive ? 'Báo Cáo Doanh Thu Theo Ngày Chọn' : `Báo Cáo Doanh Thu (${activePeriod})`}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              {/* Nút Chuyển Đổi Dạng Biểu Đồ */}
              <div
                className="flex items-center gap-1 bg-stone-100 p-1 rounded-2xl border border-stone-200/70"
                id="chart-type-selector"
              >
                <button
                  type="button"
                  id="chart-type-area"
                  onClick={() => setChartType('area')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                    chartType === 'area'
                      ? 'bg-white text-pink-600 shadow-2xs border border-pink-200'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                  title="Biểu đồ Sóng Miền (Area Chart)"
                >
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zm6-4a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zm6-3a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                  </svg>
                  <span>Sóng Miền</span>
                </button>
                <button
                  type="button"
                  id="chart-type-bar"
                  onClick={() => setChartType('bar')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                    chartType === 'bar'
                      ? 'bg-white text-pink-600 shadow-2xs border border-pink-200'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                  title="Biểu đồ Cột Đôi (Dual Column Bar Chart)"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <span>Cột Đôi</span>
                </button>
                <button
                  type="button"
                  id="chart-type-line"
                  onClick={() => setChartType('line')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                    chartType === 'line'
                      ? 'bg-white text-pink-600 shadow-2xs border border-pink-200'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                  title="Biểu đồ Đường Tọa Độ (Coordinate Line Chart)"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                  <span>Đường Kẻ</span>
                </button>
              </div>

              {/* Chu kỳ định sẵn */}
              <div
                className="flex items-center gap-1 bg-stone-50 p-1 rounded-xl border border-stone-200/60"
                id="analytics-timeframe-tabs"
              >
                {['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'].map((period) => (
                  <button
                    key={period}
                    type="button"
                    onClick={() => handlePeriodChange(period)}
                    className={`timeframe-tab-btn px-3 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                      !isCustomDateActive && activePeriod === period
                        ? 'bg-white text-pink-600 shadow-2xs border-b-2 border-pink-500'
                        : 'text-stone-500 hover:text-stone-800'
                    }`}
                  >
                    {period}
                  </button>
                ))}
              </div>

              {/* Chú thích chuỗi số liệu */}
              <div className="flex items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-stone-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span> Doanh Thu
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-stone-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Đơn Hàng
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center my-2">
            <div className="md:col-span-4 space-y-4">
              <div>
                <div className="text-2xl sm:text-3xl font-black text-stone-900 font-mono tracking-tight">
                  {formatVND(currentAnalytics.currentEarning)}
                </div>
                <span className="text-[11px] font-medium text-stone-400 block mt-0.5">
                  {isCustomDateActive ? 'Doanh Thu Khoảng Ngày Chọn' : 'Doanh Thu Chu Kỳ Hiện Tại'}
                </span>
              </div>

              <div>
                <div className="text-2xl sm:text-3xl font-black text-stone-900 font-mono">
                  {currentAnalytics.currentSales} <span className="text-sm font-semibold text-stone-500">đơn</span>
                </div>
                <span className="text-[11px] font-medium text-stone-400 block mt-0.5">
                  Tổng Đơn Hàng Trong Chu Kỳ
                </span>
              </div>

              <button
                type="button"
                onClick={() => showToast(`Tổng kết chu kỳ: ${currentAnalytics.prevSummary}`, 'success')}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer active:scale-95"
              >
                Chi Tiết Tổng Kết
              </button>
            </div>

            <div className="md:col-span-8 relative w-full h-[230px] flex items-center justify-center">
              {/* Tooltip nổi khi rê chuột qua điểm dữ liệu */}
              {hoveredIndex !== null && labels[hoveredIndex] && (
                <div className="absolute top-2 right-4 bg-stone-900/90 backdrop-blur-md text-white px-3 py-1.5 rounded-xl text-[11px] shadow-lg flex items-center gap-3 animate-fadeIn pointer-events-none z-20 border border-stone-700/50">
                  <span className="font-bold text-pink-400">{labels[hoveredIndex]}</span>
                  <span className="text-stone-300">
                    Doanh thu: <strong className="text-white">{formatVND(revSeries[hoveredIndex] * 1000000)}</strong>
                  </span>
                  <span className="text-stone-300">
                    Đơn hàng: <strong className="text-amber-400">{ordSeries[hoveredIndex]} đơn</strong>
                  </span>
                </div>
              )}

              <svg
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="w-full h-full overflow-visible"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="glow-grad-1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.45" />
                    <stop offset="60%" stopColor="#EC4899" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#EC4899" stopOpacity="0.0" />
                  </linearGradient>

                  <linearGradient id="glow-grad-2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.35" />
                    <stop offset="60%" stopColor="#EF4444" stopOpacity="0.12" />
                    <stop offset="100%" stopColor="#EF4444" stopOpacity="0.0" />
                  </linearGradient>

                  <linearGradient id="bar-grad-revenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#A855F7" />
                    <stop offset="100%" stopColor="#EC4899" />
                  </linearGradient>

                  <linearGradient id="bar-grad-orders" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F59E0B" />
                    <stop offset="100%" stopColor="#EF4444" />
                  </linearGradient>

                  <filter id="spline-shadow" x="-10%" y="-10%" width="120%" height="120%">
                    <feDropShadow
                      dx="0"
                      dy="4"
                      stdDeviation="3"
                      floodColor="#8B5CF6"
                      floodOpacity="0.25"
                    />
                  </filter>
                </defs>

                {/* Đường lưới tọa độ y-axis */}
                {[0, 0.33, 0.66, 1].map((ratio, gIdx) => {
                  const gy = baselineY - ratio * graphHeight;
                  return (
                    <line
                      key={gIdx}
                      x1={paddingX}
                      y1={gy}
                      x2={svgWidth - paddingX}
                      y2={gy}
                      stroke="#F3F4F6"
                      strokeWidth={ratio === 0 ? '1.5' : '1'}
                      strokeDasharray={ratio === 0 ? 'none' : '3 3'}
                    />
                  );
                })}

                {/* DẠNG 1: BIỂU ĐỒ SÓNG MIỀN (AREA) */}
                {chartType === 'area' && (
                  <>
                    <path d={area2} fill="url(#glow-grad-2)" />
                    <path
                      d={spline2}
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />

                    <path d={area1} fill="url(#glow-grad-1)" />
                    <path
                      d={spline1}
                      fill="none"
                      stroke="#8B5CF6"
                      strokeWidth="3"
                      strokeLinecap="round"
                      filter="url(#spline-shadow)"
                    />

                    {points1.map((p, idx) => (
                      <g
                        key={`area-p1-${idx}`}
                        className="cursor-pointer group"
                        onMouseEnter={() => setHoveredIndex(idx)}
                        onMouseLeave={() => setHoveredIndex(null)}
                      >
                        <circle
                          cx={p.x.toFixed(1)}
                          cy={p.y.toFixed(1)}
                          r={hoveredIndex === idx ? '6.5' : '4.5'}
                          fill="#8B5CF6"
                          stroke="#FFFFFF"
                          strokeWidth="2.5"
                          className="transition-all duration-150"
                        />
                        <title>{`${p.label} • Doanh thu: ${formatVND(p.val * 1000000)} | Đơn hàng: ${ordSeries[idx] || 0} đơn`}</title>
                      </g>
                    ))}

                    {points2.map((p, idx) => (
                      <g
                        key={`area-p2-${idx}`}
                        className="cursor-pointer group"
                        onMouseEnter={() => setHoveredIndex(idx)}
                        onMouseLeave={() => setHoveredIndex(null)}
                      >
                        <circle
                          cx={p.x.toFixed(1)}
                          cy={p.y.toFixed(1)}
                          r={hoveredIndex === idx ? '5.5' : '3.5'}
                          fill="#F59E0B"
                          stroke="#FFFFFF"
                          strokeWidth="2"
                          className="transition-all duration-150"
                        />
                        <title>{`${p.label} • ${p.val} đơn hàng`}</title>
                      </g>
                    ))}
                  </>
                )}

                {/* DẠNG 2: BIỂU ĐỒ CỘT ĐÔI (DUAL COLUMN BAR) */}
                {chartType === 'bar' && (
                  <>
                    {labels.map((lbl, idx) => {
                      const slotW = graphWidth / Math.max(1, labels.length);
                      const cx = paddingX + (idx + 0.5) * slotW;
                      const bW = Math.min(18, Math.max(7, (slotW - 12) / 2));

                      const h1 = Math.max(3, (revSeries[idx] / range1) * graphHeight);
                      const y1 = baselineY - h1;
                      const x1 = cx - bW - 1.5;

                      const h2 = Math.max(3, (ordSeries[idx] / range2) * graphHeight);
                      const y2 = baselineY - h2;
                      const x2 = cx + 1.5;

                      const isHovered = hoveredIndex === idx;

                      return (
                        <g
                          key={`bar-group-${idx}`}
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredIndex(idx)}
                          onMouseLeave={() => setHoveredIndex(null)}
                        >
                          {isHovered && (
                            <rect
                              x={cx - slotW / 2 + 2}
                              y={paddingY}
                              width={slotW - 4}
                              height={graphHeight}
                              fill="#F3F4F6"
                              opacity="0.4"
                              rx="8"
                            />
                          )}
                          <rect
                            x={x1}
                            y={y1}
                            width={bW}
                            height={h1}
                            rx="3"
                            fill="url(#bar-grad-revenue)"
                            className="transition-all duration-200"
                            opacity={isHovered ? 1 : 0.9}
                          />
                          <rect
                            x={x2}
                            y={y2}
                            width={bW}
                            height={h2}
                            rx="3"
                            fill="url(#bar-grad-orders)"
                            className="transition-all duration-200"
                            opacity={isHovered ? 1 : 0.9}
                          />
                          <title>{`${lbl} • Doanh thu: ${formatVND(revSeries[idx] * 1000000)} | Đơn hàng: ${ordSeries[idx]} đơn`}</title>
                        </g>
                      );
                    })}
                  </>
                )}

                {/* DẠNG 3: BIỂU ĐỒ ĐƯỜNG KẺ TỌA ĐỘ (LINE) */}
                {chartType === 'line' && (
                  <>
                    <path
                      d={linePath2}
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d={linePath1}
                      fill="none"
                      stroke="#8B5CF6"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      filter="url(#spline-shadow)"
                    />

                    {points1.map((p, idx) => (
                      <g
                        key={`line-p1-${idx}`}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredIndex(idx)}
                        onMouseLeave={() => setHoveredIndex(null)}
                      >
                        <circle
                          cx={p.x.toFixed(1)}
                          cy={p.y.toFixed(1)}
                          r={hoveredIndex === idx ? '7' : '5'}
                          fill="#8B5CF6"
                          stroke="#FFFFFF"
                          strokeWidth="3"
                          className="transition-all duration-150"
                        />
                        <title>{`${p.label} • Doanh thu: ${formatVND(p.val * 1000000)}`}</title>
                      </g>
                    ))}

                    {points2.map((p, idx) => (
                      <g
                        key={`line-p2-${idx}`}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredIndex(idx)}
                        onMouseLeave={() => setHoveredIndex(null)}
                      >
                        <circle
                          cx={p.x.toFixed(1)}
                          cy={p.y.toFixed(1)}
                          r={hoveredIndex === idx ? '6' : '4'}
                          fill="#F59E0B"
                          stroke="#FFFFFF"
                          strokeWidth="2.5"
                          className="transition-all duration-150"
                        />
                        <title>{`${p.label} • ${p.val} đơn hàng`}</title>
                      </g>
                    ))}
                  </>
                )}

                {/* Nhãn trục X */}
                {labels.map((lbl, idx) => {
                  let lx;
                  if (chartType === 'bar') {
                    const slotW = graphWidth / Math.max(1, labels.length);
                    lx = paddingX + (idx + 0.5) * slotW;
                  } else {
                    lx = paddingX + (idx / Math.max(1, labels.length - 1)) * graphWidth;
                  }
                  return (
                    <text
                      key={`lbl-${idx}`}
                      x={lx.toFixed(1)}
                      y={svgHeight - 2}
                      fontSize="11"
                      fontWeight="600"
                      fill={hoveredIndex === idx ? '#EC4899' : '#9CA3AF'}
                      textAnchor="middle"
                      fontFamily="sans-serif"
                    >
                      {lbl}
                    </text>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-stone-100 mt-4">
            <div className="flex items-center gap-2.5 p-2 rounded-2xl hover:bg-stone-50/80 transition">
              <div className="w-8 h-8 rounded-full bg-pink-500/10 text-pink-600 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
                  <path
                    fillRule="evenodd"
                    d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div>
                <span className="text-[10px] text-stone-400 font-medium block">
                  Doanh Thu Thuần
                </span>
                <span className="text-xs font-bold text-stone-800 font-mono">
                  {formatVND(netRevenue)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 p-2 rounded-2xl hover:bg-stone-50/80 transition">
              <div className="w-8 h-8 rounded-full bg-purple-500/10 text-purple-600 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div>
                <span className="text-[10px] text-stone-400 font-medium block">
                  Chiết Khấu Voucher
                </span>
                <span className="text-xs font-bold text-stone-800 font-mono">
                  {formatVND(totalVoucherDiscount)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 p-2 rounded-2xl hover:bg-stone-50/80 transition">
              <div className="w-8 h-8 rounded-full bg-cyan-500/10 text-cyan-600 flex items-center justify-center shrink-0">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                  />
                </svg>
              </div>
              <div>
                <span className="text-[10px] text-stone-400 font-medium block">Giá Trị TB/Đơn</span>
                <span className="text-xs font-bold text-stone-800 font-mono">
                  {formatVND(avgOrderValue)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 p-2 rounded-2xl hover:bg-stone-50/80 transition">
              <div className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div>
                <span className="text-[10px] text-stone-400 font-medium block">
                  Tỉ Lệ Giao Thành Công
                </span>
                <span className="text-xs font-bold text-stone-800 font-mono">{successRate}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Biểu Đồ Hình Cột Cơ Cấu Bán Hàng Theo Danh Mục Sản Phẩm (4 cols) */}
        <div className="lg:col-span-4 bg-white p-6 sm:p-7 rounded-3xl border border-stone-200/80 shadow-xs flex flex-col justify-between relative overflow-hidden">
          {/* Header */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block">
                Traffic & Categories
              </span>
              <h3 className="text-base font-bold text-stone-800 mt-0.5">Cơ Cấu Bán Hàng</h3>
              <p className="text-[11px] text-stone-400">Theo danh mục sản phẩm LifeWear</p>
            </div>

            {/* Toggle Chế độ xem: Cột Đứng / Cột Ngang */}
            <div className="flex items-center bg-stone-100 p-0.5 rounded-xl border border-stone-200/60 text-[11px]">
              <button
                type="button"
                onClick={() => setCategoryViewMode('column')}
                title="Biểu đồ cột đứng"
                className={`px-2 py-1 rounded-lg font-semibold transition-all flex items-center gap-1 ${
                  categoryViewMode === 'column'
                    ? 'bg-white text-stone-900 shadow-2xs'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="3" y="10" width="4" height="11" rx="1" />
                  <rect x="10" y="4" width="4" height="17" rx="1" />
                  <rect x="17" y="13" width="4" height="8" rx="1" />
                </svg>
                <span className="hidden sm:inline">Cột Đứng</span>
              </button>
              <button
                type="button"
                onClick={() => setCategoryViewMode('bar')}
                title="Biểu đồ cột ngang"
                className={`px-2 py-1 rounded-lg font-semibold transition-all flex items-center gap-1 ${
                  categoryViewMode === 'bar'
                    ? 'bg-white text-stone-900 shadow-2xs'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="3" y="4" width="17" height="4" rx="1" />
                  <rect x="3" y="10" width="11" height="4" rx="1" />
                  <rect x="3" y="16" width="14" height="4" rx="1" />
                </svg>
                <span className="hidden sm:inline">Cột Ngang</span>
              </button>
            </div>
          </div>

          {/* Main Visual: Biểu Đồ Hình Cột */}
          {categoryData.length > 0 ? (
            categoryViewMode === 'column' ? (
              /* Biểu Đồ Cột Đứng */
              <div className="relative my-2 pt-2">
                {/* Horizontal reference lines */}
                <div className="absolute inset-x-0 top-6 bottom-14 flex flex-col justify-between pointer-events-none opacity-25">
                  <div className="border-b border-dashed border-stone-300 w-full"></div>
                  <div className="border-b border-dashed border-stone-300 w-full"></div>
                  <div className="border-b border-dashed border-stone-300 w-full"></div>
                  <div className="border-b border-stone-200 w-full"></div>
                </div>

                {/* Columns Container */}
                <div className="relative h-[200px] flex items-end justify-around gap-2 px-1 pb-14">
                  {categoryData.map((cat, idx) => {
                    const isHovered = hoveredCatIndex === idx;
                    // Proportional height with minimum height of 18% so text and bar look great
                    const barHeightPct = Math.max(18, Math.min(100, cat.percent));

                    return (
                      <div
                        key={`bar-col-${idx}`}
                        className="flex-1 max-w-[88px] h-full flex flex-col justify-end items-center group cursor-pointer relative"
                        onMouseEnter={() => setHoveredCatIndex(idx)}
                        onMouseLeave={() => setHoveredCatIndex(null)}
                      >
                        {/* Hover Tooltip Popup */}
                        {isHovered && (
                          <div className="absolute -top-11 z-30 bg-stone-900/95 backdrop-blur-md text-white text-xs py-1.5 px-3 rounded-xl shadow-xl whitespace-nowrap pointer-events-none animate-in fade-in zoom-in-95 duration-150 border border-stone-700/50">
                            <div className="font-bold flex items-center gap-1.5">
                              <span className={`w-2 h-2 rounded-full ${cat.dotClass}`}></span>
                              <span>{cat.name}</span>
                            </div>
                            <div className="text-[10px] text-stone-300 font-mono flex items-center gap-2 mt-0.5">
                              <span>{cat.quantity} sản phẩm ({cat.percent}%)</span>
                              <span>•</span>
                              <span className="text-pink-300 font-semibold">{formatVND(cat.revenue)}</span>
                            </div>
                          </div>
                        )}

                        {/* Top Label: Percent */}
                        <div className={`text-xs font-black font-mono mb-2 transition-all duration-300 flex flex-col items-center ${
                          isHovered ? 'scale-110 ' + cat.textColor : 'text-stone-800'
                        }`}>
                          <span>{cat.percent}%</span>
                        </div>

                        {/* Column Bar Track */}
                        <div className="w-full max-w-[48px] h-[125px] bg-stone-100/90 rounded-2xl p-1 flex flex-col justify-end relative shadow-inner border border-stone-200/50 overflow-hidden">
                          {/* Inner Bar Fill */}
                          <div
                            className={`w-full rounded-xl ${cat.barBg} transition-all duration-700 ease-out relative overflow-hidden shadow-sm flex flex-col justify-between items-center py-1 ${
                              isHovered ? 'brightness-110 shadow-md ring-2 ring-white/70' : ''
                            }`}
                            style={{ height: `${barHeightPct}%` }}
                          >
                            {/* Glossy shine reflection on top of bar */}
                            <div className="w-full h-2 bg-gradient-to-b from-white/40 to-transparent rounded-t-xl shrink-0"></div>

                            {/* Units count inside bar if tall enough */}
                            {barHeightPct >= 35 && (
                              <span className="text-[10px] font-black text-white/95 font-mono tracking-tight drop-shadow-xs mb-0.5">
                                {cat.quantity}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Bottom Category Label (Anchored below) */}
                        <div className="absolute -bottom-1 inset-x-0 text-center px-0.5">
                          <span
                            className={`text-[11px] font-bold block truncate transition-colors duration-200 ${
                              isHovered ? 'text-pink-600' : 'text-stone-700'
                            }`}
                            title={`${cat.name}: ${cat.quantity} sản phẩm (${cat.percent}%)`}
                          >
                            {cat.name}
                          </span>
                          <span className="text-[10px] text-stone-400 font-mono block">
                            {cat.quantity} sản phẩm
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Biểu Đồ Cột Ngang (Horizontal Progress Bars) */
              <div className="space-y-2.5 my-3 max-h-[220px] overflow-y-auto pr-1">
                {categoryData.map((cat, idx) => {
                  const isHovered = hoveredCatIndex === idx;
                  return (
                    <div
                      key={`bar-row-${idx}`}
                      className={`p-2 rounded-2xl transition border cursor-pointer ${
                        isHovered
                          ? 'bg-stone-50 border-stone-200/80 shadow-2xs'
                          : 'hover:bg-stone-50/60 border-transparent'
                      }`}
                      onMouseEnter={() => setHoveredCatIndex(idx)}
                      onMouseLeave={() => setHoveredCatIndex(null)}
                    >
                      <div className="flex items-center justify-between mb-1.5 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className={`w-2.5 h-2.5 rounded-full ${cat.dotClass} shrink-0`}></span>
                          <span className="font-bold text-stone-800 truncate" title={cat.name}>
                            {cat.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 font-mono shrink-0">
                          <span className="text-stone-400 text-[11px]">{cat.quantity} sp</span>
                          <span className="font-black text-stone-900">{cat.percent}%</span>
                        </div>
                      </div>
                      <div className="w-full h-3 bg-stone-100 rounded-full overflow-hidden p-0.5 border border-stone-200/40">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${cat.gradient} transition-all duration-700 relative`}
                          style={{ width: `${Math.max(6, cat.percent)}%` }}
                        >
                          <div className="absolute inset-0 bg-gradient-to-b from-white/30 to-transparent rounded-full"></div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-1 text-[10px] text-stone-400 font-mono">
                        <span>Doanh thu danh mục</span>
                        <span className="font-semibold text-stone-700">{formatVND(cat.revenue)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 rounded-2xl bg-stone-100 flex items-center justify-center text-stone-400 mb-3">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <span className="text-xs font-semibold text-stone-500">Chưa có giao dịch danh mục</span>
              <span className="text-[11px] text-stone-400 mt-0.5">Số liệu sẽ hiển thị ngay khi có đơn hàng</span>
            </div>
          )}

          {/* Bottom Summary Footer: Thống kê nhanh từng danh mục */}
          <div className="pt-3 border-t border-stone-100 mt-2">
            {categoryData.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-center">
                {categoryData.slice(0, 3).map((cat, idx) => (
                  <div
                    key={`bar-legend-${idx}`}
                    className="p-2 rounded-xl bg-stone-50/80 border border-stone-100 hover:border-stone-200 transition"
                  >
                    <div className="flex items-center justify-center gap-1.5 mb-0.5">
                      <span className={`w-2 h-2 rounded-full ${cat.dotClass}`}></span>
                      <span className="text-[10px] font-bold text-stone-700 truncate max-w-[85px]" title={cat.name}>
                        {cat.name}
                      </span>
                    </div>
                    <div className="text-xs font-black text-stone-900 font-mono">{cat.percent}%</div>
                    <div className="text-[10px] text-stone-400 font-mono truncate" title={formatVND(cat.revenue)}>
                      {formatVND(cat.revenue)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-stone-400 text-xs py-2 text-center font-normal">
                Chưa có dữ liệu cơ cấu ngành hàng
              </div>
            )}
          </div>
        </div>
      </div>

      {/* HÀNG 2: 4 GRADIENT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1 */}
        <div className="p-5 rounded-3xl bg-gradient-to-br from-[#FF416C] to-[#FF4B2B] text-white shadow-sm flex flex-col justify-between h-36 relative overflow-hidden group">
          <div className="flex items-center justify-between z-10">
            <span className="text-xs font-semibold text-white/90">Revenue Status</span>
          </div>

          <div className="flex items-end justify-between z-10">
            <div className="flex items-end gap-1 h-10 w-24">
              <div className="w-2 bg-white/40 rounded-t h-4 group-hover:h-6 transition-all duration-300"></div>
              <div className="w-2 bg-white/60 rounded-t h-7 group-hover:h-9 transition-all duration-300"></div>
              <div className="w-2 bg-white/80 rounded-t h-5 group-hover:h-7 transition-all duration-300"></div>
              <div className="w-2 bg-white rounded-t h-9 group-hover:h-10 transition-all duration-300"></div>
              <div className="w-2 bg-white/50 rounded-t h-6 group-hover:h-8 transition-all duration-300"></div>
            </div>

            <div className="text-right">
              <div className="text-xl font-black font-mono tracking-tight">
                {formatVND(totalRevenue)}
              </div>
              <span className="text-[10px] text-white/80">Tháng hiện tại</span>
            </div>
          </div>
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none"></div>
        </div>

        {/* Card 2 */}
        <div className="p-5 rounded-3xl bg-gradient-to-br from-[#7F00FF] to-[#E100FF] text-white shadow-sm flex flex-col justify-between h-36 relative overflow-hidden group">
          <div className="flex items-center justify-between z-10">
            <span className="text-xs font-semibold text-white/90">Page View / Users</span>
          </div>

          <div className="flex items-end justify-between z-10">
            <svg className="w-24 h-10 overflow-visible" viewBox="0 0 90 40">
              <path
                d="M 0,30 Q 25,5 45,22 T 90,12"
                fill="none"
                stroke="rgba(255,255,255,0.85)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M 0,30 Q 25,5 45,22 T 90,12 L 90,40 L 0,40 Z"
                fill="rgba(255,255,255,0.18)"
              />
            </svg>

            <div className="text-right">
              <div className="text-xl font-black font-mono tracking-tight">
                {totalCustomers.toLocaleString('vi-VN')}
              </div>
              <span className="text-[10px] text-white/80">Tài khoản thực tế</span>
            </div>
          </div>
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none"></div>
        </div>

        {/* Card 3 */}
        <div className="p-5 rounded-3xl bg-gradient-to-br from-[#00C6FF] to-[#0072FF] text-white shadow-sm flex flex-col justify-between h-36 relative overflow-hidden group">
          <div className="flex items-center justify-between z-10">
            <span className="text-xs font-semibold text-white/90">Bounce Rate / Success</span>
            <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-medium">
              Monthly ⌵
            </span>
          </div>

          <div className="flex items-end justify-between z-10">
            <svg className="w-24 h-10 overflow-visible" viewBox="0 0 90 40">
              <polyline
                points="0,28 18,34 36,15 54,26 72,12 90,20"
                fill="none"
                stroke="rgba(255,255,255,0.9)"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="36" cy="15" r="3" fill="#FFFFFF" />
              <circle cx="72" cy="12" r="3" fill="#FFFFFF" />
            </svg>

            <div className="text-right">
              <div className="text-xl font-black font-mono tracking-tight">{successRate}%</div>
              <span className="text-[10px] text-white/80">Tỉ lệ giao thành công</span>
            </div>
          </div>
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none"></div>
        </div>

        {/* Card 4 */}
        <div className="p-5 rounded-3xl bg-gradient-to-br from-[#F7971E] to-[#FFD200] text-white shadow-sm flex flex-col justify-between h-36 relative overflow-hidden group">
          <div className="flex items-center justify-between z-10">
            <span className="text-xs font-semibold text-white/90">Average Order Value</span>
          </div>

          <div className="flex items-end justify-between z-10">
            <div className="flex items-end gap-1 h-10 w-24">
              <div className="w-2 bg-white/60 rounded-t h-5"></div>
              <div className="w-2 bg-white/80 rounded-t h-8"></div>
              <div className="w-2 bg-white/40 rounded-t h-4"></div>
              <div className="w-2 bg-white rounded-t h-10"></div>
              <div className="w-2 bg-white/70 rounded-t h-7"></div>
            </div>

            <div className="text-right">
              <div className="text-xl font-black font-mono tracking-tight">
                {formatVND(avgOrderValue)}
              </div>
              <span className="text-[10px] text-white/80">Trung bình mỗi đơn</span>
            </div>
          </div>
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none"></div>
        </div>
      </div>

      {/* HÀNG 3: ACTIVITIES & ORDER STATUS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Activities (4 cols) */}
        <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-stone-400 block tracking-wide">
              Dòng Thời Gian
            </span>
            <h3 className="text-base font-bold text-stone-800 mb-6">Recent Activities</h3>
          </div>

          <div className="relative pl-6 space-y-6 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[2px] before:bg-stone-200">
            {recentActivities.length > 0 ? (
              recentActivities.map((act, idx) => (
                <div key={idx} className="relative flex items-start gap-3 group">
                  <div
                    className={`absolute -left-[30px] top-0.5 w-6 h-6 rounded-full ${act.iconBg} flex items-center justify-center shadow-xs ring-4 ring-white`}
                  >
                    {act.iconSvg}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-stone-800 group-hover:text-pink-600 transition">
                        {act.title}
                      </span>
                      <span className="text-[10px] text-stone-400 font-medium whitespace-nowrap">
                        {act.time}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-500 mt-0.5 line-clamp-1">{act.desc}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-xs text-stone-400 py-6 text-center font-normal">
                Chưa có dữ liệu hoạt động được ghi nhận.
              </div>
            )}
          </div>

          <div className="pt-4 mt-4 border-t border-stone-100 text-center">
            <span className="text-[11px] text-stone-400 font-medium">
              Đồng bộ tự động mỗi 60 giây
            </span>
          </div>
        </div>

        {/* Order Status Table (8 cols) */}
        <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold text-stone-400 block tracking-wide">
                Overview of Latest Month
              </span>
              <h3 className="text-base font-bold text-stone-800">Order Status</h3>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (onNavigateTab) onNavigateTab('orders');
                  else window.location.hash = 'orders';
                }}
                className="px-3 py-1.5 rounded-xl bg-pink-500 hover:bg-pink-600 text-white text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                <span>Thêm</span>
              </button>

              <div className="relative w-48 sm:w-56">
                <input
                  type="text"
                  id="table-order-search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-medium text-stone-800 focus:outline-none focus:border-pink-500 focus:bg-white transition"
                />
                <svg
                  className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-stone-200/60 shadow-2xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#242D3D] text-white text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4 rounded-tl-2xl">INVOICE</th>
                  <th className="py-3.5 px-4">CUSTOMERS</th>
                  <th className="py-3.5 px-4">FROM</th>
                  <th className="py-3.5 px-4">PRICE</th>
                  <th className="py-3.5 px-4 text-center rounded-tr-2xl">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs text-stone-700 bg-white">
                {pageOrders.length > 0 ? (
                  pageOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-stone-50/80 transition duration-150">
                      <td className="py-3.5 px-4 font-mono font-bold text-stone-900">
                        #{order.id}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-stone-900">{order.customerName}</div>
                      </td>
                      <td className="py-3.5 px-4 text-stone-500 font-medium">{order.from}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-stone-900">
                        {formatVND(order.total)}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold ${order.badgeStyle}`}
                        >
                          {order.statusLabel}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-stone-400 text-xs font-medium">
                      {searchQuery
                        ? `Không tìm thấy đơn hàng nào phù hợp với từ khóa "${searchQuery}".`
                        : 'Chưa có đơn hàng nào trong hệ thống.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 text-xs text-stone-500">
            <div>
              Showing {totalEntries > 0 ? startIndex + 1 : 0} to{' '}
              {Math.min(startIndex + pageSize, totalEntries)} of {totalEntries} entries
            </div>

            <div className="flex items-center gap-1" id="table-pagination-btns">
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={safePage === 1}
                className="w-7 h-7 rounded-lg border border-stone-200 flex items-center justify-center text-stone-600 hover:bg-stone-100 transition disabled:opacity-30 cursor-pointer"
              >
                &lt;
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setCurrentPage(p)}
                  className={`w-7 h-7 rounded-lg text-xs font-bold transition cursor-pointer ${safePage === p ? 'bg-pink-500 text-white shadow-xs' : 'border border-stone-200 text-stone-600 hover:bg-stone-100'}`}
                >
                  {p}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={safePage === totalPages}
                className="w-7 h-7 rounded-lg border border-stone-200 flex items-center justify-center text-stone-600 hover:bg-stone-100 transition disabled:opacity-30 cursor-pointer"
              >
                &gt;
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
