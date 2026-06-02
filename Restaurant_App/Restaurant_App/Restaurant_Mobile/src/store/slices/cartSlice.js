import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { cartApi } from "../../api/cart.api";
import { showToast } from "../../config/toast";

// Fetch cart items from the server
export const fetchCartItems = createAsyncThunk(
  "cart/fetchItems",
  async (_, { rejectWithValue }) => {
    try {
      const response = await cartApi.getCartItems();
      return response.data.data || [];
    } catch (error) {
      console.error("Fetch cart items error:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.massege || "Không thể tải giỏ hàng"
      );
    }
  }
);

// Fetch cart count from the server
export const fetchCartCount = createAsyncThunk(
  "cart/fetchCount",
  async (_, { rejectWithValue }) => {
    try {
      const response = await cartApi.getCartCount();

      return response.data.data || 0;
    } catch (error) {
      console.error("Fetch cart count error:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.massege || "Không thể tải số lượng giỏ hàng"
      );
    }
  }
);

// Add item to cart
export const addToCart = createAsyncThunk(
  "cart/addItem",
  async (productId, { rejectWithValue, dispatch }) => {
    try {
      const response = await cartApi.addToCart(productId);

      // Refresh cart data after adding item
      dispatch(fetchCartItems());
      dispatch(fetchCartCount());

      return response.data;
    } catch (error) {
      console.error("Add to cart error:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.massege || "Không thể thêm vào giỏ hàng"
      );
    }
  }
);

// Remove item from cart
export const removeFromCart = createAsyncThunk(
  "cart/removeItem",
  async (productId, { rejectWithValue, dispatch }) => {
    try {
      const response = await cartApi.removeFromCart(productId);

      // Refresh cart data after removing item
      dispatch(fetchCartItems());
      dispatch(fetchCartCount());

      return response.data;
    } catch (error) {
      console.error("Remove from cart error:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.massege || "Không thể xóa sản phẩm khỏi giỏ hàng"
      );
    }
  }
);

const initialState = {
  cartItems: [],
  cartCount: 0,
  loading: false,
  addLoading: false,
  removeLoading: false,
  error: null,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    clearCartError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch cart items
      .addCase(fetchCartItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCartItems.fulfilled, (state, action) => {
        state.loading = false;
        state.cartItems = action.payload;
      })
      .addCase(fetchCartItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        showToast("error", action.payload);
      })

      // Fetch cart count
      .addCase(fetchCartCount.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCartCount.fulfilled, (state, action) => {
        state.loading = false;
        state.cartCount = action.payload;
      })
      .addCase(fetchCartCount.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        showToast("error", action.payload);
      })

      // Add to cart
      .addCase(addToCart.pending, (state) => {
        state.addLoading = true;
        state.error = null;
      })
      .addCase(addToCart.fulfilled, (state) => {
        state.addLoading = false;
        showToast("success", "Đã thêm vào giỏ hàng");
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.addLoading = false;
        state.error = action.payload;
        showToast("error", action.payload);
      })

      // Remove from cart
      .addCase(removeFromCart.pending, (state) => {
        state.removeLoading = true;
        state.error = null;
      })
      .addCase(removeFromCart.fulfilled, (state) => {
        state.removeLoading = false;
        showToast("success", "Đã xóa sản phẩm khỏi giỏ hàng");
      })
      .addCase(removeFromCart.rejected, (state, action) => {
        state.removeLoading = false;
        state.error = action.payload;
        showToast("error", action.payload);
      });
  },
});

export const { clearCartError } = cartSlice.actions;
export default cartSlice.reducer;
