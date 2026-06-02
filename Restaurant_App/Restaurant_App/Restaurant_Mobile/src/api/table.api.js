import axiosInstance from "../config/axios";

export const tableApi = {
  getTables: () => axiosInstance.get("/tables"),
  getTableById: (id) => axiosInstance.get(`/tables/${id}`),
  updateTable: (id, data) => axiosInstance.put(`/tables/${id}`, data),
  getTableStatus: (id) => axiosInstance.get(`/tables/${id}/status`),
  updateTableStatus: (id, status) =>
    axiosInstance.put(`/tables/${id}/status`, { status }),
  getTableOrders: (id) => axiosInstance.get(`/tables/${id}/orders`),
};
