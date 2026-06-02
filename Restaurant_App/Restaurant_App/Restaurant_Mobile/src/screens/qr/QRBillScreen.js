import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
  Alert,
  Platform,
  ActivityIndicator,
  Modal,
  TouchableWithoutFeedback,
} from "react-native";
import { useSelector, useDispatch } from "react-redux";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Toast from "react-native-toast-message";
import { useOrderSocket } from "../../socket";
import {
  selectTableId,
  selectToken,
  selectBillOrder,
  selectProductBillOrder,
  selectCartCount,
} from "../../store/selectors/qrSelectors";
import { formatCurrency, getProductImageUrl } from "../../utils/formatters";
import {
  clearCart,
  clearTokenInfo,
  clearProductInBill,
  fetchBillOrder,
  fetchProductBillOrder,
} from "../../store/slices/qrSlice";

const QRBillScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [products, setProducts] = useState([]);
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [ratingModalVisible, setRatingModalVisible] = useState(false);
  const [checkoutModalVisible, setCheckoutModalVisible] = useState(false);
  const [selectedRating, setSelectedRating] = useState(0);
  const [loadingModalVisible, setLoadingModalVisible] = useState(false);
  const [thankYouModalVisible, setThankYouModalVisible] = useState(false);

  // Socket connection
  const { isConnected, socket, emit, joinOrderRoom, leaveOrderRoom } =
    useOrderSocket();

  // References for product status elements
  const notiOrder = useRef([]);

  // Select data from Redux store
  const tableId = useSelector(selectTableId);
  const token = useSelector(selectToken);
  const billOrder = useSelector(selectBillOrder);
  const productBillOrder = useSelector(selectProductBillOrder);
  const cartCount = useSelector(selectCartCount);

  // Update local state when Redux state changes
  useEffect(() => {
    if (productBillOrder && Array.isArray(productBillOrder)) {
      setProducts(productBillOrder);
    }
  }, [productBillOrder]);

  useEffect(() => {
    if (billOrder) {
      setBill(billOrder);
    }
  }, [billOrder]);

  // Load bill data on component mount
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (token) {
          const bill = await dispatch(fetchBillOrder(token)).unwrap();
          const product = await dispatch(fetchProductBillOrder(token)).unwrap();
          setProducts(product);
          setBill(bill);
        }
      } catch (error) {
        console.error("Error fetching bill data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();

    // Join socket room for real-time updates
    if (isConnected && tableId) {
      joinOrderRoom(tableId);
    }

    return () => {
      if (isConnected && tableId) {
        leaveOrderRoom(tableId);
      }
    };
  }, [dispatch, token, tableId, isConnected, joinOrderRoom, leaveOrderRoom]);

  const totalPay = useMemo(() => {
    let totalAll = 0;
    const VAT = 0.08;

    if (!products) {
      return [0, 0];
    }

    if (bill) {
      if (bill.Price === 0) {
        products.forEach((product) => {
          if (product.Status === 1) {
            totalAll += (product.Price || 0) * (product.Quantity || 1);
          }
        });
        return [totalAll + totalAll * VAT, totalAll];
      } else if (bill.Price > 0) {
        // Use the price from bill
        return [bill.Price + bill.Price * VAT, bill.Price];
      }
    } else {
      // Calculate from products if no bill data
      products.forEach((product) => {
        totalAll += (product.Price || 0) * (product.Quantity || 1);
      });
      return [totalAll + totalAll * VAT, totalAll];
    }

    return [0, 0];
  }, [bill, products]);

  // Listen for product updates via socket
  useEffect(() => {
    if (isConnected && socket) {
      console.log("QRBillScreen - Setting up socket listeners");

      const handleProductUpdate = (updatedProduct) => {
        console.log("QRBillScreen - Received product update:", updatedProduct);

        setProducts((prevProducts) => {
          const updatedProducts = [...prevProducts];
          const productIndex = updatedProducts.findIndex(
            (p) => p.IdDetail === updatedProduct.IdDetail
          );
          if (productIndex !== -1) {
            updatedProducts[productIndex] = {
              ...updatedProducts[productIndex],
              Status: updatedProduct.Status,
            };
          }
          return updatedProducts;
        });

        if (token) {
          dispatch(fetchProductBillOrder(token));
        }

        let statusMessage = "";
        let toastType = "info";

        switch (updatedProduct.Status) {
          case 1:
            statusMessage = "Món đã được giao";
            toastType = "success";
            break;
          case 0:
            statusMessage = "Đang chờ lên món";
            toastType = "info";
            break;
          case -1:
            statusMessage = "Món đã bị hủy";
            toastType = "error";
            break;
          default:
            statusMessage = "Trạng thái món ăn đã được cập nhật";
        }

        Toast.show({
          type: toastType,
          text1: updatedProduct.Name || "Món ăn",
          text2: statusMessage,
          position: "bottom",
        });
      };

      socket.on("updateProduct", handleProductUpdate);

      socket.on("repcheckoutsuccess", () => {
        console.log("QRBillScreen - Received checkout success");
        setLoadingModalVisible(false);
        showRatingDialog();
      });

      return () => {
        socket.off("updateProduct", handleProductUpdate);
        socket.off("repcheckoutsuccess");
      };
    }
  }, [isConnected, socket, dispatch, token]);

  const handleCheckout = () => {
    if (!products || products.length === 0) {
      Alert.alert(
        "Chưa có món đã đặt",
        "Vui lòng đặt món trước khi thanh toán!"
      );
      return;
    }

    if (!tableId || !token) {
      Alert.alert(
        "Lỗi",
        "Không thể xác định thông tin bàn. Vui lòng quét lại mã QR của bàn!"
      );
      return;
    }

    setCheckoutModalVisible(true);
  };

  const confirmCheckout = () => {
    setCheckoutModalVisible(false);
    setIsSubmitting(true);

    if (socket && isConnected) {
      // Emit checkout request like in web app
      emit("checkoutuser");
      setLoadingModalVisible(true);
    } else {
      Alert.alert(
        "Lỗi kết nối",
        "Không thể kết nối đến máy chủ. Vui lòng thử lại sau!"
      );
      setIsSubmitting(false);
    }
  };

  const showRatingDialog = () => {
    setRatingModalVisible(true);
  };

  const completeRating = (rating) => {
    console.log(`User rated: ${rating} stars`);
    setIsSubmitting(false);
    setRatingModalVisible(false);
    setThankYouModalVisible(true);

    setTimeout(() => {
      setThankYouModalVisible(false);
      dispatch(clearCart());
      dispatch(clearProductInBill());
      dispatch(clearTokenInfo());
      navigation.reset({
        index: 0,
        routes: [{ name: "Auth" }],
      });
    }, 2000);
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0 },
      ]}
    >
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hóa Đơn</Text>
        <TouchableOpacity
          onPress={() => {
            dispatch(clearCart());
            dispatch(clearProductInBill());
            dispatch(clearTokenInfo());

            navigation.reset({
              index: 0,
              routes: [{ name: "Auth" }],
            });
          }}
        >
          <Icon name="logout" size={24} color="#e67e22" />
        </TouchableOpacity>
      </View>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#e67e22" />
          <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
        </View>
      ) : (
        <>
          <ScrollView style={styles.scrollView}>
            <Text style={styles.tableTitle}>
              {bill?.tableName || `Bàn ${tableId}`}
            </Text>

            <View style={styles.deliveryOptions}>
              <TouchableOpacity style={styles.deliveryOption}>
                <Text style={styles.deliveryOptionText}>Deliver</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.deliveryOption, styles.activeDeliveryOption]}
              >
                <Text style={styles.activeDeliveryOptionText}>Pick Up</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.orderTypeContainer}>
              <Text style={styles.orderTypeTitle}>
                {bill?.typeName || "Gọi món"}
              </Text>
            </View>

            <View style={styles.productListContainer}>
              {!products || products.length === 0 ? (
                <View style={styles.emptyProductsContainer}>
                  <Icon name="food-off" size={64} color="#e67e22" />
                  <Text style={styles.emptyProductsText}>
                    Chưa có món ăn nào trong hóa đơn
                  </Text>
                  <Text style={styles.emptyProductsSubText}>
                    Hãy đặt món để bắt đầu trải nghiệm
                  </Text>
                  <TouchableOpacity
                    onPress={() => navigation.navigate("QRResult")}
                    style={styles.goToMenuButton}
                  >
                    <Icon
                      name="food"
                      size={20}
                      color="#fff"
                      style={{ marginRight: 8 }}
                    />
                    <Text style={styles.goToMenuText}>Đặt món ngay</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                products.map((product, index) => (
                  <View
                    key={product.IdDetail || index}
                    style={styles.productCard}
                  >
                    <View style={styles.productCardMain}>
                      <View style={styles.productImage}>
                        <Image
                          source={{ uri: getProductImageUrl(product.Img) }}
                          style={{
                            width: "100%",
                            height: "100%",
                            borderRadius: 8,
                          }}
                          defaultSource={require("../../../assets/icon.png")}
                        />
                      </View>
                      <View style={styles.productInfo}>
                        <Text style={styles.productName}>{product.Name}</Text>
                        {product.NameCate && (
                          <Text style={styles.productCategory}>
                            {product.NameCate}
                          </Text>
                        )}
                      </View>
                      <View style={styles.productQuantityPrice}>
                        <Text style={styles.productQuantity}>
                          x{product.Quantity || 1}
                        </Text>
                        {(bill?.typeName === "" || !bill?.typeName) && (
                          <Text style={styles.productPrice}>
                            {formatCurrency(product.Price || 0)}
                          </Text>
                        )}
                      </View>
                    </View>
                    {/* Product Status - Like product_card-item_left_status */}
                    <Text
                      ref={(el) => (notiOrder.current[index] = el)}
                      style={[
                        styles.productStatus,
                        {
                          color:
                            product.Status === 1
                              ? "#3fb800"
                              : product.Status === 0
                              ? "#afaf00"
                              : "#ba3939",
                        },
                      ]}
                    >
                      {product.Status === 1
                        ? "Đã giao"
                        : product.Status === 0
                        ? "Chờ lên món !"
                        : "Đã hủy !"}
                    </Text>
                  </View>
                ))
              )}
            </View>

            {products && products.length > 0 && (
              <>
                <View style={styles.fakeBorder} />
                <View style={styles.paymentSummaryContainer}>
                  <Text style={styles.paymentSummaryTitle}>
                    Payment Summary
                  </Text>

                  <View style={styles.priceRow}>
                    <Text style={styles.priceLabel}>Price</Text>
                    <Text style={styles.priceValue}>
                      {formatCurrency(totalPay[1])}
                    </Text>
                  </View>

                  <View style={[styles.priceRow, styles.borderBottom]}>
                    <Text style={styles.priceLabel}>VAT</Text>
                    <Text style={styles.priceValue}>8%</Text>
                  </View>

                  <View style={styles.totalPaymentRow}>
                    <Text style={styles.totalPaymentLabel}>Total Payment</Text>
                    <Text style={styles.totalPaymentValue}>
                      {formatCurrency(totalPay[0])}
                    </Text>
                  </View>

                  <View style={styles.paymentMethodRow}>
                    <View style={styles.paymentMethodInfo}>
                      <Icon
                        name="trophy-award"
                        size={30}
                        color="rgba(199, 125, 77, 1)"
                      />
                      <Text style={styles.paymentMethodText}>Cash</Text>
                      <Text style={styles.paymentMethodTotal}>
                        {formatCurrency(totalPay[0])}
                      </Text>
                    </View>
                    <Text style={styles.paymentOptions}>...</Text>
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.callPaymentButton,
                      isSubmitting && styles.disabledButton,
                    ]}
                    onPress={handleCheckout}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <Text style={styles.callPaymentButtonText}>
                        Gọi Thanh Toán
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              </>
            )}
          </ScrollView>
          <View style={styles.bottomNav}>
            <TouchableOpacity
              style={styles.navButton}
              onPress={() => navigation.navigate("QRResult")}
            >
              <Icon name="food" size={24} color="#757575" />
              <Text style={styles.navText}>Menu</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.navButton}
              onPress={() => navigation.navigate("QRNotification")}
            >
              <Icon name="bell" size={24} color="#757575" />
              <Text style={styles.navText}>Thông báo</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.navButton}
              onPress={() => navigation.navigate("QRCart")}
            >
              <View style={styles.cartIconContainer}>
                <Icon name="cart" size={24} color="#757575" />
                {cartCount > 0 && (
                  <View style={styles.cartBadge}>
                    <Text style={styles.cartBadgeText}>
                      {cartCount > 99 ? "99+" : cartCount}
                    </Text>
                  </View>
                )}
              </View>
              <Text style={styles.navText}>Giỏ hàng</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.navButton, styles.activeNavButton]}
            >
              <Icon name="receipt" size={24} color="#e67e22" />
              <Text style={styles.activeNavText}>Hóa đơn</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
      <Modal
        animationType="fade"
        transparent={true}
        visible={ratingModalVisible}
        onRequestClose={() => setRatingModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setRatingModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.ratingModalContainer}>
                <View style={styles.modalHeader}>
                  <Icon name="star-circle" size={40} color="#e67e22" />
                  <Text style={styles.modalTitle}>
                    Cảm Ơn Bạn Đã Thanh Toán
                  </Text>
                  <Text style={styles.modalSubtitle}>
                    Vui lòng đánh giá dịch vụ của chúng tôi
                  </Text>
                </View>

                <View style={styles.ratingContainer}>
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <TouchableOpacity
                      key={rating}
                      style={styles.starButton}
                      onPress={() => setSelectedRating(rating)}
                    >
                      <Icon
                        name={
                          selectedRating >= rating ? "star" : "star-outline"
                        }
                        size={40}
                        color={selectedRating >= rating ? "#FFD700" : "#aaa"}
                      />
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={styles.modalFooter}>
                  <TouchableOpacity
                    style={[
                      styles.ratingSubmitButton,
                      !selectedRating && styles.disabledButton,
                    ]}
                    onPress={() =>
                      selectedRating > 0 && completeRating(selectedRating)
                    }
                    disabled={selectedRating === 0}
                  >
                    <Text style={styles.ratingSubmitText}>Gửi Đánh Giá</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
      <Modal
        animationType="slide"
        transparent={true}
        visible={checkoutModalVisible}
        onRequestClose={() => setCheckoutModalVisible(false)}
      >
        <TouchableWithoutFeedback
          onPress={() => setCheckoutModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContainer}>
                <View style={styles.modalHeader}>
                  <Icon name="cash-register" size={40} color="#e67e22" />
                  <Text style={styles.modalTitle}>Xác nhận thanh toán</Text>
                </View>
                <View style={styles.modalBody}>
                  <Text style={styles.modalText}>
                    Bạn có chắc chắn muốn thanh toán hóa đơn này?
                  </Text>
                </View>
                <View style={styles.modalFooter}>
                  <TouchableOpacity
                    style={styles.modalCancelButton}
                    onPress={() => setCheckoutModalVisible(false)}
                  >
                    <Text style={styles.modalCancelText}>Hủy</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.modalConfirmButton}
                    onPress={confirmCheckout}
                  >
                    <Text style={styles.modalConfirmText}>Xác nhận</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
      <Modal
        animationType="fade"
        transparent={true}
        visible={loadingModalVisible}
        onRequestClose={() => {}}
      >
        <View style={styles.loadingModalOverlay}>
          <View style={styles.loadingModalContainer}>
            <ActivityIndicator size="large" color="#e67e22" />
            <Text style={styles.loadingModalText}>
              Xin Quý Khách Vui Lòng Đợi
            </Text>
            <Text style={styles.loadingModalSubtext}>
              Nhân viên sẽ đến để thanh toán
            </Text>
          </View>
        </View>
      </Modal>
      <Modal
        animationType="fade"
        transparent={true}
        visible={thankYouModalVisible}
        onRequestClose={() => {}}
      >
        <View style={styles.thankYouModalOverlay}>
          <View style={styles.thankYouModalContainer}>
            <Icon name="check-circle" size={80} color="#3fb800" />
            <Text style={styles.thankYouModalText}>Cảm Ơn Quý Khách!</Text>
            <Text style={styles.thankYouModalSubtext}>
              Hẹn gặp lại quý khách lần sau
            </Text>
          </View>
        </View>
      </Modal>
      <Toast />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
    fontWeight: "500",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    elevation: 2,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  scrollView: {
    flex: 1,
    marginBottom: 65,
  },
  tableTitle: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 16,
  },
  deliveryOptions: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  deliveryOption: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#eee",
    marginHorizontal: 4,
  },
  deliveryOptionText: {
    fontSize: 14,
    color: "#757575",
  },
  activeDeliveryOption: {
    borderColor: "#e67e22",
    backgroundColor: "#fff9f0",
  },
  activeDeliveryOptionText: {
    fontSize: 14,
    color: "#e67e22",
    fontWeight: "bold",
  },
  orderTypeContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  orderTypeTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  productListContainer: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  productCard: {
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  productCardMain: {
    flexDirection: "row",
    marginBottom: 8,
  },
  productImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    backgroundColor: "#f9f9f9",
    marginRight: 12,
    overflow: "hidden",
  },
  productInfo: {
    flex: 1,
    justifyContent: "center",
  },
  productName: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 4,
    color: "#333",
  },
  productCategory: {
    fontSize: 14,
    color: "#7b7b7b",
  },
  productQuantityPrice: {
    justifyContent: "center",
    alignItems: "flex-end",
  },
  productQuantity: {
    fontSize: 14,
    color: "#7b7b7b",
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  productStatus: {
    fontSize: 14,
    fontWeight: "500",
    marginTop: 4,
  },
  fakeBorder: {
    height: 10,
    backgroundColor: "#f0f0f0",
    marginVertical: 10,
  },
  paymentSummaryContainer: {
    backgroundColor: "#fff",
    padding: 16,
  },
  paymentSummaryTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  priceLabel: {
    fontSize: 16,
    color: "#7b7b7b",
  },
  priceValue: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  borderBottom: {
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    paddingBottom: 12,
    marginBottom: 8,
  },
  totalPaymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  totalPaymentLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  totalPaymentValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#e67e22",
  },
  paymentMethodRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
    padding: 12,
    borderRadius: 8,
    marginVertical: 12,
  },
  paymentMethodInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  paymentMethodText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
    marginLeft: 10,
    marginRight: 16,
  },
  paymentMethodTotal: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#e67e22",
  },
  paymentOptions: {
    fontSize: 18,
    color: "#757575",
  },
  callPaymentButton: {
    backgroundColor: "#e67e22",
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
    elevation: 2,
  },
  disabledButton: {
    backgroundColor: "#f0b27a",
  },
  callPaymentButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingVertical: 8,
    height: 60,
  },
  navButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  activeNavButton: {
    borderTopWidth: 2,
    borderTopColor: "#e67e22",
    marginTop: -2,
  },
  navText: {
    fontSize: 12,
    color: "#757575",
    marginTop: 4,
  },
  activeNavText: {
    fontSize: 12,
    color: "#e67e22",
    marginTop: 4,
  },
  cartIconContainer: {
    position: "relative",
  },
  cartBadge: {
    position: "absolute",
    right: -10,
    top: -8,
    backgroundColor: "#e67e22",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  cartBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
    paddingHorizontal: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "80%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    elevation: 5,
  },
  ratingModalContainer: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    elevation: 5,
    alignItems: "center",
  },
  modalHeader: {
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 10,
    color: "#333",
    textAlign: "center",
  },
  modalSubtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 5,
    textAlign: "center",
  },
  modalBody: {
    marginBottom: 20,
  },
  modalText: {
    fontSize: 16,
    textAlign: "center",
    color: "#555",
  },
  modalFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  modalCancelButton: {
    flex: 1,
    backgroundColor: "#f1f1f1",
    paddingVertical: 12,
    borderRadius: 8,
    marginRight: 8,
    alignItems: "center",
  },
  modalCancelText: {
    color: "#555",
    fontWeight: "bold",
  },
  modalConfirmButton: {
    flex: 1,
    backgroundColor: "#e67e22",
    paddingVertical: 12,
    borderRadius: 8,
    marginLeft: 8,
    alignItems: "center",
  },
  modalConfirmText: {
    color: "#fff",
    fontWeight: "bold",
  },
  ratingContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginVertical: 20,
  },
  starButton: {
    padding: 5,
  },
  ratingSubmitButton: {
    backgroundColor: "#e67e22",
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
    marginTop: 10,
    alignItems: "center",
  },
  ratingSubmitText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  loadingModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingModalContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 30,
    alignItems: "center",
    elevation: 5,
    width: "80%",
  },
  loadingModalText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginTop: 20,
    textAlign: "center",
  },
  loadingModalSubtext: {
    fontSize: 14,
    color: "#666",
    marginTop: 10,
    textAlign: "center",
  },
  emptyProductsContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  emptyProductsText: {
    fontSize: 18,
    color: "#666",
    marginVertical: 8,
    fontWeight: "bold",
  },
  emptyProductsSubText: {
    fontSize: 14,
    color: "#999",
    marginBottom: 16,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  goToMenuButton: {
    backgroundColor: "#e67e22",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },
  goToMenuText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  thankYouModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  thankYouModalContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 30,
    alignItems: "center",
    elevation: 5,
    width: "80%",
  },
  thankYouModalText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginTop: 20,
    textAlign: "center",
  },
  thankYouModalSubtext: {
    fontSize: 16,
    color: "#666",
    marginTop: 10,
    textAlign: "center",
  },
  emptyBillContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 50,
    paddingHorizontal: 24,
    backgroundColor: "#fff",
    marginTop: 20,
    borderRadius: 8,
    marginHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3.84,
    elevation: 2,
  },
  emptyBillText: {
    fontSize: 20,
    color: "#333",
    fontWeight: "bold",
    marginTop: 16,
  },
  emptyBillSubText: {
    fontSize: 16,
    color: "#999",
    marginTop: 8,
    textAlign: "center",
  },
});

export default QRBillScreen;
