export const CATEGORIES = [
  { id: 'all', name: 'Tất Cả Sản Phẩm', nameEn: 'ALL PRODUCTS', description: 'Bộ sưu tập đầy đủ thời trang tối giản H2T FASHION', descriptionEn: 'Complete collection of H2T FASHION minimalist editorial apparel' },
  { id: 'men', name: 'Thời Trang Nam', nameEn: 'MEN COLLECTION', description: 'Bộ sưu tập áo thun, sơ mi, quần âu, jeans & áo khoác may đo chuẩn phom Nam', descriptionEn: 'Curated menswear featuring tailored t-shirts, dress shirts, denim & outerwear' },
  { id: 'women', name: 'Thời Trang Nữ', nameEn: 'WOMEN COLLECTION', description: 'Bộ sưu tập đầm thiết kế, chân váy & trang phục nữ thanh lịch sang trọng', descriptionEn: 'Elegant women dresses, skirts & luxury contemporary tailoring' },
  { id: 'sale', name: 'Khuyến Mãi & Ưu Đãi', nameEn: 'SALE & PROMOTIONS', description: 'Các sản phẩm thời trang cao cấp đang trong chương trình giảm giá đặc biệt của H2T FASHION', descriptionEn: 'Exclusive discounted luxury fashion items from H2T FASHION' },
  { id: 't-shirts', name: 'T-Shirts & Polo', nameEn: 'T-SHIRTS & POLO', description: 'Áo thun phong cách tối giản, chất liệu Cotton Supima cao cấp', descriptionEn: 'Minimalist T-Shirts crafted from premium Supima Cotton' },
  { id: 'shirts', name: 'Sơ Mi & Blazer', nameEn: 'SHIRTS & BLAZERS', description: 'Áo sơ mi may đo tinh tế, phom dáng hiện đại', descriptionEn: 'Tailored dress shirts with contemporary modern silhouettes' },
  { id: 'pants', name: 'Quần Âu & Kaki', nameEn: 'PANTS & TROUSERS', description: 'Quần âu & quần vải may đo chuẩn phom dáng', descriptionEn: 'Tailored trousers & minimalist pants' },
  { id: 'jeans', name: 'Quần Jeans', nameEn: 'DENIM & JEANS', description: 'Quần jeans Denim mài thủ công, độ bền cao', descriptionEn: 'Hand-finished premium denim jeans' },
  { id: 'jackets', name: 'Áo Khoác Ngoài', nameEn: 'JACKETS & OUTERWEAR', description: 'Áo khoác Blazer, Leather & Minimalist Outerwear', descriptionEn: 'Structured blazers, leather & minimalist outerwear' },
  { id: 'hoodies', name: 'Hoodies & Sweaters', nameEn: 'HOODIES & SWEATERS', description: 'Áo hoodie phom rộng Heavyweight tối giản', descriptionEn: 'Heavyweight oversized minimalist hoodies' },
  { id: 'dresses', name: 'Đầm & Chân Váy', nameEn: 'DRESSES & SKIRTS', description: 'Đầm thiết kế dáng suông thanh lịch & sang trọng', descriptionEn: 'Elegant minimalist designer dresses' },
  { id: 'accessories', name: 'Phụ Kiện Da', nameEn: 'ACCESSORIES', description: 'Phụ kiện da thật, thắt lưng, túi xách & kính mát', descriptionEn: 'Genuine leather belts, bags & editorial eyewear' },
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
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=800&auto=format&fit=crop'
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
    nameEn: 'Selvedge Raw Denim Straight Jeans',
    category: 'jeans',
    price: 1250000,
    originalPrice: 1450000,
    image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Deep Indigo', hex: '#1C2833' },
      { name: 'Washed Black', hex: '#2C2C2C' }
    ],
    sizes: ['29', '30', '31', '32', '34'],
    tag: 'SALE 15%',
    isNew: false,
    rating: 4.9,
    reviewsCount: 56,
    material: '100% Japanese Selvedge Denim 13.5oz',
    description: 'Vải Denim thô dệt con thoi chuẩn truyền thống Nhật Bản. Độ bền trường tồn, phai màu tự nhiên theo từng vóc dáng người mặc qua năm tháng.',
    descriptionEn: 'Authentic 13.5oz Japanese shuttle-loom denim. Natural fading personalized to the wearer.',
    careInstructions: 'Hạn chế giặt nước nóng. Phơi mặt trái nơi thoáng mát.'
  },
  {
    id: 'h2t-005',
    name: 'Áo Blazer Wool Tailored Oversized',
    nameEn: 'Oversized Wool Tailored Blazer',
    category: 'jackets',
    price: 2450000,
    originalPrice: 2850000,
    image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Nero Black', hex: '#111111' },
      { name: 'Muted Camel', hex: '#A38058' }
    ],
    sizes: ['S', 'M', 'L'],
    tag: 'BEST SELLER',
    isNew: false,
    rating: 5.0,
    reviewsCount: 68,
    material: '80% Fine Wool, 20% Silk Lining',
    description: 'Chiếc áo Blazer phom rộng phi giới tính mang đậm phong cách sàn diễn Haute Couture. Cầu vai độn nhẹ tạo cấu trúc vững chãi đầy uy quyền.',
    descriptionEn: 'Unisex oversized structured blazer in fine wool. Light shoulder pads create an architectural silhouette.',
    careInstructions: 'Chỉ giặt khô chuyên dụng tại tiệm giặt uy tín.'
  },
  {
    id: 'h2t-006',
    name: 'Áo Len Knitwear Cashmere Touch',
    nameEn: 'Cashmere-Touch Relaxed Knit Sweater',
    category: 'hoodies',
    price: 980000,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Alabaster White', hex: '#F2EFE9' },
      { name: 'Oatmeal', hex: '#D2B48C' }
    ],
    sizes: ['M', 'L', 'XL'],
    tag: 'WINTER 2026',
    isNew: true,
    rating: 4.8,
    reviewsCount: 22,
    material: 'Superfine Merino Wool Blend',
    description: 'Chất len đan dệt kim mềm mịn như Cashmere, không gây ngứa dặm. Giữ ấm tuyệt đối nhưng vẫn đảm bảo độ thoáng khí nhẹ nhàng.',
    descriptionEn: 'Ultra-soft superfine merino blend knitwear. Hypoallergenic, breathable, and wonderfully warm.',
    careInstructions: 'Giặt tay nhẹ nhàng trong nước lạnh. Phơi phẳng trên mặt phẳng ngang.'
  },
  {
    id: 'h2t-007',
    name: 'Đầm Lụa Satin Slip Dress Cắt Xéo',
    nameEn: 'Bias-Cut Silk Satin Slip Dress',
    category: 'dresses',
    price: 1650000,
    originalPrice: 1950000,
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Champagne Gold', hex: '#E7D8C9' },
      { name: 'Midnight Black', hex: '#111111' }
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    tag: 'EDITORIAL CHOICE',
    isNew: true,
    rating: 5.0,
    reviewsCount: 39,
    material: '100% Mulberry Silk Satin 19mm',
    description: 'Đầm lụa cắt xéo góc 45 độ tôn vinh trọn vẹn đường cong phái đẹp. Bề mặt óng ả mềm mại lướt trên làn da như nước.',
    descriptionEn: 'Bias-cut 100% mulberry silk dress. Flows with movement for effortless evening glamour.',
    careInstructions: 'Chỉ giặt hấp khô cao cấp.'
  },
  {
    id: 'h2t-008',
    name: 'Áo Hoodie Heavyweight Boxy Fleece',
    nameEn: 'Heavyweight Boxy Drop-Shoulder Hoodie',
    category: 'hoodies',
    price: 850000,
    originalPrice: 950000,
    image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Washed Charcoal', hex: '#333333' },
      { name: 'Sand Khaki', hex: '#C2B280' }
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    tag: 'NEW 2026',
    isNew: true,
    rating: 4.9,
    reviewsCount: 29,
    material: '100% French Terry Cotton 450GSM',
    description: 'Chiếc Hoodie định lượng cực nặng 450GSM phom đứng cực kỳ cứng cáp. Không xù lông, không chảy nhão dù sau nhiều năm sử dụng.',
    descriptionEn: '450GSM ultra-heavyweight french terry cotton hoodie. Structured double-layered hood.',
    careInstructions: 'Lộn trái khi giặt máy. Phơi trong bóng râm.'
  },
  {
    id: 'h2t-009',
    name: 'Chân Váy Xếp Ly Maxi Pleated Skirt',
    nameEn: 'Accordion Pleated Maxi Skirt',
    category: 'dresses',
    price: 1250000,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Jet Black', hex: '#0D0D0D' },
      { name: 'Ivory Cream', hex: '#FFFFF0' }
    ],
    sizes: ['S', 'M', 'L'],
    tag: 'EXCLUSIVE',
    isNew: false,
    rating: 4.9,
    reviewsCount: 25,
    material: 'Structured Memory Crepe',
    description: 'Chân váy xếp ly nhuyễn accordion chuẩn phom dáng thanh lịch. Thiết kế cạp cao hack dáng hoàn hảo.',
    descriptionEn: 'High-waisted accordion pleated maxi skirt with flowing movement.',
    careInstructions: 'Ủi hơi nước đứng, không ủi trực tiếp đè nếp.'
  },
  {
    id: 'h2t-010',
    name: 'Áo Polo Dệt Kim Cotton Mercerized',
    nameEn: 'Mercerized Cotton Knit Polo',
    category: 't-shirts',
    price: 690000,
    originalPrice: 790000,
    image: 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1581655353564-df123a1eb820?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Olive Green', hex: '#556B2F' },
      { name: 'Navy Blue', hex: '#000080' },
      { name: 'Black', hex: '#111111' }
    ],
    sizes: ['M', 'L', 'XL'],
    tag: 'BEST SELLER',
    isNew: false,
    rating: 5.0,
    reviewsCount: 52,
    material: '100% Mercerized Cotton',
    description: 'Vải Cotton xử lý bóng Mercerized tạo ánh sáng tự nhiên sang trọng. Cổ bẻ dệt liền khối không quăn mép.',
    descriptionEn: 'Luxury mercerized cotton knit polo with seamless rib collar.',
    careInstructions: 'Giặt máy chế độ nhẹ, không vắt xoắn.'
  },
  {
    id: 'h2t-011',
    name: 'Túi Da Bò Thật Minimalist Tote',
    nameEn: 'Full-Grain Leather Minimalist Tote',
    category: 'accessories',
    price: 2100000,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Cognac Brown', hex: '#9E472A' },
      { name: 'Nero Black', hex: '#111111' }
    ],
    sizes: ['OneSize'],
    tag: 'HANDCRAFTED',
    isNew: false,
    rating: 5.0,
    reviewsCount: 34,
    material: '100% Full-Grain Italian Leather',
    description: 'Chất da bò nguyên tấm nhập khẩu Ý. Thiết kế tối giản chứa vừa Laptop 15 inch cùng ngăn phụ thông minh.',
    descriptionEn: 'Full-grain Italian leather tote bag designed for daily essentials and 15-inch laptop.',
    careInstructions: 'Dùng xi dưỡng đồ da định kỳ.'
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
  },
  {
    id: 'h2t-013',
    name: 'Áo Sơ Mi Linen Pháp Dệt Thủ Công',
    nameEn: 'French Linen Relaxed Resort Shirt',
    category: 'shirts',
    price: 790000,
    originalPrice: 920000,
    image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Sand White', hex: '#FAF9F6' },
      { name: 'Sky Blue', hex: '#87CEEB' }
    ],
    sizes: ['M', 'L', 'XL'],
    tag: 'SUMMER 2026',
    isNew: true,
    rating: 4.9,
    reviewsCount: 38,
    material: '100% Pure Normandy French Linen',
    description: 'Vải Linen mộc nhập khẩu vùng Normandy Pháp thoáng mát, hút ẩm vượt trội cho những ngày hè năng động.',
    descriptionEn: 'Pure Normandy French linen shirt crafted for relaxed breathable summer luxury.',
    careInstructions: 'Giặt tay với nước mát, phơi tự nhiên.'
  },
  {
    id: 'h2t-014',
    name: 'Quần Khaki Chino Dáng Tapered Fit',
    nameEn: 'Tapered Fit Cotton Chino Trousers',
    category: 'pants',
    price: 850000,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Dark Navy', hex: '#0B1B3D' },
      { name: 'Camel Tan', hex: '#C19A6B' }
    ],
    sizes: ['29', '30', '31', '32', '34'],
    tag: 'NEW 2026',
    isNew: true,
    rating: 4.8,
    reviewsCount: 19,
    material: '98% Cotton Spun, 2% Elastane Co-stretch',
    description: 'Quần Chino ôm nhẹ về gấu chân, co giãn nhẹ nhàng giúp vận động linh hoạt tuyệt đối suốt cả ngày.',
    descriptionEn: 'Smart tapered chinos with comfortable 2-way stretch for modern city lifestyle.',
    careInstructions: 'Giặt máy chế độ thường, ủi nhiệt độ vừa.'
  },
  {
    id: 'h2t-015',
    name: 'Áo Khoác Da Thật Biker Leather Jacket',
    nameEn: 'Heritage Lambskin Biker Jacket',
    category: 'jackets',
    price: 4500000,
    originalPrice: 5200000,
    image: 'https://images.unsplash.com/photo-1520975954732-35dd22299614?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1520975954732-35dd22299614?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Midnight Black', hex: '#0A0A0A' }
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    tag: 'VIP EXCLUSIVE',
    isNew: false,
    rating: 5.0,
    reviewsCount: 88,
    material: '100% Genuine Lambskin Leather',
    description: 'Da cừu non cao cấp nguyên tấm siêu mềm mại, khóa kéo YKK mạ crom bóng bẩy đầy cá tính và quyền lực.',
    descriptionEn: 'Ultra-soft full grain lambskin leather biker jacket with polished silver hardware.',
    careInstructions: 'Bảo quản nơi khô ráo, tránh ánh nắng trực tiếp và lau bằng dung dịch chuyên dụng.'
  },
  {
    id: 'h2t-016',
    name: 'Quần Shorts Linen Lưng Thun Thư Thái',
    nameEn: 'Elastic Waist Pure Linen Shorts',
    category: 'pants',
    price: 520000,
    originalPrice: 620000,
    image: 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Natural Sand', hex: '#E6D7C3' },
      { name: 'Dark Olive', hex: '#3B443B' }
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    tag: 'SALE 15%',
    isNew: false,
    rating: 4.9,
    reviewsCount: 46,
    material: '100% Natural Breathable Linen',
    description: 'Phom quần shorts lửng ngang gối thư thái cho những chuyến du lịch nghỉ dưỡng hoặc dạo phố cuối tuần.',
    descriptionEn: 'Relaxed linen shorts with drawstring waistband for holiday comfort.',
    careInstructions: 'Giặt nhẹ tay, phơi trong râm.'
  },
  {
    id: 'h2t-017',
    name: 'Đầm Dệt Kim Ribbed Knit Midi Dress',
    nameEn: 'Ribbed Knit Sleeveless Midi Dress',
    category: 'dresses',
    price: 1350000,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1496747611176-843222e1e57c?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Warm Cream', hex: '#FFFDD0' },
      { name: 'Mocha Brown', hex: '#4A3728' }
    ],
    sizes: ['XS', 'S', 'M'],
    tag: 'BEST SELLER',
    isNew: true,
    rating: 4.9,
    reviewsCount: 57,
    material: '85% Viscose EcoVero, 15% Nylon',
    description: 'Đầm len gân sát nách tôn trọn vóc dáng quyến rũ, chất sợi EcoVero thân thiện môi trường mềm như mây.',
    descriptionEn: 'Sleeveless ribbed knit midi dress offering a flattering body-contouring silhouette.',
    careInstructions: 'Giặt tay nhẹ, sấy phẳng ngang.'
  },
  {
    id: 'h2t-018',
    name: 'Kính Mát Minimalist Acetate Black',
    nameEn: 'Handmade Acetate Square Sunglasses',
    category: 'accessories',
    price: 1250000,
    originalPrice: 1500000,
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Glossy Black', hex: '#000000' },
      { name: 'Tortoise Brown', hex: '#704214' }
    ],
    sizes: ['OneSize'],
    tag: 'UV400 PRO',
    isNew: false,
    rating: 5.0,
    reviewsCount: 63,
    material: 'Italian Mazzucchelli Acetate & UV400 Polarized Lenses',
    description: 'Gọng kính cắt gọt thủ công từ Acetate Ý nguyên khối, tròng chống tia UV400 bảo vệ mắt hoàn hảo.',
    descriptionEn: 'Hand-cut Italian acetate sunglasses with polarized UV400 protective lenses.',
    careInstructions: 'Lau bằng khăn microfiber chuyên dụng kèm theo hộp.'
  },
  {
    id: 'h2t-019',
    name: 'Áo Khoác Denim Jacket Vintage Wash',
    nameEn: 'Vintage Washed Heavy Denim Jacket',
    category: 'jackets',
    price: 1450000,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Vintage Blue', hex: '#4682B4' }
    ],
    sizes: ['M', 'L', 'XL'],
    tag: 'LIMITED DROP',
    isNew: true,
    rating: 4.8,
    reviewsCount: 33,
    material: '100% Ring-Spun Cotton Denim',
    description: 'Áo khoác bò mài hiệu ứng cổ điển, phom Boxy chuẩn chỉnh tạo điểm nhấn ấn tượng cho mọi set đồ.',
    descriptionEn: 'Vintage faded boxy denim jacket with custom antique brass button hardware.',
    careInstructions: 'Giặt lộn mặt trái, tránh sấy nhiệt độ cao.'
  },
  {
    id: 'h2t-020',
    name: 'Thắt Lưng Da Bò Ý Khóa Kim Loại Mờ',
    nameEn: 'Italian Bridle Leather Minimalist Belt',
    category: 'accessories',
    price: 750000,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1624222247344-550fb60583dc?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Black', hex: '#111111' },
      { name: 'Dark Tan', hex: '#5C4033' }
    ],
    sizes: ['90cm', '100cm', '110cm'],
    tag: 'NEW 2026',
    isNew: false,
    rating: 4.9,
    reviewsCount: 41,
    material: '100% Full-Grain Vegetable Tanned Leather',
    description: 'Mặt khóa đồng xước mờ tinh tế, bản da 3.2cm chuẩn phong cách công sở và sự kiện lịch lãm.',
    descriptionEn: 'Classic 3.2cm vegetable-tanned bridle leather belt with brushed gunmetal buckle.',
    careInstructions: 'Tránh ngâm nước, lau bằng dầu dưỡng đồ da.'
  },
  {
    id: 'h2t-021',
    name: 'Áo Sơ Mi Cổ Trụ Mandarin Collar Shirt',
    nameEn: 'Pure Linen Mandarin Collar Shirt',
    category: 'shirts',
    price: 720000,
    originalPrice: 850000,
    image: 'https://images.unsplash.com/photo-1589310243389-96a5483213a8?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1589310243389-96a5483213a8?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Pearl White', hex: '#FDFDFD' },
      { name: 'Sage Green', hex: '#9CAF88' }
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    tag: 'SALE 15%',
    isNew: false,
    rating: 4.9,
    reviewsCount: 37,
    material: '100% Premium Cotton Slub',
    description: 'Thiết kế cổ tàu tối giản mang lại diện mạo đĩnh đạc, hiện đại và trẻ trung cho phái mạnh.',
    descriptionEn: 'Minimalist mandarin collar shirt crafted with lightweight breathable cotton slub.',
    careInstructions: 'Giặt máy chế độ nhẹ, ủi hơi nước.'
  },
  {
    id: 'h2t-022',
    name: 'Quần Âu Nữ Ống Rộng Wide-Leg High-Waist',
    nameEn: 'High-Waisted Wide Leg Tailored Trousers',
    category: 'pants',
    price: 1190000,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Ivory White', hex: '#FFFFF0' },
      { name: 'Charcoal Black', hex: '#1C1C1C' }
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    tag: 'EDITORIAL CHOICE',
    isNew: true,
    rating: 5.0,
    reviewsCount: 51,
    material: 'Crepe Poly-Wool Suiting',
    description: 'Quần ống rộng cạp cao hack chiều cao vượt bậc, chất vải suôn rủ đứng dáng không nhăn nhàu.',
    descriptionEn: 'Architectural high-waisted wide-leg trousers that elongate the figure effortlessly.',
    careInstructions: 'Giặt hấp khô hoặc giặt tay nước mát.'
  },
  {
    id: 'h2t-023',
    name: 'Áo Thun Graphic Monogram Atelier',
    nameEn: 'Atelier Monogram Heavyweight Tee',
    category: 't-shirts',
    price: 550000,
    originalPrice: 650000,
    image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Vintage Black', hex: '#1B1B1B' },
      { name: 'Off-White', hex: '#FAF0E6' }
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    tag: 'LIMITED DROP',
    isNew: true,
    rating: 4.8,
    reviewsCount: 28,
    material: '100% Combed Cotton 260GSM',
    description: 'Họa tiết in nổi Monogram Atelier đặc trưng của H2T bằng công nghệ in lụa thủ công sắc nét.',
    descriptionEn: 'Signature Atelier embossed graphic tee in 260GSM heavyweight combed cotton.',
    careInstructions: 'Giặt lộn mặt trái, không ủi trực tiếp lên hình in.'
  },
  {
    id: 'h2t-024',
    name: 'Áo Cardigan Dệt Kim Cổ V Thắt Nút',
    nameEn: 'Button-Up Fine Knit Wool Cardigan',
    category: 'hoodies',
    price: 1100000,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?q=80&w=800&auto=format&fit=crop'
    ],
    colors: [
      { name: 'Camel Tan', hex: '#C19A6B' },
      { name: 'Forest Green', hex: '#228B22' }
    ],
    sizes: ['S', 'M', 'L'],
    tag: 'NEW 2026',
    isNew: true,
    rating: 5.0,
    reviewsCount: 44,
    material: '70% Wool, 30% Cashmere Blend',
    description: 'Áo Cardigan cài khuy sừng sang trọng, dáng suông phóng khoáng thích hợp mặc khoác ngoài mọi mùa trong năm.',
    descriptionEn: 'Luxury horn-button fine wool-cashmere cardigan for versatile transitional layering.',
    careInstructions: 'Giặt khô hoặc giặt tay nước lạnh.'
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
