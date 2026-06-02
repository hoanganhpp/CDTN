import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRocketchat } from "@fortawesome/free-brands-svg-icons";
import {
      faTimes,
      faSpinner,
      faPaperPlane,
      faMicrophone,
      faStop,
      faUser,
      faRobot,
} from "@fortawesome/free-solid-svg-icons";
import React, { useState, useRef, useEffect, memo, useCallback } from "react";
import { chatbotService } from "./chatbotService";
import styles from "./Chatbot.module.scss";

// Message creation utilities
const createMessage = (
      text,
      isUser = false,
      isSystem = false,
      isError = false,
      isLoading = false
) => ({
      id: Date.now() + Math.floor(Math.random() * 1000),
      text,
      isUser,
      isSystem,
      isError,
      isLoading,
      timestamp: new Date().toISOString(),
});

const formatChatHistory = (history) => {
      if (!Array.isArray(history?.data)) return [];

      const messages = history.data.flatMap((item, index) => {
            const messagesFromItem = [];
            if (item.UserMessage) {
                  messagesFromItem.push({
                        id: item.Id || `user-${Date.now()}-${index}`,
                        text: item.UserMessage,
                        isUser: true,
                        timestamp: item.Timestamp || new Date().toISOString(),
                  });
            }
            if (item.BotResponse) {
                  messagesFromItem.push({
                        id: `bot-${item.Id || Date.now()}-${index}`,
                        text: item.BotResponse,
                        isUser: false,
                        timestamp: item.Timestamp || new Date().toISOString(),
                  });
            }
            return messagesFromItem;
      });

      return messages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
};

// Date and time formatting utilities
const formatTimestamp = (timestamp) => {
      if (!timestamp) return "";
      const date = new Date(timestamp);
      return isNaN(date)
            ? ""
            : `${date.getHours().toString().padStart(2, "0")}:${date
                  .getMinutes()
                  .toString()
                  .padStart(2, "0")}`;
};

const formatDate = (timestamp) => {
      if (!timestamp) return "";
      const date = new Date(timestamp);
      return isNaN(date)
            ? ""
            : `${date.getDate().toString().padStart(2, "0")}/${(date.getMonth() + 1)
                  .toString()
                  .padStart(2, "0")}/${date.getFullYear()}`;
};

const getDayLabel = (timestamp) => {
      if (!timestamp) return "";
      const date = new Date(timestamp);
      const today = new Date();
      const yesterday = new Date(today.getDate() - 1);

      if (date.toDateString() === today.toDateString()) return "Hôm nay";
      if (date.toDateString() === yesterday.toDateString()) return "Hôm qua";
      return formatDate(timestamp);
};

const isNewDay = (current, previous) => {
      if (!current?.timestamp || !previous?.timestamp) return true;
      return (
            new Date(current.timestamp).toDateString() !==
            new Date(previous.timestamp).toDateString()
      );
};

// Fallback bot responses
const getFallbackResponse = (message) => {
      const msg = message.toLowerCase();
      const responses = {
            "/(hello|hi|xin chào)/": "Xin chào! Tôi có thể giúp gì cho bạn?",
            "/(menu|thực đơn)/":
                  "Bạn có thể xem thực đơn của chúng tôi trong mục Menu trên trang chủ.",
            "/(đặt bàn|reservation)/":
                  "Để đặt bàn, vui lòng chọn mục Đặt bàn trên trang chủ hoặc gọi số 0123456789.",
            "/(giờ|opening)/":
                  "Nhà hàng mở cửa từ 10:00 sáng đến 22:00 tối các ngày trong tuần.",
            "/(địa chỉ|location)/":
                  "Địa chỉ nhà hàng: 123 Đường ABC, Quận XYZ, Thành phố HCM.",
            "/(giá|price)/":
                  "Giá các món ăn của chúng tôi dao động từ 30.000đ đến 300.000đ tùy loại. Bạn có thể xem chi tiết trong menu.",
            "/(khuyến mãi|ưu đãi|promotion)/":
                  "Hiện tại chúng tôi đang có chương trình khuyến mãi giảm 10% cho hóa đơn từ 500.000đ vào thứ 3 và thứ 4 hàng tuần.",
            "/(đặt món|order)/":
                  "Bạn có thể đặt món trực tiếp trên trang web của chúng tôi hoặc gọi số 0123456789.",
            "/(phản hồi|góp ý|feedback)/":
                  "Chúng tôi rất trân trọng mọi góp ý của bạn. Vui lòng gửi phản hồi qua mục Liên hệ hoặc email về support@restaurant.com.",
            "/(cảm ơn|thank)/":
                  "Rất vui được giúp đỡ bạn! Bạn có cần hỗ trợ gì thêm không?",
      };

      for (const [pattern, response] of Object.entries(responses)) {
            if (new RegExp(pattern).test(msg)) return response;
      }

      return "Cảm ơn bạn đã liên hệ. Bạn có thể hỏi về menu, đặt bàn, giờ mở cửa hoặc địa chỉ nhà hàng. Hoặc bạn có thể chat trực tiếp với nhân viên hỗ trợ của chúng tôi.";
};

// Render components - Di chuyển ra ngoài để tránh re-create
const MessageDateSeparator = memo(({ timestamp }) => (
      <div className={styles.date_separator}>
            <span className={styles.date_label}>{getDayLabel(timestamp)}</span>
      </div>
));

const renderMessageContent = (text) => {
      const urlRegex = /(https?:\/\/[^\s]+)/g;
      return text.split(urlRegex).map((part, index) =>
            urlRegex.test(part) ? (
                  <a
                        key={index}
                        href={part}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.chatbot_link}
                  >
                        {part}
                  </a>
            ) : (
                  part
            )
      );
};

const ChatMessage = memo(({ message }) => (
      <div
            className={
                  message.isUser ? styles.message_list_user : styles.message_list_rep
            }
      >
            {message.isLoading ? (
                  <div className={styles.typing_indicator}>
                        <FontAwesomeIcon icon={faSpinner} spin />
                        <span>Đang xử lý tin nhắn...</span>
                  </div>
            ) : (
                  <div
                        className={`${styles.message_bubble} ${message.isError ? styles.error : ""
                              } ${message.isSystem ? styles.system : ""}`}
                  >
                        <div className={styles.message_header}>
                              <span className={styles.message_sender}>
                                    {message.isUser ? (
                                          <>
                                                <FontAwesomeIcon icon={faUser} /> Bạn
                                          </>
                                    ) : message.isSystem ? (
                                          "Hệ thống"
                                    ) : (
                                          <>
                                                <FontAwesomeIcon icon={faRobot} /> Bot
                                          </>
                                    )}
                              </span>
                              {message.timestamp && (
                                    <span className={styles.message_timestamp}>
                                          {formatTimestamp(message.timestamp)}
                                    </span>
                              )}
                        </div>
                        <p>{renderMessageContent(message.text)}</p>
                  </div>
            )}
      </div>
));

// Tách ChatInput thành component riêng để tránh re-render
const ChatInput = memo(({
      inputText,
      onInputChange,
      onKeyPress,
      onSendMessage,
      onToggleSpeech,
      isSpeechActive,
      inputRef
}) => (
      <div className={styles.chatbox_input}>
            <input
                  ref={inputRef}
                  type="text"
                  className={styles.message_input}
                  placeholder="Nhập tin nhắn..."
                  value={inputText}
                  onChange={onInputChange}
                  onKeyPress={onKeyPress}
            />
            <button
                  type="button"
                  className={`${styles.mic_button} ${isSpeechActive ? styles.active : ""}`}
                  onClick={onToggleSpeech}
                  title={isSpeechActive ? "Dừng ghi âm" : "Nhấn để nói"}
            >
                  <FontAwesomeIcon icon={isSpeechActive ? faStop : faMicrophone} />
            </button>
            <button
                  type="button"
                  className={styles.send_button}
                  onClick={onSendMessage}
                  title="Gửi"
            >
                  <FontAwesomeIcon icon={faPaperPlane} />
            </button>
      </div>
));

function Chatbot() {
      // State
      const [isChatVisible, setIsChatVisible] = useState(false);
      const [isChatOpen, setIsChatOpen] = useState(false);
      const [messages, setMessages] = useState([
            createMessage(
                  "Xin chào! Tôi là chatbot hỗ trợ. Bạn cần giúp đỡ gì?",
                  false
            ),
      ]);
      const [inputText, setInputText] = useState("");
      const [isBotTyping, setIsBotTyping] = useState(false);
      const [isBotActive, setIsBotActive] = useState(true);
      const [isHistoryLoaded, setIsHistoryLoaded] = useState(false);
      const [isAuthenticated, setIsAuthenticated] = useState(false);
      const [isLoadingHistory, setIsLoadingHistory] = useState(false);
      const [isSpeechActive, setIsSpeechActive] = useState(false);
      const [speechRecognition, setSpeechRecognition] = useState(null);

      // Refs
      const inputRef = useRef(null);
      const messagesEndRef = useRef(null);
      const lastMessageTimeRef = useRef(0);

      // Memoize handlers
      const handleInputChange = useCallback((e) => {
            setInputText(e.target.value);
      }, []);

      const handleKeyPress = useCallback((e) => {
            if (e.key === "Enter") {
                  e.preventDefault();
                  handleSendMessage();
            }
      }, []);

      const handleSendMessage = useCallback(async (e) => {
            if (e) e.preventDefault();
            const text = inputText.trim();
            if (!text) return;

            // Rate limiting
            const now = Date.now();
            if (now - lastMessageTimeRef.current < 1000) {
                  setMessages(prev => [...prev, createMessage("Vui lòng đợi 1 giây trước khi gửi tin nhắn tiếp theo.", false, true)]);
                  return;
            }
            lastMessageTimeRef.current = now;

            const userMessage = createMessage(text, true);
            setMessages(prev => [...prev, userMessage]);
            setIsBotTyping(true);
            setInputText("");

            if (isSpeechActive) {
                  speechRecognition?.stop();
                  setIsSpeechActive(false);
            }

            setMessages(prev => [
                  ...prev,
                  createMessage("Đang xử lý...", false, false, false, true),
            ]);

            try {
                  if (!isAuthenticated)
                        throw new Error("Vui lòng đăng nhập để sử dụng chatbot");
                  const response = await chatbotService.sendMessage(text);
                  const botText = response?.data?.response ?? getFallbackResponse(text);
                  setMessages(prev => [
                        ...prev.filter(msg => !msg.isLoading),
                        createMessage(botText, false, false, false, false, userMessage.id),
                  ]);
            } catch (error) {
                  console.error("Chatbot API error:", error);
                  const errorText = error.message.includes("đăng nhập")
                        ? "Vui lòng đăng nhập để sử dụng đầy đủ tính năng chatbot. Hiện tại bạn đang sử dụng chế độ offline."
                        : "Xin lỗi, hiện tại chatbot đang gặp sự cố. Đang chuyển sang chế độ offline.";

                  setMessages(prev => [
                        ...prev.filter(msg => !msg.isLoading),
                        createMessage(errorText, false, false, true),
                  ]);

                  setTimeout(() => {
                        setMessages(prev => [
                              ...prev,
                              createMessage(getFallbackResponse(text), false),
                        ]);
                  }, 1000);
            } finally {
                  setIsBotTyping(false);
            }
      }, [inputText, isAuthenticated, isSpeechActive, speechRecognition]);

      // Check bot status and authentication
      useEffect(() => {
            const checkStatus = async () => {
                  try {
                        setIsAuthenticated(chatbotService.isAuthenticated());
                        const status = await chatbotService.checkStatus();
                        setIsBotActive(status.online ?? true);
                  } catch {
                        setIsBotActive(false);
                  }
            };

            checkStatus();
            const intervalId = setInterval(checkStatus, 300000);
            return () => clearInterval(intervalId);
      }, []);

      // Load chat history
      useEffect(() => {
            if (
                  !isChatVisible ||
                  !isChatOpen ||
                  !isAuthenticated ||
                  isHistoryLoaded ||
                  isLoadingHistory
            )
                  return;

            const loadHistory = async () => {
                  setIsLoadingHistory(true);
                  setIsBotTyping(true);
                  setMessages((prev) => [
                        ...prev,
                        createMessage("Đang tải lịch sử trò chuyện...", false, true),
                  ]);

                  try {
                        const history = await chatbotService.getChatHistory();
                        setMessages((prev) => prev.filter((msg) => !msg.isLoading));

                        if (history?.data?.length) {
                              setMessages(formatChatHistory(history));
                        } else {
                              setMessages((prev) => [
                                    ...prev,
                                    createMessage(
                                          "Không có lịch sử trò chuyện trước đây.",
                                          false,
                                          true
                                    ),
                              ]);
                        }
                        setIsHistoryLoaded(true);
                  } catch (error) {
                        console.error("Error loading history:", error);
                        setMessages((prev) => [
                              ...prev.filter((msg) => !msg.isLoading),
                              createMessage(
                                    "Không thể tải lịch sử trò chuyện. Đang sử dụng chế độ offline.",
                                    false,
                                    true,
                                    true
                              ),
                        ]);
                  } finally {
                        setIsBotTyping(false);
                        setIsLoadingHistory(false);
                  }
            };

            loadHistory();
      }, [
            isChatVisible,
            isChatOpen,
            isAuthenticated,
            isHistoryLoaded,
            isLoadingHistory,
      ]);

      // Initialize speech recognition
      useEffect(() => {
            const SpeechRecognition =
                  window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SpeechRecognition) return;

            const recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.lang = "vi-VN";
            recognition.interimResults = false;
            recognition.maxAlternatives = 1;

            recognition.onresult = (event) => {
                  setInputText(event.results[0][0].transcript);
                  setTimeout(() => {
                        document
                              .querySelector(`.${styles.chatbox_input}`)
                              ?.dispatchEvent(new Event("submit", { cancelable: true }));
                  }, 500);
            };

            recognition.onend = () => setIsSpeechActive(false);
            recognition.onerror = (event) => {
                  console.error("Speech recognition error:", event.error);
                  setIsSpeechActive(false);
            };

            setSpeechRecognition(recognition);
      }, []);

      // Auto-scroll to latest message
      useEffect(() => {
            setTimeout(() => {
                  messagesEndRef.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "end",
                  });
            }, 100);
      }, [messages]);

      // Event handlers - Memoize để tránh re-render
      const toggleChat = useCallback(() => {
            if (isChatOpen) {
                  setIsChatOpen(false);
                  setTimeout(() => setIsChatVisible(false), 300);
            } else {
                  setIsChatVisible(true);
                  setIsChatOpen(true);
                  setTimeout(() => inputRef.current?.focus(), 300);
            }
      }, [isChatOpen]);

      const toggleSpeech = useCallback(() => {
            if (isSpeechActive) {
                  speechRecognition?.stop();
            } else if (speechRecognition) {
                  speechRecognition.start();
                  setIsSpeechActive(true);
            } else {
                  alert("Trình duyệt không hỗ trợ nhận dạng giọng nói");
            }
      }, [isSpeechActive, speechRecognition]);

      // Memoize quick reply handler
      const handleQuickReply = useCallback((text) => {
            setInputText(text);
      }, []);

      return (
            <>
                  {!isChatVisible && (
                        <div
                              onClick={toggleChat}
                              className={styles.chatbox_container}
                              title="Mở hộp chat hỗ trợ"
                        >
                              <FontAwesomeIcon icon={faRocketchat} size="2x" />
                        </div>
                  )}

                  <div
                        className={styles.chatbox_content}
                        style={{
                              opacity: isChatOpen ? 1 : 0,
                              transform: isChatOpen ? "scale(1)" : "scale(0.8)",
                              visibility: isChatVisible ? "visible" : "hidden",
                        }}
                  >
                        <div className={styles.chatbox_header}>
                              <div className={styles.chatbox_header_title}>
                                    <FontAwesomeIcon icon={faRocketchat} />
                                    <span>ChatBot AI</span>
                                    {isAuthenticated && (
                                          <span className={styles.auth_status}>(Đang hoạt động)</span>
                                    )}
                              </div>
                              <div className={styles.chatbox_header_actions}>
                                    <FontAwesomeIcon
                                          icon={faTimes}
                                          onClick={toggleChat}
                                          className={styles.chatbox_close}
                                          title="Đóng chat"
                                    />
                              </div>
                        </div>

                        {!isBotActive && (
                              <div className={styles.chatbot_status_warning}>
                                    Chatbot đang offline. Đang sử dụng chế độ trả lời cơ bản.
                              </div>
                        )}
                        {!isAuthenticated && (
                              <div className={styles.chatbot_status_warning}>
                                    Bạn chưa đăng nhập. Vui lòng đăng nhập để sử dụng đầy đủ tính năng.
                              </div>
                        )}

                        <div className={styles.chatbox_window}>
                              <div className={styles.chatbox_messages}>
                                    {messages.map((msg, index) => (
                                          <React.Fragment key={msg.id}>
                                                {(index === 0 || isNewDay(msg, messages[index - 1])) &&
                                                      msg.timestamp && (
                                                            <MessageDateSeparator timestamp={msg.timestamp} />
                                                      )}
                                                <ChatMessage message={msg} />
                                          </React.Fragment>
                                    ))}
                                    <div ref={messagesEndRef} />
                              </div>
                        </div>

                        <div className={styles.chatbox_quick_replies}>
                              {["Xin chào", "Giờ mở cửa", "Đặt bàn", "Xem menu"].map((text) => (
                                    <button key={text} onClick={() => handleQuickReply(text)}>
                                          {text}
                                    </button>
                              ))}
                        </div>

                        <ChatInput
                              inputText={inputText}
                              onInputChange={handleInputChange}
                              onKeyPress={handleKeyPress}
                              onSendMessage={handleSendMessage}
                              onToggleSpeech={toggleSpeech}
                              isSpeechActive={isSpeechActive}
                              inputRef={inputRef}
                        />
                  </div>
            </>
      );
}

export default memo(Chatbot);
