const db = require("../configs/connect");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");


/**
 * =========================
 * LẤY DỮ LIỆU NGƯỜI DÙNG, TÀI KHOẢN, VOUCHER
 * =========================
 */
const get_all = function (result) {
    db.query("SELECT * FROM account", function (err, account) {
        if (err) {
            result(null);
        } else {
            result(account);
        }
    });
};
// const getAllUser = function (result) {
//     db.query("SELECT * FROM user", function (err, account) {
//         if (err || account.length < 0) {
//             result(null);
//         } else {
//             result(account);
//         }
//     });
// };
const getAllVoucher = function (result) {
    db.query("SELECT * FROM voucher", function (err, account) {
        if (err || account.length < 0) {
            result(null);
        } else {
            result(account);
        }
    });
};
const getAccount = function (Phone, result) {
    db.query(
        "SELECT Id, Name, UserName, Sdt, Email, Avt, Gender, Birthday, Classify FROM account WHERE Sdt = ?",
        [Phone],
        function (err, account) {
            if (err || account.length <= 0) {
                result(null);
            } else {
                result(account[0]);
            }
        }
    );
};
const getEmailAccount = function (Email, result) {
    db.query(
        "SELECT Id, Name, UserName, Sdt, Email, Avt, Gender, Birthday, Classify FROM account WHERE Email = ?",
        [Email],
        function (err, account) {
            if (err || account.length <= 0) {
                result(null);
            } else {
                result(account[0]);
            }
        }
    );
};
// const getUser = function (IdAcc, result) {
//     db.query(
//         "SELECT FullName, PhoneNumber, BirthDay,Gender FROM user WHERE IdAcc = ?",
//         [IdAcc],
//         function (err, account) {
//             if (err) {
//                 result(null);
//             } else {
//                 result(account);
//             }
//         }
//     );
// };
// const getUserIdAcc = function (id, callback) {
//     db.query("SELECT * FROM user WHERE idAcc=?", [id], function (err, data) {
//         if (err) {
//             callback(null);
//         } else {
//             callback(data);
//         }
//     });
// };
const getUserLogin = async (Id, result) => {
    db.query(
        `SELECT Id, Name, UserName, Sdt, Email, Avt, Gender, Birthday, Classify FROM account WHERE Id = ?`,
        [Id],
        function (err, res) {
            if (err) {
                result(null);
                return;
            }
            if (res.length) {
                result(res[0]);
                return;
            }
            result(null, null);
        }
    );
};
const getPhoneOTP = async (Phone, result) => {
    db.query(
        `SELECT a.Id, a.Name, a.UserName, a.Sdt, a.Email, a.Avt, a.Gender, a.Birthday, a.Classify FROM account a WHERE a.Sdt = ? AND a.Classify =?`,
        [Phone, ["user"]],
        function (err, res) {
            if (err) {
                result(null);
                return;
            }
            if (res.length) {
                result(res[0]);
                return;
            }
            result(null, null);
        }
    );
};
const getOldAvt = async (Id, result) => {
    db.query("SELECT Avt FROM account WHERE Id = ?", [Id], function (err, res) {
        if (err) {
            result(err);
            return;
        }
        if (res) {
            result(res[0]);
            return;
        }
        result(null, null);
    });
};

const getPasswordById = async (Id, result) => {
    db.query(
        "SELECT Pass FROM account WHERE Id = ?",
        [Id],
        function (err, res) {
            if (err) {
                result(null);
                return;
            }
            if (res.length) {
                result(res[0].Pass);
                return;
            }
            result(null, null);
        }
    );
};

/**
 * =========================
 * ĐĂNG NHẬP, ĐĂNG KÝ, XÁC THỰC
 * =========================
 */
// const login = async (Acc, Pass, result) => {
//     console.log("Login attempt with:", [`0${Acc}`, Pass, "user"]);
//     db.query(
//         `SELECT Id FROM account WHERE Name=? AND Pass=? AND Classify =?`,
//         [`0${Acc}`, Pass, "user"],
//         function (err, res) {
//             if (err) {
//                 result(null);
//                 return;
//             }
//             if (res.length) {
//                 result(res[0]);
//                 return;
//             }
//             result(null, null);
//         }
//     );
// };
// const login = async (Acc, Pass, result) => {
//     console.log("Login attempt with:", { Acc, Pass });

//     db.query(
//         `SELECT Id, Pass FROM account WHERE Sdt=? AND Classify=?`,
//         [Acc, "user"],
//         async function (err, res) {
//             if (err) {
//                 console.error("DB error:", err);
//                 result(null);
//                 return;
//             }

//             if (res.length) {
//                 console.log("Found user:", { id: res[0].Id, passHash: res[0].Pass });

//                 try {
//                     const isMatch = await bcrypt.compare(Pass, res[0].Pass);
//                     console.log("Password comparison result:", isMatch);
//                     if (isMatch) {
//                         result(res[0]);
//                         return;
//                     }
//                 } catch (error) {
//                     console.error("Bcrypt error:", error);
//                 }
//             } else {
//                 console.log("No user found with Sdt:", Acc);
//             }

//             result(null);
//         }
//     );
// };
const login = async (Acc, Pass, result) => {

console.log("========== LOGIN ==========");
console.log("Phone:", Acc);
console.log("Pass nhập:", Pass);

db.query(
    `SELECT Id, Sdt, Pass FROM account WHERE Sdt=? AND Classify=?`,
    [Acc, "user"],
    async function (err, res) {

        if (err) {
            console.log("DB ERROR:", err);
            result(null);
            return;
        }

        console.log("DB RESULT:", res);

        if (res.length) {

            console.log("Hash DB:", res[0].Pass);

            const isMatch = await bcrypt.compare(
                Pass,
                res[0].Pass
            );

            console.log("COMPARE:", isMatch);

            if (isMatch) {
                result(res[0]);
                return;
            }
        }

        result(null);
    }
);

};

const loginAdmin = async (Acc, Pass, result) => {
    db.query(
        `SELECT Id, Access FROM account WHERE Name=? AND Pass=? AND Access = 1`,
        [Acc, Pass],
        function (err, res) {
            if (err) {
                result(null);
                return;
            }
            if (res.length) {
                result(null, res[0]);
                return;
            }
            result(null, null);
        }
    );
};
// const register = async (Acc, Sdt, Pass, Classify, Gender, Avt, result) => {
//     db.query(
//         "INSERT INTO account (Name, UserName, Sdt, Email , Pass, Access, Classify, Gender, Avt, Birthday)  VALUE(?,?,?,?,?,?,?,?,?,?)",
//         [`0${Acc}`, "", Sdt, "", Pass, [2], Classify, Gender, Avt, ""],
//         function (err, res) {
//             if (err) {
//                 result(null);
//                 return;
//             }
//             if (res) {
//                 result(res.insertId);
//                 return;
//             }
//             result(null, null);
//         }
//     );
// };
const register = async (Acc, Sdt, Pass, Classify, Gender, Avt, result) => {
    try {
        const saltRounds = 10;
        console.log("Original password:", Pass);
        const hashedPass = await bcrypt.hash(Pass, saltRounds);
        console.log("Hashed password:", hashedPass);
        db.query(
            "INSERT INTO account (Name, UserName, Sdt, Email , Pass, Access, Classify, Gender, Avt, Birthday)  VALUE(?,?,?,?,?,?,?,?,?,?)",
            [`0${Acc}`, "", Sdt, "", hashedPass, [2], Classify, Gender, Avt, ""],
            function (err, res) {
                if (err) {
                    result(null);
                    return;
                }
                if (res) {
                    result(res.insertId);
                    return;
                }
                result(null, null);
            }
        );
    } catch (error) {
        result(null);
    }
};
const AddAccEmail = async (UserName, Email, Gender, Avt, result) => {
    db.query(
        "INSERT INTO account (Name, UserName, Email, Gender, Pass, Access, Classify, Avt)  VALUE(?,?,?,?,?,?,?,?)",
        [Email, UserName, Email, Gender, Email, 2, "Email", Avt],
        function (err, res) {
            if (err) {
                result(null);
                return;
            }
            if (res) {
                result(res.insertId);
                return;
            }
            result(null, null);
        }
    );
};

/**
 * =========================
 * CẬP NHẬT, XÓA NGƯỜI DÙNG/TÀI KHOẢN
 * =========================
 */
const updateUser = async (Acc, Pass, Access, idAcc) => {
    db.query("UPDATE account SET Acc = ?,Pass = ?,Access = ? WHERE idAcc = ?", [
        Acc,
        Pass,
        Access,
        idAcc,
    ]);
};
const updateAccount = async (UserName, Sdt, Email, BirthDay, IdAcc, result) => {
    db.query(
        "UPDATE account SET UserName = ?, Sdt = ?, Email = ?,BirthDay = ? WHERE Id = ?",
        [UserName, Sdt, Email, BirthDay, IdAcc],
        function (err, res) {
            if (err) {
                result(null);
                return;
            }
            if (res) {
                result("Success");
                return;
            }
            result(null, null);
        }
    );
};
const changePassword = async (Id, newPassword, result) => {
    try {
        const saltRounds = 10;
        const hashedPass = await bcrypt.hash(newPassword, saltRounds);
        db.query(
            "UPDATE account SET Pass = ? WHERE Id = ?",
            [hashedPass, Id],
            function (err, res) {
                if (err) {
                    result(null);
                    return;
                }
                if (res.affectedRows > 0 || res) {
                    result("Success");
                    return;
                }
                result(null, null);
            }
        );
    } catch (error) {
        result(null);
    }
};
const updateAvt = async (Avt, Id, result) => {
    db.query(
        "UPDATE account SET Avt = ? WHERE Id = ?",
        [Avt, Id],
        function (err, res) {
            if (err) {
                result(err);
                return;
            }
            if (res) {
                result("update Avt success");
                return;
            }
            result(null, null);
        }
    );
};
const deleteuser = async (id) => {
    db.query("DELETE  FROM account WHERE idAcc = ?", [id]);
};

/**
 * =========================
 * VOUCHER & LỊCH SỬ NGƯỜI DÙNG
 * =========================
 */
const createVoucher = async (Voucher, PriceVoucher, result) => {
    db.query(
        "INSERT INTO voucher (Voucher, PriceVoucher)  VALUE(?,?)",
        [Voucher, PriceVoucher],
        function (err, res) {
            if (err) {
                result(null);
                return;
            }
            if (res) {
                result(res.insertId);
                return;
            }
            result(null, null);
        }
    );
};
const AddHistoryUser = async (User, IdProduct, result) => {
    db.query("CALL AddProduct(?,?)", [User, IdProduct], function (err, res) {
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
};

module.exports = {
    // Lấy dữ liệu
    get_all,
    // getAllUser,
    getAllVoucher,
    getAccount,
    getEmailAccount,
    // getUser,
    // getUserIdAcc,
    getUserLogin,
    getPhoneOTP,
    getOldAvt,
    // Đăng nhập, đăng ký, xác thực
    login,
    loginAdmin,
    register,
    AddAccEmail,
    getPasswordById,
    // Cập nhật, xóa
    updateUser,
    updateAccount,
    updateAvt,
    deleteuser,
    changePassword,

    // Voucher
    createVoucher,
    // Lịch sử người dùng
    AddHistoryUser,
};
