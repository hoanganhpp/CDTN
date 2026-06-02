// // File này định nghĩa các route cho chatbot API
// const db = require('../configs/connect');

// class ChatbotQueries {
//     /**
//      * Lấy dữ liệu sản phẩm để nhúng vào vector store
//      */
//     getProductData() {
//         return new Promise((resolve, reject) => {
//             const query = `
//         SELECT
//           p.Id, p.Name, p.Price, p.Dsription, p.Sales,
//           ct.Name AS Category,
//           ROUND(AVG(c.Star), 1) AS Rating
//         FROM products p
//         LEFT JOIN categoris ct ON p.IdCategoris = ct.Id
//         LEFT JOIN comment c ON p.Id = c.IdProduct
//         WHERE p.Visible = 1
//         GROUP BY p.Id
//       `;

//             db.query(query, (err, results) => {
//                 if (err) {
//                     console.error('Error fetching product data for chatbot:', err);
//                     reject(err);
//                     return;
//                 }

//                 const documents = results.map(product => ({
//                     pageContent: `Tên món: ${product.Name}. Giá: ${product.Price}đ. Mô tả: ${product.Dsription || 'Không có mô tả'}. Danh mục: ${product.Category}. Đánh giá: ${product.Rating || 'Chưa có đánh giá'} sao. Đã bán: ${product.Sales} phần.`,
//                     metadata: {
//                         id: product.Id,
//                         type: 'product',
//                         name: product.Name,
//                         price: product.Price,
//                         category: product.Category
//                     }
//                 }));

//                 resolve(documents);
//             });
//         });
//     }

//     /**
//      * Lấy dữ liệu danh mục để nhúng vào vector store
//      */
//     getCategoryData() {
//         return new Promise((resolve, reject) => {
//             const query = `SELECT Id, Name FROM categoris`;

//             db.query(query, (err, results) => {
//                 if (err) {
//                     console.error('Error fetching category data for chatbot:', err);
//                     reject(err);
//                     return;
//                 }

//                 const documents = results.map(category => ({
//                     pageContent: `Danh mục: ${category.Name}. Các món ăn thuộc danh mục ${category.Name} của nhà hàng.`,
//                     metadata: {
//                         id: category.Id,
//                         type: 'category',
//                         name: category.Name
//                     }
//                 }));

//                 resolve(documents);
//             });
//         });
//     }

//     /**
//      * Lấy dữ liệu voucher để nhúng vào vector store
//      */
//     getVoucherData() {
//         return new Promise((resolve, reject) => {
//             const query = `SELECT Voucher, PriceVoucher FROM voucher`;

//             db.query(query, (err, results) => {
//                 if (err) {
//                     console.error('Error fetching voucher data for chatbot:', err);
//                     reject(err);
//                     return;
//                 }

//                 const documents = results.map(voucher => ({
//                     pageContent: `Mã giảm giá: ${voucher.Voucher}. Giá trị: ${voucher.PriceVoucher}đ.`,
//                     metadata: {
//                         type: 'voucher',
//                         code: voucher.Voucher,
//                         value: voucher.PriceVoucher
//                     }
//                 }));

//                 resolve(documents);
//             });
//         });
//     }

//     /**
//      * Lấy dữ liệu bình luận/đánh giá để nhúng vào vector store
//      */
//     getCommentData() {
//         return new Promise((resolve, reject) => {
//             const query = `
//         SELECT
//           c.IdProduct,
//           p.Name AS ProductName,
//           ROUND(AVG(c.Star), 1) AS AvgRating,
//           COUNT(c.Id) AS CommentCount
//         FROM comment c
//         JOIN products p ON c.IdProduct = p.Id
//         GROUP BY c.IdProduct, p.Name
//         HAVING COUNT(c.Id) > 2
//       `;

//             db.query(query, (err, results) => {
//                 if (err) {
//                     console.error('Error fetching comment data for chatbot:', err);
//                     reject(err);
//                     return;
//                 }

//                 const documents = results.map(comment => ({
//                     pageContent: `Món ${comment.ProductName} có ${comment.AvgRating} sao dựa trên ${comment.CommentCount} đánh giá.`,
//                     metadata: {
//                         type: 'rating',
//                         productId: comment.IdProduct,
//                         productName: comment.ProductName,
//                         rating: comment.AvgRating
//                     }
//                 }));

//                 resolve(documents);
//             });
//         });
//     }

//     /**
//      * Lấy dữ liệu món ăn bán chạy để nhúng vào vector store
//      */
//     getBestSellerData() {
//         return new Promise((resolve, reject) => {
//             const query = `
//         SELECT
//           p.Id, p.Name, p.Price, p.Sales,
//           ct.Name AS Category
//         FROM products p
//         JOIN categoris ct ON p.IdCategoris = ct.Id
//         WHERE p.Sales > 0 AND p.Visible = 1
//         ORDER BY p.Sales DESC
//         LIMIT 20
//       `;

//             db.query(query, (err, results) => {
//                 if (err) {
//                     console.error('Error fetching bestseller data for chatbot:', err);
//                     reject(err);
//                     return;
//                 }

//                 const documents = results.map(product => ({
//                     pageContent: `Món bán chạy: ${product.Name} thuộc danh mục ${product.Category}, giá ${product.Price}đ, đã bán ${product.Sales} phần.`,
//                     metadata: {
//                         id: product.Id,
//                         type: 'bestseller',
//                         name: product.Name,
//                         price: product.Price,
//                         category: product.Category,
//                         sales: product.Sales
//                     }
//                 }));

//                 resolve(documents);
//             });
//         });
//     }

//     /**
//      * Lấy thông tin bàn và trạng thái
//      */
//     getTableData() {
//         return new Promise((resolve, reject) => {
//             const query = `SELECT Id, Name, Status FROM tables`;

//             db.query(query, (err, results) => {
//                 if (err) {
//                     console.error('Error fetching table data for chatbot:', err);
//                     reject(err);
//                     return;
//                 }

//                 const documents = results.map(table => ({
//                     pageContent: `Bàn ${table.Name} có trạng thái: ${table.Status}.`,
//                     metadata: {
//                         id: table.Id,
//                         type: 'table',
//                         name: table.Name,
//                         status: table.Status
//                     }
//                 }));

//                 resolve(documents);
//             });
//         });
//     }

//     /**
//      * Lấy thông tin loại món ăn
//      */
//     getTypeData() {
//         return new Promise((resolve, reject) => {
//             const query = `SELECT Id, Name, Price FROM types`;

//             db.query(query, (err, results) => {
//                 if (err) {
//                     console.error('Error fetching type data for chatbot:', err);
//                     reject(err);
//                     return;
//                 }

//                 const documents = results.map(type => ({
//                     pageContent: `Loại món ${type.Name} có giá cơ bản: ${type.Price}đ.`,
//                     metadata: {
//                         id: type.Id,
//                         type: 'foodType',
//                         name: type.Name,
//                         price: type.Price
//                     }
//                 }));

//                 resolve(documents);
//             });
//         });
//     }
// }

// module.exports = new ChatbotQueries();