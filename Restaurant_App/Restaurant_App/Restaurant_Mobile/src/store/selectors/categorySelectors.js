export const selectAllCategories = (state) => state.category.categories;

export const selectBestSellerCategories = (state) =>
  state.category.bestSellerCategories;

export const selectSelectedCategoryId = (state) =>
  state.category.selectedCategoryId;

export const selectProductsByCategory = (state, categoryId) =>
  state.category.productsByCategory[categoryId] || [];

export const selectCategoryLoading = (state) => state.category.loading;

export const selectCategoryError = (state) => state.category.error;

export const selectSelectedCategory = (state) => {
  const selectedId = state.category.selectedCategoryId;
  return selectedId
    ? state.category.categories.find((category) => category.id === selectedId)
    : null;
};
