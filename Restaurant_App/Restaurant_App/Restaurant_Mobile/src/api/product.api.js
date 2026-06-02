import axiosInstance from "../config/axios";

export const productApi = {
  getProducts: () => axiosInstance.get("/showproduct"),
  getProductById: (id) =>
    axiosInstance.post("/showproductid", { productId: id }),
  createProduct: (data) => axiosInstance.post("/products", data),
  updateProduct: (id, data) => axiosInstance.put(`/products/${id}`, data),
  deleteProduct: (id) => axiosInstance.delete(`/products/${id}`),
  getProductCategories: () => axiosInstance.get("/showcategori"),
  getProductTypes: () => axiosInstance.get("/showtype"),
  getProductsByCategory: (categoryId) =>
    axiosInstance.post("/showproductcate", { categoryId }),
  getComments: (productId) =>
    axiosInstance.get(`/showcomment?IdProduct=${productId}`),
};
