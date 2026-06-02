//định nghĩa endpoint cho các route của chatbot API
const express = require('express');
const router = express.Router();

// Tạo một route cơ bản để kiểm tra
router.get('/ping', (req, res) => {
    res.status(200).json({ message: 'Chatbot API is working!' });
});

// Tạm comment tất cả route có thể gây lỗi

const { checkToken } = require('../Middleware/JWTAction');
const { checkTokenAdmin } = require('../Middleware/JWTAdmin');
const ChatbotController = require('../Controllers/ChatbotController');

// Route để người dùng gửi tin nhắn cho chatbot
router.post('/message', checkToken, (req, res, next) => {
    try {
        ChatbotController.chatResponse(req, res);
    } catch (error) {
        next(error);
    }
});

// Route để lấy lịch sử chat
router.get('/history', checkToken, (req, res, next) => {
    try {
        ChatbotController.getChatHistory(req, res);
    } catch (error) {
        next(error);
    }
});

// Route cho admin để đào tạo lại chatbot
router.post('/retrain', checkTokenAdmin, (req, res, next) => {
    try {
        ChatbotController.retrainChatbot(req, res);
    } catch (error) {
        next(error);
    }
});

module.exports = router;