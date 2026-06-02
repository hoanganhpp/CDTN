// Socket connection checker utility
import { SOCKET_URL, FALLBACK_SOCKET_URL } from "./config/socketConfig";

export const checkSocketConnection = (verbose = false) => {
  console.log("🔍 Socket Connection Configuration:");
  console.log(`🌐 Primary Socket URL: ${SOCKET_URL || "Not configured"}`);
  console.log(`🔄 Fallback Socket URL: ${FALLBACK_SOCKET_URL}`);
  console.log(`🔌 Active Socket URL: ${SOCKET_URL || FALLBACK_SOCKET_URL}`);

  if (verbose) {
    // Test if the socket server is reachable
    console.log("📡 Testing socket connection...");
    fetch(SOCKET_URL || FALLBACK_SOCKET_URL)
      .then((response) => {
        console.log(`✅ Socket server is reachable: ${response.status}`);
      })
      .catch((error) => {
        // console.error(`❌ Socket server is not reachable: ${error.message}`);
        console.log("⚠️ Will attempt to connect anyway through socket.io");
      });
  }
};

export const logSocketStatus = (socket) => {
  if (!socket) {
    console.log("❌ No socket instance available");
    return;
  }

  console.log("📊 Socket Status:");
  console.log(`🔌 Connected: ${socket.connected}`);
  console.log(`🔄 Connecting: ${socket.connecting}`);
  console.log(`🔴 Disconnected: ${socket.disconnected}`);

  if (socket.io) {
    console.log("🔧 Socket Engine:");
    console.log(`📡 Transport: ${socket.io.engine?.transport?.name || "N/A"}`);
    console.log(`🔄 Upgrade: ${socket.io.engine?.upgrade || "N/A"}`);
    console.log(`📶 Protocol: ${socket.io.engine?.protocol || "N/A"}`);
  }
};

export default {
  checkSocketConnection,
  logSocketStatus,
};
