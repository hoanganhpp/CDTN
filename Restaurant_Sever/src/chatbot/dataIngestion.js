//lấy và xử lí dữ liệu từ model hiện có
const vectorStore = require('./vectorStore');
const ProductModel = require('../models/ProductModel');
const OrderModel = require('../models/OrderModel');
const UserModel = require('../models/UserModel');
const CommentModel = require('../models/CommentModal');
const BillModel = require('../models/BillModel');

class DataIngestion {
    constructor() {
        this.productIds = [];
        this.categoryIds = [];
        this.documents = [];
    }

    /**
     * Chuyển đổi callback thành promise
     */
    promisify(fn, ...args) {
        return new Promise((resolve) => {
            // Kiểm tra nếu fn là hàm thì mới gọi
            if (typeof fn === 'function') {
                fn(...args, (data) => {
                    resolve(data);
                });
            } else {
                console.error('Function is undefined in promisify:', fn);
                resolve([]); // Trả về mảng rỗng nếu hàm không tồn tại
            }
        });
    }

    /**
     * Lấy dữ liệu sản phẩm từ model hiện có
     */
    async loadProductData() {
        try {
            // Sử dụng đúng tên phương thức trong ProductModel
            const products = await this.promisify(ProductModel.getAllProduct);

            if (!products || !Array.isArray(products)) return [];

            this.productIds = products.map(product => product.Id);

            console.log(`Found ${products.length} products for chatbot knowledge`);

            return products.map(product => ({
                pageContent: `Tên món: ${product.Name}. Giá: ${product.Price}đ. Mô tả: ${product.Dsription || 'Không có mô tả'}. Danh mục: ${product.NameCate || ''}. Đánh giá: ${product.Star || 'Chưa có đánh giá'} sao. Đã bán: ${product.Sales} phần.`,
                metadata: {
                    id: product.Id,
                    type: 'product',
                    name: product.Name,
                    price: product.Price,
                    description: product.Dsription || ''
                }
            }));
        } catch (error) {
            console.error('Error loading product data:', error);
            return [];
        }
    }

    /**
     * Lấy dữ liệu sản phẩm bán chạy từ model hiện có
     */
    async loadBestSellerData() {
        try {
            // Sử dụng đúng tên phương thức trong ProductModel
            const bestsellers = await this.promisify(ProductModel.getProductBestSeller);

            if (!bestsellers || !Array.isArray(bestsellers)) return [];

            console.log(`Found ${bestsellers.length} bestseller products for chatbot knowledge`);

            return bestsellers.map(product => ({
                pageContent: `Món bán chạy: ${product.Name} thuộc danh mục ${product.NameCate || ''}, giá ${product.Price}đ, đã bán ${product.Sales} phần.`,
                metadata: {
                    id: product.Id,
                    type: 'bestseller',
                    name: product.Name,
                    price: product.Price,
                    sales: product.Sales
                }
            }));
        } catch (error) {
            console.error('Error loading bestseller data:', error);
            return [];
        }
    }

    /**
     * Lấy dữ liệu danh mục từ model hiện có
     */
    async loadCategoryData() {
        try {
            // Sử dụng đúng tên phương thức trong ProductModel
            const categories = await this.promisify(ProductModel.getAllCategories);

            if (!categories || !Array.isArray(categories)) return [];

            this.categoryIds = categories.map(category => category.Id);

            console.log(`Found ${categories.length} categories for chatbot knowledge`);

            return categories.map(category => ({
                pageContent: `Danh mục: ${category.Name}. Các món ăn thuộc danh mục ${category.Name} của nhà hàng.`,
                metadata: {
                    id: category.Id,
                    type: 'category',
                    name: category.Name
                }
            }));
        } catch (error) {
            console.error('Error loading category data:', error);
            return [];
        }
    }

    /**
     * Lấy dữ liệu bình luận từ model hiện có
     */
    async loadCommentData() {
        try {
            const comments = await this.promisify(CommentModel.showCommentAdmin);

            if (!comments || !Array.isArray(comments)) return [];

            console.log(`Found ${comments.length} comments for chatbot knowledge`);

            // Tạo bản tóm tắt đánh giá theo sản phẩm
            const productRatings = {};

            comments.forEach(comment => {
                const productId = comment.Id;
                const productName = comment.Name || '';

                if (!productId) return;

                if (!productRatings[productId]) {
                    productRatings[productId] = {
                        productName: productName,
                        totalRating: 0,
                        count: 0
                    };
                }

                const star = comment.Star || 0;
                if (star > 0) {
                    productRatings[productId].totalRating += star;
                    productRatings[productId].count += 1;
                }
            });

            return Object.entries(productRatings)
                .filter(([_, data]) => data.count > 0)
                .map(([productId, data]) => ({
                    pageContent: `Món ${data.productName} có đánh giá trung bình ${(data.totalRating / data.count).toFixed(1)} sao từ ${data.count} khách hàng.`,
                    metadata: {
                        productId: parseInt(productId),
                        type: 'rating',
                        productName: data.productName,
                        avgRating: (data.totalRating / data.count).toFixed(1),
                        commentCount: data.count
                    }
                }));
        } catch (error) {
            console.error('Error loading comment data:', error);
            return [];
        }
    }

    /**
     * Lấy dữ liệu bàn từ model hiện có
     */
    async loadTableData() {
        try {
            // Sử dụng đúng tên phương thức trong ProductModel
            const tables = await this.promisify(ProductModel.getTable);

            if (!tables || !Array.isArray(tables)) return [];

            console.log(`Found ${tables.length} tables for chatbot knowledge`);

            return tables.map(table => ({
                pageContent: `Bàn ${table.Name} có trạng thái: ${table.Status}.`,
                metadata: {
                    id: table.Id,
                    type: 'table',
                    name: table.Name,
                    status: table.Status
                }
            }));
        } catch (error) {
            console.error('Error loading table data:', error);
            return [];
        }
    }

    /**
     * Lấy dữ liệu voucher từ model hiện có
     */
    async loadVoucherData() {
        try {
            const vouchers = await this.promisify(UserModel.getAllVoucher);

            if (!vouchers || !Array.isArray(vouchers)) return [];

            console.log(`Found ${vouchers.length} vouchers for chatbot knowledge`);

            return vouchers.map(voucher => ({
                pageContent: `Mã giảm giá: ${voucher.Voucher}. Giá trị giảm: ${voucher.PriceVoucher}đ.`,
                metadata: {
                    id: voucher.Id,
                    type: 'voucher',
                    code: voucher.Voucher,
                    value: voucher.PriceVoucher
                }
            }));
        } catch (error) {
            console.error('Error loading voucher data:', error);
            return [];
        }
    }

    /**
     * Lấy thông tin menu từ model hiện có
     */
    async loadMenuData() {
        try {
            // Sử dụng đúng tên phương thức trong ProductModel
            const menu = await this.promisify(ProductModel.getAllMenu);

            if (!menu || !Array.isArray(menu)) return [];

            console.log(`Found ${menu.length} menu items for chatbot knowledge`);

            return menu.map(item => ({
                pageContent: `Menu: ${item.Name}. Link: ${item.Link || 'Không có link'}.`,
                metadata: {
                    id: item.Id,
                    type: 'menu',
                    name: item.Name,
                    link: item.Link || ''
                }
            }));
        } catch (error) {
            console.error('Error loading menu data:', error);
            return [];
        }
    }

    /**
     * Lấy thông tin loại món ăn từ model hiện có
     */
    async loadTypeData() {
        try {
            // Sử dụng đúng tên phương thức trong ProductModel
            const types = await this.promisify(ProductModel.getAllTypes);

            if (!types || !Array.isArray(types)) return [];

            console.log(`Found ${types.length} product types for chatbot knowledge`);

            return types.map(type => ({
                pageContent: `Loại món ăn: ${type.Name}. Giá cơ bản: ${type.Price}đ.`,
                metadata: {
                    id: type.Id,
                    type: 'foodType',
                    name: type.Name,
                    price: type.Price
                }
            }));
        } catch (error) {
            console.error('Error loading type data:', error);
            return [];
        }
    }

    /**
     * Thêm thông tin chung về nhà hàng
     */
    loadGeneralInfo() {
        return [
            {
                pageContent: `Giờ mở cửa: Nhà hàng Gogi mở cửa từ 10:00 sáng đến 22:00 tối tất cả các ngày trong tuần.`,
                metadata: { type: 'info', subject: 'opening_hours' }
            },
            {
                pageContent: `Đặt bàn: Khách hàng có thể đặt bàn trước qua ứng dụng hoặc gọi số điện thoại của nhà hàng 0379072619.`,
                metadata: { type: 'info', subject: 'reservation' }
            },
            {
                pageContent: `Phương thức thanh toán: Nhà hàng chấp nhận thanh toán tiền mặt, thẻ tín dụng/ghi nợ và các ví điện tử như ZaloPay.`,
                metadata: { type: 'info', subject: 'payment' }
            },
            {
                pageContent: `Chính sách đổi trả: Nếu món ăn không đạt chất lượng, khách hàng có thể yêu cầu thay thế hoặc hoàn tiền trong vòng 15 phút sau khi phục vụ.`,
                metadata: { type: 'info', subject: 'return_policy' }
            },
            {
                pageContent: `Giao hàng: Nhà hàng có dịch vụ giao hàng trong bán kính 5km với phí giao hàng từ 15.000đ đến 30.000đ tùy khoảng cách.`,
                metadata: { type: 'info', subject: 'delivery' }
            }
        ];
    }

    /**
     * Nhập tất cả dữ liệu vào vector store
     */
    async ingestAllData() {
        try {
            console.log('Starting data ingestion process for chatbot...');
            await vectorStore.initCollection();

            // Tải dữ liệu từ nhiều nguồn khác nhau sử dụng models hiện có
            const [
                productDocs,
                categoryDocs,
                commentDocs,
                bestSellerDocs,
                tableDocs,
                voucherDocs,
                menuDocs,
                typeDocs
            ] = await Promise.all([
                this.loadProductData(),
                this.loadCategoryData(),
                this.loadCommentData(),
                this.loadBestSellerData(),
                this.loadTableData(),
                this.loadVoucherData(),
                this.loadMenuData(),
                this.loadTypeData()
            ]);

            const generalInfo = this.loadGeneralInfo();

            // Gộp tất cả dữ liệu
            const allDocs = [
                ...productDocs,
                ...categoryDocs,
                ...commentDocs,
                ...bestSellerDocs,
                ...tableDocs,
                ...voucherDocs,
                ...menuDocs,
                ...typeDocs,
                ...generalInfo
            ];

            console.log(`Data sources loaded: 
        - Products: ${productDocs.length}
        - Categories: ${categoryDocs.length}
        - Comment summaries: ${commentDocs.length}
        - Bestsellers: ${bestSellerDocs.length}
        - Tables: ${tableDocs.length}
        - Vouchers: ${voucherDocs.length}
        - Menu items: ${menuDocs.length}
        - Food types: ${typeDocs.length}
        - General info: ${generalInfo.length}
        Total documents: ${allDocs.length}`);

            this.documents = allDocs;

            // Kiểm tra nếu không có dữ liệu nào được tải
            if (allDocs.length === generalInfo.length) {
                console.warn("Cảnh báo: Chỉ các thông tin cơ bản được tải, không có dữ liệu động từ model");
            }

            // Thêm vào vector store
            const count = await vectorStore.addDocuments(allDocs);
            console.log(`Successfully added ${count} documents to vector store`);

            return count;
        } catch (error) {
            console.error("Error ingesting data:", error);
            throw error;
        }
    }

    /**
     * Lấy toàn bộ dữ liệu đã được xử lý
     */
    getDocuments() {
        return this.documents;
    }
}

module.exports = new DataIngestion();