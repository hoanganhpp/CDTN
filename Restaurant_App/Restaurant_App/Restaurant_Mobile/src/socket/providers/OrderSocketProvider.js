import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { io } from "socket.io-client";
import { useSelector } from "react-redux";
import { SOCKET_EVENTS, SOCKET_OPTIONS } from "../config/socketConfig";
import Toast from "react-native-toast-message";
import { selectToken } from "../../store/selectors/qrSelectors";

import { SOCKET_URL_ORDER } from "../../../BASE_URL";

// Create order socket context
const OrderSocketContext = createContext(null);

/**
 * Provider component for order-related socket functionality
 * Creates and manages its own socket connection specifically for orders
 */
export const OrderSocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionAttempts, setConnectionAttempts] = useState(0);
  const [orderNotifications, setOrderNotifications] = useState([]);
  const [isOrderUpdating, setIsOrderUpdating] = useState(false);
  const [lastOrderUpdate, setLastOrderUpdate] = useState(null);
  const [orderStatus, setOrderStatus] = useState({});
  const token = useSelector(selectToken);

  // Initialize socket connection
  useEffect(() => {
    if (!token) {
      console.log(
        "OrderSocketProvider - No token available, skipping connection"
      );
      return;
    }

    console.log(
      `OrderSocketProvider - Initializing order socket connection to ${SOCKET_URL_ORDER}`
    );

    // Create socket options with auth token
    const options = {
      ...SOCKET_OPTIONS,
      auth: { token },
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 3000,
      timeout: 10000,
    };

    try {
      // Create a new socket instance
      const newSocket = io(SOCKET_URL_ORDER, options);
      setSocket(newSocket);

      // Set up connection event listeners
      newSocket.on(SOCKET_EVENTS.CONNECT, () => {
        console.log("OrderSocketProvider - Socket connected successfully");
        setIsConnected(true);
        setConnectionAttempts(0);

        // Show connection success toast if reconnecting
        if (connectionAttempts > 0) {
          Toast.show({
            type: "success",
            text1: "Kết nối lại thành công",
            text2: "Đã kết nối lại với máy chủ đặt hàng",
            position: "bottom",
            visibilityTime: 3000,
          });
        }
      });

      newSocket.on(SOCKET_EVENTS.DISCONNECT, (reason) => {
        console.log(`OrderSocketProvider - Socket disconnected: ${reason}`);
        setIsConnected(false);
      });

      newSocket.on(SOCKET_EVENTS.CONNECT_ERROR, (error) => {
        console.error(
          "OrderSocketProvider - Socket connection error:",
          error.message
        );
        setIsConnected(false);
        setConnectionAttempts((prev) => prev + 1);

        // Show error toast with more specific message
        if (connectionAttempts < 3) {
          Toast.show({
            type: "error",
            text1: "Lỗi kết nối đặt hàng",
            text2: error.message || "Không thể kết nối đến máy chủ đặt hàng",
            position: "bottom",
            visibilityTime: 3000,
          });
        }
      });

      // Cleanup function
      return () => {
        console.log("OrderSocketProvider - Cleaning up socket connection");
        newSocket.disconnect();
        setSocket(null);
        setIsConnected(false);
      };
    } catch (error) {
      console.error(
        "OrderSocketProvider - Error setting up socket connection:",
        error
      );
      return () => {};
    }
  }, [token, connectionAttempts]);

  // Emit wrapper function
  const emit = useCallback(
    (event, data, callback) => {
      if (!isConnected || !socket) {
        console.warn(
          `OrderSocketProvider - Cannot emit ${event}: Socket not connected`
        );
        return false;
      }

      try {
        if (callback) {
          socket.emit(event, data, callback);
        } else {
          socket.emit(event, data);
        }
        return true;
      } catch (error) {
        console.error(`OrderSocketProvider - Error emitting ${event}:`, error);
        return false;
      }
    },
    [isConnected, socket]
  );

  // Create a bill order
  const createBillOrder = useCallback(
    (billData, callback) => {
      console.log(
        "OrderSocketProvider - Creating bill order:",
        JSON.stringify(billData)
      );
      if (!isConnected || !socket) {
        console.log(
          "OrderSocketProvider - Socket not connected, cannot create bill"
        );
        return false;
      }

      setIsOrderUpdating(true);

      try {
        emit(SOCKET_EVENTS.CREATE_BILL, billData, (response) => {
          console.log(
            "OrderSocketProvider - Create bill response:",
            JSON.stringify(response)
          );
          setIsOrderUpdating(false);

          if (callback) callback(response);
        });
        return true;
      } catch (error) {
        console.error("OrderSocketProvider - Error creating bill:", error);
        setIsOrderUpdating(false);
        return false;
      }
    },
    [isConnected, socket, emit]
  );

  // Notify about a new bill
  const notifyNewBill = useCallback(() => {
    try {
      emit(SOCKET_EVENTS.NEW_BILL);
      console.log("OrderSocketProvider - newBill event emitted successfully");
      return true;
    } catch (error) {
      console.error(
        "OrderSocketProvider - Error notifying about new bill:",
        error
      );
      return false;
    }
  }, [isConnected, socket, emit]);

  // Create product table order
  const createProductTable = useCallback(
    (orderData, callback) => {
      console.log(
        "OrderSocketProvider - Creating product table order:",
        JSON.stringify(orderData)
      );
      if (!isConnected || !socket) {
        console.log(
          "OrderSocketProvider - Socket not connected, cannot create product table order"
        );
        return false;
      }

      setIsOrderUpdating(true);

      try {
        emit(SOCKET_EVENTS.CREATE_PRODUCT_TABLE, orderData, (response) => {
          console.log(
            "OrderSocketProvider - Create product table response:",
            JSON.stringify(response)
          );
          setIsOrderUpdating(false);

          if (callback) callback(response);
        });
        return true;
      } catch (error) {
        console.error(
          "OrderSocketProvider - Error creating product table order:",
          error
        );
        setIsOrderUpdating(false);
        return false;
      }
    },
    [isConnected, socket, emit]
  );

  // Request checkout
  const requestCheckout = useCallback(() => {
    console.log("OrderSocketProvider - Requesting checkout");
    if (!isConnected || !socket) {
      console.log(
        "OrderSocketProvider - Socket not connected, cannot request checkout"
      );
      return false;
    }

    try {
      emit(SOCKET_EVENTS.CHECKOUT_USER);
      console.log("OrderSocketProvider - Checkout requested successfully");
      return true;
    } catch (error) {
      console.error("OrderSocketProvider - Error requesting checkout:", error);
      return false;
    }
  }, [isConnected, socket, emit]);

  // Complete checkout
  const completeCheckout = useCallback(
    (price, tableId) => {
      console.log(
        `OrderSocketProvider - Completing checkout for table ${tableId} with price ${price}`
      );
      if (!isConnected || !socket) {
        console.log(
          "OrderSocketProvider - Socket not connected, cannot complete checkout"
        );
        return false;
      }

      try {
        emit(SOCKET_EVENTS.CHECKOUT_SUCCESS, price, tableId);
        console.log("OrderSocketProvider - Checkout completed successfully");
        return true;
      } catch (error) {
        console.error(
          "OrderSocketProvider - Error completing checkout:",
          error
        );
        return false;
      }
    },
    [isConnected, socket, emit]
  );

  // Update order status
  const updateOrderStatus = useCallback(
    (orderId, accountId, status, callback) => {
      console.log(
        `OrderSocketProvider - Updating order ${orderId} to status ${status}`
      );
      if (!isConnected || !socket) {
        console.log(
          "OrderSocketProvider - Socket not connected, cannot update order"
        );
        return false;
      }

      try {
        emit(
          SOCKET_EVENTS.UPDATE_BILL,
          orderId,
          accountId,
          status,
          (response) => {
            console.log(
              "OrderSocketProvider - Update order response:",
              JSON.stringify(response)
            );
            if (callback) callback(response);
          }
        );
        return true;
      } catch (error) {
        console.error("OrderSocketProvider - Error updating order:", error);
        return false;
      }
    },
    [isConnected, socket, emit]
  );

  // Setup event listeners
  useEffect(() => {
    if (!isConnected || !socket) return;

    console.log("OrderSocketProvider - Setting up order event listeners");

    // Handler for bill responses
    const handleBillResponse = (data) => {
      console.log(
        "OrderSocketProvider - Received bill response:",
        JSON.stringify(data)
      );
      setLastOrderUpdate({ type: "bill", data, timestamp: Date.now() });

      // Add to notifications
      setOrderNotifications((prev) => [
        { type: "bill", data, timestamp: Date.now() },
        ...prev.slice(0, 9), // Keep last 10 notifications
      ]);

      // Show toast notification
      Toast.show({
        type: "success",
        text1: "Đơn hàng đã được xác nhận",
        text2: "Nhà bếp đang chuẩn bị món ăn của bạn",
        position: "bottom",
      });
    };

    // Handler for bill updates
    const handleBillUpdate = (data) => {
      console.log(
        "OrderSocketProvider - Received bill update:",
        JSON.stringify(data)
      );
      setLastOrderUpdate({ type: "update", data, timestamp: Date.now() });

      // Update order status
      if (data && data.IdBill) {
        setOrderStatus((prev) => ({
          ...prev,
          [data.IdBill]: {
            status: data.Status,
            updatedAt: Date.now(),
          },
        }));
      }

      // Add to notifications
      setOrderNotifications((prev) => [
        { type: "update", data, timestamp: Date.now() },
        ...prev.slice(0, 9),
      ]);

      // Show toast with appropriate message
      if (data && data.Status) {
        let statusMessage = "";
        switch (data.Status) {
          case "preparing":
            statusMessage = "Nhà bếp đang chuẩn bị món ăn của bạn";
            break;
          case "ready":
            statusMessage = "Món ăn của bạn đã sẵn sàng";
            break;
          case "delivered":
            statusMessage = "Món ăn đã được phục vụ";
            break;
          case "completed":
            statusMessage = "Đơn hàng đã hoàn thành";
            break;
          default:
            statusMessage = "Trạng thái đơn hàng đã được cập nhật";
        }

        Toast.show({
          type: "info",
          text1: "Cập nhật đơn hàng",
          text2: statusMessage,
          position: "bottom",
        });
      }
    };

    // Handler for product updates
    const handleProductUpdate = (data) => {
      console.log(
        "OrderSocketProvider - Received product update:",
        JSON.stringify(data)
      );
      setLastOrderUpdate({ type: "product", data, timestamp: Date.now() });

      // Add to notifications
      setOrderNotifications((prev) => [
        { type: "product", data, timestamp: Date.now() },
        ...prev.slice(0, 9),
      ]);

      // Show toast notification
      Toast.show({
        type: "info",
        text1: "Cập nhật món ăn",
        text2:
          data && data.Name
            ? `Món ${data.Name} đã được cập nhật`
            : "Có món ăn đã được cập nhật",
        position: "bottom",
      });
    };

    // Handler for checkout success
    const handleCheckoutSuccess = () => {
      console.log("OrderSocketProvider - Received checkout success");
      setLastOrderUpdate({ type: "checkout", timestamp: Date.now() });

      // Add to notifications
      setOrderNotifications((prev) => [
        { type: "checkout", timestamp: Date.now() },
        ...prev.slice(0, 9),
      ]);

      // Show toast notification
      Toast.show({
        type: "success",
        text1: "Thanh toán thành công",
        text2: "Cảm ơn quý khách đã sử dụng dịch vụ",
        position: "bottom",
        visibilityTime: 3000,
      });
    };

    // Register all listeners
    socket.on(SOCKET_EVENTS.REP_BILL, handleBillResponse);
    socket.on(SOCKET_EVENTS.REP_UPDATE_BILL, handleBillUpdate);
    socket.on(SOCKET_EVENTS.UPDATE_PRODUCT, handleProductUpdate);
    socket.on(SOCKET_EVENTS.REP_CHECKOUT_SUCCESS, handleCheckoutSuccess);

    // Cleanup on unmount
    return () => {
      console.log("OrderSocketProvider - Cleaning up order event listeners");
      socket.off(SOCKET_EVENTS.REP_BILL, handleBillResponse);
      socket.off(SOCKET_EVENTS.REP_UPDATE_BILL, handleBillUpdate);
      socket.off(SOCKET_EVENTS.UPDATE_PRODUCT, handleProductUpdate);
      socket.off(SOCKET_EVENTS.REP_CHECKOUT_SUCCESS, handleCheckoutSuccess);
    };
  }, [isConnected, socket]);

  // Join a specific order room
  const joinOrderRoom = useCallback(
    (roomName) => {
      if (!isConnected || !socket) {
        console.log(
          `OrderSocketProvider - Cannot join room ${roomName}: Socket not connected`
        );
        return false;
      }

      console.log(`OrderSocketProvider - Joining room: ${roomName}`);
      socket.emit("join_room", roomName);
      return true;
    },
    [isConnected, socket]
  );

  // Leave a specific order room
  const leaveOrderRoom = useCallback(
    (roomName) => {
      if (!isConnected || !socket) {
        console.log(
          `OrderSocketProvider - Cannot leave room ${roomName}: Socket not connected`
        );
        return false;
      }

      console.log(`OrderSocketProvider - Leaving room: ${roomName}`);
      socket.emit("leave_room", roomName);
      return true;
    },
    [isConnected, socket]
  );

  // Force reconnect to socket server
  const reconnect = useCallback(() => {
    if (socket) {
      console.log("OrderSocketProvider - Forcing reconnection");
      socket.disconnect();
      socket.connect();
      return true;
    }
    return false;
  }, [socket]);

  // Helper method to clear all notifications
  const clearNotifications = useCallback(() => {
    setOrderNotifications([]);
  }, []);

  // Helper method to clear specific notification
  const clearNotification = useCallback((timestamp) => {
    setOrderNotifications((prev) =>
      prev.filter((notif) => notif.timestamp !== timestamp)
    );
  }, []);

  // Create context value
  const contextValue = {
    // State
    isConnected,
    isOrderUpdating,
    lastOrderUpdate,
    orderNotifications,
    orderStatus,

    // Methods
    createBillOrder,
    notifyNewBill,
    createProductTable,
    requestCheckout,
    completeCheckout,
    updateOrderStatus,
    clearNotifications,
    clearNotification,
    joinOrderRoom,
    leaveOrderRoom,
    reconnect,
    socket,
    emit,
  };

  return (
    <OrderSocketContext.Provider value={contextValue}>
      {children}
    </OrderSocketContext.Provider>
  );
};

/**
 * Custom hook to use order socket context
 * This must be used within an OrderSocketProvider
 */
export const useOrderSocket = () => {
  const context = useContext(OrderSocketContext);
  if (!context) {
    throw new Error(
      "useOrderSocket must be used within an OrderSocketProvider"
    );
  }
  return context;
};

export default OrderSocketProvider;
