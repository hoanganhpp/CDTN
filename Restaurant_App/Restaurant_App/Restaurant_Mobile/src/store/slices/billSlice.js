import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getBill } from "../../api/bill.api";

// Async thunks
export const fetchBills = createAsyncThunk(
  "bills/fetchBills",
  async (token, { rejectWithValue }) => {
    try {
      console.log("Fetching bills with token:", token);
      const response = await getBill(token);
      console.log("Bills response:", response.data);
      return response.data;
    } catch (error) {
      console.error("Error fetching bills:", error);
      return rejectWithValue(
        error.response?.data?.message || "Không thể lấy danh sách hóa đơn"
      );
    }
  }
);

export const fetchBillById = createAsyncThunk(
  "bills/fetchBillById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await billApi.getBillById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const createBill = createAsyncThunk(
  "bills/createBill",
  async (billData, { rejectWithValue }) => {
    try {
      const response = await billApi.createBill(billData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateBill = createAsyncThunk(
  "bills/updateBill",
  async ({ id, billData }, { rejectWithValue }) => {
    try {
      const response = await billApi.updateBill(id, billData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const deleteBill = createAsyncThunk(
  "bills/deleteBill",
  async (id, { rejectWithValue }) => {
    try {
      await billApi.deleteBill(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateBillStatus = createAsyncThunk(
  "bills/updateBillStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await billApi.updateBillStatus(id, status);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchBillByTable = createAsyncThunk(
  "bills/fetchBillByTable",
  async (tableId, { rejectWithValue }) => {
    try {
      const response = await billApi.getBillByTable(tableId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const initialState = {
  bills: [],
  currentBill: null,
  loading: false,
  error: null,
};

const billSlice = createSlice({
  name: "bills",
  initialState,
  reducers: {
    setCurrentBill: (state, action) => {
      state.currentBill = action.payload;
    },
    clearBillError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Bills
      .addCase(fetchBills.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBills.fulfilled, (state, action) => {
        state.loading = false;
        state.bills = action.payload;
      })
      .addCase(fetchBills.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Bill by ID
      .addCase(fetchBillById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBillById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentBill = action.payload;
      })
      .addCase(fetchBillById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Bill
      .addCase(createBill.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createBill.fulfilled, (state, action) => {
        state.loading = false;
        state.bills.push(action.payload);
      })
      .addCase(createBill.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Bill
      .addCase(updateBill.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateBill.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.bills.findIndex(
          (bill) => bill.id === action.payload.id
        );
        if (index !== -1) {
          state.bills[index] = action.payload;
        }
        if (state.currentBill?.id === action.payload.id) {
          state.currentBill = action.payload;
        }
      })
      .addCase(updateBill.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete Bill
      .addCase(deleteBill.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteBill.fulfilled, (state, action) => {
        state.loading = false;
        state.bills = state.bills.filter((bill) => bill.id !== action.payload);
        if (state.currentBill?.id === action.payload) {
          state.currentBill = null;
        }
      })
      .addCase(deleteBill.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Bill Status
      .addCase(updateBillStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateBillStatus.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.bills.findIndex(
          (bill) => bill.id === action.payload.id
        );
        if (index !== -1) {
          state.bills[index] = action.payload;
        }
        if (state.currentBill?.id === action.payload.id) {
          state.currentBill = action.payload;
        }
      })
      .addCase(updateBillStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Bill by Table
      .addCase(fetchBillByTable.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBillByTable.fulfilled, (state, action) => {
        state.loading = false;
        state.currentBill = action.payload;
      })
      .addCase(fetchBillByTable.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setCurrentBill, clearBillError } = billSlice.actions;
export default billSlice.reducer;
