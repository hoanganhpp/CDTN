import React, { useState, useEffect } from "react";
import { View, StyleSheet, ScrollView, Alert } from "react-native";
import {
  Text,
  Card,
  Button,
  TextInput,
  Chip,
  ActivityIndicator,
} from "react-native-paper";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchProducts,
  fetchProductCategories,
} from "../../store/slices/productSlice";
import { fetchTables } from "../../store/slices/tableSlice";
import { createOrder } from "../../store/slices/orderSlice";
import {
  addToCart,
  removeFromCart,
  clearCart,
} from "../../store/slices/cartSlice";

const CreateOrderScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const [selectedTable, setSelectedTable] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const {
    products,
    categories,
    loading: productsLoading,
  } = useSelector((state) => state.products);
  const { tables, loading: tablesLoading } = useSelector(
    (state) => state.tables
  );
  const { items: cartItems, total } = useSelector((state) => state.cart);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await Promise.all([
        dispatch(fetchProducts()).unwrap(),
        dispatch(fetchProductCategories()).unwrap(),
        dispatch(fetchTables()).unwrap(),
      ]);
    } catch (error) {
      Alert.alert("Error", "Failed to load data");
    }
  };

  const handleAddToCart = (product) => {
    dispatch(addToCart(product));
  };

  const handleRemoveFromCart = (productId) => {
    dispatch(removeFromCart(productId));
  };

  const handleCreateOrder = async () => {
    if (!selectedTable) {
      Alert.alert("Error", "Please select a table");
      return;
    }

    if (cartItems.length === 0) {
      Alert.alert("Error", "Please add items to the cart");
      return;
    }

    try {
      const orderData = {
        tableId: selectedTable.id,
        items: cartItems.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
          price: item.price,
        })),
      };

      await dispatch(createOrder(orderData)).unwrap();
      dispatch(clearCart());
      Alert.alert("Success", "Order created successfully");
      navigation.goBack();
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to create order");
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      !selectedCategory || product.categoryId === selectedCategory;
    const matchesSearch =
      !searchQuery ||
      product.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (productsLoading || tablesLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Select Table</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {tables.map((table) => (
              <Chip
                key={table.id}
                selected={selectedTable?.id === table.id}
                onPress={() => setSelectedTable(table)}
                style={styles.tableChip}
              >
                {table.name}
              </Chip>
            ))}
          </ScrollView>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Categories</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <Chip
              selected={!selectedCategory}
              onPress={() => setSelectedCategory(null)}
              style={styles.categoryChip}
            >
              All
            </Chip>
            {categories.map((category) => (
              <Chip
                key={category.id}
                selected={selectedCategory === category.id}
                onPress={() => setSelectedCategory(category.id)}
                style={styles.categoryChip}
              >
                {category.name}
              </Chip>
            ))}
          </ScrollView>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Search Products</Text>
          <TextInput
            mode="outlined"
            placeholder="Search products..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Products</Text>
          {filteredProducts.map((product) => (
            <View key={product.id} style={styles.productItem}>
              <View style={styles.productInfo}>
                <Text style={styles.productName}>{product.name}</Text>
                <Text style={styles.productPrice}>${product.price}</Text>
              </View>
              <Button
                mode="contained"
                onPress={() => handleAddToCart(product)}
                style={styles.addButton}
              >
                Add
              </Button>
            </View>
          ))}
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Cart</Text>
          {cartItems.map((item) => (
            <View key={item.id} style={styles.cartItem}>
              <View style={styles.cartItemInfo}>
                <Text style={styles.cartItemName}>{item.name}</Text>
                <Text style={styles.cartItemQuantity}>x{item.quantity}</Text>
                <Text style={styles.cartItemPrice}>
                  ${(item.price * item.quantity).toFixed(2)}
                </Text>
              </View>
              <Button
                mode="outlined"
                onPress={() => handleRemoveFromCart(item.id)}
                style={styles.removeButton}
              >
                Remove
              </Button>
            </View>
          ))}
          <View style={styles.totalContainer}>
            <Text style={styles.totalLabel}>Total:</Text>
            <Text style={styles.totalAmount}>${total.toFixed(2)}</Text>
          </View>
          <Button
            mode="contained"
            onPress={handleCreateOrder}
            disabled={!selectedTable || cartItems.length === 0}
            style={styles.createButton}
          >
            Create Order
          </Button>
        </Card.Content>
      </Card>
    </ScrollView>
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
  card: {
    margin: 10,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },
  tableChip: {
    marginRight: 8,
    marginBottom: 8,
  },
  categoryChip: {
    marginRight: 8,
    marginBottom: 8,
  },
  searchInput: {
    marginBottom: 10,
  },
  productItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
  },
  productPrice: {
    fontSize: 14,
    color: "#666",
  },
  addButton: {
    marginLeft: 10,
  },
  cartItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  cartItemInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  cartItemName: {
    flex: 2,
    fontSize: 16,
  },
  cartItemQuantity: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
  },
  cartItemPrice: {
    flex: 1,
    textAlign: "right",
    fontSize: 16,
  },
  removeButton: {
    marginLeft: 10,
  },
  totalContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: "bold",
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: "bold",
  },
  createButton: {
    marginTop: 20,
  },
});

export default CreateOrderScreen;
