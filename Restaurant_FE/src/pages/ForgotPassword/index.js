import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function ForgotPassword() {
    const navigate = useNavigate();

    const [phone, setPhone] = useState("");
    const [otp, setOtp] = useState("");
    const [newPass, setNewPass] = useState("");
    const [loading, setLoading] = useState(false);

 
    const sendOTP = () => {

        if (!phone) {
            alert("Vui lòng nhập số điện thoại");
            return;
        }

        alert("OTP mặc định là 221133");
    };

    const changePassword = async () => {

        if (!phone || !otp || !newPass) {
            alert("Vui lòng nhập đủ thông tin");
            return;
        }

        if (otp !== "221133") {
            alert("OTP không đúng");
            return;
        }

        try {

            setLoading(true);

            const result = await axios.post(
                "http://localhost:8080/api/v12/forgotpassword",
                {
                    Phone: phone,
                    Pass: newPass,
                    OTP: otp
                }
            );

            if (result.data.massege === "Thanh cong") {

                alert("Đổi mật khẩu thành công");

                navigate("/login");

            } else {

                alert(result.data.massege);

            }

        } catch (error) {

            console.log(error);

            alert("Có lỗi xảy ra");

        } finally {

            setLoading(false);

        }
    };


    return (
        <div style={styles.page}>
            <div style={styles.box}>
                <h2 style={styles.title}>Quên mật khẩu</h2>

                <input
                    style={styles.input}
                    placeholder="Nhập số điện thoại"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                />

                <button style={styles.button} onClick={sendOTP} disabled={loading}>
                    Gửi OTP
                </button>

                <input
                    style={styles.input}
                    placeholder="Nhập OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                />

                <input
                    style={styles.input}
                    type="password"
                    placeholder="Nhập mật khẩu mới"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                />

                <button style={styles.button} onClick={changePassword} disabled={loading}>
                    Đổi mật khẩu
                </button>

                <div style={styles.back} onClick={() => navigate("/login")}>
                    Quay lại đăng nhập
                </div>
            </div>
        </div>
    );
}

const styles = {
    page: {
        minHeight: "500px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#f5f5f5",
    },
    box: {
        width: "420px",
        background: "#fff",
        padding: "30px",
        borderRadius: "10px",
        boxShadow: "0 4px 15px rgba(0,0,0,0.15)",
    },
    title: {
        textAlign: "center",
        marginBottom: "25px",
        color: "#222",
    },
    input: {
        width: "100%",
        height: "42px",
        marginBottom: "15px",
        padding: "0 12px",
        border: "1px solid #ccc",
        borderRadius: "6px",
        fontSize: "15px",
        boxSizing: "border-box",
    },
    button: {
        width: "100%",
        height: "42px",
        marginBottom: "15px",
        border: "none",
        borderRadius: "6px",
        background: "#b4895b",
        color: "#fff",
        fontSize: "16px",
        cursor: "pointer",
    },
    back: {
        textAlign: "center",
        cursor: "pointer",
        color: "#333",
        marginTop: "5px",
    },
};

export default ForgotPassword;