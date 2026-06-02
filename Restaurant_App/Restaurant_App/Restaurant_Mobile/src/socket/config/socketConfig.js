import { SOCKET_URL, SOCKET_URL_ORDER } from "../../../BASE_URL";

// Socket connection options
export const SOCKET_OPTIONS = {
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 3000,
  timeout: 10000,
  transports: ["websocket", "polling"],
};

// Socket event names
export const SOCKET_EVENTS = {
  CONNECT: "connect",
  DISCONNECT: "disconnect",
  CONNECT_ERROR: "connect_error",
  RECONNECT: "reconnect",

  // Bill update event from FE implementation
  REP_UPDATE_BILL: "repUpdateBill",
  CREATE_BILL: "createbill",
  REP_BILL: "repbill",
  NEW_BILL: "newBill",
  REP_NEW_BILL: "repNewbill",

  // Order status events
  CONFIRM_ORDER: "confirm",
  REP_CONFIRM: "repConfirm",
  SHIP_ORDER: "ship",
  REP_SHIP: "repship",
  UPDATE_BILL: "updatebill",

  // Table management events
  CREATE_PRODUCT_TABLE: "createProductTable",
  NOTI_BILL_TABLE: "notiBillTable",
  CHECKOUT_USER: "checkoutuser",
  CHECKOUT_SUCCESS: "checkoutsuccess",
  REP_CHECKOUT_SUCCESS: "repcheckoutsuccess",
  UPDATE_PRODUCT: "updateProduct",

  // Connection events
  CONNECT_USER: "connectuser",
  DISCONNECTION: "disconnection",

  // Chat events
  CHAT: "chat",
  SEND_MESSAGE: "sendMessage",
  REP_CHAT: "repchat",

  // Room events
  JOIN_ROOM: "join_room",
  LEAVE_ROOM: "leave_room",
};

export const SOCKET_ROOMS = {
  STAFF: "restaurant_staff",
  KITCHEN: "kitchen_staff",
  WAITERS: "waiters",
  ADMIN: "admin",
};

// Fallback URL in case the import fails
export const FALLBACK_SOCKET_URL = SOCKET_URL;
export const FALLBACK_SOCKET_URL_ORDER = SOCKET_URL_ORDER;
