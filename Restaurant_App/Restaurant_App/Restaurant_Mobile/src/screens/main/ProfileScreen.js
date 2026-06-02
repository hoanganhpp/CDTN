import React, { useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  Image,
  Modal,
  TextInput,
  Platform,
  StatusBar,
} from "react-native";
import {
  Text,
  Card,
  Button,
  Avatar,
  List,
  Divider,
  ActivityIndicator,
  Portal,
  Dialog,
  Paragraph,
  MD2Colors,
} from "react-native-paper";
import { useDispatch, useSelector } from "react-redux";
import { logout, getUserInfo } from "../../store/slices/authSlice";
import {
  updateUser,
  resetUserStatus,
  updateAvatar,
  resetAvatarStatus,
} from "../../store/slices/userSlice";
import {
  selectUserName,
  selectUserPhone,
  selectUserEmail,
  selectUserAddress,
  selectUserRole,
  selectUserAvatarUrl,
  selectUserBirthday,
  selectUserGender,
  selectAuthLoading,
  selectUser,
} from "../../store/selectors/authSelectors";
import {
  selectUserLoading,
  selectUserError,
  selectUpdateSuccess,
  selectUpdateMessage,
  selectAvatarLoading,
  selectAvatarError,
  selectAvatarUpdateSuccess,
  selectAvatarUpdateMessage,
} from "../../store/selectors/userSelectors";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";
import { getProductImageUrl } from "../../utils/formatters";
import * as ImagePicker from "expo-image-picker";
import Toast from "react-native-toast-message";
import { changeUserPassword } from "../../api/user.api";

const ProfileScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const userName = useSelector(selectUserName);
  const userPhone = useSelector(selectUserPhone);
  const userEmail = useSelector(selectUserEmail);
  const userAddress = useSelector(selectUserAddress);
  const userRole = useSelector(selectUserRole);
  const userAvatarUrl = useSelector(selectUserAvatarUrl);
  const userBirthday = useSelector(selectUserBirthday);
  const userGender = useSelector(selectUserGender);
  const isLoading = useSelector(selectAuthLoading);

  // User update state
  const updateLoading = useSelector(selectUserLoading);
  const updateError = useSelector(selectUserError);
  const updateSuccess = useSelector(selectUpdateSuccess);
  const updateMessage = useSelector(selectUpdateMessage);

  // Avatar update state
  const avatarLoading = useSelector(selectAvatarLoading);
  const avatarError = useSelector(selectAvatarError);
  const avatarUpdateSuccess = useSelector(selectAvatarUpdateSuccess);
  const avatarUpdateMessage = useSelector(selectAvatarUpdateMessage);

  // Edit profile modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editBirthday, setEditBirthday] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [editGender, setEditGender] = useState("");
  const [token, setToken] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);

  // Custom modal states
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [errorModalVisible, setErrorModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [pendingUploadFile, setPendingUploadFile] = useState(null);

  // Change password modal state
  const [changePasswordModalVisible, setChangePasswordModalVisible] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changePasswordLoading, setChangePasswordLoading] = useState(false);

  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: "Vui lòng nhập đầy đủ thông tin",
        visibilityTime: 3000,
        position: "bottom",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: "Mật khẩu xác nhận không khớp",
        visibilityTime: 3000,
        position: "bottom",
      });
      return;
    }
    setChangePasswordLoading(true);
    try {
      await changeUserPassword({
        oldPassword: oldPassword,
        newPassword: newPassword,
      });
      Toast.show({
        type: "success",
        text1: "Thành công",
        text2: "Thay đổi mật khẩu thành công",
        visibilityTime: 3000,
        position: "bottom",
      });
      setChangePasswordModalVisible(false);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: error.massege || error.message || "Không thể thay đổi mật khẩu",
        visibilityTime: 3000,
        position: "bottom",
      });
    } finally {
      setChangePasswordLoading(false);
    }
  };

  // Get token from AsyncStorage
  useEffect(() => {
    const getToken = async () => {
      try {
        const storedToken = await AsyncStorage.getItem("token");
        console.log("Raw token from AsyncStorage:", storedToken);
        setToken(storedToken);
      } catch (error) {
        console.error("Error getting token:", error);
      }
    };
    getToken();
  }, []);

  useEffect(() => {
    if (user) {
      setEditName(userName || "");
      setEditPhone(userPhone || "");
      setEditEmail(userEmail || "");
      setEditBirthday(userBirthday ? new Date(userBirthday) : new Date());
      setEditGender(userGender || "");
    }
  }, [user, userName, userPhone, userEmail, userBirthday, userGender]);

  useEffect(() => {
    dispatch(getUserInfo());
  }, [dispatch]);

  useEffect(() => {
    if (updateSuccess) {
      Toast.show({
        type: "success",
        text1: "Thành công",
        text2: updateMessage || "Cập nhật thông tin thành công",
        visibilityTime: 3000,
        position: "bottom",
      });
      setModalVisible(false);
      dispatch(resetUserStatus());
    }

    if (updateError) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: updateError || "Không thể cập nhật thông tin",
        visibilityTime: 3000,
        position: "bottom",
      });
      dispatch(resetUserStatus());
    }
  }, [updateSuccess, updateError, updateMessage, dispatch]);

  useEffect(() => {
    if (avatarUpdateSuccess) {
      Toast.show({
        type: "success",
        text1: "Thành công",
        text2: avatarUpdateMessage || "Cập nhật ảnh đại diện thành công",
        visibilityTime: 3000,
        position: "bottom",
      });
      setSelectedImage(null);
      dispatch(resetAvatarStatus());
    }

    if (avatarError) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: avatarError || "Không thể cập nhật ảnh đại diện",
        visibilityTime: 3000,
        position: "bottom",
      });
      dispatch(resetAvatarStatus());
    }
  }, [avatarUpdateSuccess, avatarError, avatarUpdateMessage, dispatch]);

  const handleLogout = async () => {
    try {
      await dispatch(logout()).unwrap();
      Toast.show({
        type: "success",
        text1: "Đã đăng xuất",
        text2: "Đăng xuất thành công",
        visibilityTime: 2000,
        position: "bottom",
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: error.message || "Đăng xuất thất bại",
        visibilityTime: 3000,
        position: "bottom",
      });
    }
  };
  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const formatPhoneForServer = (phone) => {
    if (phone.startsWith("0")) {
      return phone.slice(1);
    }
    return phone;
  };

  const handleUpdateProfile = async () => {
    // Format birthday for server
    const formattedBirthday = formatDateForServer(editBirthday);
    const formattedPhone = formatPhoneForServer(editPhone);

    const userData = {
      UserName: editName,
      PhoneNumber: formattedPhone,
      Birthday: formattedBirthday,
      Email: editEmail,
      Gender: editGender,
      token: token,
    };

    await dispatch(updateUser(userData));
    await dispatch(getUserInfo());
  };

  const formatDateForDisplay = (date) => {
    if (!date) return "Chưa cập nhật";

    const d = date instanceof Date ? date : new Date(date);
    if (isNaN(d.getTime())) return "Chưa cập nhật";

    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();

    return `${day}/${month}/${year}`;
  };

  // Format date for server (YYYY-MM-DD)
  const formatDateForServer = (date) => {
    if (!date) return "";

    // Ensure date is a Date object
    const d = date instanceof Date ? date : new Date(date);
    if (isNaN(d.getTime())) return ""; // Return empty string for invalid dates

    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();

    return `${year}-${month}-${day}`;
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setEditBirthday(selectedDate);
    }
  };

  const openEditProfile = () => {
    setModalVisible(true);
  };

  // Function to pick an image from the gallery
  const pickImage = async () => {
    try {
      // Request permission
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== "granted") {
        setModalMessage(
          "Ứng dụng cần quyền truy cập vào thư viện ảnh để chọn ảnh đại diện"
        );
        setErrorModalVisible(true);
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedAsset = result.assets[0];

        const uri = selectedAsset.uri;
        const fileNameParts = uri.split("/");
        const fileName = fileNameParts[fileNameParts.length - 1];

        const fileExtension = fileName.split(".").pop();

        const file = {
          uri,
          name: fileName,
          type: `image/${fileExtension}`,
        };

        setSelectedImage(file);
        setPendingUploadFile(file);
        setModalMessage("Bạn có muốn sử dụng ảnh này làm ảnh đại diện không?");
        setConfirmModalVisible(true);
      }
    } catch (error) {
      console.error("Error picking image:", error);
      setModalMessage("Không thể chọn ảnh. Vui lòng thử lại sau.");
      setErrorModalVisible(true);
    }
  };

  const handleUploadAvatar = async (file) => {
    if (!token) {
      setModalMessage("Không tìm thấy token xác thực. Vui lòng đăng nhập lại.");
      setErrorModalVisible(true);
      return;
    }

    try {
      const updateFile = {
        file: file,
        token: token,
      };

      console.log("Uploading avatar with data:", updateFile);

      await dispatch(updateAvatar(updateFile)).unwrap();

      await dispatch(getUserInfo());
    } catch (error) {
      console.error("Error uploading avatar:", error);
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: "Không thể cập nhật ảnh đại diện. Vui lòng thử lại sau.",
        visibilityTime: 3000,
        position: "bottom",
      });
    }
  };

  return (
    <ScrollView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.header}>
        <TouchableOpacity onPress={pickImage} style={styles.avatarContainer}>
          {userAvatarUrl ? (
            <>
              <Image
                source={{ uri: getProductImageUrl(userAvatarUrl) }}
                style={styles.avatarImage}
                defaultSource={require("../../../assets/icon.png")}
              />
              {avatarLoading && (
                <View style={styles.avatarLoadingOverlay}>
                  <ActivityIndicator size="large" color="#fff" />
                </View>
              )}
              <View style={styles.editAvatarButton}>
                <Icon name="camera" size={20} color="#fff" />
              </View>
            </>
          ) : (
            <>
              <Avatar.Text
                size={80}
                label={getInitials(userName)}
                style={styles.avatar}
                color="#fff"
              />
              {avatarLoading && (
                <View style={styles.avatarLoadingOverlay}>
                  <ActivityIndicator size="large" color="#fff" />
                </View>
              )}
              <View style={styles.editAvatarButton}>
                <Icon name="camera" size={20} color="#fff" />
              </View>
            </>
          )}
        </TouchableOpacity>
        <Text style={styles.name}>{userName || "Người dùng"}</Text>
        <Text style={styles.role}>{userRole || "Khách hàng"}</Text>
        <Button
          mode="outlined"
          onPress={openEditProfile}
          style={styles.editButton}
          icon="account-edit"
        >
          Chỉnh sửa
        </Button>
      </View>

      {/* Edit Profile Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Chỉnh sửa thông tin</Text>

            <Text style={styles.inputLabel}>Họ tên</Text>
            <TextInput
              style={styles.input}
              value={editName}
              onChangeText={setEditName}
              placeholder="Nhập họ tên"
            />

            <Text style={styles.inputLabel}>Số điện thoại</Text>
            <TextInput
              style={styles.input}
              value={editPhone}
              onChangeText={setEditPhone}
              placeholder="Nhập số điện thoại"
              keyboardType="phone-pad"
            />

            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              style={styles.input}
              value={editEmail}
              onChangeText={setEditEmail}
              placeholder="Nhập email"
              keyboardType="email-address"
            />

            <Text style={styles.inputLabel}>Ngày sinh</Text>
            <TouchableOpacity
              style={styles.datePickerButton}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.dateText}>
                {formatDateForDisplay(editBirthday)}
              </Text>
              <Icon name="calendar" size={24} color="#e67e22" />
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={editBirthday || new Date()}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={handleDateChange}
                maximumDate={new Date()}
              />
            )}

            <Text style={styles.inputLabel}>Giới tính</Text>
            <View style={styles.genderContainer}>
              <TouchableOpacity
                style={[
                  styles.genderOption,
                  editGender === "Nam" && styles.genderSelected,
                ]}
                onPress={() => setEditGender("Nam")}
              >
                <Text
                  style={
                    editGender === "Nam"
                      ? styles.genderTextSelected
                      : styles.genderText
                  }
                >
                  Nam
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.genderOption,
                  editGender === "Nữ" && styles.genderSelected,
                ]}
                onPress={() => setEditGender("Nữ")}
              >
                <Text
                  style={
                    editGender === "Nữ"
                      ? styles.genderTextSelected
                      : styles.genderText
                  }
                >
                  Nữ
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalButtons}>
              <Button
                mode="outlined"
                onPress={() => setModalVisible(false)}
                style={styles.cancelButton}
              >
                Hủy
              </Button>
              <Button
                mode="contained"
                onPress={handleUpdateProfile}
                style={styles.saveButton}
                disabled={updateLoading}
                loading={updateLoading}
              >
                Lưu
              </Button>
            </View>
          </View>
        </View>
      </Modal>

      {/* Confirmation Modal */}
      <Portal>
        <Dialog
          visible={confirmModalVisible}
          onDismiss={() => {
            setConfirmModalVisible(false);
            setSelectedImage(null);
          }}
        >
          <Dialog.Title>Cập nhật ảnh đại diện</Dialog.Title>
          <Dialog.Content>
            <Paragraph>{modalMessage}</Paragraph>
          </Dialog.Content>
          <Dialog.Actions>
            <Button
              onPress={() => {
                setConfirmModalVisible(false);
                setSelectedImage(null);
              }}
              style={styles.closeButton}
            >
              Hủy
            </Button>
            <Button
              mode="contained"
              onPress={() => {
                setConfirmModalVisible(false);
                if (pendingUploadFile) {
                  handleUploadAvatar(pendingUploadFile);
                  setPendingUploadFile(null);
                }
              }}
              style={styles.confirmButton}
            >
              Xác nhận
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Error Modal */}
      <Portal>
        <Dialog
          visible={errorModalVisible}
          onDismiss={() => setErrorModalVisible(false)}
        >
          <Dialog.Title>Lỗi</Dialog.Title>
          <Dialog.Content>
            <Paragraph>{modalMessage}</Paragraph>
          </Dialog.Content>
          <Dialog.Actions>
            <Button
              onPress={() => setErrorModalVisible(false)}
              style={styles.closeButton}
            >
              Đóng
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Thông tin cá nhân</Text>
          <List.Item
            title="Số điện thoại"
            description={userPhone || "Chưa cập nhật"}
            left={(props) => (
              <List.Icon {...props} icon="phone" color="#e67e22" />
            )}
          />
          <Divider />
          <List.Item
            title="Email"
            description={userEmail || "Chưa cập nhật"}
            left={(props) => (
              <List.Icon {...props} icon="email" color="#e67e22" />
            )}
          />
          <Divider />
          <List.Item
            title="Ngày sinh"
            description={formatDateForDisplay(userBirthday)}
            left={(props) => (
              <List.Icon {...props} icon="calendar" color="#e67e22" />
            )}
          />
          <Divider />
          <List.Item
            title="Giới tính"
            description={userGender}
            left={(props) => (
              <List.Icon {...props} icon="account" color="#e67e22" />
            )}
          />
          <Divider />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Tài khoản</Text>
          <List.Item
            title="Thay đổi mật khẩu"
            left={(props) => (
              <List.Icon {...props} icon="lock" color="#e67e22" />
            )}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => setChangePasswordModalVisible(true)}
          />
          <Divider />
          <List.Item
            title="Lịch sử đơn hàng"
            left={(props) => (
              <List.Icon {...props} icon="history" color="#e67e22" />
            )}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => navigation.navigate("Orders")}
          />
        </Card.Content>
      </Card>

      <Button
        mode="contained"
        onPress={handleLogout}
        style={styles.logoutButton}
        loading={isLoading}
        disabled={isLoading}
      >
        Đăng xuất
      </Button>

      <View style={styles.versionContainer}>
        <Text style={styles.versionText}>Phiên bản 1.0.0</Text>
      </View>

      {/* Change Password Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={changePasswordModalVisible}
        onRequestClose={() => setChangePasswordModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Thay đổi mật khẩu</Text>

            <Text style={styles.inputLabel}>Mật khẩu cũ</Text>
            <TextInput
              style={styles.input}
              value={oldPassword}
              onChangeText={setOldPassword}
              placeholder="Nhập mật khẩu cũ"
              secureTextEntry
            />

            <Text style={styles.inputLabel}>Mật khẩu mới</Text>
            <TextInput
              style={styles.input}
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="Nhập mật khẩu mới"
              secureTextEntry
            />

            <Text style={styles.inputLabel}>Xác nhận mật khẩu</Text>
            <TextInput
              style={styles.input}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Xác nhận mật khẩu mới"
              secureTextEntry
            />

            <View style={styles.modalButtons}>
              <Button
                mode="outlined"
                onPress={() => setChangePasswordModalVisible(false)}
                style={styles.cancelButton}
              >
                Hủy
              </Button>
              <Button
                mode="contained"
                onPress={handleChangePassword}
                style={styles.saveButton}
                disabled={changePasswordLoading}
                loading={changePasswordLoading}
              >
                Lưu
              </Button>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Toast Container at the end */}
      <Toast />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    marginTop: StatusBar.currentHeight,
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    marginBottom: 10,
  },
  avatarContainer: {
    position: "relative",
  },
  avatar: {
    backgroundColor: "#e67e22",
    marginBottom: 10,
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 10,
  },
  avatarLoadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  editAvatarButton: {
    position: "absolute",
    top: 0,
    right: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    borderRadius: 20,
    padding: 5,
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 5,
    color: "#333",
  },
  role: {
    fontSize: 16,
    color: "#666",
  },
  card: {
    margin: 10,
    elevation: 2,
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#333",
  },
  logoutButton: {
    margin: 20,
    backgroundColor: "#e67e22",
    paddingVertical: 8,
  },
  toggleContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  versionContainer: {
    alignItems: "center",
    marginTop: 10,
    marginBottom: 30,
  },
  versionText: {
    color: "#999",
    fontSize: 12,
  },
  editButton: {
    marginTop: 10,
    borderColor: "#e67e22",
    borderWidth: 1,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    width: "100%",
    maxHeight: "90%",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#333",
    textAlign: "center",
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
    color: "#333",
  },
  input: {
    backgroundColor: "#f9f9f9",
    padding: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
    fontSize: 16,
  },
  genderContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  genderOption: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
    marginHorizontal: 5,
    alignItems: "center",
  },
  genderSelected: {
    backgroundColor: "#e67e22",
    borderColor: "#e67e22",
  },
  genderText: {
    color: "#333",
    fontWeight: "bold",
  },
  genderTextSelected: {
    color: "#fff",
    fontWeight: "bold",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    marginRight: 10,
    borderColor: "#e67e22",
  },
  saveButton: {
    flex: 1,
    marginLeft: 10,
    backgroundColor: "#e67e22",
  },
  confirmButton: {
    backgroundColor: "#e67e22",
  },
  closeButton: {
    borderColor: "#e67e22",
  },
  datePickerButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
    padding: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
  },
  dateText: {
    fontSize: 16,
    flex: 1,
  },
});

export default ProfileScreen;
