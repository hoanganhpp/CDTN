import { useState, useEffect, useCallback } from "react";
import { useDispatch } from "react-redux";
import { useSocket } from "../providers/SocketProvider";
import { SOCKET_EVENTS } from "../config/socketConfig";
import Toast from "react-native-toast-message";

/**
 * Custom hook for order socket functionality
 * This hook provides methods and state for order-related socket events
 */
export const useOrderSocket = () => {
  const dispatch = useDispatch();
  const { socket, isConnected, emit } = useSocket();
  const [orderNotifications, setOrderNotifications] = useState([]);
  const [isOrderUpdating, setIsOrderUpdating] = useState(false);
  const [lastOrderUpdate, setLastOrderUpdate] = useState(null);

  // Create a bill order
  const createBillOrder = useCallback(
    (billData, callback) => {
      console.log("orderSocket - Creating bill order:", billData);
      if (!isConnected || !socket) {
        console.log("orderSocket - Socket not connected, cannot create bill");
        return false;
      }

      setIsOrderUpdating(true);

      try {
        emit(SOCKET_EVENTS.CREATE_BILL, billData, (response) => {
          console.log("orderSocket - Create bill response:", response);
          setIsOrderUpdating(false);

          if (callback) callback(response);
        });
        return true;
      } catch (error) {
        console.error("orderSocket - Error creating bill:", error);
        setIsOrderUpdating(false);
        return false;
      }
    },
    [isConnected, socket, emit]
  );

  // Notify about a new bill
  const notifyNewBill = useCallback(() => {
    console.log("orderSocket - Notifying about new bill");
    if (!isConnected || !socket) {
      console.log(
        "orderSocket - Socket not connected, cannot notify about new bill"
      );
      return false;
    }

    try {
      emit(SOCKET_EVENTS.NEW_BILL);
      return true;
    } catch (error) {
      console.error("orderSocket - Error notifying about new bill:", error);
      return false;
    }
  }, [isConnected, socket, emit]);

  // Create product table order
  const createProductTable = useCallback(
    (orderData, callback) => {
      console.log("orderSocket - Creating product table order:", orderData);
      if (!isConnected || !socket) {
        console.log(
          "orderSocket - Socket not connected, cannot create product table order"
        );
        return false;
      }

      setIsOrderUpdating(true);

      try {
        emit(SOCKET_EVENTS.CREATE_PRODUCT_TABLE, orderData, (response) => {
          console.log("orderSocket - Create product table response:", response);
          setIsOrderUpdating(false);

          if (callback) callback(response);
        });
        return true;
      } catch (error) {
        console.error(
          "orderSocket - Error creating product table order:",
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
    console.log("orderSocket - Requesting checkout");
    if (!isConnected || !socket) {
      console.log(
        "orderSocket - Socket not connected, cannot request checkout"
      );
      return false;
    }

    try {
      emit(SOCKET_EVENTS.CHECKOUT_USER);
      return true;
    } catch (error) {
      console.error("orderSocket - Error requesting checkout:", error);
      return false;
    }
  }, [isConnected, socket, emit]);

  // Complete checkout
  const completeCheckout = useCallback(
    (price, tableId) => {
      console.log(
        `orderSocket - Completing checkout for table ${tableId} with price ${price}`
      );
      if (!isConnected || !socket) {
        console.log(
          "orderSocket - Socket not connected, cannot complete checkout"
        );
        return false;
      }

      try {
        emit(SOCKET_EVENTS.CHECKOUT_SUCCESS, price, tableId);
        return true;
      } catch (error) {
        console.error("orderSocket - Error completing checkout:", error);
        return false;
      }
    },
    [isConnected, socket, emit]
  );

  // Update order status
  const updateOrderStatus = useCallback(
    (orderId, accountId, status, callback) => {
      console.log(
        `orderSocket - Updating order ${orderId} to status ${status}`
      );
      if (!isConnected || !socket) {
        console.log("orderSocket - Socket not connected, cannot update order");
        return false;
      }

      try {
        emit(
          SOCKET_EVENTS.UPDATE_BILL,
          orderId,
          accountId,
          status,
          (response) => {
            console.log("orderSocket - Update order response:", response);
            if (callback) callback(response);
          }
        );
        return true;
      } catch (error) {
        console.error("orderSocket - Error updating order:", error);
        return false;
      }
    },
    [isConnected, socket, emit]
  );

  // Setup event listeners
  useEffect(() => {
    if (!isConnected || !socket) return;

    console.log("orderSocket - Setting up order event listeners");

    // Handler for bill responses
    const handleBillResponse = (data) => {
      console.log("orderSocket - Received bill response:", data);
      setLastOrderUpdate({ type: "bill", data, timestamp: Date.now() });

      Toast.show({
        type: "success",
        text1: "Đơn hàng đã được xác nhận",
        text2: "Nhà bếp đang chuẩn bị món ăn của bạn",
        position: "bottom",
      });
    };

    // Handler for bill updates
    const handleBillUpdate = (data) => {
      console.log("orderSocket - Received bill update:", data);
      setLastOrderUpdate({ type: "update", data, timestamp: Date.now() });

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
      console.log("orderSocket - Received product update:", data);
      setLastOrderUpdate({ type: "product", data, timestamp: Date.now() });

      if (data && data.Name) {
        Toast.show({
          type: "info",
          text1: "Cập nhật món ăn",
          text2: `Món ${data.Name} đã được cập nhật`,
          position: "bottom",
        });
      }
    };

    // Handler for checkout success
    const handleCheckoutSuccess = () => {
      console.log("orderSocket - Received checkout success");
      setLastOrderUpdate({ type: "checkout", timestamp: Date.now() });

      Toast.show({
        type: "success",
        text1: "Thanh toán thành công",
        text2: "Cảm ơn quý khách đã sử dụng dịch vụ",
        position: "bottom",
      });
    };

    // Register all listeners
    socket.on(SOCKET_EVENTS.REP_BILL, handleBillResponse);
    socket.on(SOCKET_EVENTS.REP_UPDATE_BILL, handleBillUpdate);
    socket.on(SOCKET_EVENTS.UPDATE_PRODUCT, handleProductUpdate);
    socket.on(SOCKET_EVENTS.REP_CHECKOUT_SUCCESS, handleCheckoutSuccess);

    // Cleanup on unmount
    return () => {
      console.log("orderSocket - Cleaning up order event listeners");
      socket.off(SOCKET_EVENTS.REP_BILL, handleBillResponse);
      socket.off(SOCKET_EVENTS.REP_UPDATE_BILL, handleBillUpdate);
      socket.off(SOCKET_EVENTS.UPDATE_PRODUCT, handleProductUpdate);
      socket.off(SOCKET_EVENTS.REP_CHECKOUT_SUCCESS, handleCheckoutSuccess);
    };
  }, [isConnected, socket]);

  return {
    // State
    isOrderUpdating,
    lastOrderUpdate,
    orderNotifications,

    // Methods
    createBillOrder,
    notifyNewBill,
    createProductTable,
    requestCheckout,
    completeCheckout,
    updateOrderStatus,
  };
};
