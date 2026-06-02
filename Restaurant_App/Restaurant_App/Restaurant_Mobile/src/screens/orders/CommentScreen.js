import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  StatusBar,
} from "react-native";
import { Text, ActivityIndicator } from "react-native-paper";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useDispatch, useSelector } from "react-redux";
import { getProductImageUrl, formatCurrency } from "../../utils/formatters";
import axios from "axios";
import { BASE_URL } from "../../../BASE_URL";
import { selectToken } from "../../store/selectors/authSelectors";
import Toast from "react-native-toast-message";
import {
  selectProductComments,
  selectProductCommentsLoading,
  selectProductCommentsError,
} from "../../store/selectors/productSelectors";
import { fetchProductComments } from "../../store/slices/productSlice";

const CommentScreen = ({ navigation, route }) => {
  const { order, products } = route.params;
  const dispatch = useDispatch();
  const token = useSelector(selectToken);
  const [loading, setLoading] = useState(false);
  const [ratings, setRatings] = useState(products.map(() => 0));
  const [comments, setComments] = useState(products.map(() => ""));
  const [userComments, setUserComments] = useState([]);
  const [fetchingComments, setFetchingComments] = useState(true);

  const existingComments = useSelector(selectProductComments) || [];
  const isCheckingComments = useSelector(selectProductCommentsLoading);
  const commentsError = useSelector(selectProductCommentsError);

  useEffect(() => {
    // Fetch user comments for this specific bill
    const fetchUserComments = async () => {
      setFetchingComments(true);
      try {
        const response = await axios.get(
          `${BASE_URL}/showcommentuser?token=${token}&IdBill=${order.Id}`
        );

        console.log("User comments API response:", response.data);

        if (response.data && Array.isArray(response.data)) {
          setUserComments(response.data);
        } else if (
          response.data &&
          response.data.data &&
          Array.isArray(response.data.data)
        ) {
          setUserComments(response.data.data);
          console.log("User comments data:", response.data.data);
        } else {
          console.warn(
            "Unexpected response format for user comments:",
            response.data
          );
          setUserComments([]);
        }
      } catch (error) {
        console.error("Error fetching user comments:", error);
        Toast.show({
          type: "error",
          text1: "Lỗi",
          text2: "Không thể tải đánh giá của bạn",
        });
      } finally {
        setFetchingComments(false);
      }
    };

    fetchUserComments();
  }, [token, order.Id]);

  useEffect(() => {
    // Fetch comments for each product
    const fetchAllProductComments = async () => {
      try {
        // Create an array of promises for fetching comments
        const fetchPromises = products.map((product) =>
          dispatch(
            fetchProductComments({
              token,
              productId: product.Id,
            })
          )
        );

        await Promise.all(fetchPromises);
        console.log("All product comments fetched successfully");
      } catch (error) {
        console.error("Error fetching product comments:", error);
      }
    };

    fetchAllProductComments();
  }, [dispatch, products, token]);

  // Check if a product has already been commented on for this specific order
  const isProductCommentedForOrder = (productId) => {
    return userComments.some(
      (comment) => comment.IdProduct === productId && comment.Star > 0
    );
  };

  const getExistingCommentForOrder = (productId) => {
    return userComments.find(
      (comment) => comment.IdProduct === productId && comment.Star > 0
    );
  };

  const handleRatingPress = (productIndex, rating) => {
    const product = products[productIndex];
    if (isProductCommentedForOrder(product.Id)) {
      Toast.show({
        type: "error",
        text1: "Không thể đánh giá",
        text2: "Bạn đã đánh giá sản phẩm này cho đơn hàng này rồi",
      });
      return;
    }

    const newRatings = [...ratings];
    newRatings[productIndex] = rating;
    setRatings(newRatings);
  };

  const handleCommentChange = (productIndex, text) => {
    const product = products[productIndex];
    if (isProductCommentedForOrder(product.Id)) {
      return;
    }

    const newComments = [...comments];
    newComments[productIndex] = text;
    setComments(newComments);
  };

  const handleSubmitComment = async (productId, productIndex) => {
    if (isProductCommentedForOrder(productId)) {
      Toast.show({
        type: "error",
        text1: "Không thể đánh giá",
        text2: "Bạn đã đánh giá sản phẩm này cho đơn hàng này rồi",
      });
      return;
    }

    if (ratings[productIndex] === 0) {
      Toast.show({
        type: "error",
        text1: "Vui lòng chọn số sao",
        text2: "Bạn cần đánh giá số sao cho sản phẩm",
      });
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(`${BASE_URL}/createcomment`, {
        Containt: comments[productIndex] || " ",
        Star: ratings[productIndex],
        IdProduct: productId,
        IdBill: order.Id,
        token: token,
      });

      if (response.data) {
        console.log("Comment submission response:", response.data);

        // Refresh user comments
        const refreshResponse = await axios.get(
          `${BASE_URL}/showcommentuser?token=${token}&IdBill=${order.Id}`
        );

        if (refreshResponse.data && Array.isArray(refreshResponse.data)) {
          setUserComments(refreshResponse.data);
        } else if (
          refreshResponse.data &&
          refreshResponse.data.data &&
          Array.isArray(refreshResponse.data.data)
        ) {
          setUserComments(refreshResponse.data.data);
        }

        Toast.show({
          type: "success",
          text1: "Đánh giá thành công",
          text2: "Cảm ơn bạn đã đánh giá sản phẩm",
        });
      }
    } catch (error) {
      console.error("Error submitting comment:", error);
      Toast.show({
        type: "error",
        text1: "Đánh giá thất bại",
        text2: "Có lỗi xảy ra, vui lòng thử lại sau",
      });
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (productIndex, productId) => {
    const existingComment = getExistingCommentForOrder(productId);
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <TouchableOpacity
          key={i}
          onPress={() => !existingComment && handleRatingPress(productIndex, i)}
          style={[
            styles.starButton,
            existingComment && styles.starButtonDisabled,
          ]}
        >
          <Icon
            name={
              (existingComment && existingComment.Star >= i) ||
              (!existingComment && ratings[productIndex] >= i)
                ? "star"
                : "star-outline"
            }
            size={30}
            color={
              existingComment
                ? "#FFD700"
                : ratings[productIndex] >= i
                ? "#FFD700"
                : "#ccc"
            }
          />
        </TouchableOpacity>
      );
    }
    return stars;
  };

  if (isCheckingComments || fetchingComments) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#e67e22" />
        <Text style={styles.loadingText}>Đang kiểm tra đánh giá...</Text>
      </View>
    );
  }

  if (commentsError) {
    return (
      <View style={styles.errorContainer}>
        <Icon name="alert-circle-outline" size={48} color="#e67e22" />
        <Text style={styles.errorText}>Không thể tải đánh giá</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => {
            // Retry fetching user comments
            const fetchUserComments = async () => {
              setFetchingComments(true);
              try {
                const response = await axios.get(
                  `${BASE_URL}/showcommentuser?token=${token}&IdBill=${order.Id}`
                );

                console.log("User comments API response:", response.data);

                if (response.data && Array.isArray(response.data)) {
                  setUserComments(response.data);
                } else if (
                  response.data &&
                  response.data.data &&
                  Array.isArray(response.data.data)
                ) {
                  setUserComments(response.data.data);
                } else {
                  console.warn(
                    "Unexpected response format for user comments:",
                    response.data
                  );
                  setUserComments([]);
                }
              } catch (error) {
                console.error("Error fetching user comments:", error);
              } finally {
                setFetchingComments(false);
              }
            };

            fetchUserComments();
          }}
        >
          <Text style={styles.retryButtonText}>Thử lại</Text>
        </TouchableOpacity>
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
        <Text style={styles.headerTitle}>Đánh giá sản phẩm</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        {products.map((product, index) => {
          const existingComment = getExistingCommentForOrder(product.Id);

          return (
            <View key={product.Id} style={styles.productCard}>
              {/* Product Info */}
              <View style={styles.productInfo}>
                <Image
                  source={{ uri: getProductImageUrl(product.Img) }}
                  style={styles.productImage}
                  resizeMode="cover"
                />
                <View style={styles.productDetails}>
                  <Text style={styles.productName} numberOfLines={2}>
                    {product.Name}
                  </Text>
                  <Text style={styles.productCategory}>{product.NameCate}</Text>
                  <Text style={styles.quantity}>x{product.sl}</Text>
                  <Text style={styles.price}>
                    {formatCurrency(product.Price)}
                  </Text>
                </View>
              </View>

              {/* Rating Section */}
              <View style={styles.ratingSection}>
                <Text style={styles.ratingTitle}>
                  {existingComment ? "Đánh giá của bạn" : "Đánh giá sản phẩm"}
                </Text>
                <View style={styles.starsContainer}>
                  {renderStars(index, product.Id)}
                </View>
              </View>

              {/* Comment Section */}
              <View style={styles.commentSection}>
                {existingComment ? (
                  <Text style={styles.existingComment}>
                    {existingComment.Containt || "Không có nội dung"}
                  </Text>
                ) : (
                  <>
                    <TextInput
                      style={styles.commentInput}
                      placeholder="Nhập đánh giá của bạn..."
                      multiline
                      value={comments[index]}
                      onChangeText={(text) => handleCommentChange(index, text)}
                    />
                    <TouchableOpacity
                      style={[
                        styles.submitButton,
                        loading && styles.submitButtonDisabled,
                      ]}
                      onPress={() => handleSubmitComment(product.Id, index)}
                      disabled={loading}
                    >
                      {loading ? (
                        <ActivityIndicator size="small" color="#fff" />
                      ) : (
                        <Text style={styles.submitButtonText}>
                          Gửi đánh giá
                        </Text>
                      )}
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>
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
  content: {
    flex: 1,
    padding: 16,
  },
  productCard: {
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
  productInfo: {
    flexDirection: "row",
    marginBottom: 16,
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  productDetails: {
    flex: 1,
    marginLeft: 12,
  },
  productName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  productCategory: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  quantity: {
    fontSize: 14,
    color: "#666",
  },
  price: {
    fontSize: 16,
    fontWeight: "500",
    color: "#e67e22",
    marginTop: 4,
  },
  ratingSection: {
    marginBottom: 16,
  },
  ratingTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
    marginBottom: 8,
  },
  starsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  starButton: {
    padding: 4,
  },
  commentSection: {
    marginTop: 8,
  },
  commentInput: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    minHeight: 80,
    textAlignVertical: "top",
    marginBottom: 12,
  },
  submitButton: {
    backgroundColor: "#e67e22",
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
  },
  submitButtonDisabled: {
    backgroundColor: "#ccc",
  },
  submitButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  loadingText: {
    marginTop: 12,
    color: "#666",
    fontSize: 14,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    padding: 16,
  },
  errorText: {
    marginTop: 12,
    marginBottom: 16,
    color: "#666",
    fontSize: 14,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#e67e22",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  existingComment: {
    padding: 12,
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    color: "#666",
    fontSize: 14,
    fontStyle: "italic",
  },
  starButtonDisabled: {
    opacity: 0.7,
  },
});

export default CommentScreen;
