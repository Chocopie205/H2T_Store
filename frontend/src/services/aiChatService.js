/**
 * H2T AI Chatbot Service - Tích hợp Google Gemini AI Stylist
 * Giao tiếp với backend API /api/ai-chat qua apiClient (kết nối trực tiếp tới cổng 8080)
 * Quản lý lịch sử hội thoại cô lập nghiêm ngặt theo từng tài khoản
 */
import { apiClient } from './apiClient.js';

function getGuestSessionId() {
  let sId = localStorage.getItem('h2t_ai_guest_session_id');
  if (!sId) {
    sId = 'guest_' + Math.random().toString(36).substring(2, 11);
    localStorage.setItem('h2t_ai_guest_session_id', sId);
  }
  return sId;
}

export const aiChatService = {
  /**
   * Lấy lịch sử đoạn chat của tài khoản hiện tại (hoặc theo session nếu là khách vãng lai)
   */
  async getHistory() {
    try {
      const sessionId = getGuestSessionId();
      const res = await apiClient.get(`/ai-chat/history?sessionId=${encodeURIComponent(sessionId)}`);
      const list = res?.data?.data || res?.data || [];
      return Array.isArray(list) ? list : [];
    } catch (err) {
      console.warn('[aiChatService] Lỗi khi tải lịch sử:', err);
      return [];
    }
  },

  /**
   * Gửi tin nhắn tới Gemini AI Stylist (thời gian timeout 45s để AI kịp tạo phản hồi)
   */
  async sendMessage(messageText) {
    const sessionId = getGuestSessionId();
    const res = await apiClient.post(
      '/ai-chat/message',
      {
        message: messageText,
        sessionId: sessionId,
      },
      { timeout: 45000 }
    );

    // res.data is ApiResponse { success: true, message: "...", data: { userMessage, aiMessage } }
    const payload = res?.data?.data || res?.data;
    if (!payload || !payload.aiMessage) {
      throw new Error(res?.data?.message || 'Không nhận được phản hồi hợp lệ từ máy chủ');
    }
    return payload; // { userMessage, aiMessage }
  },

  /**
   * Xóa sạch lịch sử để bắt đầu cuộc trò chuyện mới
   */
  async clearHistory() {
    try {
      const sessionId = getGuestSessionId();
      await apiClient.delete(`/ai-chat/history?sessionId=${encodeURIComponent(sessionId)}`);
      return true;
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
      const res = await apiClient.get('/ai-chat/admin/conversations');
      const list = res?.data?.data || res?.data || [];
      return Array.isArray(list) ? list : [];
    } catch (err) {
      console.warn('[aiChatService] Lỗi admin tải cuộc hội thoại:', err);
      return [];
    }
  },
};
