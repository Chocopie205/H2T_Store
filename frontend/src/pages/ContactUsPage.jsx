import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { Mail, Phone, MapPin, Send, Clock } from 'lucide-react';

export default function ContactUsPage() {
  const { showToast, language } = useShop();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !email || !message) {
      alert(language === 'vi' ? 'Vui lòng điền đầy đủ thông tin' : 'Please fill out all fields');
      return;
    }
    showToast(language === 'vi' ? 'CẢM ƠN BẠN ĐÃ LIÊN HỆ. H2T SẼ PHẢN HỒI TRONG 24H!' : 'THANK YOU FOR CONTACTING US. WE WILL RESPOND WITHIN 24H!');
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="bg-[#F8F8F6] text-h2t-dark min-h-screen font-sans">
      <div className="bg-[#111111] text-white py-20 px-4 text-center">
        <span className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-neutral-400 block mb-2">
          GET IN TOUCH
        </span>
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-normal leading-[1.4] py-1">
          {language === 'vi' ? 'LIÊN HỆ VỚI H2T FASHION' : 'CONTACT H2T FASHION'}
        </h1>
        <p className="text-xs text-gray-300 uppercase tracking-widest max-w-xl mx-auto mt-2">
          {language === 'vi'
            ? 'Đội ngũ hỗ trợ khách hàng cao cấp luôn sẵn sàng phục vụ quý khách.'
            : 'Our dedicated client relations team is available 24/7 to assist you.'}
        </p>
      </div>

      <div className="max-w-[1100px] mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div className="space-y-8">
            <h2 className="text-xl font-black uppercase tracking-wider text-black">
              {language === 'vi' ? 'THÔNG TIN LIÊN HỆ' : 'CONTACT INFORMATION'}
            </h2>

            <div className="space-y-6 text-xs uppercase tracking-wider">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-[#111111] text-white shrink-0">
                  <MapPin size={20} />
                </div>
                <div>
                  <span className="font-bold text-black block">{language === 'vi' ? 'FLAGSHIP STORE HÀ NỘI' : 'HANOI FLAGSHIP STORE'}</span>
                  <p className="text-neutral-600 normal-case text-xs mt-1">51 Chùa Bộc, Đống Đa, Hà Nội</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-[#111111] text-white shrink-0">
                  <Phone size={20} />
                </div>
                <div>
                  <span className="font-bold text-black block">{language === 'vi' ? 'HOTLINE CHĂM SÓC KHÁCH HÀNG' : 'CLIENT CARE HOTLINE'}</span>
                  <p className="text-neutral-600 text-xs mt-1 font-mono">1900 633 826 (08:30 - 21:30)</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-[#111111] text-white shrink-0">
                  <Mail size={20} />
                </div>
                <div>
                  <span className="font-bold text-black block">{language === 'vi' ? 'EMAIL HỖ TRỢ & HỢP TÁC' : 'SUPPORT & PARTNERSHIP EMAIL'}</span>
                  <p className="text-neutral-600 text-xs mt-1 font-mono">support@h2tfashion.com</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-white p-8 border border-neutral-200 shadow-sm space-y-6">
            <h2 className="text-lg font-black uppercase tracking-wider text-black">
              {language === 'vi' ? 'GỬI TIN NHẮN CHO CHÚNG TÔI' : 'SEND US A MESSAGE'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-1">
                  {language === 'vi' ? 'HỌ VÀ TÊN *' : 'FULL NAME *'}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#F8F8F6] border border-neutral-300 p-3 text-xs focus:outline-none focus:border-black"
                  placeholder={language === 'vi' ? 'Nguyễn Văn A' : 'John Doe'}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-1">
                  {language === 'vi' ? 'EMAIL LIÊN HỆ *' : 'EMAIL ADDRESS *'}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#F8F8F6] border border-neutral-300 p-3 text-xs focus:outline-none focus:border-black"
                  placeholder="your.email@domain.com"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-1">
                  {language === 'vi' ? 'NỘI DUNG LỜI NHẮN *' : 'YOUR MESSAGE *'}
                </label>
                <textarea
                  rows="4"
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-[#F8F8F6] border border-neutral-300 p-3 text-xs focus:outline-none focus:border-black"
                  placeholder={language === 'vi' ? 'Nhập nội dung cần tư vấn hoặc hỗ trợ...' : 'How can we help you today?'}
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full bg-black text-white py-3.5 text-xs font-black uppercase tracking-[0.2em] hover:bg-neutral-800 transition duration-300 flex items-center justify-center gap-2"
              >
                {language === 'vi' ? 'GỬI THÔNG TIN' : 'SUBMIT MESSAGE'} <Send size={14} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
