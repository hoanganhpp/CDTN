import axiosInstance from "../config/axios";
import { BASE_URL } from "../../BASE_URL";

export const updateUserInfo = async (userData) => {
  try {
    const response = await axiosInstance.put(
      `${BASE_URL}/updateinfo`,
      userData
    );
    return response.data;
  } catch (error) {
    throw (
      error.response?.data || {
        message: "Có lỗi xảy ra khi cập nhật thông tin",
      }
    );
  }
};

export const changeUserPassword = async (data) => {
  try {
    const response = await axiosInstance.put(
      `${BASE_URL}/changepassword`,
      data
    );
    return response.data;
  } catch (error) {
    throw (
      error.response?.data || {
        message: "Có lỗi xảy ra khi thay đổi mật khẩu",
      }
    );
  }
};

export const updateUserAvatar = async (fileData, token) => {
  try {
    const formData = new FormData();

    formData.append("file", fileData, `${fileData.name}_avt`);

    const response = await axiosInstance.post(
      `${BASE_URL}/updateavt`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.log(error);
    throw (
      error.response?.data || {
        message: "Có lỗi xảy ra khi cập nhật ảnh đại diện",
      }
    );
  }
};
