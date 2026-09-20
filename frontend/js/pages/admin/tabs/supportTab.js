/**
 * H2T LifeWear - Admin Customer Support & Live Chat Tab
 * Quản lý hội thoại khách hàng thực tế 100% từ CSDL SQLite Backend
 * Trả lời tin nhắn thời gian thực cho từng tài khoản khách hàng
 */

import { formatVND, formatDate } from '../../../utils/formatters.js';
import { showToast } from '../../../components/toastNotification.js';
import { chatService } from '../../../services/chatService.js';

let pollInterval = null;

export const supportTab = {
  render(container) {
    if (!container) return;

    // Dừng polling cũ nếu có
    if (pollInterval) {
      clearInterval(pollInterval);
      pollInterval = null;
    }

    let conversations = [];
    let activeMessages = [];
    let currentConvId = '';
    let filterStatus = 'all'; // 'all' | 'UNREAD' | 'ACTIVE' | 'RESOLVED'
    let searchQuery = '';
    let isSending = false;

    const CANNED_RESPONSES = [
      'Dạ H2T Store xin chào bạn! Shop có thể tư vấn mẫu nào cho bạn ạ? 😊',
      'Dạ mẫu này form LifeWear chuẩn thoải mái, với chiều cao và cân nặng của bạn thì size L là vừa vặn nhất ạ!',
      'Dạ đơn hàng của bạn đã đóng gói hoàn tất và shipper đang trên đường giao tới bạn trong hôm nay ạ!',
      'Dạ H2T hỗ trợ đổi size miễn phí tận nhà trong vòng 15 ngày, bạn hoàn toàn yên tâm nhé ạ!'
    ];

    async function loadData(keepActiveConv = true) {
      try {
        const list = await chatService.getAdminConversations();
        conversations = Array.isArray(list) ? list : [];

        if (conversations.length > 0) {
          if (!keepActiveConv || !currentConvId || !conversations.some(c => c.id === currentConvId)) {
            currentConvId = conversations[0].id;
          }
          // Load messages for current active conversation
          if (currentConvId) {
            activeMessages = await chatService.getAdminMessages(currentConvId);
          }
        } else {
          currentConvId = '';
          activeMessages = [];
        }
      } catch (err) {
        console.warn('Lỗi khi tải dữ liệu chat admin:', err);
      }
    }

    async function refreshMessagesOnly() {
      if (!currentConvId) return;
      try {
        const msgs = await chatService.getAdminMessages(currentConvId);
        // Kiểm tra xem số lượng tin nhắn có thay đổi không
        if (msgs.length !== activeMessages.length) {
          activeMessages = msgs;
          updateMessageLogUI();
          // Cập nhật lại list hội thoại để đồng bộ unread / last message
          const list = await chatService.getAdminConversations();
          conversations = Array.isArray(list) ? list : [];
          updateConversationsListUI();
        }
      } catch (e) {
        console.warn('Polling chat error:', e);
      }
    }

    function updateMessageLogUI() {
      const log = container.querySelector('#chat-message-log');
      const activeConv = conversations.find(c => c.id === currentConvId);
      if (log && activeConv) {
        log.innerHTML = renderMessagesHtml(activeConv, activeMessages);
        scrollToBottom();
      }
    }

    function updateConversationsListUI() {
      const convList = container.querySelector('#support-conversations-list');
      if (convList) {
        convList.innerHTML = renderConversationItems(conversations, currentConvId, filterStatus, searchQuery);
        rebindConversationClicks();
      }
      updateHeaderKPIs();
    }

    function updateHeaderKPIs() {
      const unreadCount = conversations.filter(c => (c.unreadCountAdmin && c.unreadCountAdmin > 0) || c.status === 'UNREAD').length;
      const activeCount = conversations.filter(c => c.status === 'ACTIVE').length;

      const unreadEl = container.querySelector('#kpi-unread-count');
      if (unreadEl) unreadEl.textContent = `${unreadCount} Hội thoại`;

      const activeEl = container.querySelector('#kpi-active-count');
      if (activeEl) activeEl.textContent = `${activeCount} Khách hàng`;
    }

    function renderMessagesHtml(conv, messages) {
      const custName = conv.customerName || 'Khách Hàng';
      return `
        <div class="text-center my-2">
          <span class="text-[10px] text-stone-400 bg-white px-3 py-1 rounded-full border border-stone-200/80 shadow-2xs">
            Dữ liệu CSDL SQLite · Mã hóa và bảo mật thời gian thực
          </span>
        </div>

        ${messages.map(m => {
          const isAgent = m.sender === 'agent';
          const timeStr = formatTime(m.createdAt);
          return `
            <div class="flex flex-col ${isAgent ? 'items-end' : 'items-start'}">
              <div class="flex items-end gap-2 max-w-[80%] ${isAgent ? 'flex-row-reverse' : 'flex-row'}">
                ${!isAgent ? `
                  <div class="w-6 h-6 rounded-full bg-stone-200 text-[10px] font-bold flex items-center justify-center text-stone-600 shrink-0">
                    ${custName.charAt(0)}
                  </div>
                ` : `
                  <div class="w-6 h-6 rounded-full bg-ink text-[10px] font-bold flex items-center justify-center text-white shrink-0">
                    H2T
                  </div>
                `}
                
                <div class="rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-2xs ${
                  isAgent 
                    ? 'bg-ink text-white rounded-br-xs' 
                    : 'bg-white text-ink border border-stone-200/80 rounded-bl-xs'
                }">
                  ${escapeHtml(m.messageText || m.text || '')}
                </div>
              </div>
              <span class="text-[9px] text-stone-400 mt-1 px-8 font-mono">${timeStr}</span>
            </div>
          `;
        }).join('')}
      `;
    }

    function renderUI() {
      const activeConv = conversations.find(c => c.id === currentConvId) || conversations[0];
      const unreadCount = conversations.filter(c => (c.unreadCountAdmin && c.unreadCountAdmin > 0) || c.status === 'UNREAD').length;
      const activeCount = conversations.filter(c => c.status === 'ACTIVE').length;

      container.innerHTML = `
        <div class="space-y-6 w-full max-w-7xl pb-10">
          
          <!-- Header KPI Mini -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div class="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs flex items-center justify-between">
              <div>
                <span class="text-xs font-semibold text-stone-400 uppercase tracking-wider block">Tin Nhắn Mới Chưa Đọc</span>
                <div id="kpi-unread-count" class="text-xl font-bold text-rose-600 font-mono mt-0.5">${unreadCount} Hội thoại</div>
              </div>
              <div class="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold text-lg">📩</div>
            </div>

            <div class="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs flex items-center justify-between">
              <div>
                <span class="text-xs font-semibold text-stone-400 uppercase tracking-wider block">Đang Hỗ Trợ Trực Tuyến</span>
                <div id="kpi-active-count" class="text-xl font-bold text-emerald-600 font-mono mt-0.5">${activeCount} Khách hàng</div>
              </div>
              <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg">💬</div>
            </div>

            <div class="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs flex items-center justify-between">
              <div>
                <span class="text-xs font-semibold text-stone-400 uppercase tracking-wider block">Thời Gian Phản Hồi TB</span>
                <div class="text-xl font-bold text-ink font-mono mt-0.5">&lt; 2 Phút</div>
              </div>
              <div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg">⚡</div>
            </div>
          </div>

          <!-- Main Chat Console (2 Columns: Inbox List & Chat Conversation Area) -->
          <div class="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[640px]">
            
            <!-- LEFT: Conversation Inbox List (4 cols) -->
            <div class="lg:col-span-4 border-r border-stone-200 flex flex-col bg-stone-50/50">
              
              <!-- Inbox Header & Search -->
              <div class="p-4 border-b border-stone-200 bg-white space-y-3">
                <div class="flex items-center justify-between">
                  <h3 class="text-sm font-bold text-ink">Hộp Thư Khách Hàng</h3>
                  <span class="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">${conversations.length} cuộc chat</span>
                </div>
                
                <div class="relative">
                  <input 
                    type="text" 
                    id="support-search-input"
                    placeholder="Tìm tên khách, tin nhắn, SĐT..." 
                    value="${searchQuery}"
                    class="w-full pl-8 pr-3 py-2 bg-stone-100/80 rounded-xl text-xs focus:outline-none focus:bg-white focus:ring-1 focus:ring-ink transition"
                  />
                  <svg class="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                </div>

                <!-- Quick Filter Tabs -->
                <div class="flex items-center gap-1 text-[11px] overflow-x-auto no-scrollbar pt-1">
                  <button type="button" class="btn-filter-status px-2.5 py-1 rounded-lg font-medium transition cursor-pointer ${filterStatus === 'all' ? 'bg-ink text-white font-bold' : 'text-stone-500 hover:text-ink'}" data-status="all">Tất cả</button>
                  <button type="button" class="btn-filter-status px-2.5 py-1 rounded-lg font-medium transition cursor-pointer ${filterStatus === 'UNREAD' ? 'bg-rose-600 text-white font-bold' : 'text-stone-500 hover:text-ink'}" data-status="UNREAD">Chưa đọc (${unreadCount})</button>
                  <button type="button" class="btn-filter-status px-2.5 py-1 rounded-lg font-medium transition cursor-pointer ${filterStatus === 'ACTIVE' ? 'bg-emerald-600 text-white font-bold' : 'text-stone-500 hover:text-ink'}" data-status="ACTIVE">Đang chat</button>
                  <button type="button" class="btn-filter-status px-2.5 py-1 rounded-lg font-medium transition cursor-pointer ${filterStatus === 'RESOLVED' ? 'bg-stone-800 text-white font-bold' : 'text-stone-500 hover:text-ink'}" data-status="RESOLVED">Đã xử lý</button>
                </div>
              </div>

              <!-- Conversations Scroll List -->
              <div class="flex-grow overflow-y-auto divide-y divide-stone-100 max-h-[550px]" id="support-conversations-list">
                ${renderConversationItems(conversations, currentConvId, filterStatus, searchQuery)}
              </div>

            </div>

            <!-- RIGHT: Active Chat Conversation Box (8 cols) -->
            <div class="lg:col-span-8 flex flex-col h-full bg-white">
              ${activeConv ? renderActiveChat(activeConv, CANNED_RESPONSES, activeMessages) : `
                <div class="h-full flex flex-col items-center justify-center text-center p-8 text-stone-400">
                  <div class="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center text-2xl mb-3">💬</div>
                  <h4 class="font-bold text-stone-700 text-sm">Chưa có cuộc trò chuyện nào từ khách hàng</h4>
                  <p class="text-xs text-stone-400 mt-1">Khi người dùng nhắn tin qua widget trên website, cuộc hội thoại sẽ tự động xuất hiện tại đây.</p>
                </div>
              `}
            </div>

          </div>

        </div>
      `;

      attachEvents();
    }

    function renderConversationItems(list, activeId, statusFilter, query) {
      const q = (query || '').toLowerCase();
      const filtered = list.filter(c => {
        const matchesQuery = (c.customerName || '').toLowerCase().includes(q) ||
                             (c.customerPhone || '').includes(q) ||
                             (c.topic || '').toLowerCase().includes(q) ||
                             (c.lastMessage || '').toLowerCase().includes(q);
        const isUnread = (c.unreadCountAdmin && c.unreadCountAdmin > 0) || c.status === 'UNREAD';
        const matchesStatus = statusFilter === 'all' 
          ? true 
          : (statusFilter === 'UNREAD' ? isUnread : c.status === statusFilter);
        return matchesQuery && matchesStatus;
      });

      if (filtered.length === 0) {
        return `<div class="p-8 text-center text-xs text-stone-400">Không có cuộc trò chuyện nào phù hợp.</div>`;
      }

      return filtered.map(c => {
        const isSelected = c.id === activeId;
        const isUnread = (c.unreadCountAdmin && c.unreadCountAdmin > 0) || c.status === 'UNREAD';
        const custName = c.customerName || 'Khách Hàng H2T';
        const topicName = c.topic || 'Tư Vấn Sản Phẩm & Đơn Hàng';
        const custTier = c.customerTier || 'Thành Viên';
        const timeStr = formatTime(c.lastUpdated);

        return `
          <div 
            class="p-3.5 hover:bg-stone-100/70 transition cursor-pointer flex items-start gap-3 select-none ${isSelected ? 'bg-stone-100/90 border-l-4 border-ink' : ''}"
            data-select-conv="${c.id}"
          >
            <div class="relative shrink-0">
              <div class="w-10 h-10 rounded-full ${isUnread ? 'bg-rose-100 text-rose-700 font-bold' : 'bg-stone-200 text-stone-700 font-semibold'} flex items-center justify-center text-sm border border-stone-200">
                ${custName.charAt(0)}
              </div>
              ${isUnread ? `<span class="w-3 h-3 rounded-full bg-rose-500 border-2 border-white absolute -top-0.5 -right-0.5"></span>` : ''}
            </div>

            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-1 mb-0.5">
                <h4 class="text-xs font-bold text-ink truncate">${custName}</h4>
                <span class="text-[10px] text-stone-400 shrink-0 font-mono">${timeStr}</span>
              </div>
              <div class="text-[10px] font-semibold text-stone-500 flex items-center gap-1.5 mb-1">
                <span class="px-1.5 py-0.2 rounded text-[9px] bg-stone-200/70 text-stone-700">${topicName}</span>
                ${custTier.includes('VIP') ? `<span class="px-1.5 py-0.2 rounded text-[9px] bg-amber-100 text-amber-800 font-bold">VIP</span>` : ''}
              </div>
              <p class="text-xs text-stone-500 truncate ${isUnread ? 'font-bold text-ink' : ''}">
                ${escapeHtml(c.lastMessage || 'Bắt đầu cuộc trò chuyện')}
              </p>
            </div>
          </div>
        `;
      }).join('');
    }

    function renderActiveChat(conv, cannedResponses, messages) {
      const custName = conv.customerName || 'Khách Hàng H2T';
      const custPhone = conv.customerPhone || 'Chưa cập nhật SĐT';
      const custEmail = conv.customerEmail || 'Chưa có email';
      const topicName = conv.topic || 'Tư Vấn Sản Phẩm & Đơn Hàng';
      const custTier = conv.customerTier || 'Thành Viên';

      return `
        <!-- Chat Header -->
        <div class="p-4 border-b border-stone-200 flex items-center justify-between bg-white shrink-0">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-stone-100 border border-stone-200 flex items-center justify-center font-bold text-sm text-stone-700">
              ${custName.charAt(0)}
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h3 class="text-sm font-bold text-ink">${custName}</h3>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${custTier.includes('VIP') ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-stone-100 text-stone-700'}">${custTier}</span>
                <span class="text-[11px] text-emerald-600 flex items-center gap-1 font-medium">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>Trực tuyến</span>
                </span>
              </div>
              <div class="text-[11px] text-stone-400 flex items-center gap-2 mt-0.5">
                <span>SĐT: <strong class="text-stone-600 font-mono">${custPhone}</strong></span>
                <span>•</span>
                <span>Email: <strong class="text-stone-600 font-mono">${custEmail}</strong></span>
                <span>•</span>
                <span>Chủ đề: <strong class="text-ink">${topicName}</strong></span>
              </div>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <!-- Đổi trạng thái cuộc chat -->
            <select id="chat-status-select" class="px-2.5 py-1.5 rounded-xl border border-stone-200 text-xs font-semibold focus:outline-none focus:border-ink cursor-pointer bg-stone-50">
              <option value="ACTIVE" ${conv.status === 'ACTIVE' ? 'selected' : ''}>💬 Đang hỗ trợ</option>
              <option value="UNREAD" ${conv.status === 'UNREAD' ? 'selected' : ''}>📩 Chưa đọc</option>
              <option value="RESOLVED" ${conv.status === 'RESOLVED' ? 'selected' : ''}>✓ Đã hoàn tất</option>
            </select>
          </div>
        </div>

        <!-- Chat Message Log (Scrollable) -->
        <div class="flex-grow overflow-y-auto p-5 space-y-3.5 bg-[#FAF9F6]/60 max-h-[420px]" id="chat-message-log">
          ${renderMessagesHtml(conv, messages)}
        </div>

        <!-- Quick Canned Replies Carousel -->
        <div class="px-4 py-2 bg-white border-t border-stone-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          <span class="text-[10px] font-bold text-stone-400 uppercase tracking-wider shrink-0 mr-1">Trả lời nhanh:</span>
          ${cannedResponses.map((cr) => `
            <button 
              type="button" 
              class="quick-reply-pill text-[11px] px-3 py-1 rounded-full bg-stone-100 hover:bg-ink hover:text-white text-stone-700 whitespace-nowrap transition cursor-pointer border border-stone-200/60 shrink-0"
              data-text="${cr}"
            >
              ${cr.length > 35 ? cr.substring(0, 35) + '...' : cr}
            </button>
          `).join('')}
        </div>

        <!-- Message Input Box & Send Bar -->
        <div class="p-3.5 border-t border-stone-200 bg-white shrink-0">
          <form id="chat-send-form" class="flex items-center gap-2.5">
            <div class="relative flex-grow">
              <input 
                type="text" 
                id="chat-reply-input" 
                placeholder="Nhập nội dung phản hồi khách hàng (ấn Enter để gửi)..." 
                class="w-full pl-4 pr-10 py-3 rounded-2xl bg-stone-50 border border-stone-200 text-xs focus:outline-none focus:border-ink focus:bg-white transition" 
                autocomplete="off"
              />
              <button 
                type="button" 
                id="chat-attach-btn" 
                class="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-ink transition cursor-pointer p-1"
                title="Gửi kèm sản phẩm"
              >
                🏷️
              </button>
            </div>

            <button 
              type="submit" 
              class="px-5 py-3 rounded-2xl bg-ink hover:bg-neutral-800 text-white font-semibold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-xs active:scale-95 shrink-0"
            >
              <span>Gửi</span>
              <svg class="w-3.5 h-3.5 rotate-45" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"/></svg>
            </button>
          </form>
        </div>
      `;
    }

    function rebindConversationClicks() {
      container.querySelectorAll('[data-select-conv]').forEach(item => {
        item.onclick = async () => {
          const id = item.getAttribute('data-select-conv');
          if (id === currentConvId) return;
          currentConvId = id;
          activeMessages = await chatService.getAdminMessages(currentConvId);
          renderUI();
          scrollToBottom();
        };
      });
    }

    function attachEvents() {
      // 1. Chọn cuộc trò chuyện
      rebindConversationClicks();

      // 2. Tìm kiếm cuộc chat
      const searchInput = container.querySelector('#support-search-input');
      searchInput?.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        const convList = container.querySelector('#support-conversations-list');
        if (convList) {
          convList.innerHTML = renderConversationItems(conversations, currentConvId, filterStatus, searchQuery);
          rebindConversationClicks();
        }
      });

      // 3. Lọc theo trạng thái
      container.querySelectorAll('.btn-filter-status').forEach(btn => {
        btn.onclick = () => {
          filterStatus = btn.getAttribute('data-status') || 'all';
          renderUI();
        };
      });

      // 4. Bấm câu trả lời mẫu nhanh
      container.querySelectorAll('.quick-reply-pill').forEach(btn => {
        btn.onclick = () => {
          const text = btn.getAttribute('data-text');
          const input = container.querySelector('#chat-reply-input');
          if (input && text) {
            input.value = text;
            input.focus();
          }
        };
      });

      // 5. Gửi tin nhắn trả lời
      const form = container.querySelector('#chat-send-form');
      form?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = container.querySelector('#chat-reply-input');
        const text = (input?.value || '').trim();
        if (!text || !currentConvId || isSending) return;

        try {
          isSending = true;
          input.value = '';

          // Gửi phản hồi vào CSDL SQLite Backend
          await chatService.sendAdminReply(currentConvId, text, 'H2T Support');

          // Cập nhật lại tin nhắn của cuộc hội thoại
          activeMessages = await chatService.getAdminMessages(currentConvId);
          updateMessageLogUI();

          // Cập nhật lại danh sách hội thoại
          const list = await chatService.getAdminConversations();
          conversations = Array.isArray(list) ? list : [];
          updateConversationsListUI();

          // Sync tức thời sang khách hàng qua storage event
          try {
            localStorage.setItem('h2t_chat_last_ping', String(Date.now()));
            window.dispatchEvent(new CustomEvent('h2t:support-updated'));
          } catch (e) {}

          const activeConv = conversations.find(c => c.id === currentConvId);
          showToast({
            title: 'Đã gửi tin nhắn',
            message: `Phản hồi đã được chuyển đến khách hàng ${activeConv?.customerName || ''}.`,
            type: 'success'
          });

        } catch (err) {
          console.error('Lỗi khi gửi phản hồi:', err);
          showToast({
            title: 'Lỗi gửi phản hồi',
            message: err.message || 'Không thể gửi phản hồi tới máy chủ',
            type: 'error'
          });
        } finally {
          isSending = false;
        }
      });

      // 6. Đổi trạng thái cuộc chat từ select box
      const statusSelect = container.querySelector('#chat-status-select');
      statusSelect?.addEventListener('change', async (e) => {
        if (!currentConvId) return;
        const newStatus = e.target.value;
        try {
          await chatService.updateAdminStatus(currentConvId, newStatus);
          const list = await chatService.getAdminConversations();
          conversations = Array.isArray(list) ? list : [];
          updateConversationsListUI();
          showToast({
            title: 'Cập nhật trạng thái',
            message: `Hội thoại đã chuyển sang: ${e.target.selectedOptions[0].text}.`,
            type: 'info'
          });
        } catch (err) {
          console.error('Lỗi cập nhật trạng thái:', err);
        }
      });
    }

    function scrollToBottom() {
      setTimeout(() => {
        const log = container.querySelector('#chat-message-log');
        if (log) log.scrollTop = log.scrollHeight;
      }, 50);
    }

    // Khởi tạo lần đầu
    loadData().then(() => {
      renderUI();
      scrollToBottom();

      // Bắt đầu polling mỗi 2.5s để cập nhật tin nhắn mới từ khách hàng
      pollInterval = setInterval(async () => {
        await refreshMessagesOnly();
      }, 2500);
    });

    // Lắng nghe sự kiện nếu có tin nhắn mới từ tab khách hàng cùng trình duyệt
    window.addEventListener('storage', (e) => {
      if (e.key === 'h2t_chat_last_ping') {
        refreshMessagesOnly();
      }
    });

    window.addEventListener('h2t:support-updated', () => {
      refreshMessagesOnly();
    });
  }
};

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

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export default supportTab;
