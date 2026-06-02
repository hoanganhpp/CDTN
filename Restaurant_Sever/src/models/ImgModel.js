const db = require('../configs/connect')

//============================
// TRUY VẤN ẢNH
//============================

const getAllSlide = function (result) {
    try {
        db.query("SELECT * FROM slide", function (err, slide) {
            if (err) {
                console.error("Database error:", err);
                result(null);
                return;
            }

            // Sửa điều kiện kiểm tra mảng rỗng (length < 0 là không đúng, nên dùng length === 0)
            if (!slide || slide.length === 0) {
                result([]);
                return;
            }

            result(slide);
        });
    } catch (error) {
        console.error("Unexpected error:", error);
        result(null);
    }
}

const getAllSlideMini = function (result) {
    try {
        db.query("SELECT * FROM slidemini", function (err, slide) {
            if (err) {
                console.error("Database error:", err);
                result(null);
                return;
            }

            if (!slide || slide.length === 0) {
                result([]);
                return;
            }

            result(slide);
        });
    } catch (error) {
        console.error("Unexpected error:", error);
        result(null);
    }
}

const getAllBodyImg = function (result) {
    try {
        db.query("SELECT * FROM imgbody", function (err, slide) {
            if (err) {
                console.error("Database error:", err);
                result(null);
                return;
            }

            if (!slide || slide.length === 0) {
                result([]);
                return;
            }

            result(slide);
        });
    } catch (error) {
        console.error("Unexpected error:", error);
        result(null);
    }
}

const getAllImgPageNew = function (result) {
    try {
        db.query("SELECT * FROM imgpagenew", function (err, slide) {
            if (err) {
                console.error("Database error:", err);
                result(null);
                return;
            }

            if (!slide || slide.length === 0) {
                result([]);
                return;
            }

            result(slide);
        });
    } catch (error) {
        console.error("Unexpected error:", error);
        result(null);
    }
}

//============================
// CẬP NHẬT ẢNH
//============================

const updateSlider = async (Img, Name, result) => {
    try {
        db.query('UPDATE slide SET img = ? WHERE img = ?', [Img, Name], function (err, res) {
            if (err) {
                console.error("Database error:", err);
                result(err);
                return;
            }

            if (res && res.affectedRows > 0) {
                result('Update Slider Success');
                return;
            } else {
                result('No rows updated');
                return;
            }
        });
    } catch (error) {
        console.error("Unexpected error:", error);
        result(error);
    }
}

const updateLinkYoutube = async (Img, Name, result) => {
    try {
        db.query('UPDATE imgbody SET Img = ? WHERE Img = ?', [Img, Name], function (err, res) {
            if (err) {
                console.error("Database error:", err);
                result(err);
                return;
            }

            if (res && res.affectedRows > 0) {
                result('Update LinkYtb Success');
                return;
            } else {
                result('No rows updated');
                return;
            }
        });
    } catch (error) {
        console.error("Unexpected error:", error);
        result(error);
    }
}

module.exports = {
    getAllSlide,
    getAllSlideMini,
    getAllBodyImg,
    getAllImgPageNew,
    updateSlider,
    updateLinkYoutube,
}
