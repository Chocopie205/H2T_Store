/**
 * Tiện ích tính % giảm giá, kiểm tra tồn kho, chuyển đổi mã màu sắc.
 */

export const COLOR_MAP = {
  '#FFFFFF': 'Trắng Tinh Khiết',
  '#1A1A1A': 'Đen Tuyển Cổ Điển',
  '#222222': 'Đen Sumi Than',
  '#2C2C2C': 'Đen Khói',
  '#2D3748': 'Xanh Than Đậm',
  '#1F2937': 'Xanh Đêm Midnight',
  '#8FA89B': 'Xanh Sage Dịu Mát',
  '#A8D5BA': 'Xanh Bạc Hà Nhạt',
  '#5A4638': 'Nâu Đất Mộc',
  '#5C4033': 'Nâu Gỗ Sồi',
  '#8B5A2B': 'Nâu Caramel Tự Nhiên',
  '#9E8A78': 'Màu Be Sand Cát Ấm',
  '#BFA588': 'Be Sữa Vintage',
  '#D3C5B4': 'Chalk Off-White',
  '#D6D6D6': 'Xám Bạc Nhạt',
  '#767676': 'Xám Xi Măng Tối Giản',
  '#F3C4C8': 'Hồng Pastel Dịu',
  '#EFEFEA': 'Trắng Ngà Washi',
};

export function getColorName(hex) {
  if (!hex) return 'Tiêu chuẩn';
  const cleanHex = String(hex).trim().toUpperCase();
  return COLOR_MAP[cleanHex] || hex;
}

export function formatProductVariant(color, size) {
  const cName = getColorName(color);
  const sName = size || 'Tiêu chuẩn';
  return `Màu: ${cName} / Size: ${sName}`;
}
