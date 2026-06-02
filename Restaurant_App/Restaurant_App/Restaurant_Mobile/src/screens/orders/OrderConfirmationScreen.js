import React from "react";
import { View, StyleSheet, TouchableOpacity, StatusBar } from "react-native";
import { Text, Button } from "react-native-paper";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { formatCurrency } from "../../utils/formatters";

const OrderConfirmationScreen = ({ route, navigation }) => {
  const { orderAmount, paymentMethod, orderItems = [] } = route.params;

  const getPaymentMethodIcon = (method) => {
    switch (method) {
      case 1:
        return { name: "wallet", color: "#0066FF" };
      case 2:
        return { name: "wallet-outline", color: "#d63384" };
      case 3:
      default:
        return { name: "cash", color: "#4CAF50" };
    }
  };

  const getPaymentMethodName = (method) => {
    switch (method) {
      case 1:
        return "ZaloPay";
      case 2:
        return "MoMo";
      case 3:
      default:
        return "Thanh toán khi nhận hàng";
    }
  };

  const handleContinueShopping = () => {
    navigation.navigate("MainTabs", { screen: "Home" });
  };

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor="#fff"
        barStyle="dark-content"
        translucent={true}
      />

      <View style={styles.content}>
        <View style={styles.successIconContainer}>
          <Icon name="check-circle" size={80} color="#4CAF50" />
        </View>

        <Text style={styles.successTitle}>Đặt Hàng Thành Công!</Text>
        <Text style={styles.successMessage}>
          Cảm ơn bạn đã đặt hàng. Đơn hàng của bạn đang được xử lý.
        </Text>

        <View style={styles.orderInfoContainer}>
          {/* <View style={styles.orderInfoItem}>
            <Text style={styles.orderInfoLabel}>Tổng tiền:</Text>
            <Text style={styles.orderInfoValue}>
              {formatCurrency(orderAmount)}
            </Text>
          </View> */}

          <View style={styles.orderInfoItem}>
            <Text style={styles.orderInfoLabel}>Phương thức thanh toán:</Text>
            <View style={styles.paymentMethodRow}>
              <View style={styles.iconContainer}>
                <Icon
                  name={getPaymentMethodIcon(paymentMethod).name}
                  size={20}
                  color={getPaymentMethodIcon(paymentMethod).color}
                />
              </View>
              <Text style={styles.orderInfoValue}>
                {getPaymentMethodName(paymentMethod)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.buttonsContainer}>
          <Button
            mode="contained"
            style={styles.continueShoppingButton}
            labelStyle={styles.continueShoppingButtonLabel}
            onPress={handleContinueShopping}
          >
            Tiếp Tục Mua Sắm
          </Button>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: StatusBar.currentHeight || 0,
  },
  content: {
    flex: 1,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  successIconContainer: {
    marginBottom: 24,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
    textAlign: "center",
  },
  successMessage: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 32,
  },
  orderInfoContainer: {
    width: "100%",
    backgroundColor: "#f8f8f8",
    borderRadius: 12,
    padding: 16,
    marginBottom: 32,
  },
  orderInfoItem: {
    marginBottom: 12,
  },
  orderInfoLabel: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#666",
    marginBottom: 4,
  },
  orderInfoValue: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  paymentMethodRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  buttonsContainer: {
    width: "100%",
    flexDirection: "column",
  },
  viewOrdersButton: {
    width: "100%",
    marginBottom: 12,
    borderColor: "#e67e22",
    borderWidth: 2,
  },
  viewOrdersButtonLabel: {
    color: "#e67e22",
    fontWeight: "bold",
  },
  continueShoppingButton: {
    width: "100%",
    backgroundColor: "#e67e22",
  },
  continueShoppingButtonLabel: {
    color: "#fff",
    fontWeight: "bold",
  },
});

export default OrderConfirmationScreen;
