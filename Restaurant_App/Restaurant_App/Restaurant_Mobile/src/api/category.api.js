import axiosInstance from "../config/axios";

export const categoryApi = {
  getCategories: () => axiosInstance.get("/showcategori"),

  filterByCategory: (categoryId) =>
    axiosInstance.get(`/filtercategori?Id=${categoryId}`),

  getBestSellerCategories: () => axiosInstance.get("/showbestellerCategoris"),
};

export default categoryApi;
