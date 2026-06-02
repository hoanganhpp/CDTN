//quản lý vector store với Qdrant
// File này định nghĩa các chức năng liên quan đến vector store như khởi tạo, thêm tài liệu, tìm kiếm và duy trì collection.
const { QdrantClient } = require("@qdrant/js-client-rest");
const { OpenAIEmbeddings } = require("@langchain/openai");
const { Document } = require("@langchain/core/documents");
const config = require('./config');

class VectorStoreManager {
  constructor() {
    this.client = new QdrantClient({
      url: config.qdrant.url,
      apiKey: config.qdrant.apiKey,
    });
    this.embeddings = new OpenAIEmbeddings({
      model: "text-embedding-3-large",
      openAIApiKey: config.openai.apiKey,
    });
    this.collectionName = config.qdrant.collectionName;
  }


  async initCollection() {
    try {
      // Kiểm tra xem collection đã tồn tại chưa
      const collections = await this.client.getCollections();
      console.log('List of collections:', collections.collections);
      const collectionExists = collections.collections.some(
        (collection) => collection.name === this.collectionName
      );

      if (!collectionExists) {
        // Tạo collection mới nếu chưa tồn tại
        await this.client.createCollection(this.collectionName, {
          vectors: {
            size: 1536, // kích thước vector cho OpenAI ada-002
            distance: "Cosine",
          },
        });
        console.log(`Collection '${this.collectionName}' created successfully`);
      }
    } catch (error) {
      console.error("Error initializing vector store:", error);
      throw error;
    }
  }

  async addDocuments(documents) {
    try {
      const docs = documents.map(doc => new Document(doc));
      const vectors = await this.embeddings.embedDocuments(
        docs.map(doc => doc.pageContent)
      );

      const points = vectors.map((vector, idx) => ({
        id: Date.now() + idx,
        vector,
        payload: {
          text: docs[idx].pageContent,
          metadata: docs[idx].metadata,
        },

      }));

      await this.client.upsert(this.collectionName, {
        points,
      });

      return points.length;
    } catch (error) {
      console.error("Error adding documents to vector store:", error);
      throw error;
    }
  }

  async search(query, limit = 5) {
    try {
      const queryEmbedding = await this.embeddings.embedQuery(query);

      const results = await this.client.search(this.collectionName, {
        vector: queryEmbedding,
        limit,
      });

      return results.map(result => ({
        pageContent: result.payload.text,
        metadata: result.payload.metadata,
        score: result.score,
      }));
    } catch (error) {
      console.error("Error searching from vector store:", error);
      throw error;
    }
  }

  async maintainCollection() {
    try {
      // Kiểm tra kích thước collection
      const info = await this.client.getCollectionInfo(this.collectionName);
      console.log(`Current collection size: ${info.points_count} vectors`);

      // Nếu quá lớn, xóa các vectors cũ
      if (info.points_count > 100000) { // Điều chỉnh ngưỡng phù hợp
        console.log('Collection size exceeded threshold, cleaning up old vectors...');
        // Logic để xóa vectors cũ có thể được triển khai ở đây
      }
    } catch (error) {
      console.error('Error maintaining collection:', error);
    }
  }

  async clearCollection() {
    try {
      console.log(`Clearing all vectors from collection '${this.collectionName}'...`);

      try {
        // Sử dụng getCollection thay vì getCollectionInfo
        const collectionInfo = await this.client.getCollection(this.collectionName);
        console.log(`Found collection '${this.collectionName}' with ${collectionInfo.points_count} points`);

        // Xóa tất cả các điểm trong collection
        await this.client.delete(this.collectionName, {
          filter: {} // Xóa tất cả points
        });
        console.log(`Successfully cleared vectors from collection`);
      } catch (error) {
        if (error.status === 404) {
          console.log(`Collection '${this.collectionName}' does not exist, nothing to clear`);
        } else {
          // Nếu lỗi khác 404, thử xóa trực tiếp
          console.log('Error when checking collection, attempting direct deletion:', error.message);
          try {
            await this.client.delete(this.collectionName, {
              filter: {} // Xóa tất cả points
            });
            console.log('Direct deletion completed');
          } catch (deleteError) {
            console.log('Direct deletion failed:', deleteError.message);
            // Nếu vẫn lỗi, có thể collection không tồn tại
            // Không làm gì và tiếp tục quy trình
          }
        }
      }

      return true;
    } catch (error) {
      console.error(`Error clearing collection '${this.collectionName}':`, error);
      throw error;
    }
  }
}

module.exports = new VectorStoreManager();