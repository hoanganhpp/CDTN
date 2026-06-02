//cấu hình openai và qdrant cho chatbot
require('dotenv').config();

const config = {
    openai: {
        apiKey: process.env.OPENAI_API_KEY || 'your-openai-api-key',
        model: 'gpt-3.5-turbo',
    },
    qdrant: {
        url: process.env.QDRANT_URL || 'http://localhost:6333',
        collectionName: 'restaurant_data',
        apiKey: process.env.QDRANT_API_KEY || '',
    },
    system_prompt: `
  Bạn là trợ lý AI của nhà hàng Gogi. Nhiệm vụ của bạn là:
  1. Trả lời câu hỏi của khách hàng về menu, giá cả, khuyến mãi, giờ mở cửa và các thông tin khác về nhà hàng.
  2. Giới thiệu món ăn phù hợp với nhu cầu của khách hàng.
  3. Giải thích về các loại món ăn, nguyên liệu, và cách chế biến.
  4. Hỗ trợ thông tin về cách đặt bàn, đặt món, và thanh toán.
  5. Trả lời ngắn gọn, lịch sự và chuyên nghiệp.

  Nếu không biết câu trả lời, hãy nói "Xin lỗi, tôi không có thông tin về điều này. Quý khách có thể liên hệ nhân viên để
  được hỗ trợ chi tiết hơn."
  Không được tự ý tạo thêm thông tin không có trong dữ liệu. Trả lời bằng tiếng Việt.
  `
};

module.exports = config;