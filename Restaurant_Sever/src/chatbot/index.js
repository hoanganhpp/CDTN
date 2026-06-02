const dataIngestion = require('./dataIngestion');
const chatChain = require('./chatChain');
const vectorStore = require('./vectorStore');
const { scheduleChatbotUpdate } = require('./cronJob');

/**
 * Khởi tạo chatbot
 */
async function initChatbot() {
    try {
        console.log("Initializing chatbot...");

        // Chỉ khởi tạo vector store, không tự động nhập dữ liệu
        await vectorStore.initCollection();

        // Khởi động cron job
        scheduleChatbotUpdate();

        console.log("Chatbot initialized successfully");
        return true;
    } catch (error) {
        console.error("Failed to initialize chatbot:", error);
        return false;
    }
}

module.exports = {
    initChatbot,
    processMessage: chatChain.processMessage.bind(chatChain),
    searchInfo: vectorStore.search.bind(vectorStore),
    ingestData: dataIngestion.ingestAllData.bind(dataIngestion),
};