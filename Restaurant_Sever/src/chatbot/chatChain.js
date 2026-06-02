//chuỗi xử lý LangChain cho chatbot
const { ChatOpenAI } = require("@langchain/openai");
const { ChatPromptTemplate, MessagesPlaceholder } = require("@langchain/core/prompts");
const { RunnableSequence } = require("@langchain/core/runnables");
const { StringOutputParser } = require("@langchain/core/output_parsers");
const { formatDocumentsAsString } = require("langchain/util/document");

const config = require('./config');
const vectorStore = require('./vectorStore');

class ChatbotChain {
    constructor() {
        // Khởi tạo model OpenAI
        this.model = new ChatOpenAI({
            openAIApiKey: config.openai.apiKey,
            modelName: config.openai.model,
            temperature: 0.2,
        });

        // Tạo prompt template
        this.prompt = ChatPromptTemplate.fromMessages([
            ["system", config.system_prompt],
            ["system", "Dưới đây là thông tin liên quan từ cơ sở dữ liệu nhà hàng:\n{context}"],
            new MessagesPlaceholder("chat_history"),
            ["human", "{question}"],
        ]);

        // Tạo chuỗi xử lý
        this.chain = RunnableSequence.from([
            {
                context: async ({ question }) => {
                    // Tìm kiếm thông tin liên quan từ vector store
                    const docs = await vectorStore.search(question, 5);
                    return formatDocumentsAsString(docs);
                },
                question: (input) => input.question,
                chat_history: (input) => input.chat_history || [],
            },
            this.prompt,
            this.model,
            new StringOutputParser(),
        ]);
    }

    async processMessage(question, chatHistory = []) {
        try {
            console.log(`Processing message: "${question}"`);
            console.log(`Chat history length: ${chatHistory.length} messages`);

            const response = await this.chain.invoke({
                question,
                chat_history: chatHistory,
            });

            console.log(`Response generated successfully`);
            return response;
        } catch (error) {
            console.error("Error processing message:", error);
            return "Xin lỗi, hệ thống đang gặp sự cố. Vui lòng thử lại sau.";
        }
    }
}

module.exports = new ChatbotChain();