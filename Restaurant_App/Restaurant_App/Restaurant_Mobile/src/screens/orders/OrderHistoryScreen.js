import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  RefreshControl,
  FlatList,
  Image,
} from "react-native";
import { Text, ActivityIndicator, Chip } from "react-native-paper";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useDispatch, useSelector } from "react-redux";
import { formatCurrency, getProductImageUrl } from "../../utils/formatters";
import { getBill } from "../../store/slices/orderSlice";
import { useSocket } from "../../socket/providers/SocketProvider";
import { SOCKET_EVENTS } from "../../socket/config/socketConfig";
import Toast from "react-native-toast-message";

// Status options for filter
const statusOptions = [
  { id: -1, label: "Tất cả", icon: "filter-variant", color: "#666666" },
  { id: 0, label: "Chờ xác nhận", icon: "clock-outline", color: "#F59E0B" },
  {
    id: 1,
    label: "Chờ giao hàng",
    icon: "check-circle-outline",
    color: "#2196F3",
  },
  { id: 2, label: "Đang giao", icon: "food", color: "#FF9800" },
  { id: 3, label: "Hoàn thành", icon: "check-circle", color: "#4CAF50" },
  { id: 4, label: "Đã đánh giá", icon: "star", color: "#FFD700" },
  { id: 5, label: "Đã hủy", icon: "close-circle", color: "#F44336" },
];

// Helper function to convert hex to rgba
const hexToRgba = (hex, alpha = 1) => {
  // Remove the # if it exists
  hex = hex.replace("#", "");

  // Parse the hex values
  let r, g, b;
  if (hex.length === 3) {
    r = parseInt(hex[0] + hex[0], 16);
    g = parseInt(hex[1] + hex[1], 16);
    b = parseInt(hex[2] + hex[2], 16);
  } else {
    r = parseInt(hex.substring(0, 2), 16);
    g = parseInt(hex.substring(2, 4), 16);
    b = parseInt(hex.substring(4, 6), 16);
  }

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const OrderStatusChip = ({ status }) => {
  let color = "#666";
  let label = "Không xác định";
  let icon = "help-circle";

  switch (parseInt(status)) {
    case 0:
      color = "#F59E0B";
      label = "Chờ xác nhận";
      icon = "clock-outline";
      break;
    case 1:
      color = "#2196F3";
      label = "Chờ giao hàng";
      icon = "check-circle-outline";
      break;
    case 2:
      color = "#FF9800";
      label = "Đang giao";
      icon = "food";
      break;
    case 3:
      color = "#4CAF50";
      label = "Hoàn thành";
      icon = "truck-delivery";
      break;
    case 4:
      color = "#FFD700";
      label = "Đã đánh giá";
      icon = "star";
      break;
    case 5:
      color = "#F44336";
      label = "Đã hủy";
      icon = "close-circle";
      break;
  }

  return (
    <Chip
      icon={() => <Icon name={icon} size={16} color={color} />}
      style={[styles.statusChip, { borderColor: color }]}
      textStyle={{ color, fontSize: 12 }}
    >
      {label}
    </Chip>
  );
};

const OrderHistoryScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { on, off } = useSocket();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState(-1); // -1 for all orders
  const orderData = useSelector((state) => state.order.bill?.[1] || []);
  const token = useSelector((state) => state.auth.token);

  // Calculate order counts for each status
  const getStatusCounts = () => {
    const counts = { "-1": orderData.length };
    statusOptions.forEach((status) => {
      if (status.id !== -1) {
        counts[status.id] = orderData.filter(
          (order) => parseInt(order.Status) === status.id
        ).length;
      }
    });
    return counts;
  };

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      if (!token) return;
      await dispatch(getBill(token)).unwrap();
      console.log("OrderHistoryScreen - Orders loaded successfully");
    } catch (error) {
      console.error("OrderHistoryScreen - Error loading orders:", error);
    } finally {
      setLoading(false);
    }
  }, [dispatch, token]);

  // Socket event listener setup
  useEffect(() => {
    console.log("OrderHistoryScreen - Setting up socket listeners");

    const handleBillUpdate = () => {
      console.log(
        "OrderHistoryScreen - Bill update received, reloading orders"
      );
      loadOrders();
    };

    on(SOCKET_EVENTS.REP_UPDATE_BILL, handleBillUpdate);

    // Cleanup function
    return () => {
      console.log("OrderHistoryScreen - Cleaning up socket listeners");
      off(SOCKET_EVENTS.REP_UPDATE_BILL, handleBillUpdate);
    };
  }, [on, off, loadOrders]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  }, [loadOrders]);

  const handleViewOrderDetail = (order) => {
    try {
      const orderItems = JSON.parse(order.Data);
      navigation.navigate("OrderDetail", {
        orderId: order.Id,
        orderData: order,
        orderItems: orderItems,
      });
    } catch (error) {
      console.error("Error parsing order data:", error);
      // Fall back to just passing the ID if parsing fails
      navigation.navigate("OrderDetail", { orderId: order.Id });
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";

    const dateParts = dateString.split("-");
    if (dateParts.length !== 3) return dateString;

    return `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}`;
  };

  const getItemCount = (dataString) => {
    try {
      const items = JSON.parse(dataString);
      return items.length;
    } catch (error) {
      return 0;
    }
  };

  // Filter orders based on selected status
  const filteredOrders =
    selectedStatus === -1
      ? orderData
      : orderData.filter((order) => parseInt(order.Status) === selectedStatus);

  const renderStatusFilter = () => {
    const statusCounts = getStatusCounts();

    return (
      <View style={styles.filterContainer}>
        <Text style={styles.filterTitle}>Lọc theo trạng thái</Text>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={statusOptions}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.chipContainer}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setSelectedStatus(item.id)}
              style={styles.chipTouchable}
            >
              <View style={styles.chipWithBadge}>
                <Chip
                  icon={() => (
                    <Icon name={item.icon} size={16} color={item.color} />
                  )}
                  style={[
                    styles.filterChip,
                    selectedStatus === item.id && {
                      backgroundColor: hexToRgba(item.color, 0.12),
                      borderColor: item.color,
                    },
                  ]}
                  textStyle={{
                    color: selectedStatus === item.id ? item.color : "#666",
                    fontWeight: selectedStatus === item.id ? "bold" : "normal",
                  }}
                >
                  {item.label}
                </Chip>
                {statusCounts[item.id] > 0 && (
                  <View
                    style={[
                      styles.badge,
                      {
                        backgroundColor: item.color,
                      },
                    ]}
                  >
                    <Text style={styles.badgeText}>
                      {statusCounts[item.id]}
                    </Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          )}
        />
      </View>
    );
  };

  const renderOrderProducts = (dataString) => {
    try {
      const products = JSON.parse(dataString);

      // Only show up to 3 products in the list view
      const displayProducts = products.slice(0, 3);
      const remainingCount = products.length - 3;

      return (
        <View style={styles.productsContainer}>
          {displayProducts.map((product, index) => (
            <View key={`${product.Id}-${index}`} style={styles.productItem}>
              <Image
                source={{ uri: getProductImageUrl(product.Img) }}
                style={styles.productImage}
                resizeMode="cover"
              />
              <View style={styles.productDetails}>
                <Text style={styles.productName} numberOfLines={1}>
                  {product.Name}
                </Text>
                <View style={styles.productInfo}>
                  <Text style={styles.productCategory}>{product.NameCate}</Text>
                  <View style={styles.quantityPrice}>
                    <Text style={styles.quantity}>x{product.sl}</Text>
                    <Text style={styles.productPrice}>
                      {formatCurrency(product.Price)}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          ))}

          {remainingCount > 0 && (
            <TouchableOpacity
              style={styles.moreProductsButton}
              onPress={() =>
                handleViewOrderDetail(
                  JSON.parse(dataString)[0].IdBill
                    ? filteredOrders.find(
                        (o) => o.Id === JSON.parse(dataString)[0].IdBill
                      )
                    : filteredOrders.find((o) => o.Data === dataString)
                )
              }
            >
              <Text style={styles.moreProductsText}>
                +{remainingCount} món khác
              </Text>
            </TouchableOpacity>
          )}
        </View>
      );
    } catch (error) {
      console.error("Error parsing order products:", error);
      return null;
    }
  };

  const handleCommentPress = (order) => {
    try {
      const products = JSON.parse(order.Data);
      navigation.navigate("Comment", { order, products });
    } catch (error) {
      console.error("Error parsing order data:", error);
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
        <Text style={styles.headerTitle}>LỊCH SỬ ĐƠN HÀNG</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Status Filter */}
      {renderStatusFilter()}

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {Array.isArray(filteredOrders) && filteredOrders.length > 0 ? (
          filteredOrders.map((order) => (
            <TouchableOpacity
              key={order.Id}
              style={styles.orderCard}
              onPress={() => handleViewOrderDetail(order)}
            >
              <View style={styles.orderHeader}>
                <Text style={styles.orderId}>Đơn hàng #{order.Id}</Text>
                <OrderStatusChip status={order.Status} />
              </View>

              <View style={styles.orderInfo}>
                <View style={styles.infoRow}>
                  <Icon name="calendar" size={16} color="#666" />
                  <Text style={styles.infoText}>
                    {formatDate(order.DateOnly)}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Icon name="food" size={16} color="#666" />
                  <Text style={styles.infoText}>
                    {getItemCount(order.Data)} món
                  </Text>
                </View>
              </View>

              {renderOrderProducts(order.Data)}

              <View style={styles.orderFooter}>
                <Text style={styles.totalAmount}>
                  {formatCurrency(order.TotalPrice)}
                </Text>
                <View style={styles.footerActions}>
                  {parseInt(order.Status) === 3 && (
                    <TouchableOpacity
                      style={styles.commentButton}
                      onPress={() => handleCommentPress(order)}
                    >
                      <Icon name="star-outline" size={20} color="#e67e22" />
                      <Text style={styles.commentButtonText}>Đánh giá</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={styles.detailButton}
                    onPress={() => handleViewOrderDetail(order)}
                  >
                    <Text style={styles.detailButtonText}>Chi tiết</Text>
                    <Icon name="chevron-right" size={20} color="#666" />
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Icon name="food-off" size={64} color="#ccc" />
            <Text style={styles.emptyText}>
              {selectedStatus === -1
                ? "Chưa có đơn hàng nào"
                : "Không tìm thấy đơn hàng nào với trạng thái này"}
            </Text>
          </View>
        )}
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
  },
  orderCard: {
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
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  orderId: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  statusChip: {
    backgroundColor: "transparent",
    borderWidth: 1,
  },
  orderInfo: {
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  infoText: {
    marginLeft: 8,
    fontSize: 14,
    color: "#666",
    flex: 1,
  },
  orderFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: 12,
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#e67e22",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 32,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
  },
  filterContainer: {
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  filterTitle: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#333",
  },
  chipContainer: {
    paddingRight: 16,
    paddingVertical: 4,
  },
  chipWithBadge: {
    flexDirection: "row",
    alignItems: "center",
    position: "relative",
  },
  badge: {
    position: "absolute",
    top: -8,
    right: 0,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: "#fff",
  },
  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  filterChip: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    marginRight: 8,
    paddingRight: 12,
  },
  chipTouchable: {
    marginBottom: 4,
    paddingTop: 8,
    paddingRight: 8,
  },
  productsContainer: {
    marginTop: 12,
    marginBottom: 12,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: 12,
  },
  productItem: {
    flexDirection: "row",
    marginBottom: 8,
    alignItems: "center",
  },
  productImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: "#f5f5f5",
  },
  productDetails: {
    flex: 1,
    marginLeft: 12,
  },
  productName: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
    marginBottom: 4,
  },
  productInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  productCategory: {
    fontSize: 12,
    color: "#666",
  },
  quantityPrice: {
    flexDirection: "row",
    alignItems: "center",
  },
  quantity: {
    fontSize: 12,
    color: "#666",
    marginRight: 8,
  },
  productPrice: {
    fontSize: 13,
    fontWeight: "500",
    color: "#e67e22",
  },
  footerActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  commentButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff3e0",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#e67e22",
  },
  commentButtonText: {
    color: "#e67e22",
    fontSize: 12,
    fontWeight: "500",
    marginLeft: 4,
  },
  moreProductsButton: {
    alignSelf: "flex-end",
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "#f5f5f5",
    borderRadius: 16,
    marginTop: 8,
  },
  moreProductsText: {
    color: "#666",
    fontSize: 12,
    fontWeight: "500",
  },
  detailButton: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 8,
  },
  detailButtonText: {
    color: "#666",
    fontSize: 14,
    marginRight: 4,
  },
});

export default OrderHistoryScreen;
