/**
 * H2T LifeWear - Order Status Constants
 * Định nghĩa trạng thái đơn hàng, nhãn tiếng Việt, màu sắc badge và tiến trình
 */

export const ORDER_STATUS = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  PROCESSING: 'PROCESSING',
  SHIPPING: 'SHIPPING',
  DELIVERED: 'DELIVERED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  RETURNED: 'RETURNED',
};

export const ORDER_STATUS_INFO = {
  [ORDER_STATUS.PENDING]: {
    key: ORDER_STATUS.PENDING,
    label: 'Chờ Xác Nhận',
    desc: 'Đơn hàng mới tạo, đang chờ hệ thống duyệt',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
    stepIndex: 1,
  },
  [ORDER_STATUS.CONFIRMED]: {
    key: ORDER_STATUS.CONFIRMED,
    label: 'Đã Xác Nhận',
    desc: 'Đơn hàng đã được xác nhận và chuyển sang bộ phận kho',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
    dotClass: 'bg-blue-500',
    stepIndex: 2,
  },
  [ORDER_STATUS.PROCESSING]: {
    key: ORDER_STATUS.PROCESSING,
    label: 'Đang Đóng Gói',
    desc: 'Nhân viên kho đang kiểm tra và đóng hộp sản phẩm',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    dotClass: 'bg-indigo-500',
    stepIndex: 2,
  },
  [ORDER_STATUS.SHIPPING]: {
    key: ORDER_STATUS.SHIPPING,
    label: 'Đang Giao Hàng',
    desc: 'Đơn hàng đã giao cho đối tác vận chuyển',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    dotClass: 'bg-sky-500',
    stepIndex: 3,
  },
  [ORDER_STATUS.DELIVERED]: {
    key: ORDER_STATUS.DELIVERED,
    label: 'Đã Giao Hàng',
    desc: 'Khách hàng đã nhận kiện hàng thành công',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotClass: 'bg-emerald-500',
    stepIndex: 4,
  },
  [ORDER_STATUS.COMPLETED]: {
    key: ORDER_STATUS.COMPLETED,
    label: 'Hoàn Thành',
    desc: 'Đơn hàng hoàn tất và đã tích điểm thưởng thành viên',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    dotClass: 'bg-emerald-600',
    stepIndex: 4,
  },
  [ORDER_STATUS.CANCELLED]: {
    key: ORDER_STATUS.CANCELLED,
    label: 'Đã Hủy',
    desc: 'Đơn hàng đã bị hủy theo yêu cầu',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
    dotClass: 'bg-rose-500',
    stepIndex: 0,
  },
  [ORDER_STATUS.RETURNED]: {
    key: ORDER_STATUS.RETURNED,
    label: 'Đổi Trả',
    desc: 'Đơn hàng đang xử lý đổi trả theo chính sách 30 ngày',
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-200',
    dotClass: 'bg-purple-500',
    stepIndex: 0,
  },
};

export function getOrderStatusInfo(status) {
  return (
    ORDER_STATUS_INFO[status] || {
      key: status || 'UNKNOWN',
      label: status || 'Không xác định',
      desc: 'Trạng thái đơn hàng không có thông tin chi tiết',
      badgeClass: 'bg-stone-100 text-stone-700 border-stone-300',
      dotClass: 'bg-stone-400',
      stepIndex: 0,
    }
  );
}

export default ORDER_STATUS;
