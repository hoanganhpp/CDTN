import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from "react-native";
import { Text, ActivityIndicator, Divider, Badge } from "react-native-paper";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useDispatch, useSelector } from "react-redux";
import { formatCurrency } from "../../utils/formatters";
import { addToCart } from "../../store/slices/cartSlice";
import { selectAddToCartLoading } from "../../store/selectors/cartSelectors";
import { getProductImageUrl } from "../../utils/formatters";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fetchProductComments } from "../../store/slices/productSlice";
import {
  selectProductComments,
  selectProductCommentsLoading,
  selectProductCommentsError,
} from "../../store/selectors/productSelectors";
import moment from "moment";
import "moment/locale/vi"; // Import Vietnamese locale

moment.locale("vi"); // Set locale to Vietnamese

const { width } = Dimensions.get("window");

// Define status constants similar to the Purchase page
const STATUS_TYPES = {
  ALL: null,
  WAITING_CONFIRMATION: 0,
  WAITING_DELIVERY: 1,
  DELIVERING: 2,
  COMPLETED: 3,
  CANCELLED: 5,
};

const STATUS_LABELS = {
  [STATUS_TYPES.ALL]: "Tất cả",
  [STATUS_TYPES.WAITING_CONFIRMATION]: "Chờ xác nhận",
  [STATUS_TYPES.WAITING_DELIVERY]: "Chờ giao hàng",
  [STATUS_TYPES.DELIVERING]: "Đang giao",
  [STATUS_TYPES.COMPLETED]: "Hoàn thành",
  [STATUS_TYPES.CANCELLED]: "Đã hủy",
};

const ProductDetailScreen = ({ route, navigation }) => {
  const { product } = route.params;
  const [quantity, setQuantity] = useState(1);
  const dispatch = useDispatch();
  const addToCartLoading = useSelector(selectAddToCartLoading);
  const [token, setToken] = useState("");
  const [activeStatus, setActiveStatus] = useState(STATUS_TYPES.ALL);
  const [filteredReviews, setFilteredReviews] = useState([]);
  const [statusCounts, setStatusCounts] = useState({
    [STATUS_TYPES.WAITING_CONFIRMATION]: 0,
    [STATUS_TYPES.WAITING_DELIVERY]: 0,
    [STATUS_TYPES.DELIVERING]: 0,
    [STATUS_TYPES.COMPLETED]: 0,
    [STATUS_TYPES.CANCELLED]: 0,
  });

  // Get comments from Redux store
  const comments = useSelector(selectProductComments);
  const commentsLoading = useSelector(selectProductCommentsLoading);
  const commentsError = useSelector(selectProductCommentsError);

  useEffect(() => {
    const getToken = async () => {
      try {
        console.log("🔵 Fetching token for product comments");
        const storedToken = await AsyncStorage.getItem("token");
        if (storedToken) {
          console.log("🔵 Token retrieved successfully");
          setToken(storedToken);

          dispatch(
            fetchProductComments({ productId: product.Id })
          )
            .unwrap()
            .then((response) => {
              console.log("🔵 Fetch product comments success:", {
                productId: product.Id,
                commentCount: response?.length || 0,
              });
            })
            .catch((error) => {
              console.error("🔴 Fetch product comments error:", {
                productId: product.Id,
                error: error?.message || error,
                errorType: error?.name,
                errorStack: error?.stack,
              });
              // Show error toast to user
              // alert("error", "Không thể tải bình luận sản phẩm");
            });
        } else {
          console.warn("⚠️ No token available for fetching product comments");
          // alert("error", "Vui lòng đăng nhập để xem bình luận");
        }
      } catch (error) {
        // console.error("🔴 Error getting token:", {
        //   error: error?.message || error,
        //   errorType: error?.name,
        //   errorStack: error?.stack,
        // });
        // alert("error", "Có lỗi xảy ra khi tải bình luận");
      }
    };

    getToken();
  }, [dispatch, product.Id]);

  // Process comments and update status counts
  useEffect(() => {
    if (comments && Array.isArray(comments) && comments.length > 0) {
      console.log("🔵 Processing comments data:", {
        totalComments: comments.length,
        productId: product.Id,
        sampleComment: comments[0], // Log a sample comment for debugging
      });

      // Since we don't have status in comments, we'll use a default status (COMPLETED)
      const newStatusCounts = {
        [STATUS_TYPES.WAITING_CONFIRMATION]: 0,
        [STATUS_TYPES.WAITING_DELIVERY]: 0,
        [STATUS_TYPES.DELIVERING]: 0,
        [STATUS_TYPES.COMPLETED]: comments.length, // All comments are treated as completed reviews
        [STATUS_TYPES.CANCELLED]: 0,
      };

      setStatusCounts(newStatusCounts);
    } else if (comments === null) {
      console.warn("⚠️ Comments is null for product:", product.Id);
    } else if (comments === undefined) {
      console.warn("⚠️ Comments is undefined for product:", product.Id);
    } else if (!Array.isArray(comments)) {
      console.warn("⚠️ Comments is not an array:", {
        type: typeof comments,
        productId: product.Id,
      });
    } else {
      console.log("ℹ️ No comments available for product:", product.Id);
    }
  }, [comments, product.Id]);

  // Filter reviews based on active status
  useEffect(() => {
    if (comments && comments.length > 0) {
      setFilteredReviews(comments);
    } else {
      setFilteredReviews([]);
    }
  }, [comments]);

  const formatCommentDate = (dateString) => {
    if (!dateString) return "";
    const date = moment(dateString);
    if (!date.isValid()) return "";

    const now = moment();
    const diffDays = now.diff(date, "days");

    if (diffDays < 1) {
      return date.fromNow(); // "vài giây trước", "5 phút trước", etc.
    } else if (diffDays < 7) {
      return date.calendar(); // "Hôm qua lúc 12:30", "Thứ ba lúc 14:20", etc.
    } else {
      return date.format("DD/MM/YYYY HH:mm"); // "25/03/2024 15:30"
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Icon
          key={i}
          name={i <= rating ? "star" : "star-outline"}
          size={16}
          color={i <= rating ? "#FFD700" : "#ccc"}
          style={{ marginRight: 2 }}
        />
      );
    }
    return stars;
  };

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor="transparent"
        barStyle="light-content"
        translucent={true}
      />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconButton}>
            <Icon name="share-variant" size={24} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton}>
            <Icon name="heart-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Product Image */}
        <Image
          source={{ uri: getProductImageUrl(product.Img) }}
          style={styles.productImage}
          resizeMode="cover"
        />

        {/* Product Info */}
        <View style={styles.productInfoContainer}>
          <Text style={styles.productName}>{product.Name}</Text>

          <View style={styles.ratingRow}>
            <View style={styles.stars}>{renderStars(product.Star || 0)}</View>
            <Text style={styles.ratingText}>
              {product.Star ? product.Star.toFixed(1) : "0.0"}
            </Text>
            <Text style={styles.salesText}>Đã bán: {product.Sales || "0"}</Text>
          </View>

          <Text style={styles.price}>{formatCurrency(product.Price)}</Text>

          <View style={styles.categoryContainer}>
            <Text style={styles.categoryLabel}>Phân loại:</Text>
            <Text style={styles.categoryValue}>{product.NameCate}</Text>
          </View>

          <Divider style={styles.divider} />

          {/* Reviews Header */}
          <View style={styles.ratingHeaderContainer}>
            <Text style={styles.sectionTitle}>ĐÁNH GIÁ SẢN PHẨM</Text>

            <View style={styles.overallRatingContainer}>
              <Text style={styles.overallRating}>
                {product.Star ? product.Star.toFixed(1) : "0.0"}/5
              </Text>
              <View style={styles.ratingStars}>
                {renderStars(product.Star || 0)}
              </View>
            </View>
          </View>

          {/* Reviews */}
          <View style={styles.reviewsContainer}>
            {commentsLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color="#e67e22" />
                <Text style={styles.loadingText}>Đang tải đánh giá...</Text>
              </View>
            ) : commentsError ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>
                  {typeof commentsError === "string"
                    ? commentsError
                    : "Đã xảy ra lỗi khi tải đánh giá"}
                </Text>
              </View>
            ) : filteredReviews.length > 0 ? (
              filteredReviews.map((review, index) => (
                <View key={review.Id || `review-${index}`}>
                  <View style={styles.reviewItem}>
                    <View style={styles.reviewHeader}>
                      <Image
                        source={
                          review.Avt
                            ? { uri: getProductImageUrl(review.Avt) }
                            : require("../../../assets/default-avatar.png")
                        }
                        style={styles.reviewAvatar}
                      />
                      <View style={styles.reviewUserInfo}>
                        <Text style={styles.reviewUsername}>
                          {review.UserName || "Khách hàng"}
                        </Text>
                        <View style={styles.reviewRating}>
                          {renderStars(review.Star || 5)}
                        </View>
                        <Text style={styles.reviewDate}>
                          {formatCommentDate(review.CreatedAt)
                            ? formatCommentDate(review.CreatedAt)
                            : formatCommentDate(review.UpdatedAt) || "N/A"}
                        </Text>
                        <View style={styles.statusContainer}>
                          <Text
                            style={[styles.statusText, styles.statusCompleted]}
                          >
                            {STATUS_LABELS[STATUS_TYPES.COMPLETED]}
                          </Text>
                        </View>
                      </View>
                    </View>
                    <Text style={styles.reviewComment}>
                      {review.Containt || ""}
                    </Text>
                    {review.RepComment && (
                      <View style={styles.replyContainer}>
                        <Text style={styles.replyLabel}>
                          Phản hồi từ nhà hàng:
                        </Text>
                        <Text style={styles.replyText}>
                          {review.RepComment}
                        </Text>
                      </View>
                    )}
                  </View>
                  {index < filteredReviews.length - 1 && (
                    <Divider style={styles.reviewDivider} />
                  )}
                </View>
              ))
            ) : activeStatus !== STATUS_TYPES.ALL ? (
              <View style={styles.noReviewsContainer}>
                <Icon name="filter-remove" size={40} color="#ccc" />
                <Text style={styles.noReviewsText}>
                  Không có đánh giá nào cho trạng thái{" "}
                  {STATUS_LABELS[activeStatus]}
                </Text>
              </View>
            ) : (
              <View style={styles.noReviewsContainer}>
                <Icon name="star-off-outline" size={40} color="#ccc" />
                <Text style={styles.noReviewsText}>
                  Chưa có đánh giá nào cho sản phẩm này
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.bottomBar}>
        {/* <TouchableOpacity style={styles.chatButton}>
          <Icon name="chat-outline" size={24} color="#666" />
          <Text style={styles.chatButtonText}>Nhắn tin</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.cartButton}
          onPress={() => navigation.navigate("Cart")}
        >
          <Icon name="cart-outline" size={24} color="#666" />
          <Text style={styles.cartButtonText}>Giỏ hàng</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.addToCartButton}
          onPress={handleAddToCart}
          disabled={addToCartLoading}
        >
          {addToCartLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.addToCartButtonText}>Thêm vào giỏ hàng</Text>
          )}
        </TouchableOpacity> */}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: StatusBar.currentHeight,
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: StatusBar.currentHeight + 10 || 0,
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: "rgba(0,0,0,0.3)",
    position: "absolute",
    width: "100%",
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerActions: {
    flexDirection: "row",
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 16,
  },
  productImage: {
    width: width,
    height: 300,
  },
  productInfoContainer: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -20,
    padding: 16,
  },
  productName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  stars: {
    flexDirection: "row",
    marginRight: 8,
  },
  ratingText: {
    fontSize: 14,
    color: "#666",
    marginRight: 16,
  },
  salesText: {
    fontSize: 14,
    color: "#666",
  },
  price: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#e67e22",
    marginBottom: 16,
  },
  categoryContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  categoryLabel: {
    fontSize: 14,
    color: "#666",
    marginRight: 8,
  },
  categoryValue: {
    fontSize: 14,
    color: "#333",
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  divider: {
    marginVertical: 16,
    backgroundColor: "#eee",
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  quantityLabel: {
    fontSize: 14,
    color: "#666",
  },
  quantitySelector: {
    flexDirection: "row",
    alignItems: "center",
  },
  quantityButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#ddd",
    justifyContent: "center",
    alignItems: "center",
  },
  quantity: {
    fontSize: 14,
    fontWeight: "500",
    marginHorizontal: 16,
    width: 30,
    textAlign: "center",
  },
  ratingHeaderContainer: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
    textAlign: "center",
  },
  overallRatingContainer: {
    alignItems: "center",
    marginBottom: 16,
  },
  overallRating: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  ratingStars: {
    flexDirection: "row",
    justifyContent: "center",
  },
  filterButtonsScrollContainer: {
    paddingHorizontal: 16,
    flexDirection: "row",
    marginTop: 16,
    paddingBottom: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginHorizontal: 4,
    marginBottom: 8,
    borderRadius: 16,
    backgroundColor: "#f0f0f0",
    flexDirection: "row",
    alignItems: "center",
  },
  filterButtonActive: {
    backgroundColor: "#e67e22",
  },
  filterButtonText: {
    fontSize: 12,
    color: "#666",
  },
  filterButtonTextActive: {
    fontSize: 12,
    color: "#fff",
    fontWeight: "500",
  },
  statusBadge: {
    backgroundColor: "#e67e22",
    color: "#fff",
    fontWeight: "bold",
    minWidth: 20,
    height: 20,
    textAlign: "center",
    borderRadius: 10,
    marginLeft: 8,
    paddingHorizontal: 4,
  },
  reviewsContainer: {
    marginTop: 16,
  },
  reviewItem: {
    paddingVertical: 16,
  },
  reviewHeader: {
    flexDirection: "row",
    marginBottom: 8,
  },
  reviewAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  reviewUserInfo: {
    flex: 1,
  },
  reviewUsername: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
    marginBottom: 4,
  },
  reviewRating: {
    flexDirection: "row",
    marginBottom: 4,
  },
  reviewDate: {
    fontSize: 12,
    color: "#999",
  },
  reviewComment: {
    fontSize: 14,
    color: "#333",
    marginLeft: 52,
  },
  reviewDivider: {
    backgroundColor: "#eee",
  },
  bottomBar: {
    flexDirection: "row",
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  chatButton: {
    width: 60,
    alignItems: "center",
    marginRight: 8,
  },
  chatButtonText: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  cartButton: {
    width: 60,
    alignItems: "center",
    marginRight: 16,
  },
  cartButtonText: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  addToCartButton: {
    flex: 1,
    height: 40,
    backgroundColor: "#e67e22",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  addToCartButtonText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#fff",
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  loadingText: {
    fontSize: 14,
    color: "#666",
    marginLeft: 8,
  },
  errorContainer: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  errorText: {
    fontSize: 14,
    color: "#e67e22",
    marginTop: 8,
    textAlign: "center",
  },
  noReviewsContainer: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  noReviewsText: {
    fontSize: 14,
    color: "#666",
    marginTop: 8,
    textAlign: "center",
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  statusText: {
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    overflow: "hidden",
  },
  statusWaiting: {
    backgroundColor: "#ffd79c",
    color: "#e67e22",
  },
  statusPending: {
    backgroundColor: "#b3e0ff",
    color: "#0099ff",
  },
  statusDelivering: {
    backgroundColor: "#c9f7be",
    color: "#57b846",
  },
  statusCompleted: {
    backgroundColor: "#d1f7c4",
    color: "#43a047",
  },
  statusCancelled: {
    backgroundColor: "#ffcdd2",
    color: "#e53935",
  },
  replyContainer: {
    marginLeft: 52,
    marginTop: 8,
    padding: 12,
    backgroundColor: "#f8f8f8",
    borderRadius: 8,
  },
  replyLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
    fontWeight: "500",
  },
  replyText: {
    fontSize: 14,
    color: "#333",
  },
});

export default ProductDetailScreen;
