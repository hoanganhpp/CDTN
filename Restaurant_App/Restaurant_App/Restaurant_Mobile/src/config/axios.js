import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BASE_URL } from "../../BASE_URL";

const API_URL = BASE_URL;

const axiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

axiosInstance.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `${token}`;
    }

    // Log URL và request body
    console.log("📡 API Request:");
    console.log(`URL: ${config.baseURL}${config.url}`);
    console.log(`Method: ${config.method.toUpperCase()}`);
    console.log("Headers:", config.headers);

    // Log request body nếu có
    if (config.data) {
      console.log(
        "Request Body:",
        typeof config.data === "string" ? JSON.parse(config.data) : config.data
      );
    }

    return config;
  },
  (error) => {
    console.log("❌ Request Error:", error);
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => {
    // Log response data
    console.log("✅ API Response:");
    console.log(`URL: ${response.config.url}`);
    console.log(`Status: ${response.status}`);
    console.log("Response Data:", response.data);

    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    console.log(
      `❌ Response Error: ${originalRequest.method.toUpperCase()} ${
        originalRequest.url
      }`
    );
    console.log("Status:", error.response?.status);
    console.log("Data:", error.response?.data);
    console.log("Headers:", error.response?.headers);

    if (error.response) {
      console.log(
        "Message:",
        error.response.data?.message || "No error message"
      );
    } else if (error.request) {
      console.log("No response received:", error.request);
    } else {
      console.log("Error:", error.message);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      console.log("🔄 Attempting to refresh token...");

      try {
        const refreshToken = await AsyncStorage.getItem("refreshToken");

        if (refreshToken) {
          const response = await axios.post(`${API_URL}/auth/refresh-token`, {
            refreshToken,
          });

          const { token } = response.data;
          console.log("🔑 New token received");

          await AsyncStorage.setItem("token", token);

          originalRequest.headers.Authorization = `Bearer ${token}`;

          console.log("🔄 Retrying original request");
          return axiosInstance(originalRequest);
        } else {
          console.log("❌ No refresh token available");
        }
      } catch (refreshError) {
        console.log("❌ Token refresh failed:", refreshError);
        await AsyncStorage.multiRemove(["token", "refreshToken"]);
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
