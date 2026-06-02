import axiosInstance from "../config/axios";

export const authApi = {
  login: (data) => axiosInstance.post("/login", data),
  verifyOTP: (data) => axiosInstance.post("/verify-otp", data),
  refreshToken: (data) => axiosInstance.post("/refresh-token", data),
  sendOTP: (phone) => axiosInstance.post("/sendotpregister", { Phone: phone }),
  register: (data) => axiosInstance.post("/register", data),

  // Thêm API cho flow đăng ký mới
  verifyregister: (data) =>
    axiosInstance.post("/verifyregister", {
      Phone: data.phoneNumber,
      OTP: data.otp,
    }),
  updatepassregister: (data) =>
    axiosInstance.post("/updatepassregister", {
      token: data.token,
      Pass: data.Pass,
      Gender: data.Gender,
    }),

  // Get user info with token
  getUserInfo: (token) => {
    return axiosInstance.get("/getuserlogin", {
      params: { token },
    });
  },

  // Update user information
  updateUserInfo: (data) => {
    return axiosInstance.put("/updateinfo", data);
  },
};
