/**
 * Danh mục sản phẩm thời trang (Nam, Nữ, Phụ kiện)
 * Tinh thần Uniqlo LifeWear: Danh mục chọn lọc vừa vặn, gọn gàng và thiết yếu.
 */

export const GENDERS = {
  WOMEN: 'WOMEN',
  MEN: 'MEN',
};

export const CATEGORIES = [
  {
    id: 'men',
    name: 'Thời Trang Nam',
    slug: 'nam',
    gender: 'MEN',
    groups: [
      {
        name: 'Áo Nam',
        items: [
          { id: 'm-tshirts', name: 'Áo Thun & Polo', slug: 'ao-thun-nam' },
          { id: 'm-shirts', name: 'Áo Sơ Mi', slug: 'ao-so-mi-nam' },
          { id: 'm-sweatshirts', name: 'Áo Nỉ & Hoodie', slug: 'ao-ni-hoodie-nam' },
          { id: 'm-knitwear', name: 'Áo Len & Cardigan', slug: 'ao-len-nam' },
        ],
      },
      {
        name: 'Quần Nam',
        items: [
          { id: 'm-jeans', name: 'Quần Jean & Denim', slug: 'quan-jean-nam' },
          { id: 'm-chinos', name: 'Quần Kaki & Quần Âu', slug: 'quan-kaki-nam' },
          { id: 'm-shorts', name: 'Quần Short', slug: 'quan-short-nam' },
          { id: 'm-joggers', name: 'Quần Jogger & Thể Thao', slug: 'quan-jogger-nam' },
        ],
      },
      {
        name: 'Áo Khoác Nam',
        items: [
          { id: 'm-windbreakers', name: 'Áo Khoác Gió & Phao', slug: 'ao-khoac-gio-nam' },
          { id: 'm-blazers', name: 'Áo Blazer & Vest', slug: 'ao-blazer-nam' },
          { id: 'm-bomber', name: 'Áo Bomber & Khoác Bò', slug: 'ao-bomber-nam' },
        ],
      },
      {
        name: 'Mặc Nhà & Thể Thao',
        items: [
          { id: 'm-loungewear', name: 'Đồ Mặc Nhà & Pyjama', slug: 'do-mac-nha-nam' },
          { id: 'm-sportswear', name: 'Đồ Thể Thao Nam', slug: 'do-the-thao-nam' },
          { id: 'm-underwear', name: 'Đồ Lót & Tất Vớ', slug: 'quan-lot-boxer-nam' },
        ],
      },
    ],
  },
  {
    id: 'women',
    name: 'Thời Trang Nữ',
    slug: 'nu',
    gender: 'WOMEN',
    groups: [
      {
        name: 'Áo & Đầm Nữ',
        items: [
          { id: 'w-dresses', name: 'Đầm Liền & Chân Váy', slug: 'dam-lien-nu' },
          { id: 'w-shirts', name: 'Áo Sơ Mi & Áo Kiểu', slug: 'ao-so-mi-nu' },
          { id: 'w-tshirts', name: 'Áo Thun & Croptop', slug: 'ao-thun-nu' },
          { id: 'w-knitwear', name: 'Áo Len & Dệt Kim', slug: 'ao-det-kim-nu' },
        ],
      },
      {
        name: 'Quần Nữ',
        items: [
          { id: 'w-jeans', name: 'Quần Jean Nữ', slug: 'quan-jean-nu' },
          { id: 'w-trousers', name: 'Quần Tây & Ống Rộng', slug: 'quan-tay-nu' },
          { id: 'w-chinos', name: 'Quần Kaki & Baggy', slug: 'quan-kaki-nu' },
          { id: 'w-shorts', name: 'Quần Short Nữ', slug: 'quan-short-nu' },
        ],
      },
      {
        name: 'Áo Khoác Nữ',
        items: [
          { id: 'w-blazers', name: 'Áo Blazer & Vest Nữ', slug: 'ao-blazer-nu' },
          { id: 'w-cardigans', name: 'Áo Khoác Cardigan', slug: 'ao-cardigan-nu' },
          { id: 'w-downjackets', name: 'Áo Khoác Gió & Phao', slug: 'ao-khoac-phao-nu' },
        ],
      },
      {
        name: 'Mặc Nhà & Nội Y',
        items: [
          { id: 'w-loungewear', name: 'Đồ Mặc Nhà & Pyjama', slug: 'do-mac-nha-nu' },
          { id: 'w-activewear', name: 'Đồ Tập Gym & Yoga', slug: 'do-tap-yoga-nu' },
          { id: 'w-bralettes', name: 'Đồ Lót & Bralette', slug: 'ao-lot-bralette-nu' },
        ],
      },
    ],
  },
  {
    id: 'accessories',
    name: 'Phụ Kiện Tối Giản',
    slug: 'phu-kien',
    gender: 'UNISEX',
    groups: [
      {
        name: 'Phụ Kiện & Đồ Dùng',
        items: [
          { id: 'acc-bags', name: 'Túi Canvas & Túi Đeo Chéo', slug: 'tui-xach' },
          { id: 'acc-hats', name: 'Mũ Cotton & Khăn Choàng', slug: 'mu-khan' },
          { id: 'acc-belts', name: 'Thắt Lưng Da Mộc', slug: 'that-lung' },
          { id: 'acc-shoes', name: 'Giày Thể Thao & Dép Minimalist', slug: 'giay-dep' },
        ],
      },
    ],
  },
];
