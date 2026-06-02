import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  View,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
  Dimensions,
  StatusBar,
  SafeAreaView,
  Modal,
  TouchableWithoutFeedback,
} from "react-native";
import {
  Text,
  useTheme,
  ActivityIndicator,
  Searchbar,
} from "react-native-paper";
import { useDispatch, useSelector } from "react-redux";
import Toast from "react-native-toast-message";
import { useOrderSocket } from "../../socket";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {
  fetchProductOrder,
  fetchCateOrder,
  setTokenInfo,
  setToken,
  addToCart,
  fetchShowTypeOrder,
} from "../../store/slices/qrSlice";
import {
  selectProductOrder,
  selectCateOrder,
  selectLoadingProductOrder,
  selectLoadingCateOrder,
  selectTableId,
  selectTypeId,
  selectDecodedToken,
  selectToken,
  selectCartCount,
  selectCart,
  selectShowTypeOrder,
} from "../../store/selectors/qrSelectors";
import {
  decodeJWT,
  formatCurrency,
  getProductImageUrl,
} from "../../utils/formatters";

const { width } = Dimensions.get("window");

const QRResultScreen = ({ navigation, route }) => {
  const { qrData, orderToken } = route.params || {};
  const dispatch = useDispatch();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Use the OrderSocketProvider instead of direct socket
  const { isConnected, lastOrderUpdate, joinOrderRoom, leaveOrderRoom } =
    useOrderSocket();

  // Lấy token từ qrData nếu có
  const token = useMemo(() => {
    if (orderToken) return orderToken;
    if (typeof qrData === "string" && qrData.startsWith("ey")) return qrData;
    return null;
  }, [qrData, orderToken]);

  // Lưu token vào Redux store
  useEffect(() => {
    if (token) {
      console.log("Saving token to Redux:", token);
      dispatch(setToken(token));
    }
  }, [token, dispatch]);

  // Decode token để lấy thông tin
  const tokenInfo = useMemo(() => {
    if (!token) return null;
    return decodeJWT(token);
  }, [token]);

  // Lưu thông tin token vào Redux store
  useEffect(() => {
    if (tokenInfo) {
      console.log("Token info:", tokenInfo);
      dispatch(setTokenInfo(tokenInfo));
    }
  }, [tokenInfo, dispatch]);

  // Lấy thông tin table và type từ Redux store
  const storedTableId = useSelector(selectTableId);
  const storedTypeId = useSelector(selectTypeId);
  const storedToken = useSelector(selectToken);

  // Log thông tin từ token
  useEffect(() => {
    if (tokenInfo) {
      if (tokenInfo.IdTable) {
        console.log(`Table ID từ token: ${tokenInfo.IdTable}`);
      }
      if (tokenInfo.IdType) {
        console.log(`Type từ token: ${tokenInfo.IdType}`);
      }
    }
  }, [tokenInfo]);

  // Fetch buffet types when component mounts
  useEffect(() => {
    dispatch(fetchShowTypeOrder());
  }, [dispatch]);

  // Get buffet types from Redux
  const showTypeOrder = useSelector(selectShowTypeOrder);
  const buffetTypes = useMemo(() => {
    if (!showTypeOrder || !showTypeOrder.data) return [];
    return showTypeOrder.data;
  }, [showTypeOrder]);

  const getBuffetTypeName = useCallback(
    (idType) => {
      if (!idType) return null;

      const typeId = parseInt(idType);
      const buffetType = buffetTypes.find((type) => type.Id === typeId);

      if (buffetType) {
        return buffetType.Name;
      }

      return null;
    },
    [buffetTypes]
  );

  const currentTableId = useMemo(
    () => storedTableId || (tokenInfo && tokenInfo.IdTable),
    [storedTableId, tokenInfo]
  );

  const currentType = useMemo(() => {
    if (storedTypeId) {
      const buffetName = getBuffetTypeName(storedTypeId);
      if (buffetName) return buffetName;
      return "table";
    }
    if (tokenInfo && tokenInfo.IdType) {
      const buffetName = getBuffetTypeName(tokenInfo.IdType);
      if (buffetName) return buffetName;
      return "table";
    }
    return "table";
  }, [storedTypeId, tokenInfo]);

  // Selectors từ qrSlice
  const products = useSelector(selectProductOrder) || [];
  const categories = useSelector(selectCateOrder) || [];
  const productsLoading = useSelector(selectLoadingProductOrder);
  const categoryLoading = useSelector(selectLoadingCateOrder);
  const isDataLoading = productsLoading || categoryLoading;

  const cartCount = useSelector(selectCartCount);

  useEffect(() => {
    if (!isDataLoading && (isLoading || refreshing)) {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [isDataLoading]);

  useEffect(() => {
    console.log(`QR Data: ${qrData}`);
    if (currentTableId) {
      console.log(`Current Table: ${currentTableId}`);
    }
  }, [qrData, currentTableId]);

  // Connect to room based on table ID
  useEffect(() => {
    if (isConnected && currentTableId) {
      // Join a room specific to this table using joinOrderRoom
      console.log(`QRResultScreen - Joining room for table_${currentTableId}`);
      joinOrderRoom(`table_${currentTableId}`);

      return () => {
        // Leave the room when component unmounts using leaveOrderRoom
        console.log(
          `QRResultScreen - Leaving room for table_${currentTableId}`
        );
        leaveOrderRoom(`table_${currentTableId}`);
      };
    }
  }, [isConnected, currentTableId, joinOrderRoom, leaveOrderRoom]);

  // Listen for menu updates through OrderSocketProvider
  useEffect(() => {
    if (lastOrderUpdate && lastOrderUpdate.type === "update") {
      console.log("QRResultScreen - Received order update, refreshing data");
      loadData();
      Toast.show({
        type: "info",
        text1: "Menu đã được cập nhật",
        text2: "Dữ liệu mới nhất đã được tải",
        position: "bottom",
        visibilityTime: 2000,
      });
    }
  }, [lastOrderUpdate, loadData]);

  // Enhanced loadData function with OrderSocketProvider
  const loadData = useCallback(async () => {
    const tokenToUse = token || storedToken;
    if (tokenToUse) {
      try {
        console.log("QRResultScreen - Loading data with token");
        await Promise.all([
          dispatch(fetchProductOrder(tokenToUse)),
          dispatch(fetchCateOrder(tokenToUse)),
        ]);
        setIsLoading(false);
      } catch (error) {
        console.error("QRResultScreen - Error loading QR data:", error);
        setIsLoading(false);
      }
    } else {
      console.warn("QRResultScreen - No token available for fetching QR data");
      setIsLoading(false);
    }
  }, [dispatch, token, storedToken]);

  useEffect(() => {
    setIsLoading(true);
    loadData();
  }, [loadData]);

  const handleCategoryPress = useCallback((categoryId) => {
    setSelectedCategory((prevSelected) =>
      prevSelected === categoryId ? null : categoryId
    );
  }, []);

  const productsArray = useMemo(() => {
    if (Array.isArray(products)) return products;
    if (products && Array.isArray(products.data)) return products.data;
    return [];
  }, [products]);

  const categoriesArray = useMemo(() => {
    if (Array.isArray(categories)) return categories;
    if (categories && Array.isArray(categories.data)) return categories.data;
    return [];
  }, [categories]);

  const filteredProducts = useMemo(() => {
    return productsArray.filter((product) => {
      if (!product) return false;

      const matchesSearch =
        product.Name &&
        product.Name.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        !selectedCategory ||
        (product.NameCate &&
          categoriesArray.some(
            (cat) =>
              selectedCategory === cat.Id && product.NameCate === cat.Name
          ));

      return matchesSearch && matchesCategory;
    });
  }, [productsArray, categoriesArray, selectedCategory, searchQuery]);

  const renderCategoryItem = useCallback(
    ({ item }) => {
      if (!item || !item.Id || !item.Name) return null;

      return (
        <TouchableOpacity
          style={[
            styles.categoryButton,
            selectedCategory === item.Id && styles.categoryButtonActive,
          ]}
          onPress={() => handleCategoryPress(item.Id)}
        >
          <Text
            style={[
              styles.categoryText,
              selectedCategory === item.Id && styles.categoryTextActive,
            ]}
          >
            {item.Name}
          </Text>
        </TouchableOpacity>
      );
    },
    [selectedCategory, handleCategoryPress]
  );

  const handleAddToCart = useCallback((product) => {
    setSelectedProduct(product);
    setConfirmModalVisible(true);
  }, []);

  const confirmAddToCart = useCallback(() => {
    if (selectedProduct) {
      dispatch(addToCart(selectedProduct));
      setConfirmModalVisible(false);

      Toast.show({
        type: "success",
        text1: "Đã thêm vào giỏ hàng",
        text2: `${selectedProduct.Name} (${
          selectedProduct.Price ? formatCurrency(selectedProduct.Price) : "0 Đ"
        })`,
        position: "bottom",
        visibilityTime: 2000,
      });
    }
  }, [selectedProduct, dispatch]);

  const renderProductItem = useCallback(
    ({ item }) => {
      if (!item || item.length === 0) return null;

      return (
        <View style={styles.productRow}>
          {item.map((product, index) => {
            const quantity = product.quantity || 0;

            return (
              <TouchableOpacity
                key={product.Id || index}
                style={styles.productCard}
                onPress={() =>
                  navigation.navigate("ProductDetail", { product })
                }
              >
                <Image
                  source={{ uri: getProductImageUrl(product.Img) }}
                  style={styles.productImage}
                  resizeMode="cover"
                />
                {quantity > 0 && (
                  <View style={styles.quantityBadge}>
                    <Text style={styles.quantityBadgeText}>{quantity}</Text>
                  </View>
                )}
                <View style={styles.productInfo}>
                  <Text style={styles.productName} numberOfLines={2}>
                    {product.Name}
                  </Text>
                  <Text style={styles.productSize}>
                    {product.NameCate || "Không phân loại"}
                  </Text>

                  {/* Rating and sales information */}
                  <View style={styles.ratingContainer}>
                    <Icon name="star" size={14} color="#FFD700" />
                    <Text style={styles.ratingText}>
                      {product.Star ? product.Star.toFixed(1) : "0.0"}
                    </Text>
                    <Text style={styles.salesText}>
                      Đã bán: {product.Sales || "0"}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.addToOrderButton}
                    onPress={() => handleAddToCart(product)}
                  >
                    <Text style={styles.addToOrderButtonText}>
                      {quantity > 0
                        ? `Thêm vào giỏ (${quantity})`
                        : "Thêm vào giỏ"}{" "}
                      {product.Price ? formatCurrency(product.Price) : "(0 Đ)"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          })}
          {item.length === 1 && <View style={styles.emptyProductCard} />}
        </View>
      );
    },
    [navigation, handleAddToCart]
  );

  const cart = useSelector(selectCart);

  const productsWithQuantity = useMemo(() => {
    return filteredProducts.map((product) => {
      const cartItem = cart.find((item) => item.Id === product.Id);
      return {
        ...product,
        quantity: cartItem ? cartItem.quantity : 0,
      };
    });
  }, [filteredProducts, cart]);

  const groupedProductsWithQuantity = useMemo(() => {
    const grouped = [];
    for (let i = 0; i < productsWithQuantity.length; i += 2) {
      grouped.push(productsWithQuantity.slice(i, i + 2));
    }
    return grouped;
  }, [productsWithQuantity]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent
      />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerTitleContainer}>
            {currentTableId &&
            currentType !== "table" &&
            currentType !== "order" &&
            currentType ? (
              <Text style={styles.headerTitle}>
                Bàn {currentTableId} - {currentType}
              </Text>
            ) : null}
            {currentTableId && (currentType === "table" || !currentType) ? (
              <Text style={styles.headerTitle}>Bàn {currentTableId}</Text>
            ) : null}
            {currentType === "order" && currentOrderId && (
              <Text style={styles.headerTitle}>Đơn #{currentOrderId}</Text>
            )}
            {!currentTableId &&
              currentType !== "table" &&
              currentType !== "order" &&
              currentType && (
                <Text style={styles.headerTitle}>{currentType}</Text>
              )}
            {tokenInfo && tokenInfo.ExpDate && (
              <Text style={styles.headerExpDate}>
                HSD: {new Date(tokenInfo.ExpDate).toLocaleString()}
              </Text>
            )}
            <Text style={styles.headerSubtitle}>
              {currentType === "table"
                ? "Menu đặt món"
                : currentType === "order"
                ? "Các món trong gói Buffet"
                : `Các món trong gói ${currentType}`}
            </Text>
          </View>
        </View>
      </View>

      {/* Content */}
      <View style={styles.contentContainer}>
        {/* Search Bar */}
        <Searchbar
          placeholder="Tìm kiếm món ăn..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
          inputStyle={styles.searchBarInput}
        />

        {/* Category Tabs */}
        <FlatList
          data={categoriesArray}
          renderItem={renderCategoryItem}
          keyExtractor={(item) =>
            item && item.Id ? item.Id.toString() : Math.random().toString()
          }
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesList}
          contentContainerStyle={styles.categoriesContent}
        />

        {/* Products Grid */}
        {isLoading || isDataLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#e67e22" />
            <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
          </View>
        ) : (
          <FlatList
            data={groupedProductsWithQuantity}
            renderItem={renderProductItem}
            keyExtractor={(item, index) => index.toString()}
            contentContainerStyle={styles.productsContainer}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={() => (
              <View style={styles.emptyContainer}>
                <Icon name="food-off" size={64} color="#ddd" />
                <Text style={styles.emptyText}>
                  Không tìm thấy sản phẩm nào
                </Text>
              </View>
            )}
          />
        )}
      </View>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={[styles.navButton, styles.activeNavButton]}>
          <Icon name="food" size={24} color="#e67e22" />
          <Text style={styles.activeNavText}>Menu</Text>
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
          style={styles.navButton}
          onPress={() => navigation.navigate("QRBill")}
        >
          <Icon name="receipt" size={24} color="#757575" />
          <Text style={styles.navText}>Hóa đơn</Text>
        </TouchableOpacity>
      </View>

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
                  {selectedProduct?.Img && (
                    <Image
                      source={{ uri: getProductImageUrl(selectedProduct.Img) }}
                      style={styles.modalProductImage}
                      defaultSource={require("../../../assets/icon.png")}
                    />
                  )}
                  <Text style={styles.modalTitle}>Thêm vào giỏ hàng</Text>
                </View>
                <View style={styles.modalBody}>
                  <Text style={styles.modalProductName}>
                    {selectedProduct?.Name}
                  </Text>
                  {selectedProduct?.NameCate && (
                    <Text style={styles.modalProductCategory}>
                      {selectedProduct.NameCate}
                    </Text>
                  )}
                  <Text style={styles.modalProductPrice}>
                    {selectedProduct?.Price
                      ? formatCurrency(selectedProduct.Price)
                      : "0 Đ"}
                  </Text>
                  <Text style={styles.modalText}>
                    Bạn có muốn thêm món này vào giỏ hàng?
                  </Text>
                </View>
                <View style={styles.modalFooter}>
                  <TouchableOpacity
                    style={styles.modalCancelButton}
                    onPress={() => setConfirmModalVisible(false)}
                  >
                    <Text style={styles.modalCancelText}>Hủy</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.modalConfirmButton}
                    onPress={confirmAddToCart}
                  >
                    <Text style={styles.modalConfirmText}>Thêm</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    backgroundColor: "#111",
    paddingBottom: 8,
    paddingTop: StatusBar.currentHeight || 0,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerIcon: {
    marginLeft: 16,
    padding: 8,
  },
  locationText: {
    fontSize: 12,
    color: "#999",
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  searchIcon: {
    marginRight: 8,
    position: "absolute",
    left: 24,
    zIndex: 1,
  },
  searchInput: {
    flex: 1,
    height: 40,
    backgroundColor: "#333",
    borderRadius: 20,
    paddingHorizontal: 40,
    color: "#fff",
  },
  filterButton: {
    width: 40,
    height: 40,
    backgroundColor: "#e67e22",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  qrInfoCard: {
    margin: 16,
    backgroundColor: "#fff",
    borderRadius: 12,
    elevation: 4,
    padding: 16,
  },
  qrInfoHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  qrInfoTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 8,
    color: "#333",
  },
  qrInfoContent: {
    marginBottom: 16,
  },
  qrInfoText: {
    fontSize: 14,
    color: "#666",
  },
  qrActionButton: {
    borderRadius: 8,
  },
  qrActionButtonText: {
    fontSize: 14,
    fontWeight: "bold",
  },
  categoriesWrapper: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#333",
  },
  categoryList: {
    marginVertical: 4,
  },
  categoryButton: {
    height: 40,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
    borderRadius: 15,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
  },
  categoryButtonActive: {
    backgroundColor: "#e67e22",
  },
  categoryText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#666",
  },
  categoryTextActive: {
    color: "#fff",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  productList: {
    padding: 8,
    paddingTop: 8,
  },
  productRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  productCard: {
    width: (width - 40) / 2,
    backgroundColor: "#fff",
    borderRadius: 8,
    overflow: "hidden",
    elevation: 2,
  },
  emptyProductCard: {
    width: (width - 40) / 2,
    backgroundColor: "transparent",
  },
  productImage: {
    width: "100%",
    height: 150,
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 4,
    color: "#333",
  },
  productSize: {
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
  productPrice: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#e67e22",
  },
  emptyContainer: {
    padding: 32,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    marginTop: 8,
  },
  addToOrderButton: {
    marginTop: 8,
    backgroundColor: "#e67e22",
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: "center",
  },
  addToOrderButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  contentContainer: {
    flex: 1,
    marginBottom: 70,
  },
  searchBar: {
    margin: 16,
  },
  searchBarInput: {
    fontSize: 14,
  },
  categoriesList: {
    marginVertical: 4,
  },
  categoriesContent: {
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  productsContainer: {
    padding: 8,
  },
  headerSubtitle: {
    fontSize: 18,
    color: "#999",
  },
  moreButton: {
    padding: 8,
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
    elevation: 8,
    height: 70,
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
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#666",
  },
  headerExpDate: {
    fontSize: 12,
    color: "#ddd",
    marginBottom: 4,
  },
  quantityBadge: {
    position: "absolute",
    right: 10,
    top: 10,
    backgroundColor: "#e67e22",
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  quantityBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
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
  modalProductImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 10,
    backgroundColor: "#f9f9f9",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  modalBody: {
    marginBottom: 20,
    alignItems: "center",
  },
  modalProductName: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
    textAlign: "center",
  },
  modalProductCategory: {
    fontSize: 14,
    color: "#757575",
    marginBottom: 4,
    textAlign: "center",
  },
  modalProductPrice: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#e67e22",
    marginBottom: 12,
  },
  modalText: {
    fontSize: 14,
    textAlign: "center",
    color: "#555",
    marginTop: 10,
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
});

export default QRResultScreen;
