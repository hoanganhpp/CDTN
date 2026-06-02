//Model quản lý lịch sử chat
const db = require('../configs/connect');

/**
 * =========================
 * CHAT HISTORY
 * =========================
 */

/**
 * Lưu tin nhắn chat vào cơ sở dữ liệu
 */
const saveChatMessage = (IdUser, UserMessage, BotResponse, result) => {
    db.query(
        'INSERT INTO chat_history (IdUser, UserMessage, BotResponse, Timestamp) VALUES (?, ?, ?, NOW())',
        [IdUser, UserMessage, BotResponse],
        (err, data) => {
            if (err) {
                console.error("Error saving chat message:", err);
                result(null);
            } else {
                result(data.insertId);
            }
        }
    );
};

/**
 * Lấy lịch sử chat của người dùng
 */
const getChatHistory = (IdUser, limit, result) => {
    db.query(
        'SELECT Id, UserMessage, BotResponse, Timestamp FROM chat_history WHERE IdUser = ? ORDER BY Timestamp DESC LIMIT ?',
        [IdUser, limit || 10],
        (err, data) => {
            if (err || data.length === 0) {
                console.log("No chat history found or error:", err);
                result([]);
            } else {
                result(data);
            }
        }
    );
};

/**
 * Lấy lịch sử chat gần đây cho context
 */
const getRecentChatForContext = (IdUser, limit, result) => {
    db.query(
        'SELECT UserMessage, BotResponse FROM chat_history WHERE IdUser = ? ORDER BY Timestamp DESC LIMIT ?',
        [IdUser, limit || 5],
        (err, data) => {
            if (err) {
                console.error("Error getting recent chat context:", err);
                result([]);
            } else {
                // Chuyển đổi thành định dạng phù hợp cho LangChain
                const chatHistory = [];
                const reversedData = [...data].reverse();
                reversedData.forEach(chat => {
                    chatHistory.push(["human", chat.UserMessage]);
                    chatHistory.push(["ai", chat.BotResponse]);
                });
                result(chatHistory);
            }
        }
    );
};

/**
 * Xóa lịch sử chat cũ
 */
const deleteOldChatHistory = (daysToKeep, result) => {
    db.query(
        'DELETE FROM chat_history WHERE Timestamp < DATE_SUB(NOW(), INTERVAL ? DAY)',
        [daysToKeep],
        (err, data) => {
            if (err) {
                console.error("Error deleting old chat history:", err);
                result(null);
            } else {
                result(data.affectedRows);
            }
        }
    );
};

module.exports = {
    saveChatMessage,
    getChatHistory,
    getRecentChatForContext,
    deleteOldChatHistory
};