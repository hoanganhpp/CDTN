const db = require('../configs/connect')

//============================
// TRUY VẤN SẢN PHẨM
//============================

// Lấy tất cả sản phẩm với thông tin đầy đủ
const getAllProduct = function (product) {
    db.query("SELECT p.Id, p.Name, p.Price, p.Img, ct.Name AS NameCate, CASE WHEN p.Sales >= 999 THEN '999+' ELSE p.Sales END AS Sales, p.Visible, 'visible' AS Status, ROUND(AVG(c.Star), 1) AS Star FROM products p LEFT JOIN comment c ON p.Id = c.IdProduct INNER JOIN categoris ct ON ct.Id = p.IdCategoris GROUP BY p.Id", function (err, data) {
        if (err) {
            product(null)
        }
        else {
            product(data)
        }
    })
}

// Lấy tất cả sản phẩm cho trang admin
const getAllProductAdmin = function (callback) {
    db.query("SELECT Id, Name, Price, Img, Sales, Dsription, IdCategoris, Visible, 'visible' AS Status FROM products", function (err, data) {
        if (err) {
            callback(null)
        }
        else {
            callback(data)
        }
    })
}

// Lấy sản phẩm theo ID
const getProductId = function (id, callback) {
    db.query("SELECT Id, Name, Price, Img, Dsription, IdCategoris , Sales FROM products WHERE Id = ?", [id], function (err, data) {
        if (err) {
            callback(null)
        }
        else {
            callback(data)
        }
    })
}

// Lấy số lượng sản phẩm
const getLenghtProduct = function (product) {
    db.query("SELECT COUNT(Id) AS Lenght FROM products", function (err, data) {
        if (err) {
            product(null)
        }
        else {
            product(data[0])
        }
    })
}

// Lấy top sản phẩm bán chạy
const getProductBestSeller = function (callback) {
    db.query("SELECT * FROM products ORDER BY Sales DESC LIMIT 10", function (err, data) {
        if (err) {
            callback(null)
        }
        else {
            callback(data)
        }
    })
}

// Lấy sản phẩm bán chạy nhất theo danh mục
const getBestsellerCate = function (callback) {
    db.query(`SELECT p.Id, p.Name,p.Img,p.Dsription, p.Price,p.Sales,cm.Star FROM products p 
              INNER JOIN (SELECT IdCategoris, Id, Sales FROM products WHERE IdCategoris != 9 ORDER BY Sales DESC LIMIT 6) AS ranked_products  
              ON p.Id = ranked_products.Id 
              INNER JOIN categoris c ON c.Id = p.IdCategoris 
              LEFT JOIN comment cm ON p.Id = cm.IdProduct 
              GROUP BY p.Id, p.Name, p.Img, p.Dsription, p.Price, p.Sales;`, function (err, data) {
        if (err) {
            callback(null)
        }
        else {
            callback(data)
        }
    })
}

// Lấy đánh giá sao của sản phẩm
const getStarProduct = function (callback) {
    db.query("SELECT Star,IdProduct FROM comment", function (err, data) {
        if (err) {
            callback(0)
        }
        else {
            callback(data)
        }
    })
}

//============================
// THÊM SỬA XÓA SẢN PHẨM
//============================

// Thêm mới sản phẩm
const insertProduct = async (Name, Price, Img, Dsription, IdCategoris, CreatedDateTime, CreatedUserId, LastModifiedDateTime, LastModifiedUserId, result) => {
    db.query('INSERT INTO products (Name, Price, Img, Dsription, IdCategoris, Sales, Visible, CreatedDateTime, CreatedUserId, LastModifiedDateTime, LastModifiedUserId) VALUE(?,?,?,?,?,?,?,?,?,?,?)',
        [Name, Price, Img, Dsription, IdCategoris, 0, 1, CreatedDateTime, CreatedUserId, LastModifiedDateTime, LastModifiedUserId],
        function (err, res) {
            if (err) {
                console.log("🚀 ~ db.query ~ err:", err)
                result(null)
                return
            }
            if (res) {
                result('Success')
                return
            }
            result(null, null)
        })
}

// Cập nhật sản phẩm có ảnh mới
const updateproduct = async (Name, Price, Img, Dsription, IdCategoris, Id, result) => {
    db.query('UPDATE products SET Name = ?, Price = ?, Img = ?, Dsription = ?, IdCategoris = ? WHERE Id = ?',
        [Name, Price, Img, Dsription, IdCategoris, Id],
        function (err, res) {
            if (err) {
                result(null)
                return
            }
            if (res) {
                result('Success')
                return
            }
            result(null, null)
        })
}

// Cập nhật sản phẩm không thay đổi ảnh
const editproduct = async (Name, Price, Dsription, IdCategoris, Id, result) => {
    db.query('UPDATE products SET Name = ?, Price = ?, Dsription = ?, IdCategoris = ? WHERE Id = ?',
        [Name, Price, Dsription, IdCategoris, Id],
        function (err, res) {
            if (err) {
                result(null)
                return
            }
            if (res) {
                result('Success')
                return
            }
            result(null, null)
        })
}

// Cập nhật trạng thái hiển thị sản phẩm (hiện)
const updateVisibleProduct = async (Id, result) => {
    db.query('UPDATE products SET Visible = 1 WHERE Id IN (?)', [Id],
        function (err, res) {
            if (err) {
                result(null)
                return
            }
            if (res) {
                result('Success')
                return
            }
            result(null, null)
        })
}

// Cập nhật trạng thái hiển thị sản phẩm (ẩn)
const updateHidenProduct = async (Id, result) => {
    db.query('UPDATE products SET Visible = 0 WHERE Id IN (?)', [Id],
        function (err, res) {
            if (err) {
                result(null)
                return
            }
            if (res) {
                result('Success')
                return
            }
            result(null, null)
        })
}

// Xóa sản phẩm
const deleteproduct = function (IdProduct, callback) {
    db.query(`DELETE FROM products WHERE Id = ?;`, [IdProduct],
        function (err, data) {
            if (err) {
                callback(null)
            }
            else {
                callback(data)
            }
        })
}

//============================
// DANH MỤC (CATEGORIES)
//============================

// Lấy tất cả danh mục
const getAllCategories = function (callback) {
    db.query("SELECT Id, Name FROM categoris ", function (err, data) {
        if (err) {
            callback(null)
        }
        else {
            callback(data)
        }
    })
}

// Lọc sản phẩm theo danh mục
const filterCate = function (IdCate, callback) {
    db.query("SELECT p.Id, p.Name, p.Price, p.Img, ct.Name AS NameCate, p.Sales, p.Visible, 'visible' AS Status, ROUND(AVG(c.Star), 1) AS Star FROM products p LEFT JOIN comment c ON c.IdProduct = p.Id INNER JOIN categoris ct ON p.IdCategoris = ct.Id WHERE p.IdCategoris = ? GROUP BY p.Id",
        [IdCate],
        function (err, data) {
            if (err) {
                callback(null)
            }
            else {
                callback(data)
            }
        })
}

// Lấy sản phẩm theo danh mục
const getAllProductCate = function (IdCate, callback) {
    db.query(`SELECT Id, Name FROM products WHERE IdCategoris = ${IdCate}`,
        function (err, data) {
            if (err) {
                callback(null)
            }
            else {
                callback(data)
            }
        })
}

// Thêm danh mục mới
const insertctgr = async (Name, CreatedDateTime, CreatedUserId, LastModifiedDateTime, LastModifiedUserId) => {
    db.query('INSERT INTO categoris (Name, CreatedDateTime, CreatedUserId, LastModifiedDateTime, LastModifiedUserId) VALUE(?,?,?,?,?)',
        [Name, CreatedDateTime, CreatedUserId, LastModifiedDateTime, LastModifiedUserId])
}

// Cập nhật danh mục
const updatecategori = async (Name, IdType, LastModifiedDateTime, Id) => {
    db.query('UPDATE categoris SET Name = ?, IdType = ?, LastModifiedDateTime = ? WHERE Id = ?',
        [Name, IdType, LastModifiedDateTime, Id])
}

// Xóa danh mục
const deleteCategoris = function (IdCategoris, callback) {
    db.query(`DELETE FROM categoris WHERE Id = ?;`, [IdCategoris],
        function (err, data) {
            if (err) {
                callback(null)
            }
            else {
                callback(data)
            }
        })
}

//============================
// LOẠI (TYPES)
//============================

// Lấy tất cả loại
const getAllTypes = function (callback) {
    db.query("SELECT Id, Name, IdMenu, Price FROM types", function (err, data) {
        if (err) {
            callback(null)
        }
        else {
            callback(data)
        }
    })
}

// Lấy danh mục theo loại
const getCategoriType = function (callback) {
    db.query("SELECT t.Id AS IdType, c.Id AS IdCate, t.Name AS NameType, c.Name AS NameCate FROM types t INNER JOIN detailtypes d ON t.Id = d.IdType LEFT JOIN categoris c ON d.IdCategoris = c.Id",
        function (err, data) {
            if (err) {
                callback(null)
            }
            else {
                callback(data)
            }
        })
}

// Lọc sản phẩm theo danh mục và loại
const filterCateType = function (IdCate, IdType, callback) {
    db.query("SELECT p.Id, p.Name, p.Price, ct.Name AS NameCate, p.Img, p.Sales, p.Visible, 'visible' AS Status, ROUND(AVG(c.Star), 1) AS Star FROM products p LEFT JOIN comment c ON p.Id = c.IdProduct INNER JOIN detailproducts d ON p.Id = d.IdProduct INNER JOIN categoris ct ON ct.Id = p.IdCategoris WHERE p.IdCategoris = ? AND d.IdType = ? GROUP BY p.Id",
        [IdCate, IdType],
        function (err, data) {
            if (err) {
                callback(null)
            }
            else {
                callback(data)
            }
        })
}

// Thêm loại mới
const insertType = async (Name, Price, IdMenu, CreatedDateTime, CreatedUserId, LastModifiedDateTime, LastModifiedUserId) => {
    db.query('INSERT INTO types (Name, IdMenu, Price, CreatedDateTime, CreatedUserId, LastModifiedDateTime, LastModifiedUserId) VALUE(?,?,?,?,?,?,?)',
        [Name, IdMenu, Price, CreatedDateTime, CreatedUserId, LastModifiedDateTime, LastModifiedUserId])
}

// Cập nhật loại
const updatetype = async (Name, IdMenu, Price, Id) => {
    db.query('UPDATE types SET Name = ?, IdMenu = ?, Price = ? WHERE Id = ?',
        [Name, IdMenu, Price, Id])
}

// Xóa loại
const deleteType = function (IdProduct, callback) {
    db.query(`DELETE FROM types WHERE Id = ?;`, [IdProduct],
        function (err, data) {
            if (err) {
                console.log(err)
                callback(null)
            }
            else {
                callback(data)
            }
        })
}

//============================
// CHI TIẾT (DETAILS)
//============================

// Lấy tất cả chi tiết loại
const getAllDetailTypes = function (callback) {
    db.query("SELECT * FROM detailtypes", function (err, data) {
        if (err) {
            callback(null)
        }
        else {
            callback(data)
        }
    })
}

// Lấy tất cả chi tiết sản phẩm
const getAllDetailProducts = function (callback) {
    db.query("SELECT * FROM detailproducts", function (err, data) {
        if (err) {
            callback(null)
        }
        else {
            callback(data)
        }
    })
}

// Lấy tất cả sản phẩm thuộc loại
const getAllProductTypes = function (IdType, callback) {
    db.query(`SELECT IdProduct FROM detailproducts WHERE IdType = ${IdType}`,
        function (err, data) {
            if (err) {
                callback(null)
            }
            else {
                callback(data)
            }
        })
}

// Lấy chi tiết loại theo ID
const getAllProductType = function (IdType, callback) {
    db.query(`SELECT * FROM detailtypes WHERE IdType = ${IdType}`,
        function (err, data) {
            if (err) {
                callback(null)
            }
            else {
                callback(data)
            }
        })
}

// Thêm chi tiết loại
const inserDetailtType = async (IdType, IdCategoris) => {
    db.query('INSERT INTO detailtypes (IdType, IdCategoris) VALUE(?,?)',
        [IdType, IdCategoris])
}

// Thêm chi tiết sản phẩm
const inserDetailtProduct = async (IdType, IdProduct, callback) => {
    db.query('INSERT INTO detailproducts (IdType, IdProduct) VALUE(?,?)',
        [IdType, IdProduct],
        function (err, data) {
            if (err) {
                callback(null)
            }
            else {
                callback(data)
            }
        })
}

// Cập nhật chi tiết loại
const updateDetailType = async (IdType, IdCategoris, Id) => {
    db.query('UPDATE detailtypes SET IdType = ?, IdCategori = ? WHERE Id = ?',
        [IdType, IdCategoris, Id])
}

// Cập nhật chi tiết sản phẩm
const updateDetailProduct = async (IdType, IdProduct, Id) => {
    db.query('UPDATE detailproducts SET IdType = ?, IdCategori = ? WHERE Id = ?',
        [IdType, IdProduct, Id])
}

// Xóa chi tiết loại
const deleteDetailType = function (IdType, IdCategoris, callback) {
    db.query(`DELETE FROM detailtypes WHERE IdType = ? AND IdCategoris = ?;`,
        [IdType, IdCategoris],
        function (err, data) {
            if (err) {
                callback(null)
            }
            else {
                callback(data)
            }
        })
}

// Xóa chi tiết sản phẩm
const deleteDetailProduct = function (IdType, IdProduct, callback) {
    db.query(`DELETE FROM detailproducts WHERE IdType = ? AND IdProduct = ?;`,
        [IdType, IdProduct],
        function (err, data) {
            if (err) {
                callback(null)
            }
            else {
                callback(data)
            }
        })
}

//============================
// MENU VÀ BÀN
//============================

// Lấy tất cả menu
const getAllMenu = function (callback) {
    db.query("SELECT * FROM menu", function (err, data) {
        if (err) {
            callback(null)
        }
        else {
            callback(data)
        }
    })
}

// Tạo menu mới
const createMenu = async (Name) => {
    db.query('INSERT INTO menu (Name) VALUE(?)', [Name])
}

// Xóa menu
const deleteMenu = function (IdMenu, callback) {
    db.query(`DELETE FROM menu WHERE Id = ?;`, [IdMenu],
        function (err, data) {
            if (err) {
                callback(null)
            }
            else {
                callback(data)
            }
        })
}

// Lấy tất cả bàn
const getTable = function (callback) {
    db.query("SELECT * FROM tables", function (err, data) {
        if (err) {
            callback(null)
        }
        else {
            callback(data)
        }
    })
}

// Lấy các bàn trống
const getTableQr = function (callback) {
    db.query("SELECT * FROM tables WHERE Status = ?", ['Bàn Trống'],
        function (err, data) {
            if (err) {
                callback(null)
            }
            else {
                callback(data)
            }
        })
}

//============================
// VOUCHER
//============================

// Kiểm tra voucher
const voucher = function (voucher, callback) {
    db.query("SELECT PriceVoucher FROM voucher WHERE Voucher = ?", [voucher],
        function (err, data) {
            if (data.length > 0) {
                callback(data)
            }
            else {
                callback(null)
            }
        })
}

// Xóa voucher
const deleteVoucher = function (IdVoucer, callback) {
    db.query(`DELETE FROM voucher WHERE Id = ?;`, [IdVoucer],
        function (err, data) {
            if (err) {
                callback(null)
            }
            else {
                callback(data)
            }
        })
}

// Thêm lịch sử xem đánh giá sản phẩm
// const addHistory = (IdAcc, IdProduct, callback) => {
//     db.query(
//         'INSERT INTO historyacc (IdAcc, IdProduct) VALUES (?, ?)',
//         [IdAcc, IdProduct],
//         function (err, result) {
//             if (err) {
//                 callback(null)
//             } else {
//                 callback(result)
//             }
//         }
//     )
// }
const addHistory = (IdAcc, IdProduct, result) => {
    db.query("CALL AddProduct(?,?)", [IdAcc, IdProduct], function (err, res) {
        if (err) {
            result(err);
            return;
        }
        if (res) {
            result(res);
            return;
        }
        result(null, null);
    });
}

module.exports = {
    // Truy vấn sản phẩm
    getAllProduct,
    getAllProductAdmin,
    getProductId,
    getLenghtProduct,
    getProductBestSeller,
    getBestsellerCate,
    getStarProduct,

    // Thêm sửa xóa sản phẩm
    insertProduct,
    updateproduct,
    editproduct,
    updateVisibleProduct,
    updateHidenProduct,
    deleteproduct,

    // Danh mục
    getAllCategories,
    filterCate,
    getAllProductCate,
    insertctgr,
    updatecategori,
    deleteCategoris,

    // Loại
    getAllTypes,
    getCategoriType,
    filterCateType,
    insertType,
    updatetype,
    deleteType,

    // Chi tiết
    getAllDetailTypes,
    getAllDetailProducts,
    getAllProductTypes,
    getAllProductType,
    inserDetailtType,
    inserDetailtProduct,
    updateDetailType,
    updateDetailProduct,
    deleteDetailType,
    deleteDetailProduct,

    // Menu và bàn
    getAllMenu,
    createMenu,
    deleteMenu,
    getTable,
    getTableQr,

    // Voucher
    voucher,
    deleteVoucher,

    addHistory,
}