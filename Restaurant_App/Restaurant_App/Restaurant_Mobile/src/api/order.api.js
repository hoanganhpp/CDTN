import axiosInstance from "../config/axios";

export const orderApi = {
  getOrders: () => axiosInstance.get("/orders"),
  getOrderById: (id) => axiosInstance.get(`/orders/${id}`),
  createOrder: (data) => axiosInstance.post("/orders", data),
  updateOrder: (id, data) => axiosInstance.put(`/orders/${id}`, data),
  deleteOrder: (id) => axiosInstance.delete(`/orders/${id}`),
  getOrderStatus: (id) => axiosInstance.get(`/orders/${id}/status`),
  updateOrderStatus: (id, status) =>
    axiosInstance.put(`/orders/${id}/status`, { status }),
};

export const getOrderHistory = () => {
  return axiosInstance.get("/api/v12/orders/history");
};
