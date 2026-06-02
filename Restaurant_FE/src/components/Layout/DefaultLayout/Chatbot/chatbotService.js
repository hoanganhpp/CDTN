import axios from 'axios';
import { Cookies } from 'react-cookie';

const API_URL = 'http://localhost:8080/api/v12';
const cookies = new Cookies();

const getTokenFromCookie = (cookieName = 'AccessToken') => cookies.get(cookieName) ?? null;

const isTokenExpired = token => {
      if (!token) return true;
      try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            return payload.exp < Math.floor(Date.now() / 1000);
      } catch {
            return true;
      }
};

const refreshToken = async () => {
      try {
            const refreshToken = getTokenFromCookie('RefreshToken');
            if (!refreshToken) return null;

            const { data } = await axios.post(`${API_URL}/auth/refresh-token`, { refreshToken });

            if (data.accessToken && data.refreshToken) {
                  cookies.set('AccessToken', data.accessToken, { path: '/', maxAge: 3600, sameSite: 'lax' });
                  cookies.set('RefreshToken', data.refreshToken, { path: '/', maxAge: 604800, sameSite: 'lax' });
                  return data.accessToken;
            }
            return null;
      } catch (error) {
            console.error('Error refreshing token:', error);
            return null;
      }
};

const getAuthHeaders = async () => {
      let token = getTokenFromCookie();
      if (token && isTokenExpired(token)) {
            token = await refreshToken();
      }
      return {
            headers: {
                  Authorization: token ? `Bearer ${token}` : '',
                  'Content-Type': 'application/json',
            },
      };
};

const api = axios.create({ baseURL: API_URL });

api.interceptors.response.use(
      res => res,
      async error => {
            const originalRequest = error.config;
            if (error.response?.status === 401 && !originalRequest._retry) {
                  originalRequest._retry = true;
                  const newToken = await refreshToken();
                  if (newToken) {
                        originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
                        return api(originalRequest);
                  }
            }
            return Promise.reject(error);
      }
);

const createErrorResponse = (msg = "Đã xảy ra lỗi. Vui lòng thử lại sau.") => ({
      message: "Lỗi",
      data: { response: msg },
});

const normalizeApiResponse = data => {
      if (data?.message && data?.data?.response) return data;
      if (typeof data === 'string') return { message: "Thành công", data: { response: data } };
      if (data.message === "Thành công" && !data.data) return { message: "Thành công", data: { response: "Xin lỗi, tôi không thể xử lý yêu cầu của bạn lúc này." } };
      if (data.response) return { message: "Thành công", data: { response: data.response } };
      if (data.reply) return { message: "Thành công", data: { response: data.reply } };
      return { message: "Thành công", data: { response: data.message !== "Thành công" ? data.message : "Xin lỗi, tôi không thể xử lý yêu cầu của bạn lúc này." } };
};

const normalizeChatHistory = data => {
      if (data?.message === "Thành công" && Array.isArray(data.data)) return { data: data.data };
      if (Array.isArray(data)) return { data };
      if (Array.isArray(data?.messages)) return { data: data.messages };
      console.warn("Unexpected chat history format:", data);
      return { data: [] };
};

export const chatbotService = {
      isAuthenticated: () => {
            const token = getTokenFromCookie();
            return !!token && !isTokenExpired(token);
      },

      checkStatus: async () => {
            try {
                  const res = await api.get('/chatbot/ping');
                  return res.data;
            } catch (error) {
                  console.error('Error checking chatbot status:', error);
                  throw error;
            }
      },

      sendMessage: async message => {
            try {
                  const headers = await getAuthHeaders();
                  const response = await api.post('/chatbot/message', { message }, headers);
                  if (!response?.data) return createErrorResponse("Không nhận được phản hồi từ server");
                  return normalizeApiResponse(response.data);
            } catch (error) {
                  console.error('Error sending message:', error);
                  return createErrorResponse("Đã xảy ra lỗi khi gửi tin nhắn");
            }
      },

      getChatHistory: async () => {
            try {
                  const headers = await getAuthHeaders();
                  const response = await api.get('/chatbot/history', headers);
                  if (!response?.data) {
                        console.error('Empty chat history response');
                        return { data: [] };
                  }
                  return normalizeChatHistory(response.data);
            } catch (error) {
                  console.error('Error fetching chat history:', error);
                  throw error;
            }
      },

      clearChatHistory: async () => {
            try {
                  const headers = await getAuthHeaders();
                  const response = await api.delete('/chatbot/history', headers);
                  return response.data;
            } catch (error) {
                  console.error('Error clearing chat history:', error);
                  throw error;
            }
      },

      getTokenFromCookie,
      isTokenExpired,
      refreshToken,
};
