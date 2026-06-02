import { initBillEventListeners, removeBillEventListeners } from "./billEvents";
import {
  initChatEventListeners,
  removeChatEventListeners,
  sendChatMessage,
  getMessageStatusUpdate,
} from "./chatEvents";

export const initAllEventListeners = () => {
  initBillEventListeners();
  initChatEventListeners();
};
// Remove all event listeners
export const removeAllEventListeners = () => {
  removeBillEventListeners();
  removeChatEventListeners();
};

export {
  // Bill events
  initBillEventListeners,
  removeBillEventListeners,

  // Chat events
  initChatEventListeners,
  removeChatEventListeners,
  sendChatMessage,
  getMessageStatusUpdate,
};
