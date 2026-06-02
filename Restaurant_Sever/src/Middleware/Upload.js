const multer = require('multer');
const fs = require('fs');
const path = require('path');

// Tạo thư mục nếu chưa tồn tại
const uploadDir = path.join(__dirname, '../public/img');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Hàm đổi tên file với timestamp - sửa để tránh ký tự đặc biệt
const renameFile = (originalName) => {
    const timestamp = Date.now();
    const ext = path.extname(originalName);
    // Chuyển đổi tên file thành chuỗi đơn giản, loại bỏ ký tự đặc biệt
    // Chỉ giữ lại ký tự chữ cái, số và dấu gạch dưới
    const name = path.basename(originalName, ext)
        .replace(/[^a-zA-Z0-9_]/g, '')
        .substring(0, 20); // Giới hạn độ dài

    // Nếu tên file trống sau khi xử lý, sử dụng "image" như mặc định
    const safeName = name || 'image';

    // Kiểm tra xem tên đã có _avt hay chưa trước khi thêm vào
    let suffix = '';
    if (originalName.toLowerCase().includes('avt') && !safeName.endsWith('_avt')) {
        suffix = '_avt';
    }

    return `${safeName}_${timestamp}${suffix}${ext}`;
};

// Cấu hình multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, renameFile(file.originalname));
    }
});

// Middleware upload
const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // Giới hạn 5MB
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Chỉ chấp nhận file ảnh!'));
        }
    }
});

module.exports = upload;