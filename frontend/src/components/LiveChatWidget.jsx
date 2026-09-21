import React, { useState, useEffect, useRef } from 'react';
import { authService } from '../services/authService.js';
import { chatService } from '../services/chatService.js';

export default function LiveChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [activeConvId, setActiveConvId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const getCurrentCustomerInfo = () => {
    const currentUser = authService.getCurrentUser();
    return {
      userId: currentUser?.id || null,
      customerName: currentUser?.name || 'Khách Hàng',
      customerEmail: currentUser?.email || '',
      customerPhone: currentUser?.phone || '',
      customerTier: currentUser?.membershipTier || 'Thành Viên',
    };
  };

  const ensureConversation = async () => {
    try {
      const info = getCurrentCustomerInfo();
      const savedConvId = localStorage.getItem('h2t_customer_active_conv_id');

      const conv = await chatService.getOrCreateConversation({
        conversationId: savedConvId || null,
        userId: info.userId,
        customerName: info.customerName,
        customerEmail: info.customerEmail,
        customerPhone: info.customerPhone,
        topic: 'Tư Vấn Sản Phẩm & Đơn Hàng',
      });

      if (conv && conv.id) {
        setActiveConvId(conv.id);
        localStorage.setItem('h2t_customer_active_conv_id', conv.id);
        return conv.id;
      }
    } catch (e) {
      console.warn('Lỗi khi kết nối cuộc hội thoại:', e);
    }
    return null;
  };

  const fetchMessages = async (convId) => {
    const cid = convId || activeConvId;
    if (!cid) return;
    try {
      const msgs = await chatService.getMessages(cid, 'customer');
      setMessages(msgs || []);
    } catch (e) {
      console.warn('Lỗi tải tin nhắn chat:', e);
    }
  };

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Global methods
  useEffect(() => {
    window.liveChatWidget = {
      open: async () => {
        setIsOpen(true);
        const cid = await ensureConversation();
        if (cid) fetchMessages(cid);
        setTimeout(() => inputRef.current?.focus(), 150);
      },
      close: () => setIsOpen(false),
      toggle: async () => {
        if (isOpen) {
          setIsOpen(false);
        } else {
          setIsOpen(true);
          const cid = await ensureConversation();
          if (cid) fetchMessages(cid);
          setTimeout(() => inputRef.current?.focus(), 150);
        }
      },
    };

    return () => {
      delete window.liveChatWidget;
    };
  }, [isOpen, activeConvId]);

  // Polling 2.5s when open
  useEffect(() => {
    if (!isOpen || !activeConvId) return;

    fetchMessages(activeConvId);

    const pollTimer = setInterval(() => {
      fetchMessages(activeConvId);
    }, 2500);

    const handleStorage = (e) => {
      if (e.key === 'h2t_chat_last_ping') {
        fetchMessages(activeConvId);
      }
    };

    const handleSupportUpdated = () => {
      fetchMessages(activeConvId);
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('h2t:support-updated', handleSupportUpdated);

    return () => {
      clearInterval(pollTimer);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('h2t:support-updated', handleSupportUpdated);
    };
  }, [isOpen, activeConvId]);

  const handleSendMessage = async (textToSend) => {
    const text = (textToSend !== undefined ? textToSend : inputValue).trim();
    if (!text || isLoading) return;

    try {
      setIsLoading(true);
      let cid = activeConvId;
      if (!cid) {
        cid = await ensureConversation();
      }
      if (!cid) return;

      const info = getCurrentCustomerInfo();

      await chatService.sendCustomerMessage({
        conversationId: cid,
        userId: info.userId,
        customerName: info.customerName,
        customerEmail: info.customerEmail,
        customerPhone: info.customerPhone,
        message: text,
      });

      setInputValue('');
      await fetchMessages(cid);

      try {
        localStorage.setItem('h2t_chat_last_ping', String(Date.now()));
        window.dispatchEvent(new CustomEvent('h2t:support-updated'));
      } catch (e) {}
    } catch (e) {
      console.error('Lỗi khi gửi tin nhắn:', e);
    } finally {
      setIsLoading(false);
    }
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

  if (!isOpen) return null;

  return (
    <div
      id="h2t-livechat-modal-root"
      className="fixed bottom-24 right-5 sm:right-6 z-50 transition-all duration-300"
    >
      <div className="w-[360px] sm:w-[390px] h-[540px] max-h-[85vh] bg-white rounded-3xl shadow-2xl border border-stone-200 flex flex-col overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="bg-ink text-white px-5 py-4 flex items-center justify-between shrink-0 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-stone-700 flex items-center justify-center font-bold text-sand text-sm border border-stone-600">
                H2T
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-ink"></span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-white text-sm font-bold tracking-tight">
                  H2T Chăm Sóc Khách Hàng
                </h3>
              </div>
              <p className="text-[10px] text-stone-300 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Trực tuyến • Tư vấn viên đang sẵn sàng</span>
              </p>
            </div>
          </div>
          <button
            id="livechat-close-btn"
            onClick={() => setIsOpen(false)}
            className="w-8 h-8 rounded-full hover:bg-stone-800 text-stone-300 hover:text-white flex items-center justify-center transition cursor-pointer"
            title="Đóng cửa sổ chat"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Message Container */}
        <div
          id="livechat-messages-container"
          className="flex-1 p-4 overflow-y-auto space-y-3 bg-stone-50/50"
        >
          {messages.length === 0 ? (
            <div className="text-center py-6">
              <div className="w-12 h-12 rounded-full bg-stone-100 text-stone-400 flex items-center justify-center mx-auto mb-2 text-xl">
                💬
              </div>
              <p className="text-xs text-stone-500 font-medium">
                Bắt đầu cuộc trò chuyện với H2T Store
              </p>
              <p className="text-[11px] text-stone-400 mt-1">
                Đội ngũ CSKH sẽ phản hồi bạn trực tiếp tại đây.
              </p>
            </div>
          ) : (
            messages.map((m, idx) => {
              const isMe = m.sender === 'customer';
              const timeStr = formatMessageTime(m.createdAt);

              return (
                <div
                  key={m.id || idx}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`flex items-end gap-2 max-w-[85%] ${isMe ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    {!isMe && (
                      <div className="w-6 h-6 rounded-full bg-ink text-sand text-[9px] font-bold flex items-center justify-center shrink-0">
                        H2T
                      </div>
                    )}
                    <div
                      className={`p-3 rounded-2xl text-xs leading-relaxed shadow-2xs ${
                        isMe
                          ? 'bg-ink text-white rounded-br-xs'
                          : 'bg-white border border-stone-200 text-stone-800 rounded-bl-xs'
                      }`}
                    >
                      {m.messageText || m.text || ''}
                    </div>
                  </div>
                  <span className="text-[9px] text-stone-400 mt-1 px-1 font-mono">{timeStr}</span>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-3 py-2 bg-white border-t border-stone-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[11px] shrink-0">
          <button
            type="button"
            onClick={() => handleSendMessage('Tư vấn chọn size đồ')}
            className="livechat-quick-chip whitespace-nowrap px-2.5 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 transition cursor-pointer"
          >
            💬 Tư vấn chọn size đồ
          </button>
          <button
            type="button"
            onClick={() => handleSendMessage('Kiểm tra đơn hàng')}
            className="livechat-quick-chip whitespace-nowrap px-2.5 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 transition cursor-pointer"
          >
            📦 Kiểm tra đơn hàng
          </button>
          <button
            type="button"
            onClick={() => handleSendMessage('Đổi trả 30 ngày')}
            className="livechat-quick-chip whitespace-nowrap px-2.5 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 transition cursor-pointer"
          >
            🔄 Đổi trả 30 ngày
          </button>
        </div>

        {/* Chat Input Footer */}
        <div className="p-3 bg-white border-t border-stone-200 flex items-center gap-2 shrink-0">
          <input
            ref={inputRef}
            type="text"
            id="livechat-input"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder="Nhập tin nhắn cho H2T Support..."
            className="flex-1 px-4 py-2.5 text-xs bg-stone-100 rounded-2xl border-none focus:ring-1 focus:ring-ink focus:bg-white text-ink transition placeholder-stone-400 outline-none"
            autoComplete="off"
          />
          <button
            type="button"
            id="livechat-send-btn"
            onClick={() => handleSendMessage()}
            className="w-10 h-10 rounded-2xl bg-ink hover:bg-neutral-800 text-white flex items-center justify-center transition cursor-pointer shrink-0 shadow-xs"
            title="Gửi tin nhắn"
          >
            <svg className="w-4 h-4 transform rotate-90" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
