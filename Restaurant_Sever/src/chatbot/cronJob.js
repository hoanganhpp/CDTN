// File này định nghĩa các route cho chatbot API
// và các chức năng liên quan đến chatbot như gửi tin nhắn, lấy lịch sử chat, và đào tạo lại chatbot.
const cron = require('node-cron');
const dataIngestion = require('./dataIngestion');

/**
 * Khởi tạo cron job (hiện tại đã tắt tự động cập nhật)
 */
const scheduleChatbotUpdate = () => {
    // Đã tắt cron job tự động cập nhật
    console.log('Chatbot auto-update schedule is disabled. Updates will only happen when admin triggers them.');
};

module.exports = {
    scheduleChatbotUpdate
};