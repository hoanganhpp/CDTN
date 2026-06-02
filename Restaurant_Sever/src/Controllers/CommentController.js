const Comment = require('../models/CommentModal')

// Hàm định dạng thời gian
function formatDateTime(dateTimeStr) {
    if (!dateTimeStr) return null;

    const date = new Date(dateTimeStr);

    // Định dạng năm-tháng-ngày
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    // Định dạng giờ:phút
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}`;
}

// Cập nhật hàm showComment
exports.showComment = (req, res) => {
    const IdProduct = req.query.IdProduct;
    Comment.getCommentProduct(IdProduct, function (data) {
        if (data === null) {
            return res.status(200).json({
                massege: 'That bai',
            })
        }
        else {
            // Định dạng thời gian cho mỗi comment
            data = data.map(comment => {
                return {
                    ...comment,
                    CreatedAt: formatDateTime(comment.CreatedAt),
                    UpdatedAt: formatDateTime(comment.UpdatedAt)
                };
            });

            return res.status(200).json({
                massege: 'Thanh Cong',
                data: data
            })
        }
    })
}

// Cập nhật hàm filterComment
exports.filterComment = async (req, res) => {
    const { IdProduct, Star } = req.body
    Comment.filterComment(IdProduct, Star, function (data) {
        if (data === null) {
            return res.status(200).json({
                massege: 'That bai',
            })
        } else {
            // Định dạng thời gian cho mỗi comment
            data = data.map(comment => {
                return {
                    ...comment,
                    CreatedAt: formatDateTime(comment.CreatedAt),
                    UpdatedAt: formatDateTime(comment.UpdatedAt)
                };
            });

            return res.status(200).json({
                massege: 'Thanh cong',
                data: data
            })
        }
    })
}

// Cập nhật hàm showCommentUser
exports.showCommentUser = async (req, res) => {
    const IdBill = req.query.IdBill
    Comment.getCommentUser(IdBill, function (data) {
        if (data === null) {
            return res.status(200).json({
                massege: 'That bai',
            })
        } else {
            // Định dạng thời gian cho mỗi comment
            data = data.map(comment => {
                return {
                    ...comment,
                    CreatedAt: formatDateTime(comment.CreatedAt),
                    UpdatedAt: formatDateTime(comment.UpdatedAt)
                };
            });

            return res.status(200).json({
                massege: 'Thanh cong',
                data: data
            })
        }
    })
}
exports.createComment = async (req, res) => {
    const { Containt, Star, IdProduct, IdBill } = req.body;
    const IdAcc = req.Id;

    // Tạo định dạng thời gian giống như trong BillController
    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + 1; // +1 vì tháng bắt đầu từ 0
    const day = currentDate.getDate();
    const hours = currentDate.getHours();
    const minutes = currentDate.getMinutes();
    const secon = currentDate.getSeconds();
    const formattedDate = `${year}-${month}-${day} ${hours}:${minutes}:${secon}`;

    Comment.createComment(Containt, Star, IdProduct, IdAcc, IdBill, formattedDate, function (data) {
        if (data === null) {
            return res.status(200).json({
                massege: 'That bai',
            });
        }
        else {
            Comment.updateBillComment(IdBill, (result) => {
                if (result !== null) {
                    return res.status(200).json({
                        massege: 'Thanh cong',
                    });
                }
                else {
                    return res.status(200).json({
                        massege: 'Thanh cong',
                    });
                }
            });
        }
    });
}

exports.createRepComment = async (req, res) => {
    const { RepComment, Id } = req.body;

    // Tạo định dạng thời gian
    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + 1;
    const day = currentDate.getDate();
    const hours = currentDate.getHours();
    const minutes = currentDate.getMinutes();
    const secon = currentDate.getSeconds();
    const formattedDate = `${year}-${month}-${day} ${hours}:${minutes}:${secon}`;

    Comment.createRepComment(RepComment, Id, formattedDate, function (data) {
        if (data === null) {
            return res.status(200).json({
                massege: 'That bai',
            });
        }
        else {
            return res.status(200).json({
                massege: 'Thanh cong',
            });
        }
    });
}

exports.AutoRepComment = async (RepComment, IdProduct, IdAcc, IdBill, Time) => {
    // Tạo định dạng thời gian
    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + 1;
    const day = currentDate.getDate();
    const hours = currentDate.getHours();
    const minutes = currentDate.getMinutes();
    const secon = currentDate.getSeconds();
    const formattedDate = `${year}-${month}-${day} ${hours}:${minutes}:${secon}`;

    Comment.AutoRepComment(RepComment, IdProduct, IdAcc, IdBill, formattedDate, () => {
        clearTimeout(Time);
    });
}
// Cập nhật hàm showCommentAdmin
exports.showCommentAdmin = (req, res) => {
    Comment.showCommentAdmin(function (data) {
        if (data === null) {
            return res.status(200).json({
                massege: 'That bai',
            })
        }
        else {
            // Định dạng thời gian cho mỗi comment
            data = data.map(comment => {
                return {
                    ...comment,
                    CreatedAt: formatDateTime(comment.CreatedAt),
                    UpdatedAt: formatDateTime(comment.UpdatedAt)
                };
            });

            return res.status(200).json({
                massege: 'Thanh Cong',
                data: data
            })
        }
    })
}

exports.updateRepComment = async (req, res) => {
    try {
        const { Id, RepComment } = req.body;

        // Kiểm tra dữ liệu đầu vào
        if (!Id || !RepComment) {
            return res.status(200).json({
                massege: 'Thiếu thông tin cần thiết',
                success: false
            });
        }

        // Tạo định dạng thời gian giống như trong BillController
        const currentDate = new Date();
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth() + 1;
        const day = currentDate.getDate();
        const hours = currentDate.getHours();
        const minutes = currentDate.getMinutes();
        const secon = currentDate.getSeconds();
        const formattedDate = `${year}-${month}-${day} ${hours}:${minutes}:${secon}`;

        Comment.updateRepComment(RepComment, Id, formattedDate, function (data) {
            if (data === null) {
                return res.status(200).json({
                    massege: 'That bai',
                });
            }
            else {
                return res.status(200).json({
                    massege: 'Thanh cong',
                });
            }
        });
    } catch (error) {
        console.error("Error in updateRepComment:", error);
        return res.status(200).json({
            massege: 'That bai',
        });
    }
}
