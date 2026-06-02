import axiosInstance from "../config/axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Function to get token for query parameters
const getTokenParam = async () => {
  try {
    const token = await AsyncStorage.getItem("token");
    return token ? `?token=${token}` : "";
  } catch (error) {
    console.error("Error getting token:", error);
    return "";
  }
};

const getToken = async () => {
  const token = await AsyncStorage.getItem("token");
  return token;
};

export const cartApi = {
  // Get all cart items for the authenticated user
  getCartItems: async () => {
    const tokenParam = await getTokenParam();
    return axiosInstance.get(`/showcard${tokenParam}`);
  },

  // Add a product to the cart
  addToCart: async (productId) => {
    try {
      const token = await getToken();
      return axiosInstance.post(`/addcard`, {
        IdProduct: productId,
        token: token,
      });
    } catch (error) {
      console.error("Error in addToCart:", error);
      throw error;
    }
  },

  // Remove a product from the cart
  removeFromCart: async (productId) => {
    const tokenParam = await getTokenParam();
    return axiosInstance.delete(`/deletecard${tokenParam}`, {
      params: { IdProduct: productId },
    });
  },

  // Get cart items count
  getCartCount: async () => {
    const tokenParam = await getTokenParam();
    return axiosInstance.get(`/showlengthcard${tokenParam}`);
  },
};
