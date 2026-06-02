import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as orderApi from "../../api/order.api";
import * as billApi from "../../api/bill.api";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Async thunks
export const fetchOrders = createAsyncThunk(
  "orders/fetchOrders",
  async (_, { rejectWithValue }) => {
    try {
      const response = await orderApi.getOrders();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchOrderById = createAsyncThunk(
  "orders/fetchOrderById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await orderApi.getOrderById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const createOrder = createAsyncThunk(
  "orders/createOrder",
  async (orderData, { rejectWithValue }) => {
    try {
      const response = await orderApi.createOrder(orderData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateOrder = createAsyncThunk(
  "orders/updateOrder",
  async ({ id, orderData }, { rejectWithValue }) => {
    try {
      const response = await orderApi.updateOrder(id, orderData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const deleteOrder = createAsyncThunk(
  "orders/deleteOrder",
  async (id, { rejectWithValue }) => {
    try {
      await orderApi.deleteOrder(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateOrderStatus = createAsyncThunk(
  "orders/updateOrderStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await orderApi.updateOrderStatus(id, status);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const createBill = createAsyncThunk(
  "order/createBill",
  async (orderData, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem("token");
      const data = { ...orderData, token };
      const response = await billApi.createBill(data);
      return response.data;
    } catch (error) {
      console.error("Failed to create online order:", error);
      return rejectWithValue(error.response?.data || "Failed to create order");
    }
  }
);

export const getBill = createAsyncThunk(
  "order/getBill",
  async (token, { rejectWithValue }) => {
    try {
      const response = await billApi.getBill(token);
      return [response.data.massege, response.data.data];
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const getBillDetail = createAsyncThunk(
  "order/getBillDetail",
  async (Bill, { rejectWithValue }) => {
    try {
      const response = await billApi.getBillDetail(Bill);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const getComment = createAsyncThunk(
  "order/getComment",
  async (User, { rejectWithValue }) => {
    try {
      const response = await billApi.getComment(User);
      return [response.data.massege, response.data.data];
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const commentAction = createAsyncThunk(
  "order/commentAction",
  async (Comment, { rejectWithValue }) => {
    try {
      const response = await billApi.commentAction(Comment);
      return [response.data.massege, Comment];
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const initialState = {
  orders: [],
  currentOrder: null,
  loading: false,
  error: null,
  orderHistory: [],
};

const orderSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentOrder: (state) => {
      state.currentOrder = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Orders
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Order by ID
      .addCase(fetchOrderById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload;
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Order
      .addCase(createOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.orders.push(action.payload);
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Order
      .addCase(updateOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateOrder.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.orders.findIndex(
          (order) => order.id === action.payload.id
        );
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
        if (state.currentOrder?.id === action.payload.id) {
          state.currentOrder = action.payload;
        }
      })
      .addCase(updateOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete Order
      .addCase(deleteOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = state.orders.filter(
          (order) => order.id !== action.payload
        );
        if (state.currentOrder?.id === action.payload) {
          state.currentOrder = null;
        }
      })
      .addCase(deleteOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Order Status
      .addCase(updateOrderStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.orders.findIndex(
          (order) => order.id === action.payload.id
        );
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
        if (state.currentOrder?.id === action.payload.id) {
          state.currentOrder = action.payload;
        }
      })
      .addCase(updateOrderStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Get Bill
      .addCase(getBill.fulfilled, (state, action) => {
        state.bill = action.payload;
      })
      .addCase(getBill.rejected, (state, action) => {
        console.error("Failed to fetch bill:", action.payload);
      })
      // Get Bill Detail
      .addCase(getBillDetail.fulfilled, (state, action) => {
        state.billDetail = action.payload;
      })
      .addCase(getBillDetail.rejected, (state, action) => {
        console.error("Failed to fetch bill detail:", action.payload);
      })
      // Get Comment
      .addCase(getComment.fulfilled, (state, action) => {
        state.comment = action.payload;
      })
      .addCase(getComment.rejected, (state, action) => {
        console.error("Failed to fetch comment:", action.payload);
      })
      // Comment Action
      .addCase(commentAction.fulfilled, (state, action) => {
        state.commentAction = action.payload;
      })
      .addCase(commentAction.rejected, (state, action) => {
        console.error("Failed to perform comment action:", action.payload);
      });
  },
});

export const { clearError, clearCurrentOrder } = orderSlice.actions;
export default orderSlice.reducer;
