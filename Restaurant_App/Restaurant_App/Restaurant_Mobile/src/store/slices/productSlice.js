import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { productApi } from "../../api/product.api";
import { showToast } from "../../config/toast";

export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",
  async (_, { rejectWithValue }) => {
    try {
      const response = await productApi.getProducts();
      return response.data.data || [];
    } catch (error) {
      console.error("Fetch products error:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.message || "Không thể tải sản phẩm"
      );
    }
  }
);

export const fetchProductCategories = createAsyncThunk(
  "products/fetchCategories",
  async (_, { rejectWithValue }) => {
    try {
      const response = await productApi.getProductCategories();
      return response.data.data || [];
    } catch (error) {
      console.error("Fetch product categories error:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.message || "Không thể tải danh mục sản phẩm"
      );
    }
  }
);

export const fetchProductTypes = createAsyncThunk(
  "products/fetchTypes",
  async (_, { rejectWithValue }) => {
    try {
      const response = await productApi.getProductTypes();
      return response.data.data || [];
    } catch (error) {
      console.error("Fetch product types error:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.message || "Không thể tải loại sản phẩm"
      );
    }
  }
);

export const fetchProductsByCategory = createAsyncThunk(
  "products/fetchByCategory",
  async (categoryId, { rejectWithValue }) => {
    try {
      const response = await productApi.getProductsByCategory(categoryId);
      return response.data.data || [];
    } catch (error) {
      console.error("Fetch products by category error:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.message || "Không thể tải sản phẩm theo danh mục"
      );
    }
  }
);

export const fetchProductDetails = createAsyncThunk(
  "products/fetchDetails",
  async (productId, { rejectWithValue }) => {
    try {
      const response = await productApi.getProductById(productId);
      return response.data.data || null;
    } catch (error) {
      console.error("Fetch product details error:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.message || "Không thể tải chi tiết sản phẩm"
      );
    }
  }
);

export const fetchProductComments = createAsyncThunk(
  "products/fetchComments",
  async ({ productId }, { rejectWithValue }) => {
    try {
      const response = await productApi.getComments(productId);
      console.log("🔵 Product comments response:", response.data);
      return response.data.data || [];
    } catch (error) {
      console.error("🔴 Fetch product comments error:", {
        error: error.response?.data || error.message,
        productId,
        hasToken: !!token,
      });
      return rejectWithValue(
        error.response?.data?.message || "Không thể tải bình luận sản phẩm"
      );
    }
  }
);

const initialState = {
  products: [],
  categories: [],
  types: [],
  currentProduct: null,
  comments: [],
  loading: false,
  error: null,
};

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    setCurrentProduct: (state, action) => {
      state.currentProduct = action.payload;
    },
    clearCurrentProduct: (state) => {
      state.currentProduct = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Products
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        showToast("error", action.payload);
      })
      // Fetch Categories
      .addCase(fetchProductCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
      })
      .addCase(fetchProductCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        showToast("error", action.payload);
      })
      // Fetch Types
      .addCase(fetchProductTypes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductTypes.fulfilled, (state, action) => {
        state.loading = false;
        state.types = action.payload;
      })
      .addCase(fetchProductTypes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        showToast("error", action.payload);
      })
      // Fetch Products by Category
      .addCase(fetchProductsByCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductsByCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload;
      })
      .addCase(fetchProductsByCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        showToast("error", action.payload);
      })
      // Fetch Product Details
      .addCase(fetchProductDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.currentProduct = action.payload;
      })
      .addCase(fetchProductDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        showToast("error", action.payload);
      })

      //Fetch Product Comments
      .addCase(fetchProductComments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductComments.fulfilled, (state, action) => {
        state.loading = false;
        state.comments = action.payload;
      })
      .addCase(fetchProductComments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        showToast("error", action.payload);
      });
  },
});

export const { setCurrentProduct, clearCurrentProduct, clearError } =
  productSlice.actions;
export default productSlice.reducer;
