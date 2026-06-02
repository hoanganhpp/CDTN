const db = require("../configs/connect");

//============================
// TRUY VẤN GIỎ HÀNG
//============================
/*
 * Lấy danh sách sản phẩm trong giỏ hàng của người dùng
 */
const showCard = function (IdAcc, callback) {
    const query = `
        SELECT 
            p.Id, 
            p.Name, 
            p.Price, 
            p.Img,
            'visible' AS Status 
        FROM products p 
        INNER JOIN card c ON c.IdProduct = p.Id 
        WHERE c.IdAcc = ? AND p.Visible = 1
    `;

    db.query(query, [IdAcc], function (err, data) {
        if (err) {
            callback(null);
        } else {
            callback(data);
        }
    });
};

/*
 * Lấy số lượng sản phẩm trong giỏ hàng
 */
const showLengthCard = function (IdAcc, callback) {
    const query = `
        SELECT 
            COUNT(IdProduct) AS LENGHTCARD 
        FROM card c 
        INNER JOIN products p ON p.Id = c.IdProduct 
        WHERE IdAcc = ? AND p.Visible = 1
    `;

    db.query(query, [IdAcc], function (err, data) {
        if (err) {
            callback(null);
        } else {
            callback(data[0].LENGHTCARD);
        }
    });
};

/**
 * Lấy thông tin chi tiết sản phẩm trong giỏ hàng
 */
const showProductCard = function (IdProduct, callback) {
    const query = `
        SELECT 
            Id, 
            Name, 
            Price, 
            Img 
        FROM products 
        WHERE Id IN (?)
    `;
    db.query(query, [IdProduct], function (err, data) {
        if (err) {
            callback(null);
        } else {
            callback(data);
        }
    });
};
//============================
// THÊM/XÓA SẢN PHẨM TRONG GIỎ HÀNG
//============================
/*
 * Thêm sản phẩm vào giỏ hàng
 */
const addCard = async (IdAcc, IdProduct, result) => {
    const query = "INSERT INTO card (IdAcc, IdProduct) VALUES (?, ?)";

    db.query(query, [IdAcc, IdProduct], function (err, data) {
        if (err) {
            result(null);
        } else {
            result(data.insertId);
        }
    });
};

/*
 * Xóa sản phẩm khỏi giỏ hàng
 */
const deleteCard = async (IdAcc, IdProduct, result) => {
    const query = "DELETE FROM card WHERE IdAcc = ? AND IdProduct = ?";

    db.query(query, [IdAcc, IdProduct], function (err, res) {
        if (err) {
            result(null);
            return;
        }
        if (res) {
            result("Success");
            return;
        }
        result(null, null);
    });
};

module.exports = {
    // Truy vấn giỏ hàng
    showCard,
    showLengthCard,
    showProductCard,
    // Thêm/xóa sản phẩm
    addCard,
    deleteCard,
};
