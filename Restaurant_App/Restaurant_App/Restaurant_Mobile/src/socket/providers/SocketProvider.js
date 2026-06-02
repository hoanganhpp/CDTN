// Socket Provider - React Context for socket connections
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { useSelector } from "react-redux";
import socketService from "../socketService";
import { initAllEventListeners, removeAllEventListeners } from "../events";
import {
  SOCKET_ROOMS,
  SOCKET_EVENTS,
  SOCKET_URL,
  FALLBACK_SOCKET_URL,
} from "../config/socketConfig";
import {
  selectUserRole,
  selectUser,
} from "../../store/selectors/authSelectors";
import { selectToken } from "../../store/selectors/authSelectors";
import Toast from "react-native-toast-message";

// Create socket context
const SocketContext = createContext(null);

// Socket provider component
export const SocketProvider = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [socket, setSocket] = useState(null);
  const [connectionAttempts, setConnectionAttempts] = useState(0);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const token = useSelector(selectToken);
  const userRole = useSelector(selectUserRole);
  const user = useSelector(selectUser);

  // Handle socket connection
  useEffect(() => {
    if (!token) {
      console.log("No token available, skipping socket connection");
      return;
    }

    console.log(
      `🔄 Initializing socket connection to ${
        SOCKET_URL || FALLBACK_SOCKET_URL
      }`
    );
    try {
      const newSocket = socketService.connect(token);
      if (!newSocket) {
        console.error("Failed to create socket instance");
        return;
      }

      setSocket(newSocket);

      // Set up connection event listeners directly
      newSocket.on(SOCKET_EVENTS.CONNECT, () => {
        console.log("🟢 Socket connected successfully in provider");
        setIsConnected(true);
        setConnectionAttempts(0);
        setIsReconnecting(false);

        // Show connection success toast (only if reconnecting)
        if (isReconnecting) {
          Toast.show({
            type: "success",
            text1: "Kết nối thành công",
            text2: "Đã khôi phục kết nối đến máy chủ",
            position: "bottom",
            visibilityTime: 3000,
          });
        }

        joinRooms();
      });

      newSocket.on(SOCKET_EVENTS.DISCONNECT, (reason) => {
        console.log(`🔴 Socket disconnected in provider: ${reason}`);
        setIsConnected(false);

        // Show disconnection toast
        Toast.show({
          type: "error",
          text1: "Mất kết nối",
          text2: "Đang cố gắng kết nối lại...",
          position: "bottom",
          visibilityTime: 3000,
        });

        // If the server disconnected us, try to reconnect
        if (reason === "io server disconnect" || reason === "transport close") {
          setIsReconnecting(true);
          // Try to reconnect after a delay
          setTimeout(() => {
            console.log("Attempting to reconnect from provider...");
            socketService.reconnect(token);
          }, 3000);
        }
      });

      newSocket.on(SOCKET_EVENTS.CONNECT_ERROR, (error) => {
        console.error("🚫 Socket connection error in provider:", error.message);
        setIsConnected(false);
        setConnectionAttempts((prev) => prev + 1);

        // Show error toast with more specific message
        Toast.show({
          type: "error",
          text1: "Lỗi kết nối",
          text2: error.message || "Không thể kết nối đến máy chủ",
          position: "bottom",
          visibilityTime: 3000,
        });
      });

      // Initialize all event listeners
      initAllEventListeners();

      // Cleanup function
      return () => {
        console.log("Cleaning up socket connection from provider");
        removeAllEventListeners();
        newSocket.off(SOCKET_EVENTS.CONNECT);
        newSocket.off(SOCKET_EVENTS.DISCONNECT);
        newSocket.off(SOCKET_EVENTS.CONNECT_ERROR);
        socketService.disconnect();
      };
    } catch (error) {
      console.error(
        "💥 Error setting up socket connection in provider:",
        error
      );
      Toast.show({
        type: "error",
        text1: "Lỗi kết nối",
        text2: "Không thể thiết lập kết nối đến máy chủ",
        position: "bottom",
        visibilityTime: 3000,
      });
    }
  }, [token]);

  // Join rooms based on user role
  const joinRooms = useCallback(() => {
    if (!isConnected) {
      console.log("Cannot join rooms: Socket not connected");
      return;
    }

    console.log("🔄 Joining socket rooms based on role:", userRole);

    // Always join the staff room
    socketService.joinRoom(SOCKET_ROOMS.STAFF);

    if (userRole) {
      const role = userRole.toLowerCase();
      if (role === "admin") socketService.joinRoom(SOCKET_ROOMS.ADMIN);
      if (role === "chef" || role === "kitchen")
        socketService.joinRoom(SOCKET_ROOMS.KITCHEN);
      if (role === "waiter") socketService.joinRoom(SOCKET_ROOMS.WAITERS);
    }
  }, [isConnected, userRole]);

  // Effect to join rooms when connection status or role changes
  useEffect(() => {
    if (isConnected) {
      joinRooms();
    }
  }, [isConnected, joinRooms]);

  // Create a wrapper for the emit function that verifies connection
  const safeEmit = useCallback(
    (event, data, callback) => {
      if (!isConnected) {
        console.warn(`⚠️ Cannot emit ${event}: Socket not connected`);
        Toast.show({
          type: "error",
          text1: "Không thể gửi",
          text2: "Không có kết nối đến máy chủ",
          position: "bottom",
          visibilityTime: 3000,
        });
        return false;
      }

      try {
        return socketService.emit(event, data, callback);
      } catch (error) {
        console.error(`💥 Error emitting ${event}:`, error);
        Toast.show({
          type: "error",
          text1: "Lỗi gửi dữ liệu",
          text2: error.message || "Không thể gửi dữ liệu đến máy chủ",
          position: "bottom",
          visibilityTime: 3000,
        });
        return false;
      }
    },
    [isConnected]
  );

  // Special function for emitting newBill event
  const emitNewBill = useCallback(() => {
    console.log("🔵 Attempting to emit newBill event");

    if (!isConnected) {
      console.warn("⚠️ Cannot emit newBill: Socket not connected");
      Toast.show({
        type: "error",
        text1: "Không thể gửi thông báo",
        text2: "Không có kết nối đến máy chủ",
        position: "bottom",
        visibilityTime: 3000,
      });
      return false;
    }

    try {
      console.log("🔵 Emitting newBill event");
      socketService.emit("newBill");

      Toast.show({
        type: "success",
        text1: "Thông báo đã gửi",
        text2: "Đơn hàng mới đã được thông báo",
        position: "bottom",
        visibilityTime: 3000,
      });

      return true;
    } catch (error) {
      console.error("🔴 Error emitting newBill event:", error);
      Toast.show({
        type: "error",
        text1: "Lỗi gửi thông báo",
        text2: error.message || "Không thể gửi thông báo đơn hàng mới",
        position: "bottom",
        visibilityTime: 3000,
      });
      return false;
    }
  }, [isConnected]);

  // Context value with user info for chat
  const contextValue = {
    isConnected,
    socket,
    socketService,
    user,
    isReconnecting,
    connectionAttempts,
    emit: safeEmit,
    emitNewBill,
    on: socketService.on.bind(socketService),
    off: socketService.off.bind(socketService),
    joinRoom: socketService.joinRoom.bind(socketService),
    leaveRoom: socketService.leaveRoom.bind(socketService),
    reconnect: () => {
      setIsReconnecting(true);
      return socketService.reconnect(token);
    },
  };

  return (
    <SocketContext.Provider value={contextValue}>
      {children}
    </SocketContext.Provider>
  );
};

// Custom hook for using socket
export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error("useSocket must be used within a SocketProvider");
  }
  return context;
};

export default SocketProvider;
