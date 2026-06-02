import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  StatusBar,
  Alert,
  Modal,
} from "react-native";
import { Text, Divider, ActivityIndicator, Checkbox } from "react-native-paper";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useDispatch, useSelector } from "react-redux";
import { formatCurrency, getProductImageUrl } from "../../utils/formatters";
import {
  fetchCartItems,
  removeFromCart,
  addToCart,
} from "../../store/slices/cartSlice";
import {
  selectCartItems,
  selectCartLoading,
  selectRemoveFromCartLoading,
  selectAddToCartLoading,
} from "../../store/selectors/cartSelectors";
import axios from "axios";
import { BASE_URL } from "../../../BASE_URL";
import { selectToken } from "../../store/selectors/authSelectors";

const CartScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const loading = useSelector(selectCartLoading);
  const removeLoading = useSelector(selectRemoveFromCartLoading);
  const addToCartLoading = useSelector(selectAddToCartLoading);
  const [productToRemove, setProductToRemove] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  const token = useSelector(selectToken);
  const [addingProductId, setAddingProductId] = useState(null);

  useEffect(() => {
    loadCartData();
    fetchRecommendations();
  }, []);

  useEffect(() => {
    if (cartItems && Array.isArray(cartItems)) {
      setSelectedItems([]);
      setSelectAll(false);
    }
  }, [cartItems]);

  const loadCartData = useCallback(() => {
    dispatch(fetchCartItems());
  }, [dispatch]);

  const toggleSelectItem = (itemId) => {
    setSelectedItems((prevSelected) => {
      if (prevSelected.includes(itemId)) {
        const newSelected = prevSelected.filter((id) => id !== itemId);
        setSelectAll(false);
        return newSelected;
      } else {
        const newSelected = [...prevSelected, itemId];
        if (newSelected.length === cartItems.length) {
          setSelectAll(true);
        }
        return newSelected;
      }
    });
  };

  const toggleSelectAll = () => {
    if (selectAll) {
      setSelectedItems([]);
      setSelectAll(false);
    } else {
      const allItemIds = cartItems.map((item) => item.Id);
      setSelectedItems(allItemIds);
      setSelectAll(true);
    }
  };

  const getTotalPrice = () => {
    if (!cartItems || !Array.isArray(cartItems)) return 0;

    return cartItems
      .filter((item) => selectedItems.includes(item.Id))
      .reduce((total, item) => total + (item.Price || 0), 0);
  };

  const getTotalItems = () => {
    if (!cartItems || !Array.isArray(cartItems)) return 0;

    return cartItems.filter((item) => selectedItems.includes(item.Id)).length;
  };

  const handleRemoveItem = (productId) => {
    const product = cartItems.find((item) => item.Id === productId);
    if (product) {
      setProductToRemove(product);
      setShowConfirmModal(true);
    }
  };

  const confirmRemove = () => {
    if (productToRemove) {
      dispatch(removeFromCart(productToRemove.Id));
      setSelectedItems((prev) =>
        prev.filter((id) => id !== productToRemove.Id)
      );
      setShowConfirmModal(false);
      setProductToRemove(null);
    }
  };

  const cancelRemove = () => {
    setShowConfirmModal(false);
    setProductToRemove(null);
  };

  const handleCheckout = () => {
    if (selectedItems.length === 0) {
      Alert.alert(
        "Thông báo",
        "Vui lòng chọn ít nhất một sản phẩm để đặt hàng!"
      );
      return;
    }

    const selectedProducts = cartItems.filter((item) =>
      selectedItems.includes(item.Id)
    );
    navigation.navigate("Checkout", { selectedProducts });
  };

  const fetchRecommendations = async () => {
    try {
      setLoadingRecommendations(true);
      if (!token) return;

      const response = await axios.get(
        `${BASE_URL}/recommendersystem?token=${token}`
      );
      console.log("CartScreen - Recommendation API response:", response.data);

      if (
        response.data &&
        response.data.data &&
        Array.isArray(response.data.data)
      ) {
        console.log(
          "CartScreen - Number of recommended items:",
          response.data.data.length
        );
        setRecommendedProducts(response.data.data);
      }
    } catch (error) {
      console.error("CartScreen - Error fetching recommendations:", error);
    } finally {
      setLoadingRecommendations(false);
    }
  };

  const handleAddToCart = useCallback(
    (productId) => {
      setAddingProductId(productId);
      dispatch(addToCart(productId));
    },
    [dispatch]
  );

  const renderCartItem = ({ item }) => (
    <View style={styles.cartItem}>
      <TouchableOpacity
        style={styles.checkboxContainer}
        onPress={() => toggleSelectItem(item.Id)}
      >
        <Checkbox
          status={selectedItems.includes(item.Id) ? "checked" : "unchecked"}
          color="#e67e22"
        />
      </TouchableOpacity>

      <Image
        source={{ uri: getProductImageUrl(item.Img) }}
        style={styles.itemImage}
        resizeMode="cover"
      />

      <View style={styles.itemDetails}>
        <Text style={styles.itemName} numberOfLines={2}>
          {item.Name}
        </Text>
        <Text style={styles.itemPrice}>{formatCurrency(item.Price)}</Text>
      </View>

      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => handleRemoveItem(item.Id)}
        disabled={removeLoading}
      >
        <Icon name="trash-can-outline" size={22} color="#999" />
      </TouchableOpacity>
    </View>
  );

  const renderRecommendedItem = ({ item }) => (
    <TouchableOpacity
      style={styles.recommendedItem}
      onPress={() => navigation.navigate("ProductDetail", { product: item })}
    >
      <Image
        source={{ uri: getProductImageUrl(item.Img) }}
        style={styles.recommendedImage}
        resizeMode="cover"
      />
      <View style={styles.recommendedDetails}>
        <Text style={styles.recommendedName} numberOfLines={2}>
          {item.Name}
        </Text>
        <Text style={styles.recommendedCategory}>
          {item.NameCate || "Không phân loại"}
        </Text>

        <View style={styles.ratingContainer}>
          <Icon name="star" size={14} color="#FFD700" />
          <Text style={styles.ratingText}>
            {item.Star ? item.Star.toFixed(1) : "0.0"}
          </Text>
          <Text style={styles.salesText}>Đã bán: {item.Sales || "0"}</Text>
        </View>

        <View style={styles.priceContainer}>
          <Text style={styles.recommendedPrice}>
            {formatCurrency(item.Price)}
          </Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={(e) => {
              e.stopPropagation();
              handleAddToCart(item.Id);
            }}
            disabled={addToCartLoading && addingProductId === item.Id}
          >
            {addToCartLoading && addingProductId === item.Id ? (
              <ActivityIndicator size={14} color="#fff" />
            ) : (
              <Icon name="plus" size={16} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  const isCartEmpty =
    !cartItems || !Array.isArray(cartItems) || cartItems.length === 0;

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor="#fff"
        barStyle="dark-content"
        translucent={true}
      />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Giỏ hàng</Text>
        <View style={{ width: 24 }} />
      </View>

      {loading ? (
        <ActivityIndicator style={styles.loader} size="large" color="#e67e22" />
      ) : isCartEmpty ? (
        <View style={styles.emptyContainer}>
          <Icon name="cart-outline" size={80} color="#ccc" />
          <Text style={styles.emptyText}>Giỏ hàng của bạn đang trống</Text>
          <TouchableOpacity
            style={styles.continueShoppingButton}
            onPress={() => navigation.navigate("Home")}
          >
            <Text style={styles.continueShoppingText}>Tiếp tục mua sắm</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {/* Select All Row */}
          <View style={styles.selectAllContainer}>
            <TouchableOpacity
              style={styles.selectAllRow}
              onPress={toggleSelectAll}
            >
              <Checkbox
                status={selectAll ? "checked" : "unchecked"}
                color="#e67e22"
              />
              <Text style={styles.selectAllText}>Chọn tất cả</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={cartItems}
            renderItem={renderCartItem}
            keyExtractor={(item) =>
              item.Id?.toString() || Math.random().toString()
            }
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.cartList}
            ItemSeparatorComponent={() => <Divider style={styles.divider} />}
            ListFooterComponent={() => (
              <>
                {recommendedProducts.length > 0 && (
                  <View style={styles.recommendedSection}>
                    <Text style={styles.recommendedTitle}>
                      Có thể bạn sẽ thích
                    </Text>
                    {loadingRecommendations ? (
                      <ActivityIndicator
                        color="#e67e22"
                        style={styles.recommendedLoader}
                      />
                    ) : (
                      <FlatList
                        data={recommendedProducts}
                        renderItem={renderRecommendedItem}
                        keyExtractor={(item) => `recommended-${item.Id}`}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.recommendedList}
                      />
                    )}
                  </View>
                )}
                <View style={{ height: 100 }} />
              </>
            )}
          />

          {/* Summary */}
          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryInfo}>
                <Text style={styles.summaryText}>
                  Đã chọn: {selectedItems.length}/{cartItems.length}
                </Text>
                <Text style={styles.summaryTotal}>
                  Tổng tiền: {formatCurrency(getTotalPrice())}
                </Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.checkoutButton,
                  selectedItems.length === 0 && styles.checkoutButtonDisabled,
                ]}
                onPress={handleCheckout}
                disabled={selectedItems.length === 0}
              >
                <Text style={styles.checkoutButtonText}>
                  Đặt hàng ({getTotalItems()})
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}

      {/* Confirmation Modal */}
      <Modal
        visible={showConfirmModal}
        transparent={true}
        animationType="fade"
        onRequestClose={cancelRemove}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Icon name="alert-circle-outline" size={32} color="#e67e22" />
              <Text style={styles.modalTitle}>Xác nhận xóa sản phẩm</Text>
            </View>

            {productToRemove && (
              <View style={styles.modalProductInfo}>
                <Image
                  source={{ uri: getProductImageUrl(productToRemove.Img) }}
                  style={styles.modalProductImage}
                  resizeMode="cover"
                />
                <View style={styles.modalProductDetails}>
                  <Text style={styles.modalProductName} numberOfLines={2}>
                    {productToRemove.Name}
                  </Text>
                  <Text style={styles.modalProductPrice}>
                    {formatCurrency(productToRemove.Price)}
                  </Text>
                </View>
              </View>
            )}

            <Text style={styles.modalMessage}>
              Bạn có chắc muốn xóa sản phẩm này khỏi giỏ hàng?
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={cancelRemove}
              >
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={confirmRemove}
                disabled={removeLoading}
              >
                {removeLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.confirmButtonText}>Xóa</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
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
  selectAllContainer: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  selectAllRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  selectAllText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    marginTop: 16,
    marginBottom: 24,
    textAlign: "center",
  },
  continueShoppingButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: "#e67e22",
    borderRadius: 8,
  },
  continueShoppingText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  cartList: {
    padding: 16,
  },
  cartItem: {
    flexDirection: "row",
    marginVertical: 8,
    alignItems: "center",
  },
  checkboxContainer: {
    marginRight: 8,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  itemDetails: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "space-between",
  },
  itemName: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: "500",
    color: "#e67e22",
  },
  removeButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  divider: {
    marginVertical: 8,
    backgroundColor: "#eee",
  },
  summary: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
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
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryInfo: {
    flex: 1,
  },
  summaryText: {
    fontSize: 13,
    color: "#666",
    marginBottom: 2,
  },
  summaryTotal: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#e67e22",
  },
  checkoutButton: {
    height: 44,
    backgroundColor: "#e67e22",
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    marginLeft: 12,
  },
  checkoutButtonDisabled: {
    backgroundColor: "#cccccc",
  },
  checkoutButtonText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#fff",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "85%",
    backgroundColor: "white",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
  },
  modalHeader: {
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginTop: 8,
  },
  modalMessage: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginVertical: 16,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#f2f2f2",
    marginRight: 8,
  },
  confirmButton: {
    backgroundColor: "#e67e22",
    marginLeft: 8,
  },
  cancelButtonText: {
    color: "#666",
    fontWeight: "500",
    fontSize: 14,
  },
  confirmButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  modalProductInfo: {
    flexDirection: "row",
    width: "100%",
    marginBottom: 8,
    padding: 8,
    backgroundColor: "#f9f9f9",
    borderRadius: 8,
  },
  modalProductImage: {
    width: 50,
    height: 50,
    borderRadius: 4,
  },
  modalProductDetails: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "center",
  },
  modalProductName: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
    marginBottom: 4,
  },
  modalProductPrice: {
    fontSize: 14,
    fontWeight: "500",
    color: "#e67e22",
  },
  recommendedSection: {
    marginTop: 20,
    paddingTop: 16,
    paddingBottom: 16,
    backgroundColor: "#fff",
  },
  recommendedTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  recommendedList: {
    padding: 16,
  },
  recommendedItem: {
    width: 200,
    backgroundColor: "#fff",
    borderRadius: 8,
    marginRight: 12,
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  recommendedImage: {
    width: "100%",
    height: 150,
  },
  recommendedDetails: {
    padding: 12,
  },
  recommendedName: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  recommendedCategory: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 12,
    color: "#666",
    marginLeft: 2,
    marginRight: 8,
  },
  salesText: {
    fontSize: 12,
    color: "#666",
  },
  priceContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  recommendedPrice: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#e67e22",
  },
  addButton: {
    width: 28,
    height: 28,
    backgroundColor: "#e67e22",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  recommendedLoader: {
    paddingVertical: 20,
  },
});

export default CartScreen;
