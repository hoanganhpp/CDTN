export const selectUserInfo = (state) => state.user.userInfo;
export const selectUserLoading = (state) => state.user.loading;
export const selectUserError = (state) => state.user.error;
export const selectUpdateSuccess = (state) => state.user.updateSuccess;
export const selectUpdateMessage = (state) => state.user.updateMessage;

// Avatar update selectors
export const selectAvatarLoading = (state) => state.user.avatarLoading;
export const selectAvatarError = (state) => state.user.avatarError;
export const selectAvatarUpdateSuccess = (state) =>
  state.user.avatarUpdateSuccess;
export const selectAvatarUpdateMessage = (state) =>
  state.user.avatarUpdateMessage;
