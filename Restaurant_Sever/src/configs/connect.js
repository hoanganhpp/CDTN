var mysql = require('mysql')

var conn = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'billnewss'
})

conn.connect(function (err, conn) {
    if (err) {
        console.log("ket noi db that bai")
    }
    else {
        console.log("ket noi db thanh cong")
    }
})
module.exports = conn