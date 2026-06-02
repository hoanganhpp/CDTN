// Order Selectors
export const selectOrders = (state) => state.orders.orders;
export const selectCurrentOrder = (state) => state.orders.currentOrder;
export const selectOrderLoading = (state) => state.orders.loading;
export const selectOrderError = (state) => state.orders.error;

// Derived Selectors
export const selectOrderById = (state, orderId) =>
  state.orders.orders.find((order) => order.id === orderId);

export const selectOrdersByStatus = (state, status) =>
  state.orders.orders.filter((order) => order.status === status);

export const selectOrdersByTable = (state, tableId) =>
  state.orders.orders.filter((order) => order.tableId === tableId);
