import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Image,
  Linking,
} from "react-native";
import { Text, Divider, Button, ActivityIndicator } from "react-native-paper";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useDispatch, useSelector } from "react-redux";
import { formatCurrency, getProductImageUrl } from "../../utils/formatters";
import { getBillDetail } from "../../store/slices/orderSlice";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from "react-native-toast-message";

const OrderStatusLabel = ({ status }) => {
  let color = "#666";
  let label = "Không xác định";

  switch (parseInt(status)) {
    case 0:
      color = "#F59E0B";
      label = "Chờ xác nhận";
      break;
    case 1:
      color = "#2196F3";
      label = "Chờ giao hàng";
      break;
    case 2:
      color = "#FF9800";
      label = "Đang giao";
      break;
    case 3:
      color = "#4CAF50";
      label = "Hoàn thành";
      break;
    case 4:
      color = "#8BC34A";
      label = "Đã đánh giá";
      break;
    case 5:
      color = "#F44336";
      label = "Đã hủy";
      break;
  }

  return <Text style={[styles.statusText, { color }]}>{label}</Text>;
};

const PaymentStatusLabel = ({ status }) => {
  let color = "#666";
  let label = "Không xác định";

  switch (parseInt(status)) {
    case 0:
      color = "#F59E0B";
      label = "Chưa thanh toán";
      break;
    case 1:
      color = "#4CAF50";
      label = "Đã thanh toán";
      break;
    case 2:
      color = "#2196F3";
      label = "Thanh toán khi nhận hàng";
      break;
  }

  return <Text style={[styles.statusText, { color }]}>{label}</Text>;
};

// Helper functions for status display
const getStatusIcon = (status) => {
  switch (parseInt(status)) {
    case 0:
      return "clock-outline";
    case 1:
      return "check-circle-outline";
    case 2:
      return "food";
    case 3:
      return "truck-delivery";
    case 4:
      return "check-circle";
    case 5:
      return "close-circle";
    default:
      return "help-circle";
  }
};

const getStatusMessage = (status) => {
  switch (parseInt(status)) {
    case 0:
      return "Đơn hàng đang chờ xác nhận";
    case 1:
      return "Đơn hàng đã được xác nhận";
    case 2:
      return "Đơn hàng đang được chuẩn bị";
    case 3:
      return "Đơn hàng đang được giao";
    case 4:
      return "Đơn hàng đã giao thành công";
    case 5:
      return "Đơn hàng đã bị hủy";
    default:
      return "Trạng thái không xác định";
  }
};

const getStatusBannerStyle = (status) => {
  switch (parseInt(status)) {
    case 0:
      return { backgroundColor: "#F59E0B" };
    case 1:
      return { backgroundColor: "#2196F3" };
    case 2:
      return { backgroundColor: "#FF9800" };
    case 3:
      return { backgroundColor: "#4CAF50" };
    case 4:
      return { backgroundColor: "#8BC34A" };
    case 5:
      return { backgroundColor: "#F44336" };
    default:
      return { backgroundColor: "#666666" };
  }
};

const OrderDetailScreen = ({ route, navigation }) => {
  const {
    orderId,
    orderData: passedOrderData,
    orderItems: passedOrderItems,
  } = route.params;
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(!passedOrderData);
  const [error, setError] = useState(null);
  const [orderData, setOrderData] = useState(passedOrderData || null);
  const [orderItems, setOrderItems] = useState(passedOrderItems || []);
  const [shippingInfo, setShippingInfo] = useState(null);
  const billDetailData = useSelector((state) => state.order.billDetail);

  useEffect(() => {
    // Always fetch bill details to get complete shipping information
    const fetchOrderDetail = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        await dispatch(
          getBillDetail({
            token,
            IdBill: orderId || orderData?.Id,
          })
        ).unwrap();

        if (!passedOrderData) {
          const fetchedOrderData = billDetailData?.data?.[0] || {};
          setOrderData(fetchedOrderData);

          // Parse order items from Data field
          const items = fetchedOrderData?.Data
            ? JSON.parse(fetchedOrderData.Data)
            : [];
          setOrderItems(items);
        }

        // Extract shipping information
        if (billDetailData?.data?.[0]) {
          setShippingInfo(billDetailData.data[0]);
        }

        setLoading(false);
      } catch (error) {
        console.error("Error fetching order details:", error);
        setError("Không thể tải thông tin đơn hàng");
        setLoading(false);
      }
    };

    fetchOrderDetail();
  }, [dispatch, orderId, passedOrderData, orderData?.Id]);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";

    const dateParts = dateString.split("-");
    if (dateParts.length !== 3) return dateString;

    return `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}`;
  };

  const handleCallSupport = () => {
    Linking.openURL("tel:+84123456789");
  };

  const navigateToComment = () => {
    try {
      if (orderItems.length > 0 && parseInt(orderData?.Status) === 4) {
        navigation.navigate("Comment", {
          order: orderData,
          products: orderItems,
        });
      } else if (parseInt(orderData?.Status) !== 4) {
        Toast.show({
          type: "info",
          text1: "Chưa thể đánh giá",
          text2: "Chỉ có thể đánh giá đơn hàng đã giao",
        });
      } else {
        Toast.show({
          type: "error",
          text1: "Lỗi",
          text2: "Không có sản phẩm để đánh giá",
        });
      }
    } catch (error) {
      console.error("Error navigating to comment:", error);
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: "Không thể mở trang đánh giá",
      });
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#e67e22" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Icon name="alert-circle" size={64} color="#F44336" />
        <Text style={styles.errorText}>{error}</Text>
        <Button
          mode="contained"
          onPress={() => navigation.goBack()}
          style={styles.errorButton}
        >
          Quay lại
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>CHI TIẾT ĐƠN HÀNG</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Order Status Banner */}
        <View
          style={[styles.statusBanner, getStatusBannerStyle(orderData?.Status)]}
        >
          <Icon
            name={getStatusIcon(orderData?.Status)}
            size={24}
            color="#fff"
          />
          <Text style={styles.statusBannerText}>
            {/* {getStatusMessage(orderData?.Status)} */}
            {orderData?.Status === 0
              ? "Chờ xác nhận"
              : orderData?.Status === 1
              ? "Chờ giao hàng"
              : orderData?.Status === 2
              ? "Đang giao"
              : orderData?.Status === 3
              ? "Hoàn thành đơn hàng"
              : orderData?.Status === 4
              ? "Đã hoàn thành và đánh giá"
              : orderData?.Status === 5
              ? "Đã hủy"
              : "Không xác định"}
          </Text>
        </View>

        {/* Order Info Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderWithIcon}>
              <Icon name="information" size={20} color="#e67e22" />
              <Text style={styles.cardTitle}>Thông tin đơn hàng</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Mã đơn hàng:</Text>
            <Text style={styles.infoValue}>#{orderData?.Id}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Ngày đặt:</Text>
            <Text style={styles.infoValue}>
              {formatDate(orderData?.DateOnly)}
            </Text>
          </View>

          {orderData?.PayMent && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Mã thanh toán:</Text>
              <Text style={styles.infoValue}>{orderData.PayMent}</Text>
            </View>
          )}
        </View>

        {/* Shipping Info */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderWithIcon}>
              <Icon name="map-marker" size={20} color="#e67e22" />
              <Text style={styles.cardTitle}>Thông tin giao hàng</Text>
            </View>
          </View>

          {shippingInfo?.Name && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Tên người nhận:</Text>
              <Text style={styles.infoValue}>{shippingInfo.Name}</Text>
            </View>
          )}

          {shippingInfo?.Sdt && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>SĐT:</Text>
              <Text style={styles.infoValue}>{shippingInfo.Sdt}</Text>
            </View>
          )}

          {shippingInfo?.Address && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Địa chỉ:</Text>
              <Text style={styles.infoValue}>{shippingInfo.Address}</Text>
            </View>
          )}

          {!shippingInfo?.Name &&
            !shippingInfo?.Sdt &&
            !shippingInfo?.Address && (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>
                  Không có thông tin giao hàng
                </Text>
              </View>
            )}
        </View>

        {/* Order Items */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderWithIcon}>
              <Icon name="food" size={20} color="#e67e22" />
              <Text style={styles.cardTitle}>Món đã đặt</Text>
            </View>
          </View>

          {orderItems && orderItems.length > 0 ? (
            orderItems.map((item, index) => (
              <View key={index}>
                <View style={styles.itemRow}>
                  <Image
                    source={{ uri: getProductImageUrl(item.Img) }}
                    style={styles.itemImage}
                    defaultSource={require("../../../assets/icon.png")}
                  />
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName}>{item.Name}</Text>
                    <Text style={styles.itemCategory}>{item.NameCate}</Text>
                    <View style={styles.itemPriceRow}>
                      <Text style={styles.itemPrice}>
                        {formatCurrency(item.Price)}
                      </Text>
                      <View style={styles.itemQuantity}>
                        <Text style={styles.quantityText}>x{item.sl}</Text>
                      </View>
                    </View>
                  </View>
                </View>
                {index < orderItems.length - 1 && (
                  <Divider style={styles.itemDivider} />
                )}
              </View>
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Không có thông tin món ăn</Text>
            </View>
          )}
        </View>

        {/* Price Summary */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderWithIcon}>
              <Icon name="receipt" size={20} color="#e67e22" />
              <Text style={styles.cardTitle}>Tổng cộng</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Tổng tiền hàng:</Text>
            <Text style={styles.infoValue}>
              {formatCurrency(orderData?.TotalPrice || 0)}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Phí vận chuyển:</Text>
            <Text style={styles.infoValue}>
              {formatCurrency(orderData?.ShippingFee || 0)}
            </Text>
          </View>

          {orderData?.PriceVoucher > 0 && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Giảm giá:</Text>
              <Text style={[styles.infoValue, { color: "#e67e22" }]}>
                - {formatCurrency(orderData.PriceVoucher)}
              </Text>
            </View>
          )}

          <Divider style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.totalLabel}>Thành tiền:</Text>
            <Text style={styles.totalValue}>
              {formatCurrency(orderData?.TotalPrice || 0)}
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtonsContainer}>
          {/* Comment Button - Only show for delivered orders */}
          {parseInt(orderData?.Status) === 3 && (
            <Button
              mode="contained"
              icon="star"
              onPress={navigateToComment}
              style={[styles.actionButton, styles.commentButton]}
              contentStyle={styles.buttonContent}
            >
              Đánh giá
            </Button>
          )}

          {/* Support Button */}
          <Button
            mode="outlined"
            icon="phone"
            onPress={handleCallSupport}
            style={[styles.actionButton, styles.supportButton]}
            contentStyle={styles.buttonContent}
          >
            Liên hệ hỗ trợ
          </Button>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginTop: 16,
    marginBottom: 24,
  },
  errorButton: {
    backgroundColor: "#e67e22",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: StatusBar.currentHeight + 10,
    paddingBottom: 10,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  scrollView: {
    flex: 1,
    padding: 16,
    marginBottom: 30,
  },
  statusBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  statusBannerText: {
    color: "#fff",
    fontWeight: "bold",
    marginLeft: 8,
    fontSize: 14,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardHeader: {
    marginBottom: 16,
  },
  cardHeaderWithIcon: {
    flexDirection: "row",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginLeft: 8,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: "#666",
  },
  infoValue: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
    maxWidth: "60%",
    textAlign: "right",
  },
  statusText: {
    fontSize: 14,
    fontWeight: "bold",
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  totalValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#e67e22",
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  itemImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
  },
  itemInfo: {
    flex: 1,
    marginLeft: 12,
  },
  itemName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  itemCategory: {
    fontSize: 12,
    color: "#666",
    marginBottom: 8,
  },
  itemPriceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  itemPrice: {
    fontSize: 14,
    color: "#e67e22",
    fontWeight: "500",
  },
  itemQuantity: {
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  quantityText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
  },
  itemDivider: {
    marginVertical: 8,
  },
  actionButtonsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 16,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  buttonContent: {
    paddingVertical: 6,
  },
  commentButton: {
    backgroundColor: "#e67e22",
  },
  supportButton: {
    borderColor: "#e67e22",
    borderWidth: 1,
  },
  emptyContainer: {
    alignItems: "center",
    padding: 20,
  },
  emptyText: {
    color: "#666",
    fontSize: 14,
  },
});

export default OrderDetailScreen;
