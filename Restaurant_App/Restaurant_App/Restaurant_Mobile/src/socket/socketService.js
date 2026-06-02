import { io } from "socket.io-client";
import {
  SOCKET_URL,
  SOCKET_OPTIONS,
  SOCKET_EVENTS,
  FALLBACK_SOCKET_URL,
} from "./config/socketConfig";
import { checkSocketConnection, logSocketStatus } from "./checkConnection";

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.listeners = new Map();
    this.connectionAttempts = 0;
    this.maxReconnectAttempts = 5;
  }

  connect(token) {
    if (this.socket) {
      console.log("Socket already exists, returning existing socket");
      return this.socket;
    }

    // Check and log socket configuration
    checkSocketConnection(true);

    const options = {
      ...SOCKET_OPTIONS,
      auth: token ? { token } : undefined,
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: 3000,
      timeout: 10000,
      transports: ["websocket", "polling"],
    };

    // Try to use the configured URL, fall back to alternative if needed
    const serverUrl = SOCKET_URL || FALLBACK_SOCKET_URL;
    console.log(`🔌 Connecting to socket server: ${serverUrl}`);
    console.log(`🔑 Auth token available: ${token ? "Yes" : "No"}`);
    console.log(`⚙️ Socket options:`, JSON.stringify(options, null, 2));

    try {
      this.socket = io(serverUrl, options);

      this.socket.on(SOCKET_EVENTS.CONNECT, () => {
        console.log("✅ Socket connected successfully");
        this.isConnected = true;
        this.connectionAttempts = 0;

        // Log detailed socket status
        logSocketStatus(this.socket);
      });

      this.socket.on(SOCKET_EVENTS.DISCONNECT, (reason) => {
        console.log(`❌ Socket disconnected: ${reason}`);
        this.isConnected = false;
      });

      this.socket.on(SOCKET_EVENTS.CONNECT_ERROR, (error) => {
        this.connectionAttempts++;
        console.error(
          `🚫 Socket connection error (attempt ${this.connectionAttempts}/${this.maxReconnectAttempts}):`,
          error.message
        );
        this.isConnected = false;

        if (this.connectionAttempts >= this.maxReconnectAttempts) {
          console.log("⚠️ Max reconnection attempts reached, giving up");
          this.socket.disconnect();
        }
      });

      return this.socket;
    } catch (error) {
      console.error("💥 Failed to create socket connection:", error);
      this.isConnected = false;
      return null;
    }
  }

  disconnect() {
    if (this.socket) {
      console.log("Disconnecting socket");
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  joinRoom(room) {
    if (!this.isConnected || !this.socket) {
      console.warn("Cannot join room: Socket not connected");
      return false;
    }

    this.socket.emit(SOCKET_EVENTS.JOIN_ROOM, room);
    console.log(`Joined room: ${room}`);
    return true;
  }

  leaveRoom(room) {
    if (!this.isConnected || !this.socket) {
      console.warn("Cannot leave room: Socket not connected");
      return false;
    }

    this.socket.emit(SOCKET_EVENTS.LEAVE_ROOM, room);
    console.log(`Left room: ${room}`);
    return true;
  }

  on(event, callback) {
    if (!this.socket) {
      console.warn("Cannot add listener: Socket not initialized");
      return () => {};
    }

    this.socket.on(event, callback);

    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);

    return () => this.off(event, callback);
  }

  off(event, callback) {
    if (!this.socket) {
      return;
    }

    this.socket.off(event, callback);

    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event);
      const index = callbacks.indexOf(callback);
      if (index !== -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  removeAllListeners(event) {
    if (!this.socket) {
      return;
    }

    this.socket.removeAllListeners(event);
    this.listeners.delete(event);
  }

  emit(event, data, callback) {
    if (!this.isConnected || !this.socket) {
      console.warn(`Cannot emit event ${event}: Socket not connected`);
      return false;
    }

    try {
      if (callback) {
        this.socket.emit(event, data, callback);
      } else {
        this.socket.emit(event, data);
      }
      return true;
    } catch (error) {
      console.error(`Error emitting ${event}:`, error);
      return false;
    }
  }

  isSocketConnected() {
    return this.isConnected;
  }

  reconnect(token) {
    console.log("Attempting to reconnect socket");
    this.disconnect();
    return this.connect(token);
  }

  // Order Management Methods

  // Create a new bill
  createBill(billData) {
    return this.emit(SOCKET_EVENTS.CREATE_BILL, billData);
  }

  // Listen for new bills
  onNewBill(callback) {
    return this.on(SOCKET_EVENTS.REP_BILL, callback);
  }

  // Notify server about a new bill
  notifyNewBill() {
    return this.emit(SOCKET_EVENTS.NEW_BILL);
  }

  // Listen for new bill notifications
  onNewBillNotification(callback) {
    return this.on(SOCKET_EVENTS.REP_NEW_BILL, callback);
  }

  // Confirm an order
  confirmOrder(orderId, userId) {
    return this.emit(SOCKET_EVENTS.CONFIRM_ORDER, orderId, userId);
  }

  // Listen for order confirmations
  onOrderConfirmed(callback) {
    return this.on(SOCKET_EVENTS.REP_CONFIRM, callback);
  }

  // Start shipping an order
  shipOrder(userId) {
    return this.emit(SOCKET_EVENTS.SHIP_ORDER, userId);
  }

  // Listen for order shipments
  onOrderShipped(callback) {
    return this.on(SOCKET_EVENTS.REP_SHIP, callback);
  }

  // Update a bill's status
  updateBill(billId, accountId, status, callback) {
    return this.emit(
      SOCKET_EVENTS.UPDATE_BILL,
      billId,
      accountId,
      status,
      callback
    );
  }

  // Listen for bill updates
  onBillUpdated(callback) {
    return this.on(SOCKET_EVENTS.REP_UPDATE_BILL, callback);
  }

  // Create a product for a table
  createProductTable(data) {
    return this.emit(SOCKET_EVENTS.CREATE_PRODUCT_TABLE, data);
  }

  // Listen for table bill notifications
  onTableBillNotification(callback) {
    return this.on(SOCKET_EVENTS.NOTI_BILL_TABLE, callback);
  }

  // Request checkout for a user
  requestCheckout() {
    return this.emit(SOCKET_EVENTS.CHECKOUT_USER);
  }

  // Listen for checkout requests
  onCheckoutRequested(callback) {
    return this.on(SOCKET_EVENTS.CHECKOUT_USER, callback);
  }

  // Update a product's status
  updateProduct(detailId, tableId, status) {
    return this.emit(SOCKET_EVENTS.UPDATE_PRODUCT, detailId, tableId, status);
  }

  // Listen for product updates
  onProductUpdated(callback) {
    return this.on(SOCKET_EVENTS.UPDATE_PRODUCT, callback);
  }

  // Complete a checkout with payment
  completeCheckout(price, tableId) {
    return this.emit(SOCKET_EVENTS.CHECKOUT_SUCCESS, price, tableId);
  }

  // Listen for checkout completion
  onCheckoutCompleted(callback) {
    return this.on(SOCKET_EVENTS.REP_CHECKOUT_SUCCESS, callback);
  }

  // Listen for user connections
  onUserConnected(callback) {
    return this.on(SOCKET_EVENTS.CONNECT_USER, callback);
  }

  // Manually disconnect a specific client
  disconnectClient(clientId) {
    return this.emit(SOCKET_EVENTS.DISCONNECTION, clientId);
  }
}

const socketService = new SocketService();

export default socketService;
