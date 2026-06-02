import { showToast } from "../config/toast";

export const showSuccessToast = (message, description = "") => {
  showToast("success", message, description);
};

export const showErrorToast = (message, description = "") => {
  showToast("error", message, description);
};

export const showInfoToast = (message, description = "") => {
  showToast("info", message, description);
};

export const showWarningToast = (message, description = "") => {
  showToast("warning", message, description);
};

// Common toast messages
export const toastMessages = {
  // Auth messages
  loginSuccess: () =>
    showSuccessToast("Đăng nhập thành công", "Chào mừng bạn quay trở lại!"),
  loginError: () =>
    showErrorToast("Đăng nhập thất bại", "Vui lòng kiểm tra lại thông tin"),
  logoutSuccess: () =>
    showSuccessToast("Đăng xuất thành công", "Hẹn gặp lại bạn!"),

  // Order messages
  orderCreated: () => showSuccessToast("Tạo đơn hàng thành công"),
  orderUpdated: () => showSuccessToast("Cập nhật đơn hàng thành công"),
  orderDeleted: () => showSuccessToast("Xóa đơn hàng thành công"),
  orderError: () => showErrorToast("Lỗi đơn hàng", "Vui lòng thử lại sau"),

  // Table messages
  tableUpdated: () => showSuccessToast("Cập nhật bàn thành công"),
  tableStatusChanged: () =>
    showSuccessToast("Cập nhật trạng thái bàn thành công"),
  tableError: () => showErrorToast("Lỗi bàn", "Vui lòng thử lại sau"),

  // Bill messages
  billCreated: () => showSuccessToast("Tạo hóa đơn thành công"),
  billUpdated: () => showSuccessToast("Cập nhật hóa đơn thành công"),
  billPaid: () => showSuccessToast("Thanh toán thành công"),
  billError: () => showErrorToast("Lỗi hóa đơn", "Vui lòng thử lại sau"),

  // Network messages
  networkError: () =>
    showErrorToast("Lỗi kết nối", "Vui lòng kiểm tra lại kết nối mạng"),
  serverError: () => showErrorToast("Lỗi máy chủ", "Vui lòng thử lại sau"),

  // Validation messages
  requiredField: (field) =>
    showWarningToast("Thiếu thông tin", `Vui lòng nhập ${field}`),
  invalidInput: (field) =>
    showWarningToast(
      "Thông tin không hợp lệ",
      `Vui lòng kiểm tra lại ${field}`
    ),
};
