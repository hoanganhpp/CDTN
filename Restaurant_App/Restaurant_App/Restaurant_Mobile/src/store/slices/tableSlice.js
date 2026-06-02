import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { tableApi } from "../../api";

// Async thunks
export const fetchTables = createAsyncThunk(
  "tables/fetchTables",
  async (_, { rejectWithValue }) => {
    try {
      const response = await tableApi.getTables();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchTableById = createAsyncThunk(
  "tables/fetchTableById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await tableApi.getTableById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateTable = createAsyncThunk(
  "tables/updateTable",
  async ({ id, tableData }, { rejectWithValue }) => {
    try {
      const response = await tableApi.updateTable(id, tableData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateTableStatus = createAsyncThunk(
  "tables/updateTableStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await tableApi.updateTableStatus(id, status);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchTableOrders = createAsyncThunk(
  "tables/fetchTableOrders",
  async (id, { rejectWithValue }) => {
    try {
      const response = await tableApi.getTableOrders(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const initialState = {
  tables: [],
  currentTable: null,
  tableOrders: [],
  loading: false,
  error: null,
};

const tableSlice = createSlice({
  name: "tables",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentTable: (state) => {
      state.currentTable = null;
    },
    clearTableOrders: (state) => {
      state.tableOrders = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Tables
      .addCase(fetchTables.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTables.fulfilled, (state, action) => {
        state.loading = false;
        state.tables = action.payload;
      })
      .addCase(fetchTables.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Table by ID
      .addCase(fetchTableById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTableById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentTable = action.payload;
      })
      .addCase(fetchTableById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Table
      .addCase(updateTable.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateTable.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.tables.findIndex(
          (table) => table.id === action.payload.id
        );
        if (index !== -1) {
          state.tables[index] = action.payload;
        }
        if (state.currentTable?.id === action.payload.id) {
          state.currentTable = action.payload;
        }
      })
      .addCase(updateTable.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Table Status
      .addCase(updateTableStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateTableStatus.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.tables.findIndex(
          (table) => table.id === action.payload.id
        );
        if (index !== -1) {
          state.tables[index] = action.payload;
        }
        if (state.currentTable?.id === action.payload.id) {
          state.currentTable = action.payload;
        }
      })
      .addCase(updateTableStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Table Orders
      .addCase(fetchTableOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTableOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.tableOrders = action.payload;
      })
      .addCase(fetchTableOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearCurrentTable, clearTableOrders } =
  tableSlice.actions;
export default tableSlice.reducer;
