import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  StatusBar,
  Platform,
  Modal,
  TouchableWithoutFeedback,
  TextInput,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Toast from "react-native-toast-message";
import { useOrderSocket } from "../../socket";
import {
  selectCart,
  selectCartTotal,
  selectCartCount,
  selectTableId,
  selectProductInBill,
  selectToken,
  selectOrderSubmitted,
} from "../../store/selectors/qrSelectors";
import {
  addToCart,
  decreaseQuantity,
  removeFromCart,
  clearCart,
  submitBillOrder,
} from "../../store/slices/qrSlice";
import { formatCurrency, getProductImageUrl } from "../../utils/formatters";

const QRCartScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [clearCartModalVisible, setClearCartModalVisible] = useState(false);
  const [checkNote, setCheckNote] = useState(false);

  // Use the OrderSocketProvider instead of direct socket
  const { isConnected, createProductTable, notifyNewBill, lastOrderUpdate } =
    useOrderSocket();

  const cartItems = useSelector(selectCart);
  const cartTotal = useSelector(selectCartTotal);
  const cartCount = useSelector(selectCartCount);
  const tableId = useSelector(selectTableId);
  const token = useSelector(selectToken);
  // Debug socket connection when component mounts
  useEffect(() => {
    console.log("QRCartScreen - OrderSocket Connected:", isConnected);
    console.log("QRCartScreen - TableId:", tableId);

    return () => {
      console.log("QRCartScreen - Unmounting, cleaning up");
    };
  }, [isConnected, tableId]);

  // Listen for order updates
  useEffect(() => {
    if (lastOrderUpdate) {
      console.log(
        "QRCartScreen - Received order update:",
        lastOrderUpdate.type
      );
    }
  }, [lastOrderUpdate]);

  const handleIncrementQuantity = (productId) => {
    const product = cartItems.find((item) => item.Id === productId);
    if (product) {
      dispatch(addToCart(product));
    }
  };

  const handleDecrementQuantity = (productId) => {
    dispatch(decreaseQuantity(productId));
  };

  const handleRemoveItem = (productId, productName) => {
    setSelectedItem({ id: productId, name: productName });
    setDeleteModalVisible(true);
  };

  const confirmRemoveItem = () => {
    if (selectedItem) {
      dispatch(removeFromCart(selectedItem.id));
      Toast.show({
        type: "success",
        text1: "Đã xóa món",
        text2: `"${selectedItem.name}" đã được xóa khỏi giỏ hàng`,
        position: "bottom",
        visibilityTime: 2000,
      });
    }
    setDeleteModalVisible(false);
    setSelectedItem(null);
  };

  const handleClearCart = () => {
    if (cartItems.length === 0) return;
    setClearCartModalVisible(true);
  };

  const confirmClearCart = () => {
    dispatch(clearCart());
    setClearCartModalVisible(false);
    Toast.show({
      type: "success",
      text1: "Đã xóa giỏ hàng",
      text2: "Tất cả món đã được xóa khỏi giỏ hàng",
      position: "bottom",
      visibilityTime: 2000,
    });
  };

  const renderCartItem = ({ item }) => (
    <View style={styles.cartItem}>
      <View style={styles.cartItemLeft}>
        <Image
          source={{ uri: getProductImageUrl(item.Img) }}
          style={styles.itemImage}
        />
        <View style={styles.itemNameContainer}>
          <Text style={styles.itemName} numberOfLines={2}>
            {item.Name}
          </Text>
          {item.NameCate && (
            <Text style={styles.itemOptions}>{item.NameCate}</Text>
          )}
        </View>
      </View>

      <View style={styles.quantityControl}>
        <TouchableOpacity
          style={styles.quantityButton}
          onPress={() => handleDecrementQuantity(item.Id)}
        >
          <Icon name="minus" size={16} color="#e67e22" />
        </TouchableOpacity>

        <Text style={styles.quantityText}>{item.quantity}</Text>

        <TouchableOpacity
          style={styles.quantityButton}
          onPress={() => handleIncrementQuantity(item.Id)}
        >
          <Icon name="plus" size={16} color="#e67e22" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const showConfirmModal = () => {
    setConfirmModalVisible(true);
  };

  const handleCheckout = async () => {
    console.log("QRCartScreen - handleCheckout triggered");

    // Prepare order data
    const orderData = {
      TotalPrice: cartTotal,
      token: token,
      Data: cartItems.map((item) => ({
        Id: item.Id,
        quantity: item.quantity,
        Note: "",
        Status: 0,
      })),
    };

    const response = await dispatch(submitBillOrder(orderData)).unwrap();

    if (response.massege != "Thanh cong") {
      Toast.show({
        type: "error",
        text1: "Lỗi đặt món",
        text2: "Không thể tạo đơn hàng, vui lòng thử lại",
        position: "bottom",
        visibilityTime: 2000,
      });
    }
    if (!isConnected) {
      console.log("QRCartScreen - Socket not connected");
      dispatch(clearCart());
      setConfirmModalVisible(false);
      navigation.navigate("QRBill");
      Toast.show({
        type: "warning",
        text1: "Không thể kết nối",
        text2: "Đơn hàng đã được lưu, nhưng không thể gửi đến nhà bếp",
        position: "bottom",
        visibilityTime: 3000,
      });
    }

    console.log("QRCartScreen - Sending order to socket server");
    notifyNewBill();
    // Clear cart and close modal
    dispatch(clearCart());
    setConfirmModalVisible(false);

    Toast.show({
      type: "success",
      text1: "Đặt món thành công",
      text2: "Đơn hàng của bạn đã được gửi đến nhà bếp!",
      position: "bottom",
      visibilityTime: 2000,
    });

    console.log("QRCartScreen - Navigating to QRBill");
    navigation.navigate("QRBill");
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0 },
      ]}
    >
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />

      {/* Header - redesigned to match webapp */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Giỏ hàng</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={{ marginLeft: 15 }}
            onPress={handleClearCart}
          >
            <Icon
              name="trash-can-outline"
              size={24}
              color={cartItems.length > 0 ? "#ff6b6b" : "#ccc"}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Delivery Option */}
      <View style={styles.deliveryOptions}>
        <TouchableOpacity style={styles.deliveryOptionButton}>
          <Text style={styles.deliveryOptionText}>Deliver</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.deliveryOptionButton, styles.deliveryOptionActive]}
        >
          <Text style={styles.deliveryOptionActiveText}>Pick Up</Text>
        </TouchableOpacity>
      </View>

      {/* Restaurant Info */}
      <View style={styles.restaurantInfo}>
        <Text style={styles.restaurantName}>GoGi House</Text>
        <View style={styles.addressContainer}>
          <Text style={styles.addressLine}>TTTM Vincom</Text>
          <Text style={styles.addressDetails}>
            2 Đường Hùng Vương, Thới Bình, Ninh Kiều, Cần Thơ
          </Text>
        </View>
        <View style={styles.actionButtonsContainer}>
          <TouchableOpacity style={styles.actionButton}>
            <Icon
              name="pencil-outline"
              size={16}
              color="#e67e22"
              style={{ marginRight: 4 }}
            />
            <Text style={styles.actionButtonText}>Edit Address</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setCheckNote(!checkNote)}
          >
            <Text style={styles.actionButtonText}>Add Note</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Table Info */}
      {/* {tableId && (
        <View style={styles.tableInfo}>
          <Icon name="table-chair" size={20} color="#e67e22" />
          <Text style={styles.tableText}>Bàn: {tableId}</Text>
        </View>
      )} */}

      {/* Danh sách món */}
      {cartItems.length > 0 ? (
        <>
          <FlatList
            data={cartItems}
            renderItem={renderCartItem}
            keyExtractor={(item) => item.Id.toString()}
            contentContainerStyle={styles.listContainer}
          />

          {cartItems.map((item) => (
            <View
              key={item.Id}
              style={
                checkNote ? styles.noteContainer : styles.noteContainerHidden
              }
            >
              <TextInput
                style={styles.noteInput}
                placeholder="Thêm ghi chú"
                placeholderTextColor="#999"
                multiline
              />
            </View>
          ))}
        </>
      ) : (
        <View style={styles.emptyCartContainer}>
          <Icon name="cart-outline" size={80} color="#ddd" />
          <Text style={styles.emptyCartText}>Giỏ hàng trống</Text>
          <TouchableOpacity
            style={styles.browseButton}
            onPress={() => navigation.navigate("QRResult")}
          >
            <Text style={styles.browseButtonText}>Xem Menu</Text>
          </TouchableOpacity>
        </View>
      )}

      {cartItems.length > 0 && (
        <View style={styles.checkoutContainer}>
          {/* 
          <View style={styles.paymentSummaryHeader}>
            <Text style={styles.paymentSummaryText}>Payment Summary</Text>
          </View>

          <View style={styles.totalContainer}>
            <Text style={styles.totalText}>Total Payment</Text>
            <Text style={styles.totalAmount}>{formatCurrency(cartTotal)}</Text>
          </View>
          */}

          <View style={styles.paymentMethodContainer}>
            <View style={styles.paymentMethodLeft}>
              <Icon
                name="medal"
                size={24}
                color="#c77d4d"
                style={styles.paymentIcon}
              />
              <Text style={styles.paymentMethodText}>Cash</Text>
              <Text style={styles.paymentAmount}>
                {formatCurrency(cartTotal)}
              </Text>
            </View>
            <Text style={styles.dotText}>...</Text>
          </View>

          <TouchableOpacity
            style={styles.orderButton}
            onPress={showConfirmModal}
          >
            <Text style={styles.orderButtonText}>Order</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Bottom Navigation */}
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
        <TouchableOpacity style={[styles.navButton, styles.activeNavButton]}>
          <View style={styles.cartIconContainer}>
            <Icon name="cart" size={24} color="#e67e22" />
            {cartCount > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>
                  {cartCount > 99 ? "99+" : cartCount}
                </Text>
              </View>
            )}
          </View>
          <Text style={styles.activeNavText}>Giỏ hàng</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigation.navigate("QRBill")}
        >
          <Icon name="receipt" size={24} color="#757575" />
          <Text style={styles.navText}>Hóa đơn</Text>
        </TouchableOpacity>
      </View>

      {/* Modal xác nhận đặt món - updated to match webapp style */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={confirmModalVisible}
        onRequestClose={() => setConfirmModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setConfirmModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContainer}>
                <View style={styles.modalHeader}>
                  <Icon name="food-fork-drink" size={40} color="#e67e22" />
                  <Text style={styles.modalTitle}>Xác nhận đặt món</Text>
                </View>
                <View style={styles.modalBody}>
                  <Text style={styles.modalText}>
                    Bạn có chắc chắn muốn đặt những món ăn này?
                  </Text>
                </View>
                <View style={styles.modalFooter}>
                  <TouchableOpacity
                    style={styles.modalCancelButton}
                    onPress={() => setConfirmModalVisible(false)}
                  >
                    <Text style={styles.modalCancelText}>Tư Chối</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.modalConfirmButton}
                    onPress={handleCheckout}
                  >
                    <Text style={styles.modalConfirmText}>Đồng Ý</Text>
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
        visible={deleteModalVisible}
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setDeleteModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContainer}>
                <View style={styles.modalHeader}>
                  <Icon name="delete-alert" size={40} color="#ff6b6b" />
                  <Text style={styles.modalTitle}>Xóa món</Text>
                </View>
                <View style={styles.modalBody}>
                  <Text style={styles.modalText}>
                    Bạn có chắc chắn muốn xóa món "{selectedItem?.name}"?
                  </Text>
                </View>
                <View style={styles.modalFooter}>
                  <TouchableOpacity
                    style={styles.modalCancelButton}
                    onPress={() => setDeleteModalVisible(false)}
                  >
                    <Text style={styles.modalCancelText}>Hủy</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.modalDeleteButton}
                    onPress={confirmRemoveItem}
                  >
                    <Text style={styles.modalDeleteText}>Xóa</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Modal xác nhận xóa giỏ hàng */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={clearCartModalVisible}
        onRequestClose={() => setClearCartModalVisible(false)}
      >
        <TouchableWithoutFeedback
          onPress={() => setClearCartModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContainer}>
                <View style={styles.modalHeader}>
                  <Icon name="cart-remove" size={40} color="#ff6b6b" />
                  <Text style={styles.modalTitle}>Xóa giỏ hàng</Text>
                </View>
                <View style={styles.modalBody}>
                  <Text style={styles.modalText}>
                    Bạn có chắc chắn muốn xóa tất cả món trong giỏ hàng?
                  </Text>
                </View>
                <View style={styles.modalFooter}>
                  <TouchableOpacity
                    style={styles.modalCancelButton}
                    onPress={() => setClearCartModalVisible(false)}
                  >
                    <Text style={styles.modalCancelText}>Hủy</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.modalDeleteButton}
                    onPress={confirmClearCart}
                  >
                    <Text style={styles.modalDeleteText}>Xóa tất cả</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    elevation: 2,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  tableInfo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff9f0",
    padding: 10,
    marginVertical: 8,
    borderRadius: 4,
    marginHorizontal: 16,
  },
  tableText: {
    marginLeft: 8,
    fontWeight: "bold",
    color: "#e67e22",
  },
  listContainer: {
    padding: 16,
    paddingBottom: 200, // Provide space for the payment container
  },
  cartItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    elevation: 1,
  },
  cartItemLeft: {
    flexDirection: "row",
    flex: 1,
  },
  itemImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginRight: 12,
  },
  itemNameContainer: {
    justifyContent: "center",
  },
  itemName: {
    width: "70%",
    fontWeight: "bold",
    fontSize: 14,
    color: "#333",
    marginBottom: 4,
  },
  itemOptions: {
    fontSize: 12,
    color: "#7b7b7b",
  },
  quantityControl: {
    flexDirection: "row",
    alignItems: "center",
  },
  quantityButton: {
    borderWidth: 1,
    borderColor: "#e67e22",
    borderRadius: 4,
    width: 28,
    height: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  quantityText: {
    marginHorizontal: 12,
    fontWeight: "600",
    fontSize: 15,
  },

  // Note styles
  noteContainer: {
    marginHorizontal: 16,
    marginBottom: 10,
    display: "flex",
  },
  noteContainerHidden: {
    display: "none",
  },
  noteInput: {
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 8,
    padding: 10,
    height: 80,
    textAlignVertical: "top",
  },

  // Checkout styles - redesigned to match webapp
  checkoutContainer: {
    position: "absolute",
    bottom: 70, // Bottom nav height
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    elevation: 8,
  },
  paymentSummaryHeader: {
    marginBottom: 10,
  },
  paymentSummaryText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  totalContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  totalText: {
    fontSize: 14,
    color: "#333",
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  paymentMethodContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  paymentMethodLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  paymentIcon: {
    marginRight: 8,
  },
  paymentMethodText: {
    marginRight: 8,
    fontWeight: "500",
  },
  paymentAmount: {
    color: "#333",
  },
  dotText: {
    color: "#999",
    fontSize: 18,
  },
  orderButton: {
    backgroundColor: "#e67e22",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
  },
  orderButtonText: {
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
  modalHeader: {
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 10,
    color: "#333",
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
  modalDeleteButton: {
    flex: 1,
    backgroundColor: "#ff6b6b",
    paddingVertical: 12,
    borderRadius: 8,
    marginLeft: 8,
    alignItems: "center",
  },
  modalDeleteText: {
    color: "#fff",
    fontWeight: "bold",
  },
  emptyCartContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  emptyCartText: {
    fontSize: 18,
    color: "#757575",
    marginTop: 16,
    marginBottom: 24,
  },
  browseButton: {
    backgroundColor: "#e67e22",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  browseButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },

  // Delivery options styles
  deliveryOptions: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginVertical: 12,
    backgroundColor: "#f7f7f7",
    borderRadius: 8,
    overflow: "hidden",
  },
  deliveryOptionButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
  },
  deliveryOptionActive: {
    backgroundColor: "#e67e22",
  },
  deliveryOptionText: {
    color: "#777",
    fontWeight: "500",
  },
  deliveryOptionActiveText: {
    color: "#fff",
    fontWeight: "500",
  },

  // Restaurant info styles
  restaurantInfo: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 12,
    backgroundColor: "#fff9f0",
    borderRadius: 8,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 6,
  },
  addressContainer: {
    marginBottom: 10,
  },
  addressLine: {
    fontSize: 14,
    color: "#555",
    marginBottom: 2,
  },
  addressDetails: {
    fontSize: 12,
    color: "#777",
  },
  actionButtonsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#f0e0d0",
    paddingTop: 10,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionButtonText: {
    color: "#e67e22",
    fontSize: 13,
  },
});

export default QRCartScreen;
