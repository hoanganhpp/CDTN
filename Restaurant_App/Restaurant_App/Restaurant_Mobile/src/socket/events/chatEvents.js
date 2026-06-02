// Chat-related socket event handlers
import { SOCKET_EVENTS } from "../config/socketConfig";
import socketService from "../socketService";
import Toast from "react-native-toast-message";

// Initialize chat event listeners
export const initChatEventListeners = () => {
  // Listen for chat responses
  socketService.on(SOCKET_EVENTS.REP_CHAT, (status) => {
    console.log("Chat response received:", status);

    if (status === null) {
      Toast.show({
        type: "error",
        text1: "Lỗi gửi tin nhắn",
        text2: "Đã xảy ra lỗi vui lòng thử lại",
        position: "bottom",
        visibilityTime: 3000,
      });
    } else {
      // The message status update will be handled by the chat component
      console.log("Message status updated:", status.Status);
    }
  });
};

// Remove chat event listeners
export const removeChatEventListeners = () => {
  socketService.off(SOCKET_EVENTS.REP_CHAT);
};

export const sendChatMessage = (receiverId, content) => {
  return new Promise((resolve, reject) => {
    const messageData = {
      IdReceiver: receiverId,
      time: new Date().toISOString(),
      containt: content,
    };

    // Send the message and wait for acknowledgment
    socketService.emit(SOCKET_EVENTS.CHAT, messageData, (response) => {
      if (response === "Thanh cong") {
        // Add status to message data for local state update
        messageData.Status = 0;
        resolve(messageData);
      } else {
        reject(new Error("Failed to send message"));
      }
    });
  });
};

export const getMessageStatusUpdate = (updateCallback) => {
  const callback = (status) => {
    if (status !== null) {
      updateCallback(status.Status);
    }
  };

  socketService.on(SOCKET_EVENTS.REP_CHAT, callback);

  // Return a function to remove this specific listener
  return () => {
    socketService.off(SOCKET_EVENTS.REP_CHAT, callback);
  };
};
