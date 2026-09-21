/**
 * H2T LifeWear - Chat Service
 * Giao tiếp trực tiếp với Backend API (/api/chat) & SQLite Database
 * Đồng bộ hai chiều giữa Khách Hàng (Storefront) và Quản Trị Viên (Admin)
 */

import { apiClient } from './apiClient.js';

export const chatService = {
  /**
   * Khách hàng: Lấy hoặc tạo cuộc hội thoại theo user đăng nhập hoặc ID
   */
  async getOrCreateConversation(params = {}) {
    const query = new URLSearchParams();
    if (params.conversationId) query.append('conversationId', params.conversationId);
    if (params.userId) query.append('userId', params.userId);
    if (params.customerName) query.append('customerName', params.customerName);
    if (params.customerEmail) query.append('customerEmail', params.customerEmail);
    if (params.customerPhone) query.append('customerPhone', params.customerPhone);
    if (params.topic) query.append('topic', params.topic);

    const queryString = query.toString();
    const endpoint = `/chat/conversation${queryString ? '?' + queryString : ''}`;
    const res = await apiClient.get(endpoint);
    return res?.data || null;
  },

  /**
   * Lấy danh sách tin nhắn của cuộc hội thoại
   */
  async getMessages(conversationId, readerType = 'customer') {
    if (!conversationId) return [];
    const endpoint = `/chat/messages?conversationId=${encodeURIComponent(conversationId)}&readerType=${encodeURIComponent(readerType)}`;
    const res = await apiClient.get(endpoint);
    return res?.data || [];
  },

  /**
   * Khách hàng gửi tin nhắn vào cuộc hội thoại
   */
  async sendCustomerMessage({
    conversationId,
    userId,
    customerName,
    customerEmail,
    customerPhone,
    message,
  }) {
    const res = await apiClient.post('/chat/send', {
      conversationId,
      userId,
      customerName,
      customerEmail,
      customerPhone,
      message,
    });
    return res?.data || null;
  },

  /**
   * Admin: Lấy danh sách tất cả các cuộc hội thoại khách hàng
   */
  async getAdminConversations() {
    const res = await apiClient.get('/chat/admin/conversations');
    return res?.data || [];
  },

  /**
   * Admin: Lấy tin nhắn của cuộc hội thoại
   */
  async getAdminMessages(conversationId) {
    if (!conversationId) return [];
    const res = await apiClient.get(
      `/chat/admin/conversations/${encodeURIComponent(conversationId)}/messages`
    );
    return res?.data || [];
  },

  /**
   * Admin: Gửi phản hồi lại cho khách hàng
   */
  async sendAdminReply(conversationId, message, agentName = 'H2T Support') {
    const res = await apiClient.post(
      `/chat/admin/conversations/${encodeURIComponent(conversationId)}/reply`,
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
      `/chat/admin/conversations/${encodeURIComponent(conversationId)}/status`,
      {
        status,
      }
    );
    return res?.data || null;
  },
};
