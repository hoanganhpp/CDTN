// Select all cart items
export const selectCartItems = (state) => state.cart.cartItems;

// Select cart items count
export const selectCartCount = (state) => state.cart.cartCount;

// Select cart loading state
export const selectCartLoading = (state) => state.cart.loading;

// Select add to cart loading state
export const selectAddToCartLoading = (state) => state.cart.addLoading;

// Select remove from cart loading state
export const selectRemoveFromCartLoading = (state) => state.cart.removeLoading;

// Select cart error
export const selectCartError = (state) => state.cart.error;
