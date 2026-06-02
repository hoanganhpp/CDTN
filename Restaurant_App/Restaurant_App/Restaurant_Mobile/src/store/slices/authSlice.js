import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { authApi } from "../../api";
import axios from "axios";

export const login = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await authApi.login(credentials);
      console.log("Login response:", response.data);

      if (response.data && response.data.token) {
        await AsyncStorage.setItem("token", response.data.token);

        return {
          token: response.data.token,
          refreshToken: response.data.refreshToken || null,
          user: response.data.user || { phone: credentials.Phone },
        };
      }

      return rejectWithValue("Không nhận được token từ máy chủ");
    } catch (error) {
      console.log(error);
      console.log("Login error:", error);
      return rejectWithValue(
        error.response?.data?.message ||
          error.response?.data ||
          "Đăng nhập thất bại. Vui lòng thử lại."
      );
    }
  }
);

export const loginQR = createAsyncThunk(
  "auth/loginQR",
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await authApi.login(credentials);
      console.log("LoginQR response:", response.data);

      if (response.data && response.data.token) {
        await AsyncStorage.setItem("token", response.data.token);

        return {
          token: response.data.token,
          user: response.data.user || { phone: credentials.Phone },
        };
      }

      return rejectWithValue("Không nhận được token từ máy chủ");
    } catch (error) {
      console.log("LoginQR error:", error);
      return rejectWithValue(
        error.response?.data?.message ||
          error.response?.data ||
          "Đăng nhập QR thất bại. Vui lòng thử lại."
      );
    }
  }
);

export const sendOTP = createAsyncThunk(
  "auth/sendOTP",
  async (phone, { rejectWithValue }) => {
    try {
      const response = await authApi.sendOTP(phone);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Gửi OTP thất bại"
      );
    }
  }
);

export const verifyOTP = createAsyncThunk(
  "auth/verifyOTP",
  async ({ phoneNumber, otp }, { rejectWithValue }) => {
    try {
      const response = await authApi.verifyregister({ phoneNumber, otp });
      console.log("Verify OTP response:", response.data);

      if (response.data && response.data.massege === "Thanh cong") {
        return response.data;
      } else if (response.data.massege === "Ton tai") {
        // Người dùng đã tồn tại, trả về thông tin để đăng nhập
        return {
          token: response.data.token,
          user: response.data.data,
          userExists: true,
        };
      }

      return rejectWithValue("Xác thực OTP thất bại");
    } catch (error) {
      console.log("Verify OTP error:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.massege ||
          error.response?.data ||
          "Xác thực OTP thất bại"
      );
    }
  }
);

export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      // Xóa tokens khỏi AsyncStorage
      await AsyncStorage.multiRemove(["token", "refreshToken"]);
      return null;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Get user information using token
export const getUserInfo = createAsyncThunk(
  "auth/getUserInfo",
  async (_, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;

      if (!token) {
        return rejectWithValue("Token không tồn tại");
      }

      const response = await authApi.getUserInfo(token);
      console.log("User info response:", response.data);

      // Check if response contains data in the expected format
      if (response.data && response.data.data) {
        // Format received from API:
        // {"data": {"Avt": "z6337306189063_7b0d8_1747135813273_avt.jpg_avt", "Birthday": "2002-02-01", "Classify": "user", "Email": "test123@gmail.com", "Gender": 1, "Id": 232, "Name": "0388990013", "Sdt": 388990013, "UserName": "Test"}, "massege": "Thanh cong"}
        return response.data.data;
      }

      return rejectWithValue("Không thể lấy thông tin người dùng");
    } catch (error) {
      console.log("Get user info error:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.massege ||
          "Không thể lấy thông tin người dùng. Vui lòng thử lại."
      );
    }
  }
);

// Update user information
export const updateUserInfo = createAsyncThunk(
  "auth/updateUserInfo",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await authApi.updateUserInfo(userData);

      if (response.data && response.data.status === 1) {
        return response.data.data; // Return updated user data
      }

      return rejectWithValue("Không thể cập nhật thông tin người dùng");
    } catch (error) {
      console.log("Update user info error:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.message ||
          "Không thể cập nhật thông tin người dùng. Vui lòng thử lại."
      );
    }
  }
);

// Kiểm tra token khi ứng dụng khởi động
export const checkAuth = createAsyncThunk(
  "auth/checkAuth",
  async (_, { dispatch, rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) return { isAuthenticated: false };

      // Also try to fetch user info when checking auth
      dispatch(getUserInfo());

      return {
        isAuthenticated: true,
        token,
        refreshToken: await AsyncStorage.getItem("refreshToken"),
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Thêm action register
export const register = createAsyncThunk(
  "auth/register",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await authApi.updatepassregister(userData);

      // Kiểm tra phản hồi từ server
      if (response.data.massege === "Thanh cong") {
        return response.data;
      } else {
        return rejectWithValue(response.data.massege || "Đăng ký thất bại");
      }
    } catch (error) {
      console.error("Register error:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.massege || "Có lỗi xảy ra khi đăng ký"
      );
    }
  }
);

const initialState = {
  user: null,
  token: null,
  refreshToken: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    resetAuth: (state) => {
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // Check Auth
      .addCase(checkAuth.fulfilled, (state, action) => {
        if (action.payload.isAuthenticated) {
          state.isAuthenticated = true;
          state.token = action.payload.token;
          state.refreshToken = action.payload.refreshToken;
        }
      })
      // Login
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.refreshToken = action.payload.refreshToken;
        state.error = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.error = action.payload;
      })
      // LoginQR
      .addCase(loginQR.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginQR.fulfilled, (state, action) => {
        state.loading = false;
        // Note: Not setting isAuthenticated to true
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.refreshToken = action.payload.refreshToken;
        state.error = null;
      })
      .addCase(loginQR.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Send OTP
      .addCase(sendOTP.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendOTP.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(sendOTP.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Verify OTP
      .addCase(verifyOTP.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyOTP.fulfilled, (state, action) => {
        state.loading = false;
        // state.isAuthenticated = true;
        // state.user = action.payload.user;
        // state.token = action.payload.token;
        // state.refreshToken = action.payload.refreshToken;
      })
      .addCase(verifyOTP.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.refreshToken = null;
        state.isAuthenticated = false;
        state.loading = false;
        state.error = null;
      })
      // Get User Info
      .addCase(getUserInfo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getUserInfo.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(getUserInfo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update User Info
      .addCase(updateUserInfo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUserInfo.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(updateUserInfo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Register reducers
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        // Không đăng nhập tự động sau khi đăng ký
        state.registerSuccess = true;
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, resetAuth } = authSlice.actions;
export default authSlice.reducer;
