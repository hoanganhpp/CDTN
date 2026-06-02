// Table Selectors
export const selectTables = (state) => state.tables.tables;
export const selectCurrentTable = (state) => state.tables.currentTable;
export const selectTableOrders = (state) => state.tables.tableOrders;
export const selectTableLoading = (state) => state.tables.loading;
export const selectTableError = (state) => state.tables.error;

// Derived Selectors
export const selectTableById = (state, tableId) =>
  state.tables.tables.find((table) => table.id === tableId);

export const selectTablesByStatus = (state, status) =>
  state.tables.tables.filter((table) => table.status === status);

export const selectAvailableTables = (state) =>
  state.tables.tables.filter((table) => table.status === "available");

export const selectOccupiedTables = (state) =>
  state.tables.tables.filter((table) => table.status === "occupied");
