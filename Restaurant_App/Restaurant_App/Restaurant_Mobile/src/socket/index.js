// Main socket index file - exports all socket components
import socketService from "./socketService";
import * as socketConfig from "./config/socketConfig";
import * as socketEvents from "./events";
import SocketProvider, { useSocket } from "./providers/SocketProvider";
import OrderSocketProvider, {
  useOrderSocket,
} from "./providers/OrderSocketProvider";
import * as connectionUtils from "./checkConnection";

export {
  socketConfig,
  socketEvents,
  SocketProvider,
  useSocket,
  OrderSocketProvider,
  useOrderSocket,
  connectionUtils,
};

export { default as socketService } from "./socketService";
export { default as checkConnection } from "./checkConnection";

// Socket config
export { SOCKET_EVENTS, SOCKET_ROOMS } from "./config/socketConfig";

export default socketService;
