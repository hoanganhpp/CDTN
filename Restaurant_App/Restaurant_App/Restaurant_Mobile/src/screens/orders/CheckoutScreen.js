import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StatusBar,
  Alert,
  Modal,
  Platform,
  Linking,
} from "react-native";
import { Text, Divider, ActivityIndicator } from "react-native-paper";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useDispatch, useSelector } from "react-redux";
import { formatCurrency } from "../../utils/formatters";
import { fetchCartCount } from "../../store/slices/cartSlice";
import { createBill } from "../../store/slices/orderSlice";
import { getUserInfo } from "../../store/slices/authSlice";
import WebView from "react-native-webview";
import {
  selectUserName,
  selectUserPhone,
  selectUserAddress,
  selectUser,
} from "../../store/selectors/authSelectors";
import { useSocket } from "../../socket/providers/SocketProvider";
import * as Location from "expo-location";
import { Toast } from "react-native-toast-message";

const DELIVERY_FEE = 15000;

const CheckoutScreen = ({ route, navigation }) => {
  const dispatch = useDispatch();
  const { selectedProducts: initialProducts } = route.params;
  const [products, setProducts] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState(3);
  const [voucher, setVoucher] = useState("");
  const [voucherDiscount, setVoucherDiscount] = useState(0);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState(null);
  const [showWebView, setShowWebView] = useState(false);
  const [showOffHoursModal, setShowOffHoursModal] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  const userName = useSelector(selectUserName);
  const userPhone = useSelector(selectUserPhone);
  const userAddress = useSelector(selectUserAddress);
  const user = useSelector(selectUser);

  const { isConnected, emitNewBill } = useSocket();

  useEffect(() => {
    dispatch(getUserInfo());
  }, [dispatch]);

  const [address, setAddress] = useState({
    name: userName || user?.Name || "",
    phone: userPhone || user?.Phone || "",
    address: userAddress || "",
    latitude: null,
    longitude: null,
  });

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    try {
      setLocationLoading(true);
      const providerStatus = await Location.getProviderStatusAsync();

      if (!providerStatus.locationServicesEnabled) {
        Alert.alert(
          "Vị trí không khả dụng",
          "Vui lòng bật dịch vụ vị trí trong cài đặt thiết bị của bạn.",
          [
            {
              text: "Mở Cài đặt",
              onPress: () => {
                Platform.OS === "ios"
                  ? Linking.openURL("app-settings:")
                  : Linking.openSettings();
              },
            },
            { text: "Đóng", style: "cancel" },
          ]
        );
        return;
      }

      let { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Quyền truy cập bị từ chối",
          "Ứng dụng cần quyền truy cập vị trí để xác định địa chỉ giao hàng.",
          [
            {
              text: "Mở Cài đặt",
              onPress: () => {
                Platform.OS === "ios"
                  ? Linking.openURL("app-settings:")
                  : Linking.openSettings();
              },
            },
            { text: "Đóng", style: "cancel" },
          ]
        );
        return;
      }

      let location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeout: 15000,
        maximumAge: 10000,
      });

      if (!location || !location.coords) {
        throw new Error("Không thể lấy được vị trí chính xác");
      }

      let reverseGeocode = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      if (reverseGeocode && reverseGeocode.length > 0) {
        const locationData = reverseGeocode[0];

        if (!address.address) {
          const formattedAddress = [
            locationData.name,
            locationData.street,
            locationData.district,
            locationData.city,
            locationData.region,
            locationData.country,
          ]
            .filter(Boolean)
            .join(", ");

          setAddress((prev) => {
            const newAddress = {
              ...prev,
              address: formattedAddress || prev.address,
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            };
            return newAddress;
          });
        } else {
          setAddress((prev) => {
            const newAddress = {
              ...prev,
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            };
            return newAddress;
          });
        }
      } else {
        Alert.alert(
          "Thông báo",
          "Không thể xác định địa chỉ từ vị trí hiện tại. Vui lòng nhập địa chỉ thủ công."
        );
      }
    } catch (error) {
      Alert.alert(
        "Lỗi Vị trí",
        "Không thể lấy vị trí hiện tại. Vui lòng kiểm tra lại kết nối mạng và cài đặt vị trí của bạn.",
        [
          {
            text: "Thử lại",
            onPress: getCurrentLocation,
          },
          { text: "Đóng", style: "cancel" },
        ]
      );
    } finally {
      setLocationLoading(false);
    }
  };

  useEffect(() => {
    const productsToUse = route.params?.selectedProducts || initialProducts;
    if (productsToUse && productsToUse.length > 0) {
      setProducts(
        productsToUse.map((product) => ({
          ...product,
          Amount: product.Amount || product.quantity || 1,
        }))
      );
    }
  }, [route.params?.selectedProducts, initialProducts]);

  useEffect(() => {
    if (route.params?.updatedAddress) {
      setAddress(route.params.updatedAddress);
    }
  }, [route.params?.updatedAddress]);

  useEffect(() => {
    if (!route.params?.updatedAddress) {
      setAddress((prev) => ({
        ...prev,
        name: userName || user?.Name || prev.name,
        phone: userPhone || user?.Phone || prev.phone,
        address: userAddress || prev.address,
      }));
    }
  }, [userName, userPhone, userAddress, user]);

  const calculateSubtotal = () => {
    return products.reduce(
      (total, item) => total + item.Price * item.Amount,
      0
    );
  };

  const calculateTotal = () => {
    return calculateSubtotal() + DELIVERY_FEE - voucherDiscount;
  };

  const handleCheckVoucher = () => {
    if (voucher.toLowerCase() === "giamgia10") {
      const discount = Math.min(calculateSubtotal() * 0.1, 50000);
      setVoucherDiscount(discount);
      Alert.alert("Thành công", "Áp dụng mã giảm giá thành công!");
    } else if (voucher.toLowerCase() === "freeship") {
      setVoucherDiscount(DELIVERY_FEE);
      Alert.alert("Thành công", "Áp dụng mã miễn phí vận chuyển thành công!");
    } else if (voucher) {
      Alert.alert("Thông báo", "Mã giảm giá không hợp lệ hoặc đã hết hạn!");
    }
  };

  const handleChangeQuantity = (index, change) => {
    setProducts((currentProducts) => {
      const newProducts = [...currentProducts];
      const newAmount = Math.max(1, newProducts[index].Amount + change);
      newProducts[index] = {
        ...newProducts[index],
        Amount: newAmount,
      };
      return newProducts;
    });
  };

  const handlePaymentUrl = async (url) => {
    if (paymentMethod === 1) {
      setPaymentUrl(url);
      setShowWebView(true);
    }
  };

  const handleWebViewNavigationStateChange = async (newNavState) => {
    const { url } = newNavState;

    // Check for ZaloPay callback URL
    if (url.includes("qcgateway.zalopay.vn/pay/v2/result")) {
      setShowWebView(false);
      setPaymentUrl(null);

      try {
        // Extract return code from URL
        const returnCode = url.match(/returncode=(\d+)/)?.[1];

        if (returnCode === "1") {
          // Payment successful
          await dispatch(fetchCartCount());
          navigation.navigate("OrderConfirmation", {
            orderAmount: calculateTotal(),
            paymentMethod: paymentMethod,
            orderItems: products,
          });
        } else {
          // Payment failed or cancelled
          Alert.alert(
            "Thông báo",
            "Thanh toán không thành công hoặc đã bị hủy. Vui lòng thử lại.",
            [
              {
                text: "OK",
                onPress: () => navigation.navigate("QRBill"),
              },
            ]
          );
        }
      } catch (error) {
        console.error("Error handling payment result:", error);
        Alert.alert(
          "Lỗi",
          "Không thể xử lý kết quả thanh toán. Vui lòng kiểm tra lại sau!"
        );
      }
    }
  };

  const handlePlaceOrder = async () => {
    if (!paymentMethod) {
      Alert.alert("Thông báo", "Vui lòng chọn phương thức thanh toán!");
      return;
    }

    if (!address.address) {
      Alert.alert("Thông báo", "Vui lòng nhập địa chỉ giao hàng!");
      return;
    }

    if (!address.name || !address.phone) {
      Alert.alert("Thông báo", "Vui lòng nhập đầy đủ thông tin người nhận!");
      return;
    }

    setLoading(true);
    try {
      const orderItems = products.map((item) => ({
        Id: item.Id,
        Price: item.Price * item.Amount,
      }));

      const orderData = {
        TotalPrice: calculateTotal(),
        Data: orderItems,
        Address: address.address,
        Name: address.name,
        Sdt: parseInt(address.phone),
        Destination: `${address.latitude},${address.longitude}`,
        Note: note || "",
        PayMethod: paymentMethod.toString(),
        PriceVoucher: voucherDiscount,
      };

      const response = await dispatch(createBill(orderData)).unwrap();

      if (response && response.massege === "OFF") {
        setShowOffHoursModal(true);
        return;
      }

      try {
        if (isConnected) {
          const emitSuccess = emitNewBill();
        }
      } catch (socketError) {
        console.error("🔴 Socket error in handlePlaceOrder:", socketError);
      }

      if (response.url && response.massege === "Thanh Toan") {
        await handlePaymentUrl(response.url);
      } else {
        await dispatch(fetchCartCount());
        navigation.navigate("OrderConfirmation", {
          orderId: response.data || "ORD" + Date.now().toString().slice(-8),
          orderAmount: 0,
          paymentMethod: paymentMethod,
          orderItems: products,
        });
      }
    } catch (error) {
      console.error("Error placing order:", error);
      Alert.alert("Lỗi", "Không thể đặt hàng, vui lòng thử lại sau!");
    } finally {
      setLoading(false);
    }
  };

  const handleEditAddress = () => {
    navigation.navigate("EditAddress", {
      currentAddress: address,
      selectedProducts: products,
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor="#fff"
        barStyle="dark-content"
        translucent={true}
      />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>THANH TOÁN</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Thông tin nhận hàng</Text>
          <View style={styles.deliveryInfoContainer}>
            <View style={styles.infoRow}>
              <Icon name="account" size={20} color="#666" />
              <Text style={styles.infoText}>
                {address.name || "Chưa có thông tin"}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Icon name="phone" size={20} color="#666" />
              <Text style={styles.infoText}>
                {address.phone || "Chưa có thông tin"}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Icon name="map-marker" size={20} color="#666" />
              <Text style={styles.infoText}>
                {address.address || "Chưa có địa chỉ"}
              </Text>
            </View>
            {locationLoading ? (
              <View style={styles.locationLoadingContainer}>
                <ActivityIndicator size="small" color="#e67e22" />
                <Text style={styles.locationLoadingText}>
                  Đang xác định vị trí...
                </Text>
              </View>
            ) : address.latitude && address.longitude ? (
              <View style={styles.infoRow}>
                <Icon name="crosshairs-gps" size={20} color="#666" />
                <Text style={styles.infoText}>
                  {address.latitude.toFixed(6)}, {address.longitude.toFixed(6)}
                </Text>
              </View>
            ) : null}
          </View>
          <TouchableOpacity
            style={styles.editButton}
            onPress={handleEditAddress}
          >
            <Text style={styles.editButtonText}>Thay đổi</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Voucher</Text>
          <View style={styles.voucherContainer}>
            <TextInput
              style={styles.voucherInput}
              placeholder="Nhập mã giảm giá nếu có"
              value={voucher}
              onChangeText={setVoucher}
            />
            <TouchableOpacity
              style={styles.checkButton}
              onPress={handleCheckVoucher}
            >
              <Text style={styles.checkButtonText}>Check</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Phương thức thanh toán</Text>
          <View style={styles.paymentMethodsContainer}>
            <TouchableOpacity
              style={[
                styles.paymentMethod,
                paymentMethod === 1 && styles.paymentMethodActive,
              ]}
              onPress={() => setPaymentMethod(1)}
            >
              <View style={styles.paymentIconContainer}>
                <Icon name="wallet" size={28} color="#0066FF" />
              </View>
              <Text
                style={[
                  styles.paymentMethodText,
                  paymentMethod === 1 && styles.paymentMethodTextActive,
                ]}
              >
                ZALO PAY
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.paymentMethod,
                paymentMethod === 2 && styles.paymentMethodActive,
              ]}
              onPress={() => setPaymentMethod(1)}
            >
              <View
                style={[
                  styles.paymentIconContainer,
                  { backgroundColor: "rgba(214, 51, 132, 0.1)" },
                ]}
              >
                <Icon name="wallet-outline" size={28} color="#d63384" />
              </View>
              <Text
                style={[
                  styles.paymentMethodText,
                  paymentMethod === 2 && styles.paymentMethodTextActive,
                ]}
              >
                MOMO
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.paymentMethod,
                paymentMethod === 3 && styles.paymentMethodActive,
              ]}
              onPress={() => setPaymentMethod(3)}
            >
              <View
                style={[
                  styles.paymentIconContainer,
                  { backgroundColor: "rgba(76, 175, 80, 0.1)" },
                ]}
              >
                <Icon name="cash" size={28} color="#4CAF50" />
              </View>
              <Text
                style={[
                  styles.paymentMethodText,
                  paymentMethod === 3 && styles.paymentMethodTextActive,
                ]}
              >
                Nhận Hàng
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Ghi chú</Text>
          <TextInput
            style={styles.noteInput}
            placeholder="Thêm ghi chú"
            multiline
            numberOfLines={3}
            value={note}
            onChangeText={setNote}
          />
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Thông tin đơn hàng</Text>

          {products.map((item, index) => (
            <View key={item.Id || index}>
              <View style={styles.orderItem}>
                <View style={styles.orderItemInfo}>
                  <Text style={styles.orderItemName} numberOfLines={1}>
                    {item.Name}
                  </Text>
                  <Text style={styles.orderItemPrice}>
                    {formatCurrency(item.Price)}
                  </Text>
                </View>
                <View style={styles.quantityControls}>
                  <TouchableOpacity
                    style={styles.quantityButton}
                    onPress={() => handleChangeQuantity(index, -1)}
                    disabled={item.Amount <= 1}
                  >
                    <Icon
                      name="minus"
                      size={16}
                      color={item.Amount <= 1 ? "#ccc" : "#333"}
                    />
                  </TouchableOpacity>
                  <Text style={styles.quantityText}>{item.Amount}</Text>
                  <TouchableOpacity
                    style={styles.quantityButton}
                    onPress={() => handleChangeQuantity(index, 1)}
                  >
                    <Icon name="plus" size={16} color="#333" />
                  </TouchableOpacity>
                </View>
              </View>
              <Text style={styles.itemTotal}>
                {formatCurrency(item.Price * item.Amount)}
              </Text>
              {index < products.length - 1 && (
                <Divider style={styles.itemDivider} />
              )}
            </View>
          ))}

          <Divider style={styles.summaryDivider} />

          <View style={styles.summaryItem}>
            <Text style={styles.summaryItemLabel}>Tổng tiền hàng:</Text>
            <Text style={styles.summaryItemValue}>
              {formatCurrency(calculateSubtotal())}
            </Text>
          </View>

          <View style={styles.summaryItem}>
            <Text style={styles.summaryItemLabel}>Voucher giảm giá:</Text>
            <Text style={styles.summaryItemValue}>
              {formatCurrency(voucherDiscount)}
            </Text>
          </View>

          <View style={styles.summaryItem}>
            <Text style={styles.summaryItemLabel}>Phí vận chuyển:</Text>
            <Text style={styles.summaryItemValue}>
              {formatCurrency(DELIVERY_FEE)}
            </Text>
          </View>

          <Divider style={styles.summaryDivider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tổng thanh toán:</Text>
            <Text style={styles.totalValue}>
              {formatCurrency(calculateTotal())}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <View style={styles.priceContainer}>
          <Text style={styles.totalAmountLabel}>Tổng tiền:</Text>
          <Text style={styles.totalAmount}>
            {formatCurrency(calculateTotal())}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.placeOrderButton}
          onPress={handlePlaceOrder}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.placeOrderButtonText}>Đặt Hàng</Text>
          )}
        </TouchableOpacity>
      </View>

      <Modal
        visible={showOffHoursModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowOffHoursModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Icon name="clock-time-eight-outline" size={50} color="#FF9800" />
              <Text style={styles.modalTitle}>Chưa đến giờ hoạt động</Text>
            </View>
            <View style={styles.modalBody}>
              <Text style={styles.modalText}>
                Nhà hàng hiện tại chưa mở cửa. Vui lòng quay lại sau trong giờ
                hoạt động.
              </Text>
              <Text style={styles.modalOperatingHours}>
                Giờ hoạt động: 08:00 - 22:00
              </Text>
            </View>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setShowOffHoursModal(false)}
            >
              <Text style={styles.modalButtonText}>Đã hiểu</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showWebView}
        onRequestClose={() => {
          setShowWebView(false);
          setPaymentUrl(null);
        }}
      >
        <View style={styles.webViewContainer}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => {
              setShowWebView(false);
              setPaymentUrl(null);
            }}
          >
            <Icon name="close" size={24} color="#333" />
          </TouchableOpacity>
          {paymentUrl && (
            <WebView
              source={{ uri: paymentUrl }}
              onNavigationStateChange={handleWebViewNavigationStateChange}
              startInLoadingState={true}
              renderLoading={() => (
                <ActivityIndicator
                  style={styles.webViewLoader}
                  size="large"
                  color="#e67e22"
                />
              )}
            />
          )}
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: StatusBar.currentHeight + 10 || 0,
    paddingBottom: 10,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  sectionContainer: {
    backgroundColor: "#fff",
    marginVertical: 8,
    padding: 16,
    borderRadius: 8,
    marginHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 16,
  },
  deliveryInfoContainer: {
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: "#333",
    marginLeft: 12,
    flex: 1,
  },
  editButton: {
    alignSelf: "flex-end",
  },
  editButtonText: {
    fontSize: 14,
    color: "#e67e22",
    fontWeight: "500",
  },
  voucherContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  voucherInput: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 4,
    paddingHorizontal: 12,
    marginRight: 12,
  },
  checkButton: {
    backgroundColor: "#333",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 4,
  },
  checkButtonText: {
    color: "#fff",
    fontWeight: "500",
  },
  paymentMethodsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  paymentMethod: {
    width: "30%",
    alignItems: "center",
    padding: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
  },
  paymentMethodActive: {
    borderColor: "#e67e22",
    backgroundColor: "rgba(230, 126, 34, 0.05)",
  },
  paymentMethodText: {
    fontSize: 12,
    color: "#333",
    textAlign: "center",
  },
  paymentMethodTextActive: {
    color: "#e67e22",
    fontWeight: "bold",
  },
  noteInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 4,
    padding: 12,
    textAlignVertical: "top",
    minHeight: 80,
  },
  orderItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  orderItemInfo: {
    flex: 1,
  },
  orderItemName: {
    fontSize: 14,
    color: "#333",
    marginBottom: 4,
  },
  orderItemPrice: {
    fontSize: 14,
    color: "#666",
  },
  quantityControls: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 4,
    borderColor: "#ddd",
    marginLeft: 10,
  },
  quantityButton: {
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  quantityText: {
    minWidth: 30,
    textAlign: "center",
    fontSize: 14,
    fontWeight: "500",
  },
  itemTotal: {
    fontSize: 14,
    fontWeight: "600",
    color: "#e67e22",
    textAlign: "right",
    marginBottom: 8,
  },
  itemDivider: {
    backgroundColor: "#eee",
    height: 1,
    marginVertical: 8,
  },
  summaryDivider: {
    backgroundColor: "#ddd",
    height: 1,
    marginVertical: 12,
  },
  summaryItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 4,
  },
  summaryItemLabel: {
    fontSize: 14,
    color: "#666",
  },
  summaryItemValue: {
    fontSize: 14,
    color: "#333",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  totalValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#e67e22",
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  priceContainer: {
    flex: 1,
  },
  totalAmountLabel: {
    fontSize: 12,
    color: "#666",
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#e67e22",
  },
  placeOrderButton: {
    backgroundColor: "#e67e22",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    minWidth: 120,
    alignItems: "center",
  },
  placeOrderButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  paymentIconContainer: {
    height: 50,
    width: 50,
    backgroundColor: "rgba(0, 102, 255, 0.1)",
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  webViewContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  closeButton: {
    position: "absolute",
    top: 40,
    right: 10,
    zIndex: 1,
    padding: 10,
  },
  webViewLoader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 24,
    width: "85%",
    alignItems: "center",
    elevation: 5,
  },
  modalHeader: {
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginTop: 10,
    textAlign: "center",
  },
  modalBody: {
    marginBottom: 20,
    alignItems: "center",
  },
  modalText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 8,
  },
  modalOperatingHours: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FF9800",
    marginTop: 10,
  },
  modalButton: {
    backgroundColor: "#e67e22",
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 24,
    width: "100%",
    alignItems: "center",
  },
  modalButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  locationLoadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  locationLoadingText: {
    fontSize: 14,
    color: "#666",
    marginLeft: 8,
  },
});

export default CheckoutScreen;
