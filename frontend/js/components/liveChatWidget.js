/**
 * Component Live Chat Widget dành cho Khách Hàng (Storefront)
 * Kết nối dữ liệu thật 100% với Backend API & SQLite Database
 * Đồng bộ hai chiều với Trung Tâm CSKH Admin
 */

import { authService } from "../services/authService.js";
import { chatService } from "../services/chatService.js";

export const liveChatWidget = {
  isOpen: false,
  activeConvId: null,
  pollTimer: null,
  isLoading: false,

  async init() {
    if (document.getElementById("h2t-livechat-modal-root")) return;

    // Render Chat Modal Container
    const container = document.createElement("div");
    container.id = "h2t-livechat-modal-root";
    container.className =
      "fixed bottom-24 right-5 sm:right-6 z-50 hidden transition-all duration-300";
    container.innerHTML = this.getModalHtml();
    document.body.appendChild(container);

    this.bindEvents();
  },

  getCurrentCustomerInfo() {
    const currentUser = authService.getCurrentUser();
    return {
      userId: currentUser?.id || null,
      customerName: currentUser?.name || "Khách Hàng",
      customerEmail: currentUser?.email || "",
      customerPhone: currentUser?.phone || "",
      customerTier: currentUser?.membershipTier || "Thành Viên"
    };
  },

  async ensureConversation() {
    try {
      const info = this.getCurrentCustomerInfo();
      const savedConvId = localStorage.getItem("h2t_customer_active_conv_id");

      const conv = await chatService.getOrCreateConversation({
        conversationId: savedConvId || null,
        userId: info.userId,
        customerName: info.customerName,
        customerEmail: info.customerEmail,
        customerPhone: info.customerPhone,
        topic: "Tư Vấn Sản Phẩm & Đơn Hàng"
      });

      if (conv && conv.id) {
        this.activeConvId = conv.id;
        localStorage.setItem("h2t_customer_active_conv_id", conv.id);
      }
    } catch (e) {
      console.warn("Lỗi khi kết nối cuộc hội thoại:", e);
    }
  },

  getModalHtml() {
    return `
      <div class="w-[360px] sm:w-[390px] h-[540px] max-h-[85vh] bg-white rounded-3xl shadow-2xl border border-stone-200 flex flex-col overflow-hidden animate-fade-in">
        <!-- Header -->
        <div class="bg-ink text-white px-5 py-4 flex items-center justify-between shrink-0 shadow-xs">
          <div class="flex items-center gap-3">
            <div class="relative">
              <div class="w-10 h-10 rounded-full bg-stone-700 flex items-center justify-center font-bold text-sand text-sm border border-stone-600">
                H2T
              </div>
              <span class="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-ink"></span>
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h3 class="text-white text-sm font-bold tracking-tight">H2T Chăm Sóc Khách Hàng</h3>
              </div>
              <p class="text-[10px] text-stone-300 flex items-center gap-1.5">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Trực tuyến • Tư vấn viên đang sẵn sàng</span>
              </p>
            </div>
          </div>
          <button id="livechat-close-btn" class="w-8 h-8 rounded-full hover:bg-stone-800 text-stone-300 hover:text-white flex items-center justify-center transition cursor-pointer" title="Đóng cửa sổ chat">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <!-- Quick Info Notice -->
        <div class="bg-amber-50/80 px-4 py-2 border-b border-amber-100 flex items-center justify-between text-[11px] text-amber-900 shrink-0">
          <span>🌿 Miễn phí đổi hàng 30 ngày &amp; bảo hành đường may trọn đời</span>
        </div>

        <!-- Messages Area -->
        <div id="livechat-messages-container" class="flex-1 overflow-y-auto p-4 space-y-3 bg-stone-50/50">
          <div class="text-center py-8 text-xs text-stone-400">Đang tải lịch sử trò chuyện...</div>
        </div>

        <!-- Quick suggestions -->
        <div class="px-3 py-2 bg-white border-t border-stone-100 flex items-center gap-1.5 overflow-x-auto text-[11px] no-scrollbar shrink-0">
          <button class="livechat-quick-chip whitespace-nowrap px-2.5 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 transition cursor-pointer">
            📏 Tư vấn chọn size
          </button>
          <button class="livechat-quick-chip whitespace-nowrap px-2.5 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 transition cursor-pointer">
            📦 Kiểm tra đơn hàng
          </button>
          <button class="livechat-quick-chip whitespace-nowrap px-2.5 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 transition cursor-pointer">
            🔄 Đổi trả 30 ngày
          </button>
        </div>

        <!-- Chat Input Footer -->
        <div class="p-3 bg-white border-t border-stone-200 flex items-center gap-2 shrink-0">
          <input 
            type="text" 
            id="livechat-input" 
            placeholder="Nhập tin nhắn cho H2T Support..." 
            class="flex-1 px-4 py-2.5 text-xs bg-stone-100 rounded-2xl border-none focus:ring-1 focus:ring-ink focus:bg-white text-ink transition placeholder-stone-400 outline-none"
            autocomplete="off"
          />
          <button 
            type="button" 
            id="livechat-send-btn" 
            class="w-10 h-10 rounded-2xl bg-ink hover:bg-neutral-800 text-white flex items-center justify-center transition cursor-pointer shrink-0 shadow-xs"
            title="Gửi tin nhắn"
          >
            <svg class="w-4 h-4 transform rotate-90" fill="currentColor" viewBox="0 0 20 20"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z"/></svg>
          </button>
        </div>
      </div>
    `;
  },

  async fetchAndRenderMessages() {
    const container = document.getElementById("livechat-messages-container");
    if (!container || !this.activeConvId) return;

    try {
      const messages = await chatService.getMessages(this.activeConvId, "customer");

      if (!messages || messages.length === 0) {
        container.innerHTML = `
          <div class="text-center py-6">
            <div class="w-12 h-12 rounded-full bg-stone-100 text-stone-400 flex items-center justify-center mx-auto mb-2 text-xl">💬</div>
            <p class="text-xs text-stone-500 font-medium">Bắt đầu cuộc trò chuyện với H2T Store</p>
            <p class="text-[11px] text-stone-400 mt-1">Đội ngũ CSKH sẽ phản hồi bạn trực tiếp tại đây.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = messages
        .map((m) => {
          const isMe = m.sender === "customer";
          const timeStr = formatMessageTime(m.createdAt);

          return `
          <div class="flex flex-col ${isMe ? "items-end" : "items-start"}">
            <div class="flex items-end gap-2 max-w-[85%] ${isMe ? "flex-row-reverse" : "flex-row"}">
              ${
                !isMe
                  ? `
                <div class="w-6 h-6 rounded-full bg-ink text-sand text-[9px] font-bold flex items-center justify-center shrink-0">
                  H2T
                </div>
              `
                  : ""
              }
              <div class="p-3 rounded-2xl text-xs leading-relaxed shadow-2xs ${
                isMe
                  ? "bg-ink text-white rounded-br-xs"
                  : "bg-white border border-stone-200 text-stone-800 rounded-bl-xs"
              }">
                ${escapeHtml(m.messageText || m.text || "")}
              </div>
            </div>
            <span class="text-[9px] text-stone-400 mt-1 px-1 font-mono">${timeStr}</span>
          </div>
        `;
        })
        .join("");

      container.scrollTop = container.scrollHeight;
    } catch (e) {
      console.warn("Lỗi tải tin nhắn chat:", e);
    }
  },

  async sendMessage(text) {
    if (!text || !text.trim() || this.isLoading) return;
    const cleanText = text.trim();

    try {
      this.isLoading = true;
      if (!this.activeConvId) {
        await this.ensureConversation();
      }

      const info = this.getCurrentCustomerInfo();

      // Gửi trực tiếp vào Backend SQLite Database
      await chatService.sendCustomerMessage({
        conversationId: this.activeConvId,
        userId: info.userId,
        customerName: info.customerName,
        customerEmail: info.customerEmail,
        customerPhone: info.customerPhone,
        message: cleanText
      });

      // Render lại danh sách tin nhắn từ database
      await this.fetchAndRenderMessages();

      // Thông báo cho các tab khác (ví dụ admin.html cùng trình duyệt)
      try {
        localStorage.setItem("h2t_chat_last_ping", String(Date.now()));
        window.dispatchEvent(new CustomEvent("h2t:support-updated"));
      } catch (e) {}

    } catch (e) {
      console.error("Lỗi khi gửi tin nhắn:", e);
    } finally {
      this.isLoading = false;
    }
  },

  startPolling() {
    this.stopPolling();
    this.pollTimer = setInterval(() => {
      if (this.isOpen && this.activeConvId) {
        this.fetchAndRenderMessages();
      }
    }, 2500);
  },

  stopPolling() {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  },

  async open() {
    const container = document.getElementById("h2t-livechat-modal-root");
    if (!container) return;

    container.classList.remove("hidden");
    this.isOpen = true;

    await this.ensureConversation();
    await this.fetchAndRenderMessages();
    this.startPolling();

    const input = document.getElementById("livechat-input");
    if (input) {
      setTimeout(() => input.focus(), 150);
    }
  },

  close() {
    const container = document.getElementById("h2t-livechat-modal-root");
    if (!container) return;
    container.classList.add("hidden");
    this.isOpen = false;
    this.stopPolling();
  },

  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  },

  bindEvents() {
    const closeBtn = document.getElementById("livechat-close-btn");
    const sendBtn = document.getElementById("livechat-send-btn");
    const input = document.getElementById("livechat-input");

    if (closeBtn) closeBtn.addEventListener("click", () => this.close());

    if (sendBtn && input) {
      sendBtn.addEventListener("click", () => {
        const val = input.value;
        if (val.trim()) {
          this.sendMessage(val);
          input.value = "";
        }
      });

      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          const val = input.value;
          if (val.trim()) {
            this.sendMessage(val);
            input.value = "";
          }
        }
      });
    }

    // Quick chips
    const chips = document.querySelectorAll(".livechat-quick-chip");
    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const query = chip.textContent
          .replace(/[^\w\s\u00C0-\u1EF9]/gi, "")
          .trim();
        this.sendMessage(query);
      });
    });

    // Lắng nghe cập nhật từ admin qua storage event
    window.addEventListener("storage", (e) => {
      if (e.key === "h2t_chat_last_ping" && this.isOpen) {
        this.fetchAndRenderMessages();
      }
    });

    window.addEventListener("h2t:support-updated", () => {
      if (this.isOpen) {
        this.fetchAndRenderMessages();
      }
    });
  },
};

function formatMessageTime(createdAt) {
  if (!createdAt) return "Vừa xong";
  try {
    const d = new Date(createdAt);
    if (isNaN(d.getTime())) return "Vừa xong";
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
  } catch (e) {
    return "Vừa xong";
  }
}

function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
