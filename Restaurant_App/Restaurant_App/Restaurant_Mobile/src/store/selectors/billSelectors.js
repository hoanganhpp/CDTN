// Bill Selectors
export const selectBills = (state) => state.bill.bills;
export const selectCurrentBill = (state) => state.bill.currentBill;
export const selectBillLoading = (state) => state.bill.loading;
export const selectBillError = (state) => state.bill.error;

// Derived Selectors
export const selectBillById = (state, billId) =>
  state.bill.bills.find((bill) => bill.id === billId);

export const selectBillsByStatus = (state, status) =>
  state.bill.bills.filter((bill) => bill.status === status);

export const selectBillsByTable = (state, tableId) =>
  state.bill.bills.filter((bill) => bill.tableId === tableId);

export const selectBillsByDate = (state, date) =>
  state.bill.bills.filter((bill) => {
    const billDate = new Date(bill.createdAt).toDateString();
    return billDate === new Date(date).toDateString();
  });

export const selectTotalBillsAmount = (state) =>
  state.bill.bills.reduce((total, bill) => total + bill.totalAmount, 0);
