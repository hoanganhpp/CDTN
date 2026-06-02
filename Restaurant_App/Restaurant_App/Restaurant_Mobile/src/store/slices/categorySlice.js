import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { categoryApi } from "../../api/category.api";
import { showToast } from "../../config/toast";

// Async thunks
export const fetchCategories = createAsyncThunk(
  "category/fetchCategories",
  async (_, { rejectWithValue }) => {
    try {
      const response = await categoryApi.getCategories();
      return response.data.data || [];
    } catch (error) {
      console.error("Fetch categories error:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.message || "Không thể tải danh mục"
      );
    }
  }
);

export const fetchProductsByCategory = createAsyncThunk(
  "category/fetchProductsByCategory",
  async (categoryId, { rejectWithValue }) => {
    try {
      const response = await categoryApi.filterByCategory(categoryId);
      console.log("Products by category API response:", response.data);
      // API trả về { message: "thanh cong", data: [...] }
      return {
        categoryId,
        products: response.data.data || [],
      };
    } catch (error) {
      console.error("Fetch products by category error:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.message || "Không thể tải sản phẩm theo danh mục"
      );
    }
  }
);

export const fetchBestSellerCategories = createAsyncThunk(
  "category/fetchBestSellerCategories",
  async (_, { rejectWithValue }) => {
    try {
      const response = await categoryApi.getBestSellerCategories();
      console.log("Best seller categories API response:", response.data);
      // API trả về { message: "thanh cong", data: [...] }
      return response.data.data || [];
    } catch (error) {
      console.error(
        "Fetch best seller categories error:",
        error.response?.data
      );
      return rejectWithValue(
        error.response?.data?.message || "Không thể tải danh mục bán chạy"
      );
    }
  }
);

// Initial state
const initialState = {
  categories: [],
  bestSellerCategories: [],
  productsByCategory: {},
  loading: false,
  error: null,
  selectedCategoryId: null,
};

// Slice
const categorySlice = createSlice({
  name: "category",
  initialState,
  reducers: {
    setSelectedCategory: (state, action) => {
      state.selectedCategoryId = action.payload;
    },
    clearCategoryError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch categories
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
        state.loading = false;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        showToast("error", action.payload);
      })

      // Fetch products by category
      .addCase(fetchProductsByCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductsByCategory.fulfilled, (state, action) => {
        const { categoryId, products } = action.payload;
        state.productsByCategory[categoryId] = products;
        state.loading = false;
      })
      .addCase(fetchProductsByCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        showToast("error", action.payload);
      })

      // Fetch best seller categories
      .addCase(fetchBestSellerCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBestSellerCategories.fulfilled, (state, action) => {
        state.bestSellerCategories = action.payload;
        state.loading = false;
      })
      .addCase(fetchBestSellerCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        showToast("error", action.payload);
      });
  },
});

// Actions
export const { setSelectedCategory, clearCategoryError } =
  categorySlice.actions;

// Reducer
export default categorySlice.reducer;
