import axiosInstance from "../config/axios";

export const billApi = {
  getBills: () => axiosInstance.get("/bills"),
  getBillById: (id) => axiosInstance.get(`/bills/${id}`),
  updateBill: (id, data) => axiosInstance.put(`/bills/${id}`, data),
  deleteBill: (id) => axiosInstance.delete(`/bills/${id}`),
  getBillStatus: (id) => axiosInstance.get(`/bills/${id}/status`),
  updateBillStatus: (id, status) =>
    axiosInstance.put(`/bills/${id}/status`, { status }),
  getBillByTable: (tableId) => axiosInstance.get(`/bills/table/${tableId}`),
  createBill: (data) => axiosInstance.post("/createbill", data),
};

export const createBill = (data) => {
  return axiosInstance.post("/createbill", data);
};

export const getBill = (token) => {
  return axiosInstance.get(`/showbill?token=${token}`);
};

export const getBillDetail = (Bill) => {
  return axiosInstance.get(
    `/getbill?token=${Bill.token}&idbill=${Bill.IdBill}`
  );
};

export const getComment = (User) => {
  return axiosInstance.get(
    `/showcommentuser?token=${User.token}&IdBill=${User.IdBill}`
  );
};

export const commentAction = (Comment) => {
  return axiosInstance.post(`/createcomment`, Comment);
};
