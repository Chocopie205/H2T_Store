import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../services/authService.js';
import { aiChatService } from '../services/aiChatService.js';
import { productService } from '../services/productService.js';

export default function LiveChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [allProducts, setAllProducts] = useState(() => productService.getAllProducts());
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Đảm bảo nạp dữ liệu sản phẩm đầy đủ để hiển thị ảnh & thẻ sản phẩm khi AI tư vấn
  useEffect(() => {
    productService.ensureLoaded().then((prods) => {
      if (prods && prods.length > 0) {
        setAllProducts(prods);
      }
    });

    const handleProductsChange = (e) => {
      if (e.detail?.products) {
        setAllProducts(e.detail.products);
      }
    };
    window.addEventListener('h2t:products-changed', handleProductsChange);
    return () => {
      window.removeEventListener('h2t:products-changed', handleProductsChange);
    };
  }, []);

  // Tải lịch sử đoạn chat của tài khoản hiện tại
  const loadHistory = async () => {
    try {
      const history = await aiChatService.getHistory();
      setMessages(history || []);
    } catch (e) {
      console.warn('Lỗi tải lịch sử chat:', e);
    }
  };

  // Tự động cuộn xuống cuối khi có tin nhắn mới
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  // CÔ LẬP TÀI KHOẢN NGHIÊM NGẶT:
  // Khi đăng xuất, đăng nhập tài khoản khác, hoặc đổi người dùng:
  // Xóa sạch bộ nhớ tạm ngay lập tức và nạp lại lịch sử riêng của nick mới
  useEffect(() => {
    const handleAuthChange = () => {
      setMessages([]);
      loadHistory();
    };

    window.addEventListener('h2t:auth-changed', handleAuthChange);
    return () => {
      window.removeEventListener('h2t:auth-changed', handleAuthChange);
    };
  }, []);

  // Global methods để mở / đóng widget từ nút nổi hoặc bất kỳ đâu
  useEffect(() => {
    window.liveChatWidget = {
      open: async () => {
        setIsOpen(true);
        await loadHistory();
        setTimeout(() => inputRef.current?.focus(), 150);
      },
      close: () => setIsOpen(false),
      toggle: async () => {
        if (isOpen) {
          setIsOpen(false);
        } else {
          setIsOpen(true);
          await loadHistory();
          setTimeout(() => inputRef.current?.focus(), 150);
        }
      },
    };

    return () => {
      delete window.liveChatWidget;
    };
  }, [isOpen]);

  // Gửi tin nhắn tới Gemini AI Stylist
  const handleSendMessage = async (textToSend) => {
    const text = (textToSend !== undefined ? textToSend : inputValue).trim();
    if (!text || isLoading) return;

    // Hiển thị tin nhắn người dùng ngay lập tức
    const tempUserMsg = {
      id: 'temp_' + Date.now(),
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, tempUserMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const data = await aiChatService.sendMessage(text);
      if (data && data.aiMessage) {
        setMessages((prev) => [
          ...prev.filter((m) => m.id !== tempUserMsg.id),
          data.userMessage || tempUserMsg,
          data.aiMessage,
        ]);
      } else {
        await loadHistory();
      }
    } catch (e) {
      console.error('Lỗi khi chat với AI:', e);
      const errMsg = {
        id: 'err_' + Date.now(),
        role: 'model',
        content: 'Dạ, hiện tại kết nối AI đang gián đoạn. Anh/Chị vui lòng kiểm tra lại kết nối mạng hoặc thử lại sau nhé!',
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  };

  // Làm mới cuộc trò chuyện (xóa lịch sử cũ của nick này)
  const handleClearChat = async () => {
    if (!window.confirm('Bạn có muốn làm mới cuộc trò chuyện để bắt đầu hỏi chủ đề mới không?')) {
      return;
    }
    await aiChatService.clearHistory();
    setMessages([]);
  };

  const formatMessageTime = (createdAt) => {
    if (!createdAt) return 'Vừa xong';
    try {
      const d = new Date(createdAt);
      if (isNaN(d.getTime())) return 'Vừa xong';
      const hours = String(d.getHours()).padStart(2, '0');
      const minutes = String(d.getMinutes()).padStart(2, '0');
      return `${hours}:${minutes}`;
    } catch (e) {
      return 'Vừa xong';
    }
  };

  // Định dạng tiền tệ VND
  const formatVND = (price) => {
    if (!price && price !== 0) return '';
    return new Intl.NumberFormat('vi-VN').format(price) + '₫';
  };

  // Render nội dung tin nhắn Markdown với link sản phẩm có thể click trực tiếp và hiển thị ảnh sản phẩm
  const renderMessageContent = (text) => {
    if (!text) return null;

    // Pattern tìm Markdown link dạng [Tên Sản Phẩm](/product-detail/xyz) hoặc [Tên](/catalog?...)
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    const elements = [];
    let lastIndex = 0;
    let match;

    const currentProducts = allProducts && allProducts.length > 0
      ? allProducts
      : productService.getAllProducts();

    while ((match = linkRegex.exec(text)) !== null) {
      // Phần chữ trước link
      if (match.index > lastIndex) {
        elements.push(
          <span key={`text_${lastIndex}`}>
            {renderFormattedText(text.substring(lastIndex, match.index))}
          </span>
        );
      }

      const linkText = match[1];
      const linkHref = match[2];

      // Nếu là link nội bộ cửa hàng
      let safeHref = (linkHref || '').trim();
      if (!safeHref.startsWith('http://') && !safeHref.startsWith('https://')) {
        if (!safeHref.startsWith('/')) {
          safeHref = '/' + safeHref;
        }
      }

      const isProductLink =
        safeHref.includes('product-detail') ||
        safeHref.includes('/product/') ||
        safeHref.startsWith('/product/') ||
        safeHref.includes('?id=');

      if (isProductLink) {
        // Trích xuất ID sản phẩm từ URL nếu có
        let prodId = null;
        const idMatch = safeHref.match(/(?:product-detail|product)(?:\/|\?id=|\?.*&id=)([^?&#/]+)/i);
        if (idMatch && idMatch[1]) {
          prodId = idMatch[1].trim();
        }

        // Tên sản phẩm đã làm sạch tiền tố emoji / nhãn
        const cleanName = linkText
          .replace(/^[🛍️🛒\s\-\*\#]+/, '')
          .replace(/[\s\->]+$/, '')
          .trim()
          .toLowerCase();

        // Tìm sản phẩm trong danh mục thực tế
        let product = prodId ? productService.getProductById(prodId) : null;
        if (!product && prodId) {
          product = currentProducts.find(
            (p) => p.id === prodId || p.id?.toLowerCase() === prodId.toLowerCase()
          );
        }
        if (!product && cleanName) {
          product = currentProducts.find((p) => {
            const pName = (p.name || '').toLowerCase();
            return pName === cleanName || pName.includes(cleanName) || cleanName.includes(pName);
          });
        }

        if (product) {
          // Chuẩn bị danh sách tất cả hình ảnh của sản phẩm
          const prodImages =
            Array.isArray(product.images) && product.images.length > 0
              ? product.images
              : [
                  product.coverImage ||
                    product.image ||
                    'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=300',
                ];

          const primaryImg =
            product.coverImage ||
            prodImages[0] ||
            'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=300';
          const targetUrl = `/product-detail?id=${product.id}`;
          const hasDiscount = product.originalPrice && product.originalPrice > product.price;
          const discountPercent = hasDiscount
            ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
            : 0;

          elements.push(
            <div
              key={`prod_card_${match.index}`}
              className="my-2.5 rounded-2xl bg-white border border-stone-200 hover:border-ink hover:shadow-md transition-all group overflow-hidden"
            >
              <Link
                to={targetUrl}
                className="flex items-center gap-3 p-2.5 no-underline text-ink block"
              >
                {/* Ảnh đại diện sản phẩm */}
                <div className="w-14 h-16 sm:w-16 sm:h-18 rounded-xl overflow-hidden bg-stone-100 shrink-0 border border-stone-200 relative group-hover:opacity-95">
                  <img
                    src={primaryImg}
                    alt={product.name}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      e.target.src =
                        'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=200';
                    }}
                  />
                  {hasDiscount && (
                    <span className="absolute top-1 left-1 px-1 py-0.2 rounded text-[8px] font-bold bg-crimson text-white">
                      -{discountPercent}%
                    </span>
                  )}
                </div>

                {/* Thông tin sản phẩm */}
                <div className="min-w-0 flex-1 text-left">
                  <div className="text-xs font-semibold text-ink group-hover:text-crimson transition line-clamp-2 leading-snug">
                    {product.name}
                  </div>
                  <div className="text-[10px] text-stone mt-0.5 flex items-center gap-1.5 truncate">
                    <span>{product.subCategoryName || product.group || 'H2T LifeWear'}</span>
                    {product.gender && (
                      <>
                        <span className="text-stone-300">•</span>
                        <span>
                          {product.gender === 'MEN'
                            ? 'Nam'
                            : product.gender === 'WOMEN'
                              ? 'Nữ'
                              : 'Unisex'}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-bold text-ink">
                      {formatVND(product.price)}
                    </span>
                    {hasDiscount && (
                      <span className="text-[10px] text-stone line-through">
                        {formatVND(product.originalPrice)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Nút xem chi tiết */}
                <div className="shrink-0 flex items-center gap-1 text-[11px] font-medium text-stone-400 group-hover:text-ink pr-1 transition">
                  <span className="hidden sm:inline text-[10px]">Xem</span>
                  <span className="text-sm font-bold group-hover:translate-x-0.5 transition">
                    &rarr;
                  </span>
                </div>
              </Link>

              {/* Nhìn thấy tất cả hình ảnh của sản phẩm */}
              {prodImages.length > 1 && (
                <div className="px-2.5 py-1.5 bg-stone-50/80 border-t border-stone-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  <span className="text-[9px] text-stone-400 shrink-0 font-medium">Tất cả ảnh:</span>
                  {prodImages.map((imgUrl, imgIdx) => (
                    <Link
                      key={imgIdx}
                      to={targetUrl}
                      className="w-7 h-8 rounded-md border border-stone-200 overflow-hidden shrink-0 hover:border-ink hover:scale-105 transition"
                      title={`${product.name} - Ảnh ${imgIdx + 1}`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${product.name} - Ảnh ${imgIdx + 1}`}
                        className="w-full h-full object-cover object-top"
                        onError={(e) => {
                          e.target.src =
                            'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=100';
                        }}
                      />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        } else {
          // Fallback nếu không khớp dữ liệu sản phẩm trong DB: Hiển thị badge đẹp kèm icon
          elements.push(
            <Link
              key={`link_${match.index}`}
              to={safeHref}
              className="inline-flex items-center gap-1.5 font-semibold text-ink hover:text-crimson underline decoration-stone-300 hover:decoration-crimson px-2 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 transition mx-0.5 my-0.5"
            >
              <span>🛍️ {linkText}</span>
              <span className="text-[10px] text-stone-500">&rarr;</span>
            </Link>
          );
        }
      } else if (safeHref.startsWith('/')) {
        // Link nội bộ khác (ví dụ /catalog?...)
        elements.push(
          <Link
            key={`link_${match.index}`}
            to={safeHref}
            className="inline-flex items-center gap-1 font-semibold text-sand-dark hover:text-ink underline decoration-sand/60 hover:decoration-ink px-1.5 py-0.5 rounded bg-sand/10 transition mx-0.5"
          >
            <span>{linkText}</span>
            <span className="text-[10px]">&rarr;</span>
          </Link>
        );
      } else {
        // Link ngoài
        elements.push(
          <a
            key={`ext_${match.index}`}
            href={linkHref}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sand underline hover:text-sand-dark font-medium"
          >
            {linkText}
          </a>
        );
      }

      lastIndex = linkRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      elements.push(
        <span key={`text_end`}>
          {renderFormattedText(text.substring(lastIndex))}
        </span>
      );
    }

    return elements;
  };

  // Hỗ trợ in đậm **text** và xuống dòng
  const renderFormattedText = (raw) => {
    const lines = raw.split('\n');
    return lines.map((line, lIdx) => {
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <React.Fragment key={lIdx}>
          {parts.map((p, pIdx) => {
            if (p.startsWith('**') && p.endsWith('**')) {
              return <strong key={pIdx} className="font-bold text-ink">{p.slice(2, -2)}</strong>;
            }
            return p;
          })}
          {lIdx < lines.length - 1 && <br />}
        </React.Fragment>
      );
    });
  };

  if (!isOpen) return null;

  return (
    <div
      id="h2t-livechat-modal-root"
      className="fixed bottom-24 right-5 sm:right-6 z-50 transition-all duration-300"
    >
      <div className="w-[360px] sm:w-[410px] h-[580px] max-h-[85vh] bg-white rounded-3xl shadow-2xl border border-stone-200 flex flex-col overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="bg-ink text-white px-5 py-3.5 flex items-center justify-between shrink-0 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-stone-800 to-stone-700 flex items-center justify-center font-bold text-sand text-base border border-stone-600 shadow-xs">
                👔
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-ink"></span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-white text-sm font-bold tracking-tight flex items-center gap-1.5">
                  <span>Tư Vấn Phong Cách H2T</span>
                  <span className="text-[10px] font-semibold uppercase px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Trực Tuyến
                  </span>
                </h3>
              </div>
              <p className="text-[10px] text-stone-300 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Tư vấn trang phục & Tra cứu sản phẩm 24/7</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleClearChat}
              className="w-8 h-8 rounded-full hover:bg-stone-800 text-stone-400 hover:text-white flex items-center justify-center transition cursor-pointer"
              title="Làm mới cuộc trò chuyện"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
            </button>

            <button
              id="livechat-close-btn"
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 rounded-full hover:bg-stone-800 text-stone-300 hover:text-white flex items-center justify-center transition cursor-pointer"
              title="Đóng cửa sổ chat"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Message Container */}
        <div
          id="livechat-messages-container"
          className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-stone-50/70"
        >
          {/* Welcome Message if empty */}
          {messages.length === 0 && (
            <div className="text-center py-6 px-4">
              <div className="w-14 h-14 rounded-2xl bg-white shadow-xs border border-stone-200 text-ink flex items-center justify-center mx-auto mb-3 text-2xl">
                👔
              </div>
              <h4 className="text-sm font-bold text-ink mb-1">
                H2T LifeWear xin chào bạn!
              </h4>
              <p className="text-xs text-stone-600 leading-relaxed mb-4">
                Em là chuyên viên tư vấn của H2T Store, luôn sẵn sàng hỗ trợ Anh/Chị chọn phong cách trang phục LifeWear và tìm kiếm sản phẩm phù hợp nhất.
              </p>
              <div className="p-3 bg-white rounded-2xl border border-stone-200/80 text-[11px] text-stone-500 text-left space-y-1.5 shadow-2xs">
                <div className="font-semibold text-ink flex items-center gap-1.5">
                  <span>💡</span>
                  <span>Gợi ý những điều có thể hỏi em:</span>
                </div>
                <p>• <em>"Gợi ý outfit đi làm mùa hè lịch sự cho nam"</em></p>
                <p>• <em>"Shop có áo polo chất Supima Cotton không?"</em></p>
                <p>• <em>"Áo blazer phối với quần gì thì đẹp?"</em></p>
                <p>• <em>"Cao 1m72 nặng 65kg mặc size gì vừa?"</em></p>
              </div>
            </div>
          )}

          {/* List Messages */}
          {messages.map((m, idx) => {
            const isUser = m.role === 'user';
            const timeStr = formatMessageTime(m.createdAt);

            return (
              <div
                key={m.id || idx}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} animate-in fade-in duration-200`}
              >
                <div
                  className={`flex items-end gap-2 max-w-[88%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  {!isUser && (
                    <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-stone-800 to-stone-700 text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-xs border border-stone-600">
                      H2T
                    </div>
                  )}
                  <div
                    className={`p-3.5 rounded-2xl text-xs leading-relaxed shadow-2xs ${
                      isUser
                        ? 'bg-ink text-white rounded-br-xs'
                        : 'bg-white border border-stone-200/90 text-stone-800 rounded-bl-xs'
                    }`}
                  >
                    {renderMessageContent(m.content)}
                  </div>
                </div>
                <span className="text-[9px] text-stone-400 mt-1 px-1 font-mono">{timeStr}</span>
              </div>
            );
          })}

          {/* Advisor Typing Indicator */}
          {isLoading && (
            <div className="flex items-start gap-2 animate-in fade-in duration-150">
              <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-stone-800 to-stone-700 text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-xs border border-stone-600">
                H2T
              </div>
              <div className="p-3.5 rounded-2xl bg-white border border-stone-200 text-stone-500 rounded-bl-xs flex items-center gap-2 shadow-2xs">
                <span className="text-xs">Đang soạn phản hồi...</span>
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-sand animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-sand animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-sand animate-bounce" style={{ animationDelay: '300ms' }} />
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Action Suggestion Chips */}
        <div className="px-3 py-2 bg-white border-t border-stone-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[11px] shrink-0">
          <button
            type="button"
            onClick={() => handleSendMessage('Gợi ý outfit đi làm phong cách LifeWear')}
            className="whitespace-nowrap px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium transition cursor-pointer shrink-0"
          >
            👔 Phối đồ đi làm
          </button>
          <button
            type="button"
            onClick={() => handleSendMessage('Shop có những mẫu áo thun & polo nào?')}
            className="whitespace-nowrap px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium transition cursor-pointer shrink-0"
          >
            👕 Áo Thun & Polo
          </button>
          <button
            type="button"
            onClick={() => handleSendMessage('Tư vấn áo blazer phối với quần gì đẹp?')}
            className="whitespace-nowrap px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium transition cursor-pointer shrink-0"
          >
            🧥 Phối Áo Blazer
          </button>
          <button
            type="button"
            onClick={() => handleSendMessage('Tư vấn chọn size theo chiều cao cân nặng')}
            className="whitespace-nowrap px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium transition cursor-pointer shrink-0"
          >
            📏 Tư vấn chọn size
          </button>
        </div>

        {/* Chat Input Footer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-3 bg-white border-t border-stone-200 flex items-center gap-2 shrink-0 cursor-text"
          onClick={() => inputRef.current?.focus()}
        >
          <input
            ref={inputRef}
            type="text"
            id="livechat-input"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Nhập câu hỏi về phối đồ, tìm sản phẩm..."
            className="flex-1 px-4 py-2.5 text-xs bg-stone-100 focus:bg-white text-ink rounded-2xl border border-transparent focus:border-stone-300 focus:ring-1 focus:ring-ink transition placeholder-stone-400 outline-none select-text cursor-text"
            autoComplete="off"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="submit"
            id="livechat-send-btn"
            disabled={isLoading || !inputValue.trim()}
            className={`w-10 h-10 rounded-2xl flex items-center justify-center transition cursor-pointer shrink-0 shadow-xs ${
              isLoading || !inputValue.trim()
                ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                : 'bg-ink hover:bg-neutral-800 text-white'
            }`}
            title="Gửi câu hỏi"
            onClick={(e) => e.stopPropagation()}
          >
            <svg className="w-4 h-4 transform rotate-90" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}
