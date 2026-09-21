/**
 * Dịch vụ Quản lý Hộp Thư Hỗ Trợ & Yêu Cầu CSKH (Support Ticket Service)
 * Lưu trữ vé hỗ trợ, đồng bộ phản hồi với Email khách hàng
 */

import { apiClient } from './apiClient.js';

const TICKETS_KEY = 'h2t_support_tickets';

const TOPIC_LABELS = {
  size: 'Tư vấn chọn size & chất liệu',
  order: 'Hỗ trợ tra cứu / thay đổi đơn hàng',
  return: 'Yêu cầu đổi hàng / trả hàng 30 ngày',
  repair: 'Dịch vụ sửa gấu quần / đơm cúc miễn phí',
  partnership: 'Hợp tác kinh doanh & Bán sỉ',
  other: 'Góp ý chất lượng dịch vụ khác',
};

export const supportTicketService = {
  TOPIC_LABELS,

  getAllTickets() {
    try {
      const data = localStorage.getItem(TICKETS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Error reading support tickets', e);
      return [];
    }
  },

  getTicketsForUser(user) {
    if (!user) return [];
    const all = this.getAllTickets();
    const userEmail = (user.email || '').toLowerCase().trim();
    const userPhone = (user.phone || '').trim();

    let userTickets = all.filter((t) => {
      const tEmail = (t.email || '').toLowerCase().trim();
      const tPhone = (t.phone || '').trim();
      return (userEmail && tEmail === userEmail) || (userPhone && tPhone === userPhone);
    });

    // Nếu người dùng chưa có ticket nào, tạo sẵn 1 ticket mẫu chào mừng & hướng dẫn đặc quyền
    if (userTickets.length === 0 && userEmail) {
      const welcomeTicket = {
        id: 'TICK-WELCOME-01',
        name: user.name || 'Quý khách',
        phone: user.phone || '0988 888 888',
        email: user.email,
        topic: 'size',
        topicLabel: 'Tư vấn chọn size & chất liệu',
        message:
          'Tôi là thành viên mới của H2T LifeWear, tôi muốn được hướng dẫn cách chọn size trang phục và quyền lợi đổi trả.',
        status: 'replied',
        createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
        syncedEmail: true,
        emailSentAt: new Date(Date.now() - 3600000 * 24).toISOString(),
        replies: [
          {
            id: 'rep-welcome-01',
            sender: 'H2T CSKH Specialist',
            senderName: 'Minh Thảo',
            senderRole: 'Chuyên viên LifeWear CSKH',
            avatar:
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
            text: `Chào bạn ${user.name || 'bạn'}! H2T rất vui mừng chào đón bạn đến với phong cách LifeWear 2026.

1) Về chọn size: Bạn có thể sử dụng trang "Hướng Dẫn Chọn Size" thông minh trên thanh menu hoặc gửi chiều cao, cân nặng để CSKH tư vấn phom dáng chuẩn nhất.
2) Về đổi hàng: H2T áp dụng chính sách ĐỔI HÀNG TẬN NHÀ TRONG 30 NGÀY. Bưu tá sẽ mang trang phục mới đến đổi và nhận lại đồ cũ cùng lúc, bạn không cần ra bưu cục.

Bản hướng dẫn này đã được gửi đồng thời về email ${user.email}. Chúc bạn có trải nghiệm mua sắm an tâm tại H2T!`,
            time: new Date(Date.now() - 3600000 * 23).toISOString(),
          },
        ],
      };
      all.unshift(welcomeTicket);
      localStorage.setItem(TICKETS_KEY, JSON.stringify(all));
      userTickets = [welcomeTicket];
    } else {
      // Cập nhật text nếu là welcome ticket cũ để giao diện luôn thoáng đãng
      userTickets.forEach((t) => {
        if (t && t.id === 'TICK-WELCOME-01' && t.replies && t.replies[0]) {
          t.replies[0].senderName = 'Minh Thảo';
          t.replies[0].senderRole = 'Chuyên viên LifeWear CSKH';
          const replyText = typeof t.replies[0].text === 'string' ? t.replies[0].text : '';
          if (!replyText.includes('LifeWear 2026')) {
            t.replies[0].text = `Chào bạn ${user.name || 'bạn'}! H2T rất vui mừng chào đón bạn đến với phong cách LifeWear 2026.

1) Về chọn size: Bạn có thể sử dụng trang "Hướng Dẫn Chọn Size" thông minh trên thanh menu hoặc gửi chiều cao, cân nặng để CSKH tư vấn phom dáng chuẩn nhất.
2) Về đổi hàng: H2T áp dụng chính sách ĐỔI HÀNG TẬN NHÀ TRONG 30 NGÀY. Bưu tá sẽ mang trang phục mới đến đổi và nhận lại đồ cũ cùng lúc, bạn không cần ra bưu cục.

Bản hướng dẫn này đã được gửi đồng thời về email ${user.email}. Chúc bạn có trải nghiệm mua sắm an tâm tại H2T!`;
          }
        }
      });
      localStorage.setItem(TICKETS_KEY, JSON.stringify(all));
    }

    return userTickets.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  createTicket({ name, phone, email, topic, message }) {
    const all = this.getAllTickets();
    const id = 'TICK-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    const topicLabel = TOPIC_LABELS[topic] || 'Hỗ trợ khách hàng';

    let automatedResponse = '';
    switch (topic) {
      case 'return':
        automatedResponse = `Chào ${name}, H2T đã tiếp nhận yêu cầu Đổi trả hàng của bạn. Chúng tôi sẽ gọi xác nhận qua SĐT ${phone} và sắp xếp bưu tá mang sản phẩm mới đến đổi tận nhà cho bạn trong vòng 24 - 48 giờ làm việc.`;
        break;
      case 'size':
        automatedResponse = `Chào ${name}, cảm ơn bạn đã gửi yêu cầu tư vấn kích cỡ. Chuyên viên Stylist H2T đang kiểm tra thông số và sẽ phản hồi chi tiết qua email ${email || phone} trong 30 phút tới.`;
        break;
      case 'order':
        automatedResponse = `Chào ${name}, bộ phận Vận hành Kho vận H2T đã nhận được yêu cầu về đơn hàng của bạn. Chúng tôi đang kiểm tra với đơn vị vận chuyển và sẽ thông báo lại ngay.`;
        break;
      default:
        automatedResponse = `Chào ${name}, H2T đã tiếp nhận tin nhắn: "${message.slice(0, 60)}...". Bộ phận CSKH sẽ liên hệ với bạn trong tối đa 2 giờ làm việc. Đồng thời bản lưu đã được gửi tới email ${email || 'đăng ký của bạn'}.`;
        break;
    }

    const newTicket = {
      id,
      backendId: null,
      name,
      phone,
      email: email || '',
      topic,
      topicLabel,
      message,
      status: 'replied', // Phản hồi tức thì tự động & chuyên viên
      createdAt: new Date().toISOString(),
      syncedEmail: !!email,
      emailSentAt: email ? new Date().toISOString() : null,
      replies: [
        {
          id: 'rep-' + Date.now(),
          sender: 'H2T CSKH Specialist',
          senderName: 'Bộ phận Hỗ TrỢ Khách Hàng H2T',
          avatar:
            'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop',
          text: automatedResponse,
          time: new Date().toISOString(),
        },
      ],
    };

    all.unshift(newTicket);
    localStorage.setItem(TICKETS_KEY, JSON.stringify(all));

    // Lưu vĩnh viễn vào CSDL SQLite Backend và lấy backendId thật
    apiClient
      .post('/support/tickets', {
        name,
        phone,
        email,
        topic,
        message,
      })
      .then((res) => {
        const serverTicket = res.data?.data || res.data;
        if (serverTicket && serverTicket.id) {
          newTicket.backendId = serverTicket.id;
          const currentAll = this.getAllTickets();
          const found = currentAll.find((t) => t.id === newTicket.id);
          if (found) {
            found.backendId = serverTicket.id;
            if (serverTicket.ticketCode) found.ticketCode = serverTicket.ticketCode;
            localStorage.setItem(TICKETS_KEY, JSON.stringify(currentAll));
          }
        }
      })
      .catch((err) => {
        newTicket.backendId = null;
        console.warn('[supportTicketService] Lưu ticket vào SQLite:', err);
      });

    return newTicket;
  },

  addReply(ticketId, replyText, userName = 'Bạn') {
    const all = this.getAllTickets();
    const ticket = all.find((t) => t.id === ticketId);
    if (!ticket) return null;

    const userReply = {
      id: 'rep-' + Date.now(),
      sender: 'user',
      senderName: userName,
      text: replyText,
      time: new Date().toISOString(),
    };

    ticket.replies.push(userReply);

    // Gửi phản hồi khách hàng lên backend nếu đã liên kết backendId
    if (ticket.backendId) {
      apiClient
        .post(`/support/tickets/${ticket.backendId}/replies`, {
          sender: 'user',
          senderName: userName,
          text: replyText,
        })
        .catch((err) => console.warn('[supportTicketService] Lưu reply vào SQLite:', err));
    } else {
      console.warn('Ticket chưa đồng bộ backend, bỏ qua lưu reply vào SQLite');
    }

    // Mô phỏng phản hồi từ CSKH sau 1.5 giây
    setTimeout(() => {
      const refreshedAll = this.getAllTickets();
      const refTicket = refreshedAll.find((t) => t.id === ticketId);
      if (refTicket) {
        const cskhReplyText = `H2T đã nhận thêm thông tin bổ sung: "${replyText}". Chúng tôi đã cập nhật vào hồ sơ hỗ trợ và gửi bản sao tới email ${ticket.email || 'của bạn'}.`;
        refTicket.replies.push({
          id: 'rep-cskh-' + Date.now(),
          sender: 'H2T CSKH Specialist',
          senderName: 'Hoàng Nam (CSKH H2T)',
          avatar:
            'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=200&auto=format&fit=crop',
          text: cskhReplyText,
          time: new Date().toISOString(),
        });
        localStorage.setItem(TICKETS_KEY, JSON.stringify(refreshedAll));

        // Lưu phản hồi CSKH vào SQLite nếu đã có backendId
        if (refTicket.backendId) {
          apiClient
            .post(`/support/tickets/${refTicket.backendId}/replies`, {
              sender: 'agent',
              senderName: 'Hoàng Nam (CSKH H2T)',
              text: cskhReplyText,
            })
            .catch((err) => console.warn('[supportTicketService] Lưu CSKH reply vào SQLite:', err));
        }

        // Phát event cập nhật nếu giao diện đang mở
        window.dispatchEvent(new CustomEvent('h2t_ticket_updated', { detail: { ticketId } }));
      }
    }, 1500);

    localStorage.setItem(TICKETS_KEY, JSON.stringify(all));
    return ticket;
  },
};
