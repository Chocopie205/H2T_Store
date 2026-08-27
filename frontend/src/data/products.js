export const CATEGORIES = [
  { id: 'all', name: 'Tất Cả Sản Phẩm', nameEn: 'ALL PRODUCTS', description: 'Bộ sưu tập đầy đủ thời trang tối giản H2T FASHION', descriptionEn: 'Complete collection of H2T FASHION minimalist editorial apparel' },
  { id: 'men', name: 'Thời Trang Nam', nameEn: 'MEN COLLECTION', description: 'Bộ sưu tập áo thun, sơ mi, quần âu, jeans & áo khoác may đo chuẩn phom Nam', descriptionEn: 'Curated menswear featuring tailored t-shirts, dress shirts, denim & outerwear' },
  { id: 'women', name: 'Thời Trang Nữ', nameEn: 'WOMEN COLLECTION', description: 'Bộ sưu tập đầm thiết kế, chân váy & trang phục nữ thanh lịch sang trọng', descriptionEn: 'Elegant women dresses, skirts & luxury contemporary tailoring' },
  { id: 'sale', name: 'Khuyến Mãi & Ưu Đãi', nameEn: 'SALE & PROMOTIONS', description: 'Các sản phẩm thời trang cao cấp đang trong chương trình giảm giá đặc biệt của H2T FASHION', descriptionEn: 'Exclusive discounted luxury fashion items from H2T FASHION' },
  { id: 't-shirts', name: 'T-Shirts', nameEn: 'T-SHIRTS', description: 'Áo thun phong cách tối giản, chất liệu Cotton Supima cao cấp', descriptionEn: 'Minimalist T-Shirts crafted from premium Supima Cotton' },
  { id: 'shirts', name: 'Shirts', nameEn: 'SHIRTS', description: 'Áo sơ mi may đo tinh tế, phom dáng hiện đại', descriptionEn: 'Tailored dress shirts with contemporary modern silhouettes' },
  { id: 'pants', name: 'Pants', nameEn: 'PANTS & TROUSERS', description: 'Quần âu & quần vải may đo chuẩn phom dáng', descriptionEn: 'Tailored trousers & minimalist pants' },
  { id: 'jeans', name: 'Jeans', nameEn: 'DENIM & JEANS', description: 'Quần jeans Denim mài thủ công, độ bền cao', descriptionEn: 'Hand-finished premium denim jeans' },
  { id: 'jackets', name: 'Jackets', nameEn: 'JACKETS & BLAZERS', description: 'Áo khoác Blazer, Leather & Minimalist Outerwear', descriptionEn: 'Structured blazers, leather & minimalist outerwear' },
  { id: 'hoodies', name: 'Hoodies', nameEn: 'HOODIES & SWEATS', description: 'Áo hoodie phom rộng Heavyweight tối giản', descriptionEn: 'Heavyweight oversized minimalist hoodies' },
  { id: 'sweaters', name: 'Sweaters', nameEn: 'SWEATERS & KNITWEAR', description: 'Áo len đan Knitwear chất liệu Cashmere & Merino', descriptionEn: 'Fine Cashmere & Merino wool knitwear' },
  { id: 'dresses', name: 'Dresses', nameEn: 'DRESSES', description: 'Đầm thiết kế dáng suông thanh lịch & sang trọng', descriptionEn: 'Elegant minimalist designer dresses' },
  { id: 'skirts', name: 'Skirts', nameEn: 'SKIRTS', description: 'Chân váy may đo phong cách High-End Editorial', descriptionEn: 'High-end editorial tailored skirts' },
  { id: 'accessories', name: 'Accessories', nameEn: 'ACCESSORIES', description: 'Phụ kiện da thật, thắt lưng, túi xách & kính mát', descriptionEn: 'Genuine leather belts, bags & editorial eyewear' },
];

export const PRODUCTS = [
  {
    id: 'h2t-001',
    name: 'Áo Thun Heavyweight Minimalist Cotton',
    nameEn: 'Heavyweight Minimalist Cotton T-Shirt',
    category: 't-shirts',
    price: 490000,
    originalPrice: 590000,
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Onyx Black', hex: '#111111' },
      { name: 'Concrete Gray', hex: '#888888' }
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    tag: 'BEST SELLER',
    isNew: false,
    rating: 4.9,
    reviewsCount: 42,
    material: '100% Organic Supima Cotton 280GSM',
    description: 'Áo thun phom Boxy Fit chuẩn phong cách Editorial Minimalism. Chất liệu Supima Cotton định lượng cao giữ phom vượt trội sau nhiều lần giặt.',
    descriptionEn: 'Boxy fit T-Shirt in Editorial Minimalism style. Heavyweight Supima Cotton holds structure exceptionally through washes.',
    careInstructions: 'Giặt máy ở nhiệt độ thường 30°C. Không dùng chất tẩy mạnh. Sấy ở nhiệt độ thấp.'
  },
  {
    id: 'h2t-002',
    name: 'Áo Sơ Mi Silk-Blend Cuban Collar',
    nameEn: 'Silk-Blend Cuban Collar Shirt',
    category: 'shirts',
    price: 890000,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Onyx Black', hex: '#111111' },
      { name: 'Champagne Beige', hex: '#E5DDCB' }
    ],
    sizes: ['M', 'L', 'XL'],
    tag: 'NEW ARRIVAL',
    isNew: true,
    rating: 5.0,
    reviewsCount: 18,
    material: '70% Cotton Premium, 30% Silk',
    description: 'Sơ mi cổ Cuban sang trọng nhẹ nhàng. Bề mặt vải óng ánh tự nhiên, phom rủ mềm mại tạo nét thanh lịch tuyệt đối.',
    descriptionEn: 'Elegant resort Cuban collar shirt. Natural silk luster with fluid drape for relaxed elegance.',
    careInstructions: 'Nên giặt tay hoặc giặt khô. Ủi hơi nước ở nhiệt độ nhẹ.'
  },
  {
    id: 'h2t-003',
    name: 'Quần Âu Pleated Straight Trousers',
    nameEn: 'Pleated Straight Suit Trousers',
    category: 'pants',
    price: 1150000,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Midnight Charcoal', hex: '#222222' },
      { name: 'Warm Taupe', hex: '#8C8275' }
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    tag: 'LIMITED',
    isNew: false,
    rating: 4.8,
    reviewsCount: 31,
    material: 'Wool-Blend Suiting Fabric',
    description: 'Quần tây xếp ly cao cấp phom ống đứng relaxed fit. Chi tiết cạp chun ẩn phía sau tạo sự thoải mái cả ngày dài làm việc.',
    descriptionEn: 'Tailored pleated trousers in straight relaxed fit. Hidden elastic waistband for supreme comfort.',
    careInstructions: 'Giặt khô để giữ ly quần sắc nét nhất.'
  },
  {
    id: 'h2t-004',
    name: 'Quần Jeans Raw Denim Straight-Leg',
    nameEn: 'Raw Denim Straight-Leg Jeans',
    category: 'jeans',
    price: 1290000,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Raw Indigo', hex: '#1C2841' },
      { name: 'Washed Black', hex: '#333333' }
    ],
    sizes: ['29', '30', '31', '32', '33'],
    tag: 'NEW ARRIVAL',
    isNew: true,
    rating: 4.9,
    reviewsCount: 27,
    material: '14oz Japanese Selvedge Denim',
    description: 'Quần Jeans Denim nguyên bản sản xuất từ sợi vải Nhật Bản. Phom dáng suông cổ điển càng mặc càng có viền fade cá tính.',
    descriptionEn: 'Authentic 14oz Japanese selvedge raw denim. Classic straight silhouette that develops unique patina over time.',
    careInstructions: 'Lộn trái giặt nước lạnh với các sản phẩm cùng màu.'
  },
  {
    id: 'h2t-005',
    name: 'Áo Khoác Oversized Wool Tailored Blazer',
    nameEn: 'Oversized Wool Tailored Blazer',
    category: 'jackets',
    price: 2450000,
    originalPrice: 2800000,
    image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Onyx Black', hex: '#111111' },
      { name: 'Camel Tan', hex: '#C19A6B' }
    ],
    sizes: ['S', 'M', 'L'],
    tag: 'EDITORIAL CHOICE',
    isNew: false,
    rating: 5.0,
    reviewsCount: 54,
    material: '80% Premium Merino Wool, 20% Polyester',
    description: 'Blazer dáng oversized kiến trúc với đệm vai dựng tay thủ công. Thiết kế 2 hàng khuy tinh giản cho diện mạo thời thượng.',
    descriptionEn: 'Architectural oversized blazer crafted with padded shoulders. Double-breasted minimalist closure.',
    careInstructions: 'Chỉ giặt khô chuyên nghiệp.'
  },
  {
    id: 'h2t-006',
    name: 'Áo Hoodie Heavyweight Fleece Loose Fit',
    nameEn: 'Heavyweight Fleece Loose Fit Hoodie',
    category: 'hoodies',
    price: 850000,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Ash Charcoal', hex: '#3A3B3C' },
      { name: 'Off-White', hex: '#F0EFEA' }
    ],
    sizes: ['M', 'L', 'XL', 'XXL'],
    tag: 'HOT',
    isNew: false,
    rating: 4.7,
    reviewsCount: 39,
    material: '400GSM Cotton Terry Fleece',
    description: 'Hoodie định lượng cực dầy dặn không xù lông. Thiết kế mũ 2 lớp đứng dáng không dây rút chuẩn tối giản modern streetwear.',
    descriptionEn: 'Ultra-heavyweight 400GSM fleece hoodie. Double-layer structured hood without drawstrings.',
    careInstructions: 'Giặt máy chế độ nhẹ, lộn mặt trái khi giặt.'
  },
  {
    id: 'h2t-007',
    name: 'Áo Len Ribbed Knit Cashmere Sweater',
    nameEn: 'Ribbed Knit Cashmere Sweater',
    category: 'sweaters',
    price: 1390000,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Ivory White', hex: '#FFFFF0' },
      { name: 'Graphite Black', hex: '#1C1C1C' }
    ],
    sizes: ['S', 'M', 'L'],
    tag: 'NEW ARRIVAL',
    isNew: true,
    rating: 4.9,
    reviewsCount: 15,
    material: '30% Mongolian Cashmere, 70% Fine Merino Wool',
    description: 'Áo len cổ tròn dệt kim sọc gân cổ điển. Chất liệu Cashmere pha Wool siêu mềm mịn, giữ ấm tuyệt vời mà vẫn nhẹ thoáng.',
    descriptionEn: 'Classic ribbed crewneck knit sweater. Blend of Mongolian cashmere and merino wool for lightweight warmth.',
    careInstructions: 'Giặt tay nhẹ nhàng bằng dầu gội hoặc nước giặt đồ len.'
  },
  {
    id: 'h2t-008',
    name: 'Đầm Dáng Suông Silk Slip Dress Elegance',
    nameEn: 'Silk Slip Dress Elegance',
    category: 'dresses',
    price: 1650000,
    originalPrice: 1950000,
    image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Midnight Black', hex: '#0B0C10' },
      { name: 'Emerald Green', hex: '#046307' }
    ],
    sizes: ['XS', 'S', 'M'],
    tag: 'EDITORIAL CHOICE',
    isNew: false,
    rating: 5.0,
    reviewsCount: 22,
    material: '100% Mulberry Silk Satin',
    description: 'Đầm lụa dáng suông tôn đường nét tự nhiên của cơ thể. Cắt xéo vải (bias-cut) tạo chuyển động uyển chuyển quyến rũ.',
    descriptionEn: 'Mulberry silk slip dress with bias-cut silhouette that drapes effortlessly.',
    careInstructions: 'Giặt khô hoặc giặt tay với sữa tắm em bé.'
  },
  {
    id: 'h2t-009',
    name: 'Chân Váy Pleated Midi Skirt Structural',
    nameEn: 'Structural Pleated Midi Skirt',
    category: 'skirts',
    price: 980000,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Onyx Black', hex: '#111111' },
      { name: 'Stone Sand', hex: '#D2B48C' }
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    tag: 'NEW ARRIVAL',
    isNew: true,
    rating: 4.8,
    reviewsCount: 19,
    material: 'High-Density Poly-Viscose Blend',
    description: 'Chân váy dập nếp xếp ly kiến trúc độ dài midi. Giữ phom dáng sắc nét bất kể hoạt động cả ngày dài.',
    descriptionEn: 'High-density architectural pleated midi skirt. Holds crisp knife pleats through daily movement.',
    careInstructions: 'Giặt treo thẳng đứng, tránh vắt xoắn mạnh.'
  },
  {
    id: 'h2t-010',
    name: 'Túi Xách Da Thuộc Minimalist Leather Tote',
    nameEn: 'Minimalist Full-Grain Leather Tote',
    category: 'accessories',
    price: 1890000,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Full Grain Black', hex: '#111111' },
      { name: 'Cognac Brown', hex: '#8B4513' }
    ],
    sizes: ['One Size'],
    tag: 'BEST SELLER',
    isNew: false,
    rating: 4.9,
    reviewsCount: 64,
    material: '100% Genuine Full-Grain Calfskin Leather',
    description: 'Túi tote da bò nguyên tấm nguyên bản. Sức chứa rộng rãi đựng vừa Laptop 16 inch cùng nhiều phụ kiện hàng ngày.',
    descriptionEn: 'Full-grain leather tote bag with spacious interior capable of housing up to 16-inch laptops.',
    careInstructions: 'Vệ sinh bằng kem dưỡng da chuyên dụng 3 tháng/lần.'
  },
  {
    id: 'h2t-011',
    name: 'Áo Sơ Mi Tailored Poplin French Cuff',
    nameEn: 'Tailored Egyptian Cotton Poplin Shirt',
    category: 'shirts',
    price: 950000,
    originalPrice: 1100000,
    image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Sky Blue', hex: '#87CEEB' }
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    tag: 'CLASSIC',
    isNew: false,
    rating: 4.9,
    reviewsCount: 38,
    material: '100% Egyptian Cotton Poplin',
    description: 'Sơ mi vải Poplin Ai Cập 120s mỏng nhẹ mịn màng. Cổ áo đệm dựng chìm sọc sắc nét phù hợp mọi dịp công sở cao cấp.',
    descriptionEn: 'Fine 120s Egyptian cotton poplin dress shirt. Structured collar for formal & high-end business attire.',
    careInstructions: 'Ủi khi vải còn hơi ẩm để phẳng phiu tuyệt đối.'
  },
  {
    id: 'h2t-012',
    name: 'Áo Khoác Double-Breasted Trench Coat',
    nameEn: 'Double-Breasted Heritage Trench Coat',
    category: 'jackets',
    price: 3200000,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Khaki Beige', hex: '#C3B091' },
      { name: 'Nero Black', hex: '#111111' }
    ],
    sizes: ['S', 'M', 'L'],
    tag: 'EDITORIAL CHOICE',
    isNew: true,
    rating: 5.0,
    reviewsCount: 45,
    material: 'Water-Repellent Cotton Gabardine',
    description: 'Áo Trench Coat dáng dài cổ điển chống thấm nhẹ. Đai lưng thắt nút tôn dáng cùng vai cài khuy quân đội cổ điển.',
    descriptionEn: 'Water-repellent cotton gabardine trench coat. Double-breasted closure with belted waist.',
    careInstructions: 'Giặt khô chuyên nghiệp.'
  }
];

export const LOOKBOOK_ITEMS = [
  {
    id: 1,
    title: 'THE MONOCHROME ESSENCE',
    subtitle: 'Fall / Winter 2026 Collection',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1200&auto=format&fit=crop',
    linkCategory: 'jackets'
  },
  {
    id: 2,
    title: 'SUITING ARCHITECTURE',
    subtitle: 'Precision Tailoring & Modern Silhouettes',
    image: 'https://images.unsplash.com/photo-1488161628813-04466f872be2?q=80&w=1200&auto=format&fit=crop',
    linkCategory: 'pants'
  },
  {
    id: 3,
    title: 'HIGH-TOUCH LEATHERWARES',
    subtitle: 'Handcrafted Accessories & Footwear',
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=1200&auto=format&fit=crop',
    linkCategory: 'accessories'
  }
];
