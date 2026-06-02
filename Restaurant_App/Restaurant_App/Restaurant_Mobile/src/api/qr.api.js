import axiosInstance from "../config/axios";

export const getProductOrder = async (orderToken) => {
  const res = await axiosInstance.get(`/getproductorder?token=${orderToken}`);
  return res.data;
};

export const getCateOrder = async (orderToken) => {
  const res = await axiosInstance.get(`/getcateorder?token=${orderToken}`);
  return res.data;
};

export const getBillOrder = async (orderToken) => {
  const res = await axiosInstance.get(`/getbillorder?token=${orderToken}`);
  return res.data;
};

export const getProductBillOrder = async (orderToken) => {
  const res = await axiosInstance.get(
    `/getproductbillorder?token=${orderToken}`
  );
  return res.data;
};

export const createBillOrder = async (orderData) => {
  const res = await axiosInstance.post(`/createbillorder`, orderData);
  return res.data;
};

export const getShowTypeOrder = async () => {
  const res = await axiosInstance.get(`/showtypeorder`);
  return res.data;
};
