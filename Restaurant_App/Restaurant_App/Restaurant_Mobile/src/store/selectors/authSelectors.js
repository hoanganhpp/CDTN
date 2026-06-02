// Auth selectors
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectAuthError = (state) => state.auth.error;
export const selectUser = (state) => state.auth.user;
export const selectToken = (state) => state.auth.token;
export const selectRefreshToken = (state) => state.auth.refreshToken;

// User information selectors based on API response format
export const selectUserName = (state) =>
  state.auth.user?.UserName || state.auth.user?.Name || "";
export const selectUserPhone = (state) => {
  const phone = state.auth.user?.Sdt || state.auth.user?.Phone || "";
  return phone ? `0${phone}` : "";
};
export const selectUserEmail = (state) => state.auth.user?.Email || "";
export const selectUserAddress = (state) => state.auth.user?.Address || "";
export const selectUserAvatarUrl = (state) => state.auth.user?.Avt || "";
export const selectUserRole = (state) => state.auth.user?.Classify || "";
export const selectUserBirthday = (state) => state.auth.user?.Birthday || "";
export const selectUserGender = (state) => {
  const gender = state.auth.user?.Gender;
  if (gender === 1) return "Nam";
  if (gender === 0) return "Nữ";
  return "Khác";
};
