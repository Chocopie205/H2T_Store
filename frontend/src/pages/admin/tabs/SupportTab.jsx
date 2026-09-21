import React, { useState, useEffect, useRef, useCallback } from 'react';
import { showToast } from '../../../components/Toast.jsx';
import { chatService } from '../../../services/chatService.js';

const CANNED_RESPONSES = [
  'Dạ H2T Store xin chào bạn! Shop có thể tư vấn mẫu nào cho bạn ạ? 😊',
  'Dạ mẫu này form LifeWear chuẩn thoải mái, với chiều cao và cân nặng của bạn thì size L là vừa vặn nhất ạ!',
  'Dạ đơn hàng của bạn đã đóng gói hoàn tất và shipper đang trên đường giao tới bạn trong hôm nay ạ!',
  'Dạ H2T hỗ trợ đổi size miễn phí tận nhà trong vòng 15 ngày, bạn hoàn toàn yên tâm nhé ạ!',
];

function formatTime(dt) {
  if (!dt) return 'Vừa xong';
  try {
    const d = new Date(dt);
    if (isNaN(d.getTime())) return 'Vừa xong';
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  } catch (e) {
    return 'Vừa xong';
  }
}

export default function SupportTab() {
  const [conversations, setConversations] = useState([]);
  const [activeMessages, setActiveMessages] = useState([]);
  const [currentConvId, setCurrentConvId] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // 'all' | 'UNREAD' | 'ACTIVE' | 'RESOLVED'
  const [searchQuery, setSearchQuery] = useState('');
  const [replyText, setReplyText] = useState('');
  const [isSending, setIsSending] = useState(false);

  const messageLogRef = useRef(null);

  const scrollToBottom = () => {
    setTimeout(() => {
      if (messageLogRef.current) {
        messageLogRef.current.scrollTop = messageLogRef.current.scrollHeight;
      }
    }, 50);
  };

  const loadData = useCallback(
    async (keepActive = true) => {
      try {
        const list = await chatService.getAdminConversations();
        const convList = Array.isArray(list) ? list : [];
        setConversations(convList);

        let targetId = currentConvId;
        if (convList.length > 0) {
          if (!keepActive || !targetId || !convList.some((c) => c.id === targetId)) {
            targetId = convList[0].id;
            setCurrentConvId(targetId);
          }
          if (targetId) {
            const msgs = await chatService.getAdminMessages(targetId);
            setActiveMessages(msgs);
            scrollToBottom();
          }
        } else {
          setCurrentConvId('');
          setActiveMessages([]);
        }
      } catch (err) {
        console.warn('Lỗi tải dữ liệu chat admin:', err);
      }
    },
    [currentConvId]
  );

  const refreshMessagesOnly = useCallback(async () => {
    if (!currentConvId) return;
    try {
      const msgs = await chatService.getAdminMessages(currentConvId);
      if (msgs.length !== activeMessages.length) {
        setActiveMessages(msgs);
        scrollToBottom();
        const list = await chatService.getAdminConversations();
        setConversations(Array.isArray(list) ? list : []);
      }
    } catch (e) {
      console.warn('Polling chat error:', e);
    }
  }, [currentConvId, activeMessages.length]);

  useEffect(() => {
    loadData(false);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      refreshMessagesOnly();
    }, 2500);

    const handleStorage = (e) => {
      if (e.key === 'h2t_chat_last_ping') refreshMessagesOnly();
    };
    const handleSupportUpdated = () => refreshMessagesOnly();

    window.addEventListener('storage', handleStorage);
    window.addEventListener('h2t:support-updated', handleSupportUpdated);

    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('h2t:support-updated', handleSupportUpdated);
    };
  }, [refreshMessagesOnly]);

  const handleSelectConversation = async (id) => {
    if (id === currentConvId) return;
    setCurrentConvId(id);
    const msgs = await chatService.getAdminMessages(id);
    setActiveMessages(msgs);
    scrollToBottom();
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    const text = replyText.trim();
    if (!text || !currentConvId || isSending) return;

    try {
      setIsSending(true);
      setReplyText('');

      await chatService.sendAdminReply(currentConvId, text, 'H2T Support');
      const msgs = await chatService.getAdminMessages(currentConvId);
      setActiveMessages(msgs);
      scrollToBottom();

      const list = await chatService.getAdminConversations();
      setConversations(Array.isArray(list) ? list : []);

      try {
        localStorage.setItem('h2t_chat_last_ping', String(Date.now()));
        window.dispatchEvent(new CustomEvent('h2t:support-updated'));
      } catch (err) {}

      const activeConv = conversations.find((c) => c.id === currentConvId);
      showToast({
        title: 'Đã gửi tin nhắn',
        message: `Phản hồi đã được chuyển đến khách hàng ${activeConv?.customerName || ''}.`,
        type: 'success',
      });
    } catch (err) {
      console.error('Lỗi khi gửi phản hồi:', err);
      showToast({
        title: 'Lỗi gửi phản hồi',
        message: err.message || 'Không thể gửi phản hồi tới máy chủ',
        type: 'error',
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!currentConvId) return;
    try {
      await chatService.updateAdminStatus(currentConvId, newStatus);
      const list = await chatService.getAdminConversations();
      setConversations(Array.isArray(list) ? list : []);
      showToast({
        title: 'Cập nhật trạng thái',
        message: `Hội thoại đã chuyển sang: ${newStatus}.`,
        type: 'info',
      });
    } catch (err) {
      console.error('Lỗi cập nhật trạng thái:', err);
    }
  };

  const activeConv = conversations.find((c) => c.id === currentConvId) || conversations[0];
  const unreadCount = conversations.filter(
    (c) => (c.unreadCountAdmin && c.unreadCountAdmin > 0) || c.status === 'UNREAD'
  ).length;
  const activeCount = conversations.filter((c) => c.status === 'ACTIVE').length;

  const q = (searchQuery || '').toLowerCase();
  const filteredConversations = conversations.filter((c) => {
    const matchesQuery =
      (c.customerName || '').toLowerCase().includes(q) ||
      (c.customerPhone || '').includes(q) ||
      (c.topic || '').toLowerCase().includes(q) ||
      (c.lastMessage || '').toLowerCase().includes(q);
    const isUnread = (c.unreadCountAdmin && c.unreadCountAdmin > 0) || c.status === 'UNREAD';
    const matchesStatus =
      filterStatus === 'all'
        ? true
        : filterStatus === 'UNREAD'
          ? isUnread
          : c.status === filterStatus;
    return matchesQuery && matchesStatus;
  });

  return (
    <div className="space-y-6 w-full max-w-7xl pb-10">
      {/* Header KPI Mini */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-stone-400 uppercase tracking-wider block">
              Tin Nhắn Mới Chưa Đọc
            </span>
            <div id="kpi-unread-count" className="text-xl font-bold text-rose-600 font-mono mt-0.5">
              {unreadCount} Hội thoại
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold text-lg">
            📩
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-stone-400 uppercase tracking-wider block">
              Đang Hỗ Trợ Trực Tuyến
            </span>
            <div
              id="kpi-active-count"
              className="text-xl font-bold text-emerald-600 font-mono mt-0.5"
            >
              {activeCount} Khách hàng
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg">
            💬
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-stone-400 uppercase tracking-wider block">
              Thời Gian Phản Hồi TB
            </span>
            <div className="text-xl font-bold text-ink font-mono mt-0.5">&lt; 2 Phút</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg">
            ⚡
          </div>
        </div>
      </div>

      {/* Main Chat Console */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[640px]">
        {/* LEFT: Conversation Inbox List (4 cols) */}
        <div className="lg:col-span-4 border-r border-stone-200 flex flex-col bg-stone-50/50">
          <div className="p-4 border-b border-stone-200 bg-white space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-ink">Hộp Thư Khách Hàng</h3>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
                {conversations.length} cuộc chat
              </span>
            </div>

            <div className="relative">
              <input
                type="text"
                id="support-search-input"
                placeholder="Tìm tên khách, tin nhắn, SĐT..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-2 bg-stone-100/80 rounded-xl text-xs focus:outline-none focus:bg-white focus:ring-1 focus:ring-ink transition"
              />
              <svg
                className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>

            <div className="flex items-center gap-1 text-[11px] overflow-x-auto no-scrollbar pt-1">
              {[
                { key: 'all', label: 'Tất cả' },
                { key: 'UNREAD', label: `Chưa đọc (${unreadCount})`, color: 'bg-rose-600' },
                { key: 'ACTIVE', label: 'Đang chat', color: 'bg-emerald-600' },
                { key: 'RESOLVED', label: 'Đã xử lý', color: 'bg-stone-800' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilterStatus(tab.key)}
                  className={`btn-filter-status px-2.5 py-1 rounded-lg font-medium transition cursor-pointer ${filterStatus === tab.key ? `${tab.color || 'bg-ink'} text-white font-bold` : 'text-stone-500 hover:text-ink'}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className="flex-grow overflow-y-auto divide-y divide-stone-100 max-h-[550px]"
            id="support-conversations-list"
          >
            {filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-xs text-stone-400">
                Không có cuộc trò chuyện nào phù hợp.
              </div>
            ) : (
              filteredConversations.map((c) => {
                const isSelected = c.id === currentConvId;
                const isUnread =
                  (c.unreadCountAdmin && c.unreadCountAdmin > 0) || c.status === 'UNREAD';
                const custName = c.customerName || 'Khách Hàng H2T';
                const topicName = c.topic || 'Tư Vấn Sản Phẩm & Đơn Hàng';
                const custTier = c.customerTier || 'Thành Viên';
                const timeStr = formatTime(c.lastUpdated);

                return (
                  <div
                    key={c.id}
                    onClick={() => handleSelectConversation(c.id)}
                    className={`p-3.5 hover:bg-stone-100/70 transition cursor-pointer flex items-start gap-3 select-none ${isSelected ? 'bg-stone-100/90 border-l-4 border-ink' : ''}`}
                    data-select-conv={c.id}
                  >
                    <div className="relative shrink-0">
                      <div
                        className={`w-10 h-10 rounded-full ${isUnread ? 'bg-rose-100 text-rose-700 font-bold' : 'bg-stone-200 text-stone-700 font-semibold'} flex items-center justify-center text-sm border border-stone-200`}
                      >
                        {custName.charAt(0)}
                      </div>
                      {isUnread && (
                        <span className="w-3 h-3 rounded-full bg-rose-500 border-2 border-white absolute -top-0.5 -right-0.5"></span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <h4 className="text-xs font-bold text-ink truncate">{custName}</h4>
                        <span className="text-[10px] text-stone-400 shrink-0 font-mono">
                          {timeStr}
                        </span>
                      </div>
                      <div className="text-[10px] font-semibold text-stone-500 flex items-center gap-1.5 mb-1">
                        <span className="px-1.5 py-0.2 rounded text-[9px] bg-stone-200/70 text-stone-700">
                          {topicName}
                        </span>
                        {custTier.includes('VIP') && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] bg-amber-100 text-amber-800 font-bold">
                            VIP
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-xs text-stone-500 truncate ${isUnread ? 'font-bold text-ink' : ''}`}
                      >
                        {c.lastMessage || 'Bắt đầu cuộc trò chuyện'}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT: Active Chat Conversation Box (8 cols) */}
        <div className="lg:col-span-8 flex flex-col h-full bg-white">
          {activeConv ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-stone-200 flex items-center justify-between bg-white shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-stone-100 border border-stone-200 flex items-center justify-center font-bold text-sm text-stone-700">
                    {(activeConv.customerName || 'K').charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-ink">
                        {activeConv.customerName || 'Khách Hàng H2T'}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${(activeConv.customerTier || '').includes('VIP') ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-stone-100 text-stone-700'}`}
                      >
                        {activeConv.customerTier || 'Thành Viên'}
                      </span>
                      <span className="text-[11px] text-emerald-600 flex items-center gap-1 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span>Trực tuyến</span>
                      </span>
                    </div>
                    <div className="text-[11px] text-stone-400 flex items-center gap-2 mt-0.5">
                      <span>
                        SĐT:{' '}
                        <strong className="text-stone-600 font-mono">
                          {activeConv.customerPhone || 'Chưa cập nhật SĐT'}
                        </strong>
                      </span>
                      <span>•</span>
                      <span>
                        Email:{' '}
                        <strong className="text-stone-600 font-mono">
                          {activeConv.customerEmail || 'Chưa có email'}
                        </strong>
                      </span>
                      <span>•</span>
                      <span>
                        Chủ đề:{' '}
                        <strong className="text-ink">
                          {activeConv.topic || 'Tư Vấn Sản Phẩm & Đơn Hàng'}
                        </strong>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    id="chat-status-select"
                    value={activeConv.status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className="px-2.5 py-1.5 rounded-xl border border-stone-200 text-xs font-semibold focus:outline-none focus:border-ink cursor-pointer bg-stone-50"
                  >
                    <option value="ACTIVE">💬 Đang hỗ trợ</option>
                    <option value="UNREAD">📩 Chưa đọc</option>
                    <option value="RESOLVED">✓ Đã hoàn tất</option>
                  </select>
                </div>
              </div>

              {/* Chat Message Log */}
              <div
                ref={messageLogRef}
                className="flex-grow overflow-y-auto p-5 space-y-3.5 bg-[#FAF9F6]/60 max-h-[420px]"
                id="chat-message-log"
              >
                <div className="text-center my-2">
                  <span className="text-[10px] text-stone-400 bg-white px-3 py-1 rounded-full border border-stone-200/80 shadow-2xs">
                    Dữ liệu CSDL SQLite · Mã hóa và bảo mật thời gian thực
                  </span>
                </div>

                {activeMessages.map((m, idx) => {
                  const isAgent = m.sender === 'agent';
                  const timeStr = formatTime(m.createdAt);
                  return (
                    <div
                      key={m.id || idx}
                      className={`flex flex-col ${isAgent ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`flex items-end gap-2 max-w-[80%] ${isAgent ? 'flex-row-reverse' : 'flex-row'}`}
                      >
                        {!isAgent ? (
                          <div className="w-6 h-6 rounded-full bg-stone-200 text-[10px] font-bold flex items-center justify-center text-stone-600 shrink-0">
                            {(activeConv.customerName || 'K').charAt(0)}
                          </div>
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-ink text-[10px] font-bold flex items-center justify-center text-white shrink-0">
                            H2T
                          </div>
                        )}

                        <div
                          className={`rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-2xs ${
                            isAgent
                              ? 'bg-ink text-white rounded-br-xs'
                              : 'bg-white text-ink border border-stone-200/80 rounded-bl-xs'
                          }`}
                        >
                          {m.messageText || m.text || ''}
                        </div>
                      </div>
                      <span className="text-[9px] text-stone-400 mt-1 px-8 font-mono">
                        {timeStr}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Quick Canned Replies */}
              <div className="px-4 py-2 bg-white border-t border-stone-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
                <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider shrink-0 mr-1">
                  Trả lời nhanh:
                </span>
                {CANNED_RESPONSES.map((cr, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setReplyText(cr)}
                    className="quick-reply-pill text-[11px] px-3 py-1 rounded-full bg-stone-100 hover:bg-ink hover:text-white text-stone-700 whitespace-nowrap transition cursor-pointer border border-stone-200/60 shrink-0"
                  >
                    {cr.length > 35 ? cr.substring(0, 35) + '...' : cr}
                  </button>
                ))}
              </div>

              {/* Input Box */}
              <div className="p-3.5 border-t border-stone-200 bg-white shrink-0">
                <form
                  onSubmit={handleSendReply}
                  id="chat-send-form"
                  className="flex items-center gap-2.5"
                >
                  <div className="relative flex-grow">
                    <input
                      type="text"
                      id="chat-reply-input"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Nhập nội dung phản hồi khách hàng (ấn Enter để gửi)..."
                      className="w-full pl-4 pr-10 py-3 rounded-2xl bg-stone-50 border border-stone-200 text-xs focus:outline-none focus:border-ink focus:bg-white transition"
                      autoComplete="off"
                    />
                    <button
                      type="button"
                      id="chat-attach-btn"
                      onClick={() => setReplyText((prev) => prev + ' [Sản phẩm H2T LifeWear]')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-ink transition cursor-pointer p-1"
                      title="Gửi kèm sản phẩm"
                    >
                      🏷️
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={isSending}
                    className="px-5 py-3 rounded-2xl bg-ink hover:bg-neutral-800 text-white font-semibold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-xs active:scale-95 shrink-0"
                  >
                    <span>Gửi</span>
                    <svg
                      className="w-3.5 h-3.5 rotate-45"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"
                      />
                    </svg>
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 text-stone-400">
              <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center text-2xl mb-3">
                💬
              </div>
              <h4 className="font-bold text-stone-700 text-sm">
                Chưa có cuộc trò chuyện nào từ khách hàng
              </h4>
              <p className="text-xs text-stone-400 mt-1">
                Khi người dùng nhắn tin qua widget trên website, cuộc hội thoại sẽ tự động xuất hiện
                tại đây.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
