import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  RefreshControl,
  Image,
  TouchableOpacity,
  FlatList,
  TextInput,
  Dimensions,
  StatusBar,
} from "react-native";
import { Text, useTheme, ActivityIndicator } from "react-native-paper";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../../store/slices/productSlice";
import {
  fetchCategories,
  setSelectedCategory,
} from "../../store/slices/categorySlice";
import {
  selectAllCategories,
  selectSelectedCategoryId,
  selectCategoryLoading,
} from "../../store/selectors/categorySelectors";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {
  formatCurrency,
  getProductImageUrl,
  DEFAULT_PRODUCT_IMAGE,
} from "../../utils/formatters";
import { fetchCartCount, addToCart } from "../../store/slices/cartSlice";
import {
  selectCartCount,
  selectAddToCartLoading,
} from "../../store/selectors/cartSelectors";
import { getUserInfo } from "../../store/slices/authSlice";
import axiosInstance from "../../config/axios";


const { width } = Dimensions.get("window");

const HomeScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const theme = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const addToCartLoading = useSelector(selectAddToCartLoading);
  const [addingProductId, setAddingProductId] = useState(null);
  const user = useSelector((state) => state.auth.user);

  // Selectors
  const { products, loading: productsLoading } = useSelector(
    (state) => state.product
  );
  const categories = useSelector(selectAllCategories);
  const selectedCategoryId = useSelector(selectSelectedCategoryId);
  const categoryLoading = useSelector(selectCategoryLoading);
  const cartCount = useSelector(selectCartCount);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      await Promise.all([
        dispatch(fetchProducts()).unwrap(),
        dispatch(fetchCategories()).unwrap(),
        dispatch(fetchCartCount()).unwrap(),

      ]);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    loadData();
    dispatch(getUserInfo()).unwrap();
  }, [loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const handleCategoryPress = useCallback(
    (categoryId) => {
      dispatch(setSelectedCategory(categoryId));
    },
    [dispatch]
  );

  const addHistoryView = (IdAcc, IdProduct) => {
    return axiosInstance.post(
      '/add-history',
      { IdAcc, IdProduct },
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )
      .then(res => console.log("Thêm lịch sử xem thành công:", res.data))
      .catch(err => {
        if (err.response) {
          return err.response.data;
        }
        return { success: false, message: 'Lỗi kết nối server' };
      });
  }

  const handleProductPress = useCallback(
    async (product) => {
      navigation.navigate("ProductDetail", { product });
      if (user && user.Id) {
        try {
          console.log("Thêm ", user.Id, product.Id);
          addHistoryView(user.Id, product.Id);
        } catch (error) {
          console.log("Lỗi khi thêm lịch sử xem:", error);
        }
      } else {
        console.log("Không có người dùng đăng nhập");
      }

      await dispatch(getComment(product.Id));

    },
    [navigation, user, dispatch]
  );

  // Process products data
  const productsArray = Array.isArray(products) ? products : [];

  const filteredProducts = productsArray.filter((product) => {
    const matchesSearch =
      product &&
      product.Name &&
      product.Name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const displayProductsArray = selectedCategoryId
    ? filteredProducts.filter((product) => {
      const selectedCategory = categories.find(
        (cat) => cat.Id === selectedCategoryId
      );
      return (
        selectedCategory &&
        product.NameCate &&
        product.NameCate === selectedCategory.Name
      );
    })
    : filteredProducts;

  const groupedProducts = [];
  for (let i = 0; i < displayProductsArray.length; i += 2) {
    groupedProducts.push(displayProductsArray.slice(i, i + 2));
  }

  const uiCategories = [
    { Id: null, Name: "Tất Cả" },
    ...(Array.isArray(categories) ? categories : []),
  ];

  const renderCategoryItem = useCallback(
    ({ item }) => (
      <TouchableOpacity
        style={[
          styles.categoryButton,
          selectedCategoryId === item.Id && styles.categoryButtonActive,
        ]}
        onPress={() => handleCategoryPress(item.Id)}
      >
        <Text
          style={[
            styles.categoryText,
            selectedCategoryId === item.Id && styles.categoryTextActive,
          ]}
        >
          {item.Name}
        </Text>
      </TouchableOpacity>
    ),
    [selectedCategoryId, handleCategoryPress]
  );

  // Handle adding product to cart
  const handleAddToCart = useCallback(
    (productId) => {
      setAddingProductId(productId);
      dispatch(addToCart(productId));
    },
    [dispatch]
  );

  const renderProductItem = useCallback(
    ({ item }) => {
      if (!item || item.length === 0) return null;

      return (
        <View style={styles.productRow}>
          {item.map((product, index) => (
            <TouchableOpacity
              key={product.Id || index}
              style={[
                styles.productCard,
                product.Visible === 0 && styles.outOfStockCard,
              ]}
              onPress={() => handleProductPress(product)}
              disabled={product.Visible === 0}
            >
              <Image
                source={{ uri: getProductImageUrl(product.Img) }}
                style={[
                  styles.productImage,
                  product.Visible === 0 && styles.outOfStockImage,
                ]}
                resizeMode="cover"
              />
              {product.Visible === 0 && (
                <View style={styles.outOfStockBadge}>
                  <Text style={styles.outOfStockText}>Hết món</Text>
                </View>
              )}
              <View style={styles.productInfo}>
                <Text
                  style={[
                    styles.productName,
                    product.Visible === 0 && styles.outOfStockName,
                  ]}
                  numberOfLines={2}
                >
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

                <View style={styles.priceContainer}>
                  <Text
                    style={[
                      styles.productPrice,
                      product.Visible === 0 && styles.outOfStockPrice,
                    ]}
                  >
                    {formatCurrency(product.Price)}
                  </Text>
                  {product.Visible !== 0 ? (
                    <TouchableOpacity
                      style={styles.addButton}
                      onPress={(e) => {
                        e.stopPropagation();
                        handleAddToCart(product.Id);
                      }}
                      disabled={
                        addToCartLoading && addingProductId === product.Id
                      }
                    >
                      {addToCartLoading && addingProductId === product.Id ? (
                        <ActivityIndicator size={14} color="#fff" />
                      ) : (
                        <Icon name="plus" size={16} color="#fff" />
                      )}
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.outOfStockIcon}>
                      <Icon name="close" size={16} color="#999" />
                    </View>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          ))}
          {item.length === 1 && <View style={styles.emptyProductCard} />}
        </View>
      );
    },
    [navigation, addToCartLoading, addingProductId, handleAddToCart]
  );

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor="transparent"
        barStyle="light-content"
        translucent={true}
      />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.locationText}>Location</Text>
            <Text style={styles.headerTitle}>Đăng nhập</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerIcon}
              onPress={() => navigation.navigate("Cart")}
            >
              <Icon name="cart-outline" size={24} color="#fff" />
              {cartCount > 0 && (
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeText}>
                    {cartCount > 99 ? "99+" : cartCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerIcon}>
              <Icon name="bell-outline" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Icon
            name="magnify"
            size={24}
            color="#666"
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm sản phẩm"
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <TouchableOpacity style={styles.filterButton}>
            <Icon name="filter-variant" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Banner Image */}
      <View style={styles.bannerContainer}>
        <Image
          source={{ uri: DEFAULT_PRODUCT_IMAGE }}
          style={styles.bannerImage}
          resizeMode="cover"
        />
      </View>

      {/* Categories */}
      <View style={styles.categoriesWrapper}>
        <FlatList
          data={uiCategories}
          renderItem={renderCategoryItem}
          keyExtractor={(item) => (item.Id || "all").toString()}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryList}
        />
      </View>

      {/* Products */}
      {isLoading || productsLoading || categoryLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : (
        <FlatList
          data={groupedProducts}
          renderItem={renderProductItem}
          keyExtractor={(item, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.productList}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[theme.colors.primary]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Icon name="shopping-outline" size={48} color="#999" />
              <Text style={styles.emptyText}>Không tìm thấy sản phẩm nào</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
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
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerIcon: {
    marginLeft: 16,
    position: "relative",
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
  bannerContainer: {
    width: "100%",
    height: 150,
    overflow: "hidden",
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  bannerImage: {
    width: "100%",
    height: 150,
  },
  categoriesWrapper: {
    backgroundColor: "#fff",
    borderRadius: 20,
    marginTop: -20,
    paddingHorizontal: 16,
    marginHorizontal: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  categoryList: {
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderRadius: 20,
  },
  categoryButton: {
    height: 40,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginHorizontal: 4,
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
    paddingTop: 16,
  },
  productRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  productCard: {
    width: (width - 32) / 2,
    backgroundColor: "#fff",
    borderRadius: 8,
    overflow: "hidden",
    elevation: 2,
  },
  emptyProductCard: {
    width: (width - 32) / 2,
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
  addButton: {
    width: 28,
    height: 28,
    backgroundColor: "#e67e22",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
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
  cartBadge: {
    position: "absolute",
    right: -6,
    top: -6,
    backgroundColor: "#e67e22",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  cartBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
    paddingHorizontal: 4,
  },
  outOfStockCard: {
    opacity: 0.8,
    backgroundColor: "#f8f8f8",
    borderColor: "#ddd",
    borderWidth: 1,
  },
  outOfStockImage: {
    opacity: 0.5,
  },
  outOfStockBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  outOfStockText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  outOfStockName: {
    color: "#999",
  },
  outOfStockPrice: {
    color: "#999",
    textDecorationLine: "line-through",
  },
  outOfStockIcon: {
    width: 28,
    height: 28,
    backgroundColor: "#ddd",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default HomeScreen;
