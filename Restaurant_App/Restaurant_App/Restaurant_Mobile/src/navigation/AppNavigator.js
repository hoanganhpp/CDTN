import React, { useState, useEffect } from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useDispatch, useSelector } from "react-redux";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ActivityIndicator, View } from "react-native";
import { checkAuth } from "../store/slices/authSlice";

// Auth Screens
import LoginScreen from "../screens/auth/LoginScreen";
import IntroSliderScreen from "../screens/auth/IntroSliderScreen";
import RegisterScreen from "../screens/auth/RegisterScreen";
// import ForgotPasswordScreen from "../screens/auth/ForgotPasswordScreen";
// import RegisterScreen from "../screens/auth/RegisterScreen";

// Main Screens
import HomeScreen from "../screens/main/HomeScreen";
import ProfileScreen from "../screens/main/ProfileScreen";
import ProductDetailScreen from "../screens/main/ProductDetailScreen";
import CartScreen from "../screens/main/CartScreen";
import ChatScreen from "../screens/main/ChatScreen";
import OpenAIScreen from "../screens/main/OpenAIScreen";

// Order Screens
import OrderDetailScreen from "../screens/orders/OrderDetailScreen";
import CreateOrderScreen from "../screens/orders/CreateOrderScreen";
import CheckoutScreen from "../screens/orders/CheckoutScreen";
import OrderConfirmationScreen from "../screens/orders/OrderConfirmationScreen";
import EditAddressScreen from "../screens/orders/EditAddressScreen";
import OrderHistoryScreen from "../screens/orders/OrderHistoryScreen";
import CommentScreen from "../screens/orders/CommentScreen";

// QR Screens
import QRScanScreen from "../screens/qr/QRScanScreen";
import QRResultScreen from "../screens/qr/QRResultScreen";
import QRNotificationScreen from "../screens/qr/QRNotificationScreen";
import QRCartScreen from "../screens/qr/QRCartScreen";
import QRBillScreen from "../screens/qr/QRBillScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          switch (route.name) {
            case "Home":
              iconName = focused ? "home" : "home-outline";
              break;
            case "Chats":
              iconName = focused ? "chat" : "chat-outline";
              break;
            case "Cart":
              iconName = focused ? "cart" : "cart-outline";
              break;
            case "Orders":
              iconName = focused ? "history" : "history";
              break;

            case "Profile":
              iconName = focused ? "account" : "account-outline";
              break;
            default:
              iconName = "help-circle";
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#e67e22",
        tabBarInactiveTintColor: "gray",
        tabBarStyle: {
          elevation: 8,
          shadowOpacity: 0.1,
          shadowOffset: { width: 0, height: -3 },
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: "Trang chủ" }}
      />
      <Tab.Screen
        name="Chats"
        component={ChatScreen}
        options={{ title: "Tin nhắn" }}
      />
      <Tab.Screen
        name="Cart"
        component={CartScreen}
        options={{ title: "Giỏ hàng" }}
      />
      <Tab.Screen
        name="Orders"
        component={OrderHistoryScreen}
        options={{ title: "Đơn hàng" }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: "Hồ sơ" }}
      />
    </Tab.Navigator>
  );
};

const AuthStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Intro" component={IntroSliderScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      {/* <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} /> */}
    </Stack.Navigator>
  );
};

const QRStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="QRScan" component={QRScanScreen} />
      <Stack.Screen name="QRResult" component={QRResultScreen} />
      <Stack.Screen name="QRNotification" component={QRNotificationScreen} />
      <Stack.Screen name="QRCart" component={QRCartScreen} />
      <Stack.Screen name="QRBill" component={QRBillScreen} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
    </Stack.Navigator>
  );
};

const AppNavigator = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, loading } = useSelector((state) => state.auth);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        await AsyncStorage.removeItem("hasSeenIntro");

        await dispatch(checkAuth()).unwrap();
      } catch (error) {
        console.error("Khởi tạo ứng dụng thất bại:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeApp();
  }, [dispatch]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#e67e22" />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
      }}
    >
      {!isAuthenticated ? (
        <>
          <Stack.Screen name="Auth" component={AuthStack} />
          <Stack.Screen name="QRStack" component={QRStack} />
        </>
      ) : (
        <>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
          <Stack.Screen name="Cart" component={CartScreen} />
          <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />
          <Stack.Screen name="CreateOrder" component={CreateOrderScreen} />
          <Stack.Screen name="Checkout" component={CheckoutScreen} />
          <Stack.Screen
            name="OrderConfirmation"
            component={OrderConfirmationScreen}
          />
          <Stack.Screen name="EditAddress" component={EditAddressScreen} />
          <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} />
          <Stack.Screen name="Comment" component={CommentScreen} />
          <Stack.Screen name="OpenAI" component={OpenAIScreen} />
          <Stack.Screen name="QRStack" component={QRStack} />
        </>
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;
