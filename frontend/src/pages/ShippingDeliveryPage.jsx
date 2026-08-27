import React from 'react';
import { useShop } from '../context/ShopContext';
import { Truck, Clock, ShieldCheck, MapPin } from 'lucide-react';

export default function ShippingDeliveryPage() {
  const { language } = useShop();

  return (
    <div className="bg-[#F8F8F6] text-h2t-dark min-h-screen font-sans">
      <div className="bg-[#111111] text-white py-20 px-4 text-center">
        <span className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-neutral-400 block mb-2">
          CUSTOMER SERVICE
        </span>
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-normal leading-[1.4] py-1">
          {language === 'vi' ? 'GIAO HÀNG & VẬN CHUYỂN' : 'SHIPPING & DELIVERY'}
        </h1>
        <p className="text-xs text-gray-300 uppercase tracking-widest max-w-xl mx-auto mt-2">
          {language === 'vi'
            ? 'Chính sách giao nhận tận nơi toàn quốc nhanh chóng và bảo đảm.'
            : 'Fast nationwide express delivery with total order safety guaranteed.'}
        </p>
      </div>

      <div className="max-w-[1000px] mx-auto px-4 py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-8 border border-neutral-200 space-y-3">
            <Truck className="text-black" size={28} />
            <h3 className="text-sm font-black uppercase tracking-wider">
              {language === 'vi' ? 'Miễn Phí Vận Chuyển' : 'Complimentary Express Shipping'}
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              {language === 'vi' ? (
                <>Áp dụng cho tất cả đơn hàng có tổng giá trị từ <strong>1.500.000₫</strong> trở lên trên toàn quốc.</>
              ) : (
                <>Complimentary express shipping on all domestic orders over <strong>1.500.000₫</strong>.</>
              )}
            </p>
          </div>

          <div className="bg-white p-8 border border-neutral-200 space-y-3">
            <Clock className="text-black" size={28} />
            <h3 className="text-sm font-black uppercase tracking-wider">
              {language === 'vi' ? 'Thời Gian Giao Hàng' : 'Estimated Delivery Time'}
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              {language === 'vi' ? (
                <>• Nội thành Hà Nội & TP.HCM: 1 - 2 ngày làm việc.<br />• Các tỉnh thành khác: 2 - 4 ngày làm việc.</>
              ) : (
                <>• Metro Cities (Hanoi & HCMC): 1 - 2 business days.<br />• Other Provinces: 2 - 4 business days.</>
              )}
            </p>
          </div>
        </div>

        <div className="bg-white p-8 border border-neutral-200 space-y-4">
          <h3 className="text-sm font-black uppercase tracking-wider">
            {language === 'vi' ? 'QUY TRÌNH ĐÓNG GÓI CHUẨN EDITORIAL' : 'EDITORIAL PACKAGING STANDARD'}
          </h3>
          <p className="text-xs text-neutral-600 leading-relaxed">
            {language === 'vi'
              ? 'Mỗi đơn hàng H2T đều được đóng gói tỉ mỉ trong hộp carton cao cấp kèm túi chống bụi nilon sinh học tái chế, bảo đảm sản phẩm đến tay khách hàng luôn phẳng phiu và hoàn hảo nhất.'
              : 'Every H2T order is meticulously packed in custom rigid boxes with eco-friendly dust bags, ensuring items arrive in pristine editorial condition.'}
          </p>
        </div>
      </div>
    </div>
  );
}
