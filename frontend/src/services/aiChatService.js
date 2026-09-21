/**
 * H2T AI Chatbot Service - Tích hợp Google Gemini AI Stylist
 * Giao tiếp với backend API /api/ai-chat
 * Quản lý lịch sử hội thoại cô lập nghiêm ngặt theo từng tài khoản
 */
import { authService } from './authService.js';

const API_BASE = '/api/ai-chat';

function getGuestSessionId() {
  let sId = localStorage.getItem('h2t_ai_guest_session_id');
  if (!sId) {
    sId = 'guest_' + Math.random().toString(36).substring(2, 11);
    localStorage.setItem('h2t_ai_guest_session_id', sId);
  }
  return sId;
}

function getAuthHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  const token = authService.getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export const aiChatService = {
  /**
   * Lấy lịch sử đoạn chat của tài khoản hiện tại (hoặc theo session nếu là khách vãng lai)
   */
  async getHistory() {
    try {
      const sessionId = getGuestSessionId();
      const res = await fetch(`${API_BASE}/history?sessionId=${encodeURIComponent(sessionId)}`, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return data.data || [];
    } catch (err) {
      console.warn('[aiChatService] Lỗi khi tải lịch sử:', err);
      return [];
    }
  },

  /**
   * Gửi tin nhắn tới Gemini AI Stylist
   */
  async sendMessage(messageText) {
    const sessionId = getGuestSessionId();
    const res = await fetch(`${API_BASE}/message`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        message: messageText,
        sessionId: sessionId,
      }),
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.message || `HTTP error ${res.status}`);
    }

    const data = await res.json();
    return data.data; // { userMessage, aiMessage }
  },

  /**
   * Xóa sạch lịch sử để bắt đầu cuộc trò chuyện mới
   */
  async clearHistory() {
    try {
      const sessionId = getGuestSessionId();
      const res = await fetch(`${API_BASE}/history?sessionId=${encodeURIComponent(sessionId)}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      return res.ok;
    } catch (err) {
      console.warn('[aiChatService] Lỗi khi xóa lịch sử:', err);
      return false;
    }
  },

  /**
   * Dành cho Admin xem danh sách trò chuyện
   */
  async getAdminConversations() {
    try {
      const res = await fetch(`${API_BASE}/admin/conversations`, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return data.data || [];
    } catch (err) {
      console.warn('[aiChatService] Lỗi admin tải cuộc hội thoại:', err);
      return [];
    }
  },
};
