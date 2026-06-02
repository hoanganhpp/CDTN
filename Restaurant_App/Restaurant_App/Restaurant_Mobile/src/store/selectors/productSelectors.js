// Product selectors
import { createSelector } from "@reduxjs/toolkit";

// Base selectors
const selectProductState = (state) => state.product;

// Comment selectors
export const selectProductComments = createSelector(
  selectProductState,
  (productState) => productState.comments || []
);

export const selectProductCommentsLoading = createSelector(
  selectProductState,
  (productState) => productState.commentsLoading || false
);

export const selectProductCommentsError = createSelector(
  selectProductState,
  (productState) => productState.commentsError || null
);

// Product selectors
export const selectProducts = createSelector(
  selectProductState,
  (productState) => productState.products || []
);

export const selectProductsLoading = createSelector(
  selectProductState,
  (productState) => productState.loading || false
);

export const selectProductsError = createSelector(
  selectProductState,
  (productState) => productState.error || null
);

// Product detail selectors
export const selectProductDetail = createSelector(
  selectProductState,
  (productState) => productState.productDetail || null
);

export const selectProductDetailLoading = createSelector(
  selectProductState,
  (productState) => productState.productDetailLoading || false
);

export const selectProductDetailError = createSelector(
  selectProductState,
  (productState) => productState.productDetailError || null
);
