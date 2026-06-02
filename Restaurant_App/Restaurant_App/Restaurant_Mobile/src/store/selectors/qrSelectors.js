export const selectProductOrder = (state) => state.qr.productOrder;
export const selectCateOrder = (state) => state.qr.cateOrder;
export const selectBillOrder = (state) => state.qr.billOrder;
export const selectLoadingProductOrder = (state) => state.qr.loadingProduct;
export const selectLoadingCateOrder = (state) => state.qr.loadingCate;
export const selectLoadingBillOrder = (state) => state.qr.loadingBill;
export const selectErrorProductOrder = (state) => state.qr.errorProduct;
export const selectErrorCateOrder = (state) => state.qr.errorCate;
export const selectErrorBillOrder = (state) => state.qr.errorBill;
export const selectOrderSubmitted = (state) => state.qr.orderSubmitted;

// Thêm các selector cho thông tin token
export const selectTableId = (state) => state.qr.tableId;
export const selectTypeId = (state) => state.qr.typeId;
export const selectDecodedToken = (state) => state.qr.decodedToken;
export const selectToken = (state) => state.qr.token;

// Selector cho giỏ hàng
export const selectCart = (state) => state.qr.cart;
export const selectCartCount = (state) => state.qr.cartCount;
export const selectCartTotal = (state) => state.qr.cartTotal;
export const selectProductInCart = (productId) => (state) =>
  state.qr.cart.find((item) => item.Id === productId);
export const selectProductQuantity = (productId) => (state) => {
  const item = state.qr.cart.find((item) => item.Id === productId);
  return item ? item.quantity : 0;
};

export const selectShowTypeOrder = (state) => state.qr.showTypeOrder;
export const selectProductInBill = (state) => state.qr.productInBill;

// Product selectors
export const selectProductBillOrder = (state) => state.qr.productBillOrder;

// Loading selectors
export const selectLoadingProduct = (state) => state.qr.loadingProduct;
export const selectLoadingCate = (state) => state.qr.loadingCate;
export const selectLoadingBill = (state) => state.qr.loadingBill;
export const selectLoadingProductBillTable = (state) =>
  state.qr.loadingProductBillTable;
export const selectLoadingCreateBill = (state) => state.qr.loadingCreateBill;
export const selectLoadingShowTypeOrder = (state) =>
  state.qr.loadingShowTypeOrder;

// Error selectors
export const selectErrorProduct = (state) => state.qr.errorProduct;
export const selectErrorCate = (state) => state.qr.errorCate;
export const selectErrorBill = (state) => state.qr.errorBill;
export const selectErrorProductBillTable = (state) =>
  state.qr.errorProductBillTable;
export const selectErrorCreateBill = (state) => state.qr.errorCreateBill;
export const selectErrorShowTypeOrder = (state) => state.qr.errorShowTypeOrder;
