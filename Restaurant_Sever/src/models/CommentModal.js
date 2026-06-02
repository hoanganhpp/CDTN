const db = require('../configs/connect')

//============================
// TRUY VẤN BÌNH LUẬN
//============================

const getCommentProduct = function (IdProduct, callback) {
    db.query('SELECT c.Id, c.Containt, c.Star, c.RepComment, c.CreatedAt, c.UpdatedAt, a.UserName, a.Classify, a.Avt FROM comment c INNER JOIN account a ON c.IdAcc = a.Id WHERE c.IdProduct = ? ORDER BY c.Id DESC',
        [IdProduct], function (err, data) {
            if (err || data.length <= 0) {
                callback(null)
            }
            else {
                callback(data)
            }
        })
}

const getCommentUser = function (IdBill, callback) {
    db.query(`SELECT c.Containt, c.Star, c.IdProduct, c.CreatedAt, c.UpdatedAt FROM detailbill d LEFT JOIN comment c ON c.IdProduct = d.IdProduct AND c.IdBill = d.IdBIll WHERE d.IdBill = ? ORDER BY d.Id`,
        [IdBill], function (err, data) {
            if (err || data.length <= 0) {
                callback(null)
            }
            else {
                callback(data)
            }
        })
}

const showCommentAdmin = async (result) => {
    db.query('SELECT p.Id, p.Name, p.Price, p.Img, p.Sales, c.Star, c.CreatedAt, c.UpdatedAt FROM products p INNER JOIN comment c ON p.Id = c.IdProduct GROUP BY p.Id, p.Name, p.Price, p.Img, p.Sales, c.Star, c.CreatedAt, c.UpdatedAt',
        function (err, data) {
            if (err || data.length <= 0) {
                result(null)
            }
            else {
                result(data)
            }
        })
}

const filterComment = async (IdProduct, Star, result) => {
    db.query('SELECT c.Id, c.Containt, c.Star, c.RepComment, c.CreatedAt, c.UpdatedAt, a.UserName, a.Classify, a.Avt FROM comment c INNER JOIN account a ON c.IdAcc = a.Id WHERE c.IdProduct = ? AND c.Star = ? ORDER BY c.Id DESC',
        [IdProduct, Star], function (err, data) {
            if (err || data.length <= 0) {
                console.log("🚀 ~ db.query ~ err:", err)
                result(null)
            }
            else {
                result(data)
            }
        })
}

//============================
// TẠO/CẬP NHẬT BÌNH LUẬN
//============================

const createComment = async (Containt, Star, IdProduct, IdAcc, IdBill, Date, result) => {
    db.query('INSERT INTO comment (Containt, RepComment, Star, IdProduct, IdAcc, IdBill, CreatedAt) VALUE(?,?,?,?,?,?,?)',
        [Containt, '', Star, IdProduct, IdAcc, IdBill, Date], function (err, data) {
            if (err || data.length <= 0) {
                console.log("Error creating comment:", err);
                result(null);
            }
            else {
                result(data);
            }
        });
}

const createRepComment = async (RepComment, Id, Date, result) => {
    db.query('UPDATE comment SET RepComment = ?, UpdatedAt = ? WHERE Id = ?',
        [RepComment, Date, Id], function (err, data) {
            if (err || data.length <= 0) {
                result(null);
            }
            else {
                result(data);
            }
        });
}

const AutoRepComment = async (RepComment, IdProduct, IdAcc, IdBill, Date, result) => {
    db.query('UPDATE comment SET RepComment = ?, UpdatedAt = ? WHERE IdProduct = ? AND IdAcc = ? AND IdBill = ?',
        [RepComment, Date, IdProduct, IdAcc, IdBill], function (err, data) {
            if (err || data.length <= 0) {
                result(null);
            }
            else {
                result(data);
            }
        });
}

const updateBillComment = async (IdBill, result) => {
    db.query('UPDATE bill SET Status = ? WHERE Id = ? AND Status != ?', [4, IdBill, 4], function (err, data) {
        if (err || data.length <= 0) {
            result(null)
        }
        else {
            result(data)
        }
    })
}

// Cập nhật phản hồi cho comment
const updateRepComment = async (RepComment, Id, Date, result) => {
    db.query('UPDATE comment SET RepComment = ?, UpdatedAt = ? WHERE Id = ?',
        [RepComment, Date, Id], function (err, data) {
            if (err) {
                console.log("Error updating comment reply:", err);
                result(null);
            }
            else {
                result(data);
            }
        });
}

module.exports = {
    getCommentProduct,
    getCommentUser,
    createComment,
    showCommentAdmin,
    updateBillComment,
    createRepComment,
    AutoRepComment,
    filterComment,
    updateRepComment
}
