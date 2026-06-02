//controller cho chatbot
const chatbot = require('../chatbot');
const ChatModel = require('../models/ChatModel');
const vectorStore = require('../chatbot/vectorStore');  // Import Vector Store Manager



/**
 * Xử lý tin nhắn từ người dùng đến chatbot
 */
exports.chatResponse = async (req, res) => {
    try {
        const { message } = req.body;
        const IdAcc = req.Id;

        if (!message || message.trim() === '') {
            return res.status(400).json({
                message: 'Thiếu nội dung tin nhắn'
            });
        }

        // Lấy lịch sử chat gần đây
        ChatModel.getRecentChatForContext(IdAcc, 5, async (chatHistory) => {
            try {
                // Xử lý tin nhắn
                const response = await chatbot.processMessage(message, chatHistory || []);

                // Lưu tin nhắn vào lịch sử
                ChatModel.saveChatMessage(IdAcc, message, response, (id) => {
                    if (!id) {
                        console.error('Không thể lưu tin nhắn chat');
                    }
                });

                return res.status(200).json({
                    message: 'Thành công',
                    data: { response }
                });
            } catch (error) {
                console.error('Error processing message:', error);
                return res.status(500).json({
                    message: 'Lỗi xử lý tin nhắn',
                    error: error.message
                });
            }
        });
    } catch (error) {
        console.error('Error in chatbot response:', error);
        return res.status(500).json({
            message: 'Lỗi xử lý tin nhắn',
            error: error.message
        });
    }
};

/**
 * Lấy lịch sử chat của người dùng
 */
exports.getChatHistory = async (req, res) => {
    try {
        const IdAcc = req.Id;
        const { limit } = req.query;

        ChatModel.getChatHistory(IdAcc, parseInt(limit) || 20, (history) => {
            return res.status(200).json({
                message: 'Thành công',
                data: history
            });
        });
    } catch (error) {
        console.error('Error getting chat history:', error);
        return res.status(500).json({
            message: 'Lỗi khi lấy lịch sử chat',
            error: error.message
        });
    }
};

/**
 * Admin huấn luyện lại chatbot
 */
exports.retrainChatbot = async (req, res) => {
    try {
        console.log('Admin đang cập nhật dữ liệu chatbot...');
        const startTime = Date.now();

        try {
            // Khởi tạo collection (sẽ kiểm tra xem đã tồn tại chưa)
            await vectorStore.initCollection();

            // Xóa dữ liệu cũ
            console.log('Đang xóa dữ liệu vector cũ...');
            await vectorStore.clearCollection();

            console.log('Đã xóa dữ liệu cũ, đang nạp dữ liệu mới...');

            // Nạp dữ liệu mới vào vector store
            const count = await chatbot.ingestData();
            const endTime = Date.now();

            return res.status(200).json({
                message: 'Cập nhật dữ liệu chatbot thành công',
                details: {
                    documentsAdded: count,
                    processingTime: `${((endTime - startTime) / 1000).toFixed(2)} giây`,
                    timestamp: new Date().toISOString()
                }
            });
        } catch (error) {
            console.error('Lỗi khi xóa hoặc cập nhật vector store:', error);
            throw new Error(`Lỗi khi cập nhật vector store: ${error.message}`);
        }
    } catch (error) {
        console.error('Error updating chatbot data:', error);
        return res.status(500).json({
            message: 'Lỗi khi cập nhật dữ liệu chatbot',
            error: error.message
        });
    }
};

/**
 * Dọn dẹp dữ liệu chatbot cũ
 */
exports.cleanupChatHistory = async (req, res) => {
    try {
        const { days } = req.body;
        const daysToKeep = parseInt(days) || 30;

        ChatModel.deleteOldChatHistory(daysToKeep, (deletedCount) => {
            if (deletedCount === null) {
                return res.status(500).json({
                    message: 'Lỗi khi dọn dẹp lịch sử chat'
                });
            }

            return res.status(200).json({
                message: 'Dọn dẹp lịch sử chat thành công',
                data: { deletedCount }
            });
        });
    } catch (error) {
        console.error('Error cleaning up chat history:', error);
        return res.status(500).json({
            message: 'Lỗi khi dọn dẹp lịch sử chat',
            error: error.message
        });
    }
};