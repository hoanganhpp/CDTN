import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getProductOrder,
  getCateOrder,
  getBillOrder,
  getProductBillOrder,
  createBillOrder,
  getShowTypeOrder,
} from "../../api/qr.api";

export const fetchProductOrder = createAsyncThunk(
  "qr/fetchProductOrder",
  async (token, { rejectWithValue }) => {
    try {
      return await getProductOrder(token);
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

export const fetchCateOrder = createAsyncThunk(
  "qr/fetchCateOrder",
  async (token, { rejectWithValue }) => {
    try {
      return await getCateOrder(token);
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

export const fetchBillOrder = createAsyncThunk(
  "qr/fetchBillOrder",
  async (token, { rejectWithValue }) => {
    try {
      const res = await getBillOrder(token);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

export const fetchProductBillOrder = createAsyncThunk(
  "qr/fetchProductBillOrder",
  async (token, { rejectWithValue }) => {
    try {
      const res = await getProductBillOrder(token);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

export const submitBillOrder = createAsyncThunk(
  "qr/submitBillOrder",
  async (orderData, { rejectWithValue }) => {
    try {
      return await createBillOrder(orderData);
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

export const fetchShowTypeOrder = createAsyncThunk(
  "qr/fetchShowTypeOrder",
  async (_, { rejectWithValue }) => {
    try {
      return await getShowTypeOrder();
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

const qrSlice = createSlice({
  name: "qr",
  initialState: {
    productOrder: null,
    cateOrder: null,
    billOrder: null,
    productBillOrderTable: null,
    showTypeOrder: null,
    productInBill: [],
    loadingProduct: false,
    loadingCate: false,
    loadingBill: false,
    loadingProductBillTable: false,
    loadingCreateBill: false,
    loadingShowTypeOrder: false,
    errorProduct: null,
    errorCate: null,
    errorBill: null,
    errorProductBillTable: null,
    errorCreateBill: null,
    errorShowTypeOrder: null,
    tableId: null,
    typeId: null,
    decodedToken: null,
    token: null,
    cart: [],
    cartTotal: 0,
    cartCount: 0,
    orderSubmitted: false,
  },
  reducers: {
    setTokenInfo: (state, action) => {
      const tokenInfo = action.payload;
      if (tokenInfo) {
        state.tableId = tokenInfo.IdTable;
        state.typeId = tokenInfo.IdType;
        state.decodedToken = tokenInfo;
      }
    },
    setToken: (state, action) => {
      state.token = action.payload;
    },
    clearTokenInfo: (state) => {
      state.tableId = null;
      state.typeId = null;
      state.decodedToken = null;
      state.token = null;
    },
    addToCart: (state, action) => {
      const product = action.payload;
      const existingItem = state.cart.find((item) => item.Id === product.Id);

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.cart.push({
          ...product,
          quantity: 1,
        });
      }

      state.cartCount = state.cart.reduce(
        (sum, item) => sum + item.quantity,
        0
      );
      state.cartTotal = state.cart.reduce(
        (sum, item) => sum + (item.Price || 0) * item.quantity,
        0
      );
    },
    decreaseQuantity: (state, action) => {
      const productId = action.payload;
      const existingItem = state.cart.find((item) => item.Id === productId);

      if (existingItem) {
        if (existingItem.quantity > 1) {
          existingItem.quantity -= 1;
        } else {
          state.cart = state.cart.filter((item) => item.Id !== productId);
        }

        state.cartCount = state.cart.reduce(
          (sum, item) => sum + item.quantity,
          0
        );
        state.cartTotal = state.cart.reduce(
          (sum, item) => sum + (item.Price || 0) * item.quantity,
          0
        );
      }
    },
    removeFromCart: (state, action) => {
      const productId = action.payload;

      state.cart = state.cart.filter((item) => item.Id !== productId);

      state.cartCount = state.cart.reduce(
        (sum, item) => sum + item.quantity,
        0
      );
      state.cartTotal = state.cart.reduce(
        (sum, item) => sum + (item.Price || 0) * item.quantity,
        0
      );
    },
    updateQuantity: (state, action) => {
      const { productId, quantity } = action.payload;

      if (quantity > 0) {
        const existingItem = state.cart.find((item) => item.Id === productId);

        if (existingItem) {
          existingItem.quantity = quantity;

          state.cartCount = state.cart.reduce(
            (sum, item) => sum + item.quantity,
            0
          );
          state.cartTotal = state.cart.reduce(
            (sum, item) => sum + (item.Price || 0) * item.quantity,
            0
          );
        }
      }
    },
    clearCart: (state) => {
      state.cart = [];
      state.cartTotal = 0;
      state.cartCount = 0;
    },
    resetOrderSubmitted: (state) => {
      state.orderSubmitted = false;
    },
    setProductInBill: (state, action) => {
      state.productInBill = action.payload;
    },
    clearProductInBill: (state) => {
      state.productInBill = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Product Order
      .addCase(fetchProductOrder.pending, (state) => {
        state.loadingProduct = true;
        state.errorProduct = null;
      })
      .addCase(fetchProductOrder.fulfilled, (state, action) => {
        state.loadingProduct = false;
        state.productOrder = action.payload;
      })
      .addCase(fetchProductOrder.rejected, (state, action) => {
        state.loadingProduct = false;
        state.errorProduct = action.payload;
      })
      // Cate Order
      .addCase(fetchCateOrder.pending, (state) => {
        state.loadingCate = true;
        state.errorCate = null;
      })
      .addCase(fetchCateOrder.fulfilled, (state, action) => {
        state.loadingCate = false;
        state.cateOrder = action.payload;
      })
      .addCase(fetchCateOrder.rejected, (state, action) => {
        state.loadingCate = false;
        state.errorCate = action.payload;
      })
      // Bill Order
      .addCase(fetchBillOrder.pending, (state) => {
        state.loadingBill = true;
        state.errorBill = null;
      })
      .addCase(fetchBillOrder.fulfilled, (state, action) => {
        state.loadingBill = false;
        state.billOrder = action.payload;
      })
      .addCase(fetchBillOrder.rejected, (state, action) => {
        state.loadingBill = false;
        state.errorBill = action.payload;
      })
      // Product Bill Order by Table
      .addCase(fetchProductBillOrder.pending, (state) => {
        state.loadingProductBillTable = true;
        state.errorProductBillTable = null;
      })
      .addCase(fetchProductBillOrder.fulfilled, (state, action) => {
        state.loadingProductBillTable = false;
        state.productBillOrderTable = action.payload;
      })
      .addCase(fetchProductBillOrder.rejected, (state, action) => {
        state.loadingProductBillTable = false;
        state.errorProductBillTable = action.payload;
      })
      // Create Bill Order
      .addCase(submitBillOrder.pending, (state) => {
        state.loadingCreateBill = true;
        state.errorCreateBill = null;
      })
      .addCase(submitBillOrder.fulfilled, (state, action) => {
        state.loadingCreateBill = false;
        state.orderSubmitted = true;
        // Don't clear cart here to allow for showing order confirmation
      })
      .addCase(submitBillOrder.rejected, (state, action) => {
        state.loadingCreateBill = false;
        state.errorCreateBill = action.payload;
      })
      // Show Type Order
      .addCase(fetchShowTypeOrder.pending, (state) => {
        state.loadingShowTypeOrder = true;
        state.errorShowTypeOrder = null;
      })
      .addCase(fetchShowTypeOrder.fulfilled, (state, action) => {
        state.loadingShowTypeOrder = false;
        state.showTypeOrder = action.payload;
      })
      .addCase(fetchShowTypeOrder.rejected, (state, action) => {
        state.loadingShowTypeOrder = false;
        state.errorShowTypeOrder = action.payload;
      });
  },
});

export const {
  setTokenInfo,
  setToken,
  clearTokenInfo,
  addToCart,
  decreaseQuantity,
  removeFromCart,
  updateQuantity,
  clearCart,
  resetOrderSubmitted,
  setProductInBill,
  clearProductInBill,
} = qrSlice.actions;

export default qrSlice.reducer;
