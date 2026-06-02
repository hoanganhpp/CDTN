import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  updateUserInfo,
  getUserInfo,
  updateUserAvatar,
} from "../../api/user.api";

export const fetchUserInfo = createAsyncThunk(
  "user/fetchUserInfo",
  async (userId, { rejectWithValue }) => {
    try {
      const response = await getUserInfo(userId);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.message || "Không thể lấy thông tin người dùng"
      );
    }
  }
);

export const updateUser = createAsyncThunk(
  "user/updateUser",
  async (userData, { rejectWithValue }) => {
    try {
      console.log("Updating user with data:", userData);
      // Ensure token is a string
      if (userData.token && typeof userData.token !== "string") {
        if (userData.token._j) {
          userData.token = userData.token._j;
        } else {
          userData.token = String(userData.token);
        }
      }
      const response = await updateUserInfo(userData);
      return [response.massege, userData];
    } catch (error) {
      return rejectWithValue(
        error.message || "Không thể cập nhật thông tin người dùng"
      );
    }
  }
);

export const updateAvatar = createAsyncThunk(
  "user/updateAvatar",
  async (updateFile, { rejectWithValue }) => {
    try {
      const fileToUse = updateFile.file;
      const response = await updateUserAvatar(fileToUse, updateFile.token);
      return {
        message: response.message || "Cập nhật ảnh đại diện thành công",
        avatarUrl: response.imageUrl || response.avatarUrl || response.url,
      };
    } catch (error) {
      return rejectWithValue(
        error.message || "Không thể cập nhật ảnh đại diện"
      );
    }
  }
);

const userSlice = createSlice({
  name: "user",
  initialState: {
    userInfo: null,
    loading: false,
    error: null,
    updateSuccess: false,
    updateMessage: "",
    avatarLoading: false,
    avatarError: null,
    avatarUpdateSuccess: false,
    avatarUpdateMessage: "",
  },
  reducers: {
    resetUserStatus: (state) => {
      state.loading = false;
      state.error = null;
      state.updateSuccess = false;
      state.updateMessage = "";
    },
    resetAvatarStatus: (state) => {
      state.avatarLoading = false;
      state.avatarError = null;
      state.avatarUpdateSuccess = false;
      state.avatarUpdateMessage = "";
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch user info
      .addCase(fetchUserInfo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserInfo.fulfilled, (state, action) => {
        state.loading = false;
        state.userInfo = action.payload;
      })
      .addCase(fetchUserInfo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update user info
      .addCase(updateUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.updateSuccess = false;
        state.updateMessage = "";
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.loading = false;
        state.updateSuccess = true;
        state.updateMessage = action.payload[0];

        // Cập nhật thông tin người dùng trong state
        if (state.userInfo) {
          state.userInfo = { ...state.userInfo, ...action.payload[1] };
        }
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.updateSuccess = false;
      })

      // Update avatar
      .addCase(updateAvatar.pending, (state) => {
        state.avatarLoading = true;
        state.avatarError = null;
        state.avatarUpdateSuccess = false;
        state.avatarUpdateMessage = "";
      })
      .addCase(updateAvatar.fulfilled, (state, action) => {
        state.avatarLoading = false;
        state.avatarUpdateSuccess = true;
        state.avatarUpdateMessage = action.payload.message;

        // Update user avatar URL in the state if it exists
        if (state.userInfo) {
          state.userInfo = {
            ...state.userInfo,
            avatarUrl: action.payload.avatarUrl,
          };
        }
      })
      .addCase(updateAvatar.rejected, (state, action) => {
        state.avatarLoading = false;
        state.avatarError = action.payload;
        state.avatarUpdateSuccess = false;
      });
  },
});

export const { resetUserStatus, resetAvatarStatus } = userSlice.actions;
export default userSlice.reducer;
