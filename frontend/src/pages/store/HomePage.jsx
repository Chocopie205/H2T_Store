import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import CategoryGrid from '../../components/CategoryGrid';
import ProductCard from '../../components/ProductCard';
import ReviewModal from '../../components/ReviewModal';
import { productService } from '../../services/productService';
import { resolveAvatarUrl } from '../../utils/paths';
import usePageMeta from '../../hooks/usePageMeta';

const INITIAL_REVIEWS = [
  {
    id: 'rev-1',
    category: 'outerwear',
    name: 'Lê Hải Đăng',
    meta: 'Hà Nội · Đã sử dụng 1 tháng',
    tag: 'Cản Gió 4 Mùa',
    headline: '"Áo khoác gió siêu nhẹ, đi mưa bay cản gió ấm mà gấp siêu gọn"',
    desc: 'Chiếc áo khoác gió nhẹ nhất mình từng dùng. Đi đường mưa bụi cản gió rất ấm, gấp gọn bỏ cốp xe vừa vặn. Khóa kéo mượt mà, đường cắt may tối giản không lỗi mốt.',
    avatar: '/assets/images/avatar/c6471a7cbc14b99085883b138012e8ca.jpg',
    prodLink: '/product-detail?id=prod-01',
    prodTitle: 'Áo Khoác Blouson Cản Gió',
    prodVariant: 'Màu: Xanh Sage Dịu Mát / Size: L',
    prodImg:
      'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=200&auto=format&fit=crop',
    timeDays: 30,
  },
  {
    id: 'rev-2',
    category: 'dresses',
    name: 'Nguyễn Thanh Hằng',
    meta: 'TP. Hồ Chí Minh · Đã sử dụng 2 tháng',
    tag: 'Linen Thoáng Khí',
    headline: '"Đầm Linen mộc mạc đúng chất LifeWear, nhẹ tênh giữa mùa hè"',
    desc: 'Vải linen sợi tự nhiên thoáng khí tuyệt đối cho mùa nắng nóng. Từng đường may giấu chỉ bên trong rất tỉ mỉ, mặc lên dáng suông bay bổng cực kỳ sang và thanh thoát.',
    avatar: '/assets/images/avatar/490625d2acedc485378f9556a2970832.jpg',
    prodLink: '/product-detail?id=prod-04',
    prodTitle: 'Đầm Suông Linen Tự Nhiên',
    prodVariant: 'Màu: Be Sữa Vintage / Size: S',
    prodImg:
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=200&auto=format&fit=crop',
    timeDays: 60,
  },
  {
    id: 'rev-3',
    category: 'tops',
    name: 'Hoàng Minh Quân',
    meta: 'Hà Nội · Đã sử dụng 3 tháng',
    tag: 'Chống nhăn 10/10',
    headline: '"Vải Oxford đanh mịn, giặt máy nhiều lần vẫn giữ nguyên phom"',
    desc: 'Mình mặc sơ mi đi làm hàng ngày, chất vải dày dặn vừa phải, thấm hút mồ hôi cực tốt. Cổ áo giữ phom phẳng phiu dù qua nhiều lần giặt máy, không bị quăn mép. Rất đáng tiền!',
    avatar: '/assets/images/avatar/35cd0ce6fa57dc66713a53cba8cf36f4.jpg',
    prodLink: '/product-detail?id=prod-10',
    prodTitle: 'Áo Sơ Mi Oxford Dài Tay',
    prodVariant: 'Màu: Trắng Tinh Khiết / Size: L',
    prodImg:
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=200&auto=format&fit=crop',
    timeDays: 90,
  },
  {
    id: 'rev-4',
    category: 'tops',
    name: 'Phạm Linh Nga',
    meta: 'Hải Phòng · Đã sử dụng 4 tháng',
    tag: 'Sợi Supima Cao Cấp',
    headline: '"Polo Supima dệt mịn màng, màu sắc nhã nhặn và sang trọng"',
    desc: 'Sợi bông Supima chạm vào da có độ mịn mát rất khác biệt. Màu sắc trung tính sang trọng, phối cùng chân váy hay khoác ngoài blazer đều rất lịch sự và hiện đại.',
    avatar: '/assets/images/avatar/a5b7c2389689d07b50354d55c61fc880.jpg',
    prodLink: '/product-detail?id=prod-11',
    prodTitle: 'Áo Polo Supima Cotton',
    prodVariant: 'Màu: Be Sand Cát Ấm / Size: M',
    prodImg:
      'https://images.unsplash.com/photo-1581655353564-df123a1eb820?q=80&w=200&auto=format&fit=crop',
    timeDays: 120,
  },
  {
    id: 'rev-5',
    category: 'bottoms',
    name: 'Trần Đức Anh',
    meta: 'Đà Nẵng · Đã sử dụng 5 tháng',
    tag: 'Lưng Chun Ẩn',
    headline: '"Quần Âu Smart-Fit co giãn êm ái, ngồi làm việc cả ngày cực kỳ thoải mái"',
    desc: 'Phom quần vừa vặn hoàn hảo, lưng chun ẩn co giãn nhẹ nhàng nên ngồi làm việc máy tính văn phòng 8 tiếng không bị bó thắt bụng. Mình đã mua sang chiếc thứ 2.',
    avatar: '/assets/images/avatar/6405136f06a444f888f6e0ca258fbceb.jpg',
    prodLink: '/product-detail?id=prod-07',
    prodTitle: 'Quần Âu Smart-Fit Co Giãn',
    prodVariant: 'Màu: Đen Tuyển Cổ Điển / Size: M',
    prodImg:
      'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?q=80&w=200&auto=format&fit=crop',
    timeDays: 150,
  },
  {
    id: 'rev-6',
    category: 'dresses',
    name: 'Vũ Mai Chi',
    meta: 'Cần Thơ · Đã sử dụng 6 tháng',
    tag: 'Xếp Ly Bay Bổng',
    headline: '"Chân váy xếp ly rũ mềm tự nhiên, bước đi bay bổng rất tôn dáng"',
    desc: 'Chân váy rũ mềm mại, di chuyển tạo độ bồng bềnh rất nữ tính. Cạp chun may giấu bên trong chắc chắn, giặt máy nhiều lần mà các nếp ly vẫn sắc nét. Rất ưng ý!',
    avatar: '/assets/images/avatar/f7791def51d02fd4247f9eba0a97d67f.jpg',
    prodLink: '/product-detail?id=prod-05',
    prodTitle: 'Chân Váy Xếp Ly Dáng Dài',
    prodVariant: 'Màu: Chalk Off-White / Size: M',
    prodImg:
      'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?q=80&w=200&auto=format&fit=crop',
    timeDays: 180,
  },
];

function getProductCategory(p) {
  if (
    p.groupSlug &&
    (p.groupSlug.includes('khoac') || (p.subCategory && p.subCategory.includes('khoac')))
  )
    return 'outer';
  if (
    p.groupSlug &&
    (p.groupSlug.includes('quan') || (p.subCategory && p.subCategory.includes('quan')))
  )
    return 'bottoms';
  if (p.groupSlug && (p.groupSlug.includes('ao') || p.groupSlug.includes('dam'))) return 'tops';
  return 'tops';
}

export default function HomePage() {
  usePageMeta({
    title: 'H2T Store — Thiết Kế Tối Giản Cho Cuộc Sống Thường Nhật',
    description:
      'H2T Store — Thương hiệu thời trang phong cách tối giản Nhật Bản. Đơn giản trong thiết kế, tinh tế trong từng chất liệu, hướng đến sự thoải mái bền lâu.',
    htmlClass: 'scroll-smooth',
    bodyClass:
      'bg-white text-ink font-sans antialiased min-h-screen flex flex-col selection:bg-sand/20 selection:text-ink',
  });

  // Trạng thái Video nền
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);

  const toggleVideo = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  // Trạng thái Tab danh mục sản phẩm tiêu biểu
  const [productsTab, setProductsTab] = useState('all');
  const [allProducts, setAllProducts] = useState([]);

  const syncProducts = () => {
    setAllProducts(productService.getAllProducts());
  };

  useEffect(() => {
    productService.ensureLoaded().then(() => syncProducts());
    window.addEventListener('h2t:products-changed', syncProducts);
    return () => {
      window.removeEventListener('h2t:products-changed', syncProducts);
    };
  }, []);

  const displayedProducts =
    productsTab === 'all'
      ? allProducts.slice(0, 5)
      : allProducts.filter((p) => getProductCategory(p) === productsTab).slice(0, 5);

  // Trạng thái Đánh giá & Cảm nhận khách hàng
  const [reviewCat, setReviewCat] = useState('all');
  const [reviewSearch, setReviewSearch] = useState('');
  const [reviewLimit, setReviewLimit] = useState(3);
  const [userReviews, setUserReviews] = useState([]);
  const [isAllReviewsModalOpen, setIsAllReviewsModalOpen] = useState(false);
  const [modalStarFilter, setModalStarFilter] = useState('all');
  const [writeReviewOpen, setWriteReviewOpen] = useState(false);

  const syncUserReviews = () => {
    try {
      const stored = JSON.parse(localStorage.getItem('h2t_reviews') || '[]');
      const verified5 = stored.filter((r) => Number(r.stars) === 5);
      verified5.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      setUserReviews(
        verified5.map((rev, idx) => {
          let category = 'tops';
          const pName = (rev.productName || '').toLowerCase();
          if (pName.includes('quần')) category = 'bottoms';
          else if (pName.includes('đầm') || pName.includes('váy')) category = 'dresses';
          else if (pName.includes('khoác') || pName.includes('blazer')) category = 'outerwear';

          return {
            id: `user-rev-${rev.date}-${idx}`,
            category,
            name: rev.name || 'Khách Hàng H2T',
            meta: `${rev.date || 'Vừa xong'} · ${rev.fit || 'Vừa vặn chuẩn size'}`,
            tag: rev.fit || 'Hài lòng tuyệt đối 10/10',
            headline: rev.comment
              ? rev.comment.length > 55
                ? rev.comment.substring(0, 55) + '...'
                : rev.comment
              : 'Chất liệu LifeWear tuyệt vời, đúng kỳ vọng',
            desc:
              rev.comment ||
              'Chất lượng vải cực kỳ tốt, thoáng mát tự nhiên, đường may giấu chỉ sắc sảo và mặc rất tôn dáng.',
            avatar: resolveAvatarUrl(
              rev.avatar || '/assets/images/avatar/35cd0ce6fa57dc66713a53cba8cf36f4.jpg'
            ),
            prodLink: `/product-detail?id=${rev.productId || 'prod-01'}`,
            prodTitle: rev.productName || 'Trang phục H2T',
            prodVariant: rev.variant || 'Màu: Tự nhiên / Size: Tiêu chuẩn',
            prodImg:
              rev.productImage ||
              'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=300&auto=format&fit=crop',
            timeDays: 0,
            isUserReview: true,
          };
        })
      );
    } catch (e) {
      console.warn('Sync user reviews error:', e);
    }
  };

  useEffect(() => {
    syncUserReviews();
    const onStorage = (e) => {
      if (e.key === 'h2t_reviews') syncUserReviews();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Tổng hợp và sắp xếp danh sách đánh giá
  const allReviewsCombined = [...userReviews, ...INITIAL_REVIEWS].sort(
    (a, b) => (a.timeDays || 0) - (b.timeDays || 0)
  );

  // Lọc đánh giá theo danh mục và từ khóa tìm kiếm
  const filteredReviews = allReviewsCombined.filter((rev) => {
    const matchCat = reviewCat === 'all' || rev.category === reviewCat;
    const matchSearch =
      !reviewSearch ||
      (rev.headline + ' ' + rev.desc + ' ' + rev.name + ' ' + rev.prodTitle)
        .toLowerCase()
        .includes(reviewSearch.toLowerCase());
    return matchCat && matchSearch;
  });

  const displayedReviews = filteredReviews.slice(0, reviewLimit);

  // Đếm số lượng đánh giá theo từng danh mục
  const catCounts = {
    all: allReviewsCombined.length,
    tops: allReviewsCombined.filter((r) => r.category === 'tops').length,
    bottoms: allReviewsCombined.filter((r) => r.category === 'bottoms').length,
    dresses: allReviewsCombined.filter((r) => r.category === 'dresses').length,
    outerwear: allReviewsCombined.filter((r) => r.category === 'outerwear').length,
  };

  return (
    <main className="flex-grow">
      {/* 1. KHỐI BANNER CHÍNH (HERO) */}
      <section className="relative w-full h-[88vh] min-h-[600px] max-h-[960px] overflow-hidden bg-neutral-900">
        <video
          ref={videoRef}
          id="hero-video"
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover object-[center_35%] scale-105 transition-transform duration-1000"
        >
          <source
            src="/assets/videos/watermark-removed-Phong_cách_hoạt_hình_thú_nhồi.mp4"
            type="video/mp4"
          />
        </video>

        <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-black/60 via-black/20 to-transparent pointer-events-none z-[2]"></div>
        <div className="absolute inset-0 bg-gradient-to-tr from-black/60 via-black/35 to-transparent pointer-events-none z-[3]"></div>
        <div className="absolute inset-x-0 bottom-0 h-[65%] bg-gradient-to-t from-black/55 via-black/25 to-transparent pointer-events-none z-[3]"></div>

        <div className="absolute inset-x-0 bottom-0 z-10 max-w-7xl mx-auto px-6 sm:px-12 lg:px-16 pb-16 sm:pb-20 lg:pb-28">
          <div className="flex items-end justify-between gap-6">
            <div className="max-w-xl text-white">
              <span className="font-editorial italic text-base sm:text-xl text-neutral-200 tracking-wider block mb-2 drop-shadow-sm">
                LifeWear
              </span>
              <h1
                style={{ textShadow: '0 2px 8px rgba(0, 0, 0, 0.45)' }}
                className="font-sans text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-white leading-tight sm:leading-[1.2] mb-4"
              >
                Ấn Phẩm LifeWear Thu/Đông 2026
              </h1>
              <p className="font-sans text-sm sm:text-base text-neutral-100 font-normal mb-3 drop-shadow-sm">
                Số 15: Cảm Hứng Đô Thị Hiện Đại
              </p>
              <p className="font-sans text-xs sm:text-sm text-neutral-200 font-light max-w-md leading-relaxed mb-8 drop-shadow-sm">
                Đón đọc số mới nhất và nhận ấn phẩm miễn phí tại toàn bộ chuỗi cửa hàng H2T Store.
              </p>
              <div>
                <Link
                  to="/catalog"
                  className="inline-block px-7 py-3 border border-white text-white hover:bg-white hover:text-ink text-xs uppercase tracking-[0.2em] font-medium transition duration-300 backdrop-blur-xs shadow-sm"
                >
                  Khám Phá Ấn Phẩm
                </Link>
              </div>
            </div>

            <div className="hidden sm:block text-white/90 pb-2">
              <button
                id="video-toggle-btn"
                type="button"
                onClick={toggleVideo}
                className="w-9 h-9 rounded-full border border-white/70 hover:border-white hover:bg-white/10 flex items-center justify-center transition backdrop-blur-xs cursor-pointer"
                title="Tạm dừng / Phát video"
                aria-label="Tạm dừng hoặc phát video nền"
              >
                {isPlaying ? (
                  <svg
                    id="pause-icon"
                    className="w-3.5 h-3.5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                  </svg>
                ) : (
                  <svg
                    id="play-icon"
                    className="w-3.5 h-3.5 ml-0.5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. LƯỚI DANH MỤC NHANH */}
      <div id="category-grid-root">
        <CategoryGrid />
      </div>

      {/* 3. KHỐI DANH MỤC TUYỂN CHỌN */}
      <section className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-24">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-washi border border-subtle mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-sand"></span>
            <span className="text-[11px] uppercase tracking-[0.2em] font-medium text-stone">
              Không Gian Trang Phục
            </span>
          </div>
          <h2 className="font-sans text-2xl sm:text-3xl lg:text-4xl font-normal tracking-tight text-ink uppercase">
            Danh Mục Tuyển Chọn
          </h2>
          <p className="font-sans text-xs sm:text-sm text-stone mt-2 font-light">
            Bản giao hưởng giữa chất liệu tự nhiên, đường nét tối giản đương đại và sự tinh tế trong
            từng chi tiết.
          </p>
        </div>

        <div className="space-y-16 sm:space-y-24">
          {/* Hàng 1: Thời trang Nữ */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center bg-white border border-subtle/70 rounded-md p-6 sm:p-10 shadow-xs">
            <div className="lg:col-span-6 xl:col-span-7">
              <div className="relative overflow-hidden rounded bg-washi aspect-[4/5] sm:aspect-[4/5] max-h-[580px] group shadow-sm">
                <img
                  src="/assets/images/watermark-removed-Gemini_Generated_Image_sez8g0sez8g0sez8.png"
                  alt="Thời trang Nữ H2T 2026"
                  className="w-full h-full object-cover object-center group-hover:scale-104 transition duration-700 ease-out"
                  loading="lazy"
                />
                <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-md px-3.5 py-1.5 rounded-xs text-[10px] tracking-widest uppercase font-semibold text-ink shadow-xs border border-white/60">
                  H2T Femme · BST Nữ 2026
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-center">
              <span className="text-xs uppercase tracking-widest text-sand font-semibold mb-2 block">
                Bộ Sưu Tập Nữ
              </span>
              <h3 className="font-sans text-2xl sm:text-3xl font-normal text-ink tracking-tight mb-4 leading-snug">
                Vẻ Đẹp Thanh Thoát & Độc Bản
              </h3>
              <p className="font-sans text-xs sm:text-sm text-stone leading-relaxed mb-6 font-light">
                Tập trung vào những đường cắt suông tự nhiên, gam màu mộc trung tính và cảm giác
                thoáng mát trên da. Đầm liền nghệ thuật, chân váy bay bổng và áo dệt kim mềm mại tôn
                vinh vẻ đẹp tự tin, thanh lịch của phái đẹp.
              </p>

              <div className="grid grid-cols-2 gap-3 mb-8 pt-4 border-t border-subtle">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-ink"></span>
                  <span className="text-xs text-ink/80 font-medium">Chất liệu cao cấp</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-ink"></span>
                  <span className="text-xs text-ink/80 font-medium">Phom dáng mềm mại</span>
                </div>
              </div>

              <div>
                <Link
                  to="/catalog?gender=WOMEN"
                  className="inline-flex items-center gap-3 px-6 py-3 bg-ink text-white hover:bg-sand transition duration-300 text-xs font-semibold uppercase tracking-wider group shadow-sm rounded-xs"
                >
                  <span>Xem Trang Phục Nữ</span>
                  <svg
                    className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    ></path>
                  </svg>
                </Link>
              </div>
            </div>
          </div>

          {/* Hàng 2: Thời trang Nam */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center bg-white border border-subtle/70 rounded-md p-6 sm:p-10 shadow-xs">
            <div className="order-2 lg:order-1 lg:col-span-6 xl:col-span-5 flex flex-col justify-center">
              <span className="text-xs uppercase tracking-widest text-sand font-semibold mb-2 block">
                Bộ Sưu Tập Nam
              </span>
              <h3 className="font-sans text-2xl sm:text-3xl font-normal text-ink tracking-tight mb-4 leading-snug">
                Chuẩn Mực & Tiện Dụng Đô Thị
              </h3>
              <p className="font-sans text-xs sm:text-sm text-stone leading-relaxed mb-6 font-light">
                Thiết kế dành riêng cho nhịp sống hiện đại: sự hòa quyện giữa blazer chuẩn may đo
                sắc nét, sơ mi lụa mềm và quần âu suông tối ưu cử động. Đem đến phong thái đĩnh đạc,
                tự do và cá tính.
              </p>

              <div className="grid grid-cols-2 gap-3 mb-8 pt-4 border-t border-subtle">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-ink"></span>
                  <span className="text-xs text-ink/80 font-medium">May đo sắc sảo</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-ink"></span>
                  <span className="text-xs text-ink/80 font-medium">Tối ưu cử động</span>
                </div>
              </div>

              <div>
                <Link
                  to="/catalog?gender=MEN"
                  className="inline-flex items-center gap-3 px-6 py-3 bg-ink text-white hover:bg-sand transition duration-300 text-xs font-semibold uppercase tracking-wider group shadow-sm rounded-xs"
                >
                  <span>Xem Trang Phục Nam</span>
                  <svg
                    className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    ></path>
                  </svg>
                </Link>
              </div>
            </div>

            <div className="order-1 lg:order-2 lg:col-span-6 xl:col-span-7">
              <div className="relative overflow-hidden rounded bg-washi aspect-[4/3] sm:aspect-[16/11] max-h-[580px] group shadow-sm">
                <img
                  src="/assets/images/watermark-removed-f8119647-94a7-44bf-83c8-29a20f007d9f.jpg"
                  alt="Thời trang Nam H2T 2026"
                  className="w-full h-full object-cover object-[center_30%] group-hover:scale-104 transition duration-700 ease-out"
                  loading="lazy"
                />
                <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-md px-3.5 py-1.5 rounded-xs text-[10px] tracking-widest uppercase font-semibold text-ink shadow-xs border border-white/60">
                  H2T Homme · Neo-Tailoring 2026
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. KHỐI SẢN PHẨM TIÊU BIỂU */}
      <section className="py-20 sm:py-28 bg-washi/60 border-t border-subtle">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 sm:mb-12 gap-6 pb-6 border-b border-subtle/80">
            <div>
              <div className="inline-flex items-center gap-2 mb-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-sand"></span>
                <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.25em] text-sand">
                  Tuyển Chọn Yêu Thích
                </span>
              </div>
              <h2 className="font-sans text-2xl sm:text-3xl font-light tracking-tight text-ink uppercase">
                Sản Phẩm Tiêu Biểu
              </h2>
            </div>

            <div className="inline-flex p-1.5 bg-white rounded-full border border-subtle shadow-xs gap-1 overflow-x-auto max-w-full">
              <button
                onClick={() => setProductsTab('all')}
                className={`filter-tab rounded-full px-4 sm:px-5 py-2 text-xs uppercase tracking-wider transition-all duration-200 shrink-0 font-medium cursor-pointer ${
                  productsTab === 'all'
                    ? 'active bg-ink text-white shadow-xs'
                    : 'text-stone hover:text-ink hover:bg-washi'
                }`}
                data-filter="all"
              >
                Tất cả
              </button>
              <button
                onClick={() => setProductsTab('tops')}
                className={`filter-tab rounded-full px-4 sm:px-5 py-2 text-xs uppercase tracking-wider transition-all duration-200 shrink-0 font-medium cursor-pointer ${
                  productsTab === 'tops'
                    ? 'active bg-ink text-white shadow-xs'
                    : 'text-stone hover:text-ink hover:bg-washi'
                }`}
                data-filter="tops"
              >
                Áo Sơ Mi & Dệt Kim
              </button>
              <button
                onClick={() => setProductsTab('bottoms')}
                className={`filter-tab rounded-full px-4 sm:px-5 py-2 text-xs uppercase tracking-wider transition-all duration-200 shrink-0 font-medium cursor-pointer ${
                  productsTab === 'bottoms'
                    ? 'active bg-ink text-white shadow-xs'
                    : 'text-stone hover:text-ink hover:bg-washi'
                }`}
                data-filter="bottoms"
              >
                Quần Âu & Chino
              </button>
              <button
                onClick={() => setProductsTab('outer')}
                className={`filter-tab rounded-full px-4 sm:px-5 py-2 text-xs uppercase tracking-wider transition-all duration-200 shrink-0 font-medium cursor-pointer ${
                  productsTab === 'outer'
                    ? 'active bg-ink text-white shadow-xs'
                    : 'text-stone hover:text-ink hover:bg-washi'
                }`}
                data-filter="outer"
              >
                Áo Khoác Nhẹ
              </button>
            </div>
          </div>

          <div
            id="products-grid"
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-5"
          >
            {displayedProducts.length === 0 ? (
              <div className="col-span-full py-16 text-center">
                <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-stone-100 border border-stone-200/80 flex items-center justify-center text-stone-400 shadow-2xs">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                      d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                    />
                  </svg>
                </div>
                <p className="text-xs font-semibold text-stone-600">
                  Hiện tại chưa có sản phẩm nào trong cửa hàng.
                </p>
                <p className="text-[11px] text-stone-400 mt-1">
                  Đang chờ Quản trị viên cập nhật sản phẩm mới.
                </p>
              </div>
            ) : (
              displayedProducts.map((p) => <ProductCard key={p.id} product={p} />)
            )}
          </div>

          <div className="text-center mt-16">
            <Link
              to="/catalog"
              className="inline-flex items-center px-8 py-3.5 border border-ink text-ink hover:bg-ink hover:text-white text-xs uppercase tracking-widest transition duration-300 font-medium"
            >
              Xem Tất Cả Sản Phẩm
            </Link>
          </div>
        </div>
      </section>

      {/* 5. KHỐI ĐÁNH GIÁ TỪ CỘNG ĐỒNG */}
      <section
        className="py-20 sm:py-28 bg-[#FAF9F6] border-t border-subtle relative overflow-hidden"
        id="community-reviews-section"
      >
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-sand/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-12 gap-6 pb-6 border-b border-stone-200/80">
            <div>
              <div className="inline-flex items-center gap-2 mb-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[10px] sm:text-[11px] font-mono font-semibold uppercase tracking-[0.25em] text-sand">
                  Tiếng Nói Từ Cộng Đồng LifeWear
                </span>
                <span className="inline-flex items-center gap-1 ml-2 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-medium shadow-2xs">
                  <svg className="w-3.5 h-3.5 text-amber-500 fill-current" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  4.9 / 5.0 (12.400+ đánh giá)
                </span>
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-light italic text-ink tracking-tight">
                Cảm Nhận Thực Tế Mỗi Ngày
              </h2>
            </div>

            <div className="flex flex-col sm:items-end gap-3">
              <p className="text-xs text-stone font-light max-w-sm sm:text-right leading-relaxed">
                Trải nghiệm thực tế về độ bền sợi dệt tự nhiên, sự mềm mại trên da và cảm giác tự do
                khi khoác lên mình trang phục H2T.
              </p>
              <div className="flex flex-wrap items-center sm:justify-end gap-2.5">
                <div className="flex items-center gap-1.5 text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full font-medium shadow-2xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>Top 3 đánh giá 5★ mới nhất · Tự động cập nhật khi có đơn mua mới</span>
                </div>
                <button
                  type="button"
                  id="open-write-review-btn"
                  onClick={() => setWriteReviewOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-ink hover:bg-neutral-800 text-white text-xs font-semibold shadow-xs transition cursor-pointer active:scale-95"
                >
                  <svg className="w-3.5 h-3.5 text-amber-400 fill-current" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <span>Gửi Cảm Nhận Của Bạn</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-amber-400/20 text-amber-300 font-bold">
                    +50đ
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Thanh lọc danh mục và ô tìm kiếm đánh giá trực tiếp */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 mb-8 select-none">
            <div
              className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
              id="reviews-filter-bar"
            >
              <button
                type="button"
                onClick={() => {
                  setReviewCat('all');
                  setReviewLimit(3);
                }}
                className={`review-filter-btn px-4 py-2 rounded-full text-xs font-medium border transition cursor-pointer shrink-0 ${
                  reviewCat === 'all'
                    ? 'bg-ink text-white border-ink shadow-xs'
                    : 'border-stone-200 bg-white text-stone-600 hover:text-ink hover:border-stone-400'
                }`}
                data-category="all"
              >
                Tất Cả ({catCounts.all})
              </button>
              <button
                type="button"
                onClick={() => {
                  setReviewCat('tops');
                  setReviewLimit(3);
                }}
                className={`review-filter-btn px-4 py-2 rounded-full text-xs font-medium border transition cursor-pointer shrink-0 ${
                  reviewCat === 'tops'
                    ? 'bg-ink text-white border-ink shadow-xs'
                    : 'border-stone-200 bg-white text-stone-600 hover:text-ink hover:border-stone-400'
                }`}
                data-category="tops"
              >
                Áo Sơ Mi & Polo ({catCounts.tops})
              </button>
              <button
                type="button"
                onClick={() => {
                  setReviewCat('bottoms');
                  setReviewLimit(3);
                }}
                className={`review-filter-btn px-4 py-2 rounded-full text-xs font-medium border transition cursor-pointer shrink-0 ${
                  reviewCat === 'bottoms'
                    ? 'bg-ink text-white border-ink shadow-xs'
                    : 'border-stone-200 bg-white text-stone-600 hover:text-ink hover:border-stone-400'
                }`}
                data-category="bottoms"
              >
                Quần Âu Smart-Fit ({catCounts.bottoms})
              </button>
              <button
                type="button"
                onClick={() => {
                  setReviewCat('dresses');
                  setReviewLimit(3);
                }}
                className={`review-filter-btn px-4 py-2 rounded-full text-xs font-medium border transition cursor-pointer shrink-0 ${
                  reviewCat === 'dresses'
                    ? 'bg-ink text-white border-ink shadow-xs'
                    : 'border-stone-200 bg-white text-stone-600 hover:text-ink hover:border-stone-400'
                }`}
                data-category="dresses"
              >
                Đầm & Linen ({catCounts.dresses})
              </button>
              <button
                type="button"
                onClick={() => {
                  setReviewCat('outerwear');
                  setReviewLimit(3);
                }}
                className={`review-filter-btn px-4 py-2 rounded-full text-xs font-medium border transition cursor-pointer shrink-0 ${
                  reviewCat === 'outerwear'
                    ? 'bg-ink text-white border-ink shadow-xs'
                    : 'border-stone-200 bg-white text-stone-600 hover:text-ink hover:border-stone-400'
                }`}
                data-category="outerwear"
              >
                Áo Khoác & Blazer ({catCounts.outerwear})
              </button>
            </div>

            {/* Thanh tìm kiếm từ khóa tức thì */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  id="reviews-search-input"
                  value={reviewSearch}
                  onChange={(e) => {
                    setReviewSearch(e.target.value);
                    setReviewLimit(3);
                  }}
                  placeholder="Tìm từ khóa (Oxford, linen, form...)..."
                  className="w-full pl-9 pr-8 py-2 bg-white rounded-full border border-stone-200 text-xs text-ink placeholder-stone-400 focus:outline-none focus:border-ink focus:ring-1 focus:ring-ink transition shadow-2xs"
                />
                <svg
                  className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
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
                {reviewSearch && (
                  <button
                    type="button"
                    id="reviews-search-clear"
                    onClick={() => setReviewSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-ink text-xs p-1 cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Lưới thẻ đánh giá từ khách hàng */}
          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7"
            id="reviews-cards-container"
          >
            {filteredReviews.length === 0 ? (
              <div
                id="reviews-empty-state"
                className="col-span-full py-12 text-center bg-white rounded-3xl border border-stone-200/80 p-8 shadow-xs"
              >
                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-stone-100 flex items-center justify-center text-stone-400">
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                    />
                  </svg>
                </div>
                <h4 className="text-sm font-semibold text-ink mb-1">
                  Không tìm thấy cảm nhận phù hợp
                </h4>
                <p className="text-xs text-stone font-light mb-4">
                  Hãy thử tìm với từ khóa khác hoặc xóa bộ lọc để xem toàn bộ đánh giá thực tế.
                </p>
                <button
                  type="button"
                  id="reviews-reset-filter-btn"
                  onClick={() => {
                    setReviewCat('all');
                    setReviewSearch('');
                    setReviewLimit(3);
                  }}
                  className="px-5 py-2 rounded-full bg-ink text-white text-xs font-semibold hover:bg-neutral-800 transition cursor-pointer"
                >
                  Xóa bộ lọc & Xem tất cả
                </button>
              </div>
            ) : (
              displayedReviews.map((rev) => (
                <div
                  key={rev.id}
                  className={`review-item-card bg-white rounded-3xl border ${
                    rev.isUserReview ? 'border-2 border-amber-300/80' : 'border-stone-200/90'
                  } p-6 sm:p-7 flex flex-col justify-between hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group shadow-xs`}
                  data-category={rev.category}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={rev.avatar}
                          alt={rev.name}
                          className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-xs shrink-0"
                          onError={(e) => {
                            e.target.src =
                              '/assets/images/avatar/35cd0ce6fa57dc66713a53cba8cf36f4.jpg';
                          }}
                        />
                        <div>
                          <div className="text-xs sm:text-sm font-semibold text-ink leading-snug flex items-center gap-1.5 flex-wrap">
                            <span>{rev.name}</span>
                            {rev.isUserReview && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
                                Khách Mua Mới · 5 ⭐
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-stone font-light">{rev.meta}</div>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                        Đã mua hàng
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex text-amber-400 gap-0.5">
                        {Array(5)
                          .fill(0)
                          .map((_, i) => (
                            <svg key={i} className="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                      </div>
                      <span className="text-[10px] font-medium text-stone-600 bg-stone-100 px-2 py-0.5 rounded-md">
                        {rev.tag}
                      </span>
                    </div>

                    <h4 className="font-sans text-sm sm:text-base font-semibold text-ink mb-2 line-clamp-2">
                      {rev.headline}
                    </h4>
                    <p className="text-xs text-stone-600 leading-relaxed font-light mb-5">
                      {rev.desc}
                    </p>
                  </div>

                  <Link
                    to={rev.prodLink}
                    className="mt-2 pt-3 border-t border-stone-100 flex items-center justify-between group/prod hover:bg-stone-50/80 -mx-2 px-2.5 py-2 rounded-xl transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={rev.prodImg}
                        alt={rev.prodTitle}
                        className="w-10 h-12 object-cover rounded-lg bg-stone-100 border border-stone-200/80 shrink-0"
                        onError={(e) => {
                          e.target.src =
                            'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=200&auto=format&fit=crop';
                        }}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-ink group-hover/prod:text-crimson transition truncate">
                          {rev.prodTitle}
                        </div>
                        <div className="text-[11px] text-stone font-mono">{rev.prodVariant}</div>
                      </div>
                    </div>
                    <span className="text-xs text-stone-400 group-hover/prod:text-ink transition shrink-0 ml-2 font-mono">
                      →
                    </span>
                  </Link>
                </div>
              ))
            )}
          </div>

          {/* Hàng nút thao tác xem thêm đánh giá */}
          <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
            {filteredReviews.length > 3 && (
              <button
                type="button"
                id="load-more-reviews-btn"
                onClick={() => {
                  if (reviewLimit >= filteredReviews.length) {
                    setReviewLimit(3);
                    const section = document.getElementById('community-reviews-section');
                    if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  } else {
                    setReviewLimit((prev) => prev + 3);
                  }
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-stone-300 hover:border-ink text-ink text-xs font-semibold uppercase tracking-wider transition shadow-2xs hover:shadow-xs cursor-pointer active:scale-95"
              >
                <span>
                  {reviewLimit >= filteredReviews.length
                    ? `Thu Gọn Lại (Đang xem ${filteredReviews.length} / ${filteredReviews.length})`
                    : `Xem Thêm Đánh Giá (Đang xem ${displayedReviews.length} / ${filteredReviews.length})`}
                </span>
                <span
                  style={{
                    transform:
                      reviewLimit >= filteredReviews.length ? 'rotate(180deg)' : 'rotate(0deg)',
                    display: 'inline-block',
                    transition: 'transform 0.2s',
                  }}
                >
                  ↓
                </span>
              </button>
            )}

            <button
              type="button"
              id="open-all-reviews-modal-btn"
              onClick={() => setIsAllReviewsModalOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-washi hover:bg-stone-200/80 border border-stone-200 text-stone-700 hover:text-ink text-xs font-semibold uppercase tracking-wider transition shadow-2xs cursor-pointer"
            >
              <span>Xem Toàn Bộ 12.400+ Phản Hồi</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </section>

      {/* 6. PHẦN TRIẾT LÝ VẬT LIỆU */}
      <section
        id="about"
        className="py-20 sm:py-28 bg-washi/50 border-t border-subtle scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6 relative">
              <div className="overflow-hidden rounded bg-washi aspect-[4/3] sm:aspect-[16/11] shadow-sm">
                <img
                  src="https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?q=80&w=1200&auto=format&fit=crop"
                  alt="Chất liệu tự nhiên LifeWear"
                  className="w-full h-full object-cover hover:scale-103 transition duration-700 ease-out"
                  loading="lazy"
                />
              </div>
              <div className="absolute -bottom-5 -right-2 sm:right-6 bg-white p-4 sm:p-5 rounded border border-subtle shadow-md max-w-xs hidden sm:block">
                <span className="font-editorial italic text-lg sm:text-xl text-ink block mb-1">
                  "Mộc Mạc & Bền Vững"
                </span>
                <p className="text-[11px] text-stone leading-relaxed font-light">
                  Chất liệu chính là linh hồn của từng thiết kế LifeWear trường tồn qua năm tháng.
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-subtle">
                <span className="w-1.5 h-1.5 rounded-full bg-sand"></span>
                <span className="text-[11px] uppercase tracking-[0.2em] font-medium text-stone">
                  Triết Lý H2T
                </span>
              </div>
              <h2 className="font-sans text-2xl sm:text-3xl lg:text-4xl font-light tracking-tight text-ink uppercase leading-snug">
                Thời Trang Phụng Sự Cho Cuộc Sống
              </h2>
              <p className="font-sans text-xs sm:text-sm text-stone leading-relaxed font-light">
                H2T không chạy theo những xu hướng nhất thời. Chúng tôi chắt lọc sự tĩnh tại của văn
                hóa Nhật Bản để tạo nên những bộ trang phục thiết thực, nâng niu làn da và đồng hành
                bền lâu trong nhịp sống đô thị hiện đại.
              </p>
              <div className="grid grid-cols-2 gap-6 pt-4 border-t border-subtle text-xs">
                <div>
                  <h4 className="font-bold text-ink uppercase tracking-wider mb-1">
                    Supima Cotton 100%
                  </h4>
                  <p className="text-stone font-light text-[11px] leading-relaxed">
                    Sợi bông siêu dài đạt chứng nhận quốc tế, mềm mượt và bền màu gấp 2 lần.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-ink uppercase tracking-wider mb-1">
                    French Linen Nguyên Bản
                  </h4>
                  <p className="text-stone font-light text-[11px] leading-relaxed">
                    Sợi lanh dệt thưa tự nhiên, mang lại sự thông thoáng tối đa cho khí hậu nhiệt
                    đới.
                  </p>
                </div>
              </div>
              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-ink font-semibold hover:text-sand transition"
                >
                  <span>Tìm Hiểu Về H2T Store</span>
                  <span>→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. PHẦN 4 CAM KẾT DỊCH VỤ */}
      <section className="py-12 sm:py-16 bg-white border-t border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
            {/* Cam kết 1 */}
            <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
              <div className="w-10 h-10 rounded-full bg-washi flex items-center justify-center text-ink mb-3.5">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.25V4.125C14.25 3.504 13.746 3 13.125 3H4.875C4.254 3 3.75 3.504 3.75 4.125v10.5c0 .621.504 1.125 1.125 1.125h1.5"
                  />
                </svg>
              </div>
              <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-ink mb-1">
                Giao Hàng Toàn Quốc
              </h4>
              <p className="text-[11px] text-stone font-light leading-relaxed">
                Miễn phí vận chuyển cho mọi đơn hàng giá trị từ 499.000₫.
              </p>
            </div>

            {/* Cam kết 2 */}
            <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
              <div className="w-10 h-10 rounded-full bg-washi flex items-center justify-center text-ink mb-3.5">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                  />
                </svg>
              </div>
              <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-ink mb-1">
                30 Ngày Đổi Trả
              </h4>
              <p className="text-[11px] text-stone font-light leading-relaxed">
                Đổi size, đổi mẫu linh hoạt tại nhà hoặc tại bất kỳ cửa hàng nào trên toàn quốc.
              </p>
            </div>

            {/* Cam kết 3 */}
            <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
              <div className="w-10 h-10 rounded-full bg-washi flex items-center justify-center text-ink mb-3.5">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-ink mb-1">
                Chất Lượng Đảm Bảo
              </h4>
              <p className="text-[11px] text-stone font-light leading-relaxed">
                100% sợi dệt tự nhiên đạt chứng nhận an toàn, không kích ứng da.
              </p>
            </div>

            {/* Cam kết 4 */}
            <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
              <div className="w-10 h-10 rounded-full bg-washi flex items-center justify-center text-ink mb-3.5">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7.864 4.243A7.5 7.5 0 0119.5 10.5c0 2.92-.556 5.709-1.568 8.268M5.742 6.364A7.465 7.465 0 004.5 10.5a7.464 7.464 0 01-1.15 3.993m1.989 3.559A11.209 11.209 0 008.25 10.5a3.75 3.75 0 117.5 0c0 .527-.021 1.049-.064 1.565M12 10.5a14.94 14.94 0 01-3.6 9.75m6.6-3.75a14.94 14.94 0 01-3 4"
                  />
                </svg>
              </div>
              <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-ink mb-1">
                Chỉnh Sửa Gấu Quần Miễn Phí
              </h4>
              <p className="text-[11px] text-stone font-light leading-relaxed">
                Hỗ trợ lên gấu quần lấy ngay theo đúng số đo cơ thể tại chuỗi cửa hàng.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* MODAL HIỂN THỊ TOÀN BỘ ĐÁNH GIÁ */}
      {isAllReviewsModalOpen && (
        <div
          id="all-reviews-modal"
          className="fixed inset-0 z-[99999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 transition-all duration-300"
          onClick={(e) => {
            if (e.target.id === 'all-reviews-modal') setIsAllReviewsModalOpen(false);
          }}
        >
          <div
            id="all-reviews-dialog"
            className="bg-white w-full max-w-3xl rounded-3xl border border-stone-200 shadow-2xl p-5 sm:p-7 max-h-[85vh] flex flex-col my-auto overflow-hidden"
          >
            <div className="flex items-center justify-between pb-3.5 border-b border-stone-200 shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <h3 className="text-base sm:text-lg font-bold text-ink">
                  Toàn Bộ Cảm Nhận Từ Khách Hàng
                </h3>
                <span className="text-xs text-stone-500 font-mono hidden sm:inline">
                  (12.400+ đánh giá)
                </span>
              </div>
              <button
                type="button"
                id="close-all-reviews-modal"
                onClick={() => setIsAllReviewsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 hover:text-ink flex items-center justify-center text-sm font-bold cursor-pointer transition"
              >
                ✕
              </button>
            </div>

            {/* Thống kê chi tiết điểm số & Tỷ lệ sao */}
            <div className="py-3 px-4 bg-stone-50/80 rounded-2xl border border-stone-200/60 my-3 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 items-center shrink-0">
              <div className="text-center sm:text-left sm:border-r border-stone-200 sm:pr-4">
                <div className="font-editorial text-3xl sm:text-4xl font-light italic text-ink">
                  4.9
                  <span className="text-sm font-sans text-stone-400 font-normal"> / 5.0</span>
                </div>
                <div className="flex text-amber-400 gap-1 justify-center sm:justify-start my-1 text-sm">
                  ★★★★★
                </div>
                <div className="text-[11px] text-stone font-light">12.420 đánh giá chính thức</div>
              </div>
              <div className="sm:col-span-2 space-y-1.5 text-xs text-stone-600">
                <div className="flex items-center gap-2">
                  <span className="w-10 font-mono text-[11px]">5 sao</span>
                  <div className="flex-1 h-2 bg-stone-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full"
                      style={{ width: '94%' }}
                    ></div>
                  </div>
                  <span className="w-8 text-right font-mono text-[11px]">94%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-10 font-mono text-[11px]">4 sao</span>
                  <div className="flex-1 h-2 bg-stone-200 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-400 rounded-full" style={{ width: '5%' }}></div>
                  </div>
                  <span className="w-8 text-right font-mono text-[11px]">5%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-10 font-mono text-[11px]">3 sao</span>
                  <div className="flex-1 h-2 bg-stone-200 rounded-full overflow-hidden">
                    <div className="h-full bg-stone-400 rounded-full" style={{ width: '1%' }}></div>
                  </div>
                  <span className="w-8 text-right font-mono text-[11px]">1%</span>
                </div>
              </div>
            </div>

            {/* Bộ lọc nhanh trong Modal */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 shrink-0 select-none no-scrollbar">
              <button
                type="button"
                onClick={() => setModalStarFilter('all')}
                className={`modal-filter-chip px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                  modalStarFilter === 'all'
                    ? 'bg-ink text-white border-ink'
                    : 'border-stone-200 bg-white text-stone-600 hover:text-ink'
                }`}
              >
                Tất Cả
              </button>
              <button
                type="button"
                onClick={() => setModalStarFilter('5')}
                className={`modal-filter-chip px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                  modalStarFilter === '5'
                    ? 'bg-ink text-white border-ink'
                    : 'border-stone-200 bg-white text-stone-600 hover:text-ink'
                }`}
              >
                5 ⭐ (94%)
              </button>
              <button
                type="button"
                onClick={() => setModalStarFilter('4')}
                className={`modal-filter-chip px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                  modalStarFilter === '4'
                    ? 'bg-ink text-white border-ink'
                    : 'border-stone-200 bg-white text-stone-600 hover:text-ink'
                }`}
              >
                4 ⭐ (5%)
              </button>
              <button
                type="button"
                onClick={() => setModalStarFilter('photo')}
                className={`modal-filter-chip px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                  modalStarFilter === 'photo'
                    ? 'bg-ink text-white border-ink'
                    : 'border-stone-200 bg-white text-stone-600 hover:text-ink'
                }`}
              >
                📷 Có Hình Ảnh Thực Tế
              </button>
            </div>

            {/* Danh sách đánh giá cuộn trong Modal */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1 mt-2 overscroll-contain">
              {allReviewsCombined.map((card) => (
                <div
                  key={card.id}
                  className={`p-4 sm:p-5 rounded-2xl border ${
                    card.isUserReview
                      ? 'border-amber-300 bg-amber-50/40'
                      : 'border-stone-200/80 bg-white'
                  } shadow-2xs space-y-3`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={card.avatar}
                        alt={card.name}
                        className="w-10 h-10 rounded-full object-cover border border-stone-200 shrink-0"
                        onError={(e) => {
                          e.target.src =
                            '/assets/images/avatar/35cd0ce6fa57dc66713a53cba8cf36f4.jpg';
                        }}
                      />
                      <div>
                        <div className="text-xs sm:text-sm font-semibold text-ink flex items-center gap-1.5">
                          <span>{card.name}</span>
                          {card.isUserReview && (
                            <span className="text-[9px] font-bold bg-amber-100 text-amber-800 border border-amber-300 px-1.5 py-0.2 rounded-full">
                              Đánh giá của bạn
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-amber-400 text-xs">★★★★★</span>
                          <span className="text-[11px] text-stone-400 font-light">Đã xác thực</span>
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      ✓ Đã mua
                    </span>
                  </div>
                  <div>
                    <h5 className="text-xs sm:text-sm font-semibold text-ink">{card.headline}</h5>
                    <p className="text-xs text-stone-600 font-light mt-1 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
                    <span className="font-mono">
                      {card.prodTitle} · {card.prodVariant}
                    </span>
                    <Link
                      to={card.prodLink}
                      onClick={() => setIsAllReviewsModalOpen(false)}
                      className="text-ink font-medium hover:underline"
                    >
                      Xem sản phẩm →
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 mt-2 border-t border-stone-200 flex items-center justify-between text-xs text-stone-500 shrink-0">
              <span>Được xác thực bởi hệ thống đơn hàng H2T Store</span>
              <button
                type="button"
                onClick={() => setIsAllReviewsModalOpen(false)}
                className="px-4 py-2 rounded-full bg-stone-100 hover:bg-stone-200 text-ink font-semibold transition cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal viết nhận xét và đánh giá sản phẩm */}
      {writeReviewOpen && (
        <ReviewModal
          isOpen={writeReviewOpen}
          productId="prod-01"
          productName="Áo Khoác Blouson Cản Gió"
          productImage="https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=200&auto=format&fit=crop"
          variant="Màu: Xanh Sage Dịu Mát / Size: L"
          onClose={() => setWriteReviewOpen(false)}
          onSubmitted={() => {
            syncUserReviews();
            setWriteReviewOpen(false);
          }}
        />
      )}
    </main>
  );
}
