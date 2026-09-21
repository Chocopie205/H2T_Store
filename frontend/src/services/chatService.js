/**
 * H2T LifeWear - Chat Service
 * Giao tiếp trực tiếp với Backend API (/api/chat) & SQLite Database
 * Đồng bộ hai chiều giữa Khách Hàng (Storefront) và Quản Trị Viên (Admin)
 */

import { apiClient } from './apiClient.js';

export const chatService = {
  /**
   * Admin: Lấy danh sách tất cả các cuộc hội thoại khách hàng AI
   */
  async getAdminConversations() {
    const res = await apiClient.get('/ai-chat/admin/conversations');
    return res?.data || [];
  },

  /**
   * Admin: Lấy tin nhắn của cuộc hội thoại
   */
  async getAdminMessages(conversationId) {
    if (!conversationId) return [];
    const res = await apiClient.get(
      `/ai-chat/admin/conversations/${encodeURIComponent(conversationId)}/messages`
    );
    return res?.data || [];
  },

  /**
   * Admin: Gửi phản hồi lại cho khách hàng
   */
  async sendAdminReply(conversationId, message, agentName = 'H2T Support') {
    const res = await apiClient.post(
      `/ai-chat/admin/conversations/${encodeURIComponent(conversationId)}/reply`,
      {
        message,
        agentName,
      }
    );
    return res?.data || null;
  },

  /**
   * Admin: Cập nhật trạng thái hội thoại (ACTIVE, UNREAD, RESOLVED)
   */
  async updateAdminStatus(conversationId, status) {
    const res = await apiClient.put(
      `/ai-chat/admin/conversations/${encodeURIComponent(conversationId)}/status`,
      {
        status,
      }
    );
    return res?.data || null;
  },
};
