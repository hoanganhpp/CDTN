import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Platform,
  ActivityIndicator,
  Alert,
  StatusBar,
  Keyboard,
  Dimensions,
  KeyboardAvoidingView,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useSocket } from "../../socket/providers/SocketProvider";
import { useSelector } from "react-redux";
import { selectToken } from "../../store/selectors/authSelectors";
import { useFocusEffect, useNavigation } from "@react-navigation/native";

const ChatScreen = () => {
  const [chat, setChat] = useState(false);
  const [message, setMessage] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollViewRef = useRef(null);
  const { socket, isConnected, emit, on, off, reconnect } = useSocket();
  const token = useSelector(selectToken);
  const navigation = useNavigation();
  const [processedMessageIds] = useState(new Set());

  // Clean up socket listeners
  const cleanupSocketListeners = () => {
    console.log("🔵 Cleaning up socket listeners");
    if (socket) {
      socket.off("chat");
      socket.off("sendMessage");
      socket.off("repchat");
    }
  };

  // Handle screen focus/blur
  useFocusEffect(
    React.useCallback(() => {
      console.log("🔵 ChatScreen focused");
      if (chat && isConnected && socket) {
        console.log("🔵 Setting up socket listeners on screen focus");
        setupSocketListeners();
      }
      return () => {
        console.log("🔵 ChatScreen blurred - cleaning up socket listeners");
        cleanupSocketListeners();
      };
    }, [chat, isConnected, socket])
  );

  // Setup socket listeners
  const setupSocketListeners = () => {
    if (!isConnected || !socket || !chat) return;
    console.log("🔵 Setting up socket event listeners", {
      socketId: socket.id,
    });
    cleanupSocketListeners();

    socket.on("chat", (data) => {
      console.log("🔵 Received chat event:", data);
      const messageId = `${data.IdSend}-${data.time}-${data.containt}`;
      if (processedMessageIds.has(messageId)) {
        console.log("🔵 Skipping duplicate message:", messageId);
        return;
      }
      processedMessageIds.add(messageId);

      const newArr = {
        IdSend: data.IdSend,
        IdReceiver: data.IdReceiver,
        time: data.time,
        containt: data.containt,
      };

      if (data !== null) {
        const repMessage = {
          IdSend: newArr.IdSend,
          Status: chat ? 1 : 0,
        };
        console.log("🔵 Sending repchat response:", repMessage);
        emit("repchat", repMessage);
        console.log("🔵 Adding new message to state");
        setMessage((prev) => [...prev, newArr]);
      } else {
        console.log("🔵 Received null chat data");
      }
    });

    socket.on("sendMessage", (data) => {
      console.log("🔵 Received sendMessage event:", data);
      if (data !== null) {
        console.log("🔵 Updating message status");
        setMessage((prev) => {
          const newArr = [...prev];
          if (newArr.length > 0) {
            newArr[newArr.length - 1].Status = 1;
          }
          return newArr;
        });
      }
    });
  };

  // Log component mount and initial state
  useEffect(() => {
    if (!isConnected && token) {
      console.log("🔵 Attempting to reconnect socket");
      reconnect();
    }
    return () => {
      console.log("🔵 ChatScreen unmounted - cleaning up all socket listeners");
      cleanupSocketListeners();
    };
  }, [token]);

  // Try to reconnect
  useEffect(() => {
    if (!isConnected && token) {
      console.log(
        "🔵 Socket disconnected but token available, attempting reconnect"
      );
      reconnect();
    }
  }, [isConnected, token]);

  // Handle chat visibility changes
  useEffect(() => {
    console.log("🔵 Chat visibility changed:", chat);
    if (chat && isConnected && socket) {
      console.log("🔵 Chat opened - setting up socket listeners");
      setupSocketListeners();
    } else if (!chat) {
      console.log("🔵 Chat closed - cleaning up socket listeners");
      cleanupSocketListeners();
    }
  }, [chat, socket, isConnected]);

  // Add keyboard listeners
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      (e) => {
        // Calculate keyboard height and scroll to bottom
        const keyboardHeight = e.endCoordinates.height;
        if (scrollViewRef.current) {
          setTimeout(() => {
            scrollViewRef.current.scrollToEnd({ animated: true });
          }, 100);
        }
      }
    );

    const keyboardDidHideListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => {
        if (scrollViewRef.current) {
          setTimeout(() => {
            scrollViewRef.current.scrollToEnd({ animated: true });
          }, 100);
        }
      }
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  const scrollToBottom = () => {
    if (scrollViewRef.current) {
      setTimeout(() => {
        scrollViewRef.current.scrollToEnd({ animated: true });
      }, 100); // Delay to ensure keyboard animation completes
    }
  };

  const handleSendChat = () => {
    if (!inputMessage.trim()) {
      return;
    }
    console.log("🔵 Sending chat message");
    const now = new Date();
    const time = `${now.getHours()}:${now
      .getMinutes()
      .toString()
      .padStart(2, "0")}`;
    const data = {
      IdReceiver: 1,
      time: time,
      containt: inputMessage.trim(),
    };
    console.log("🔵 Message data:", data);

    if (isConnected && socket) {
      emit("chat", data, (response) => {
        if (response === "Thanh cong") {
          data.Status = 0;
          setMessage((prev) => [...prev, data]);
          setInputMessage("");
          scrollToBottom(); // Scroll to new message

          socket.on("repchat", (status) => {
            if (status === null) {
              Alert.alert("Lỗi", "Đã xảy ra lỗi vui lòng thử lại");
            } else {
              setMessage((prev) => {
                const newArr = [...prev];
                newArr[newArr.length - 1].Status = status.Status;
                return newArr;
              });
              socket.off("repchat");
            }
          });
        } else {
          Alert.alert("Lỗi", "Gửi thất bại");
        }
      });
    } else {
      if (token) {
        reconnect();
        Alert.alert("Thông báo", "Đang kết nối lại... Vui lòng thử lại sau");
      } else {
        Alert.alert("Lỗi", "Không thể kết nối đến máy chủ");
      }
    }
  };

  const handleOpenChat = () => {
    if (!token) {
      Alert.alert("Lỗi", "Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại");
      return;
    }
    if (!isConnected && token) {
      reconnect();
      Alert.alert("Thông báo", "Đang kết nối lại... Vui lòng thử lại sau");
      return;
    }
    if (isConnected && socket) {
      setChat(true);
      setLoading(true);
      emit("sendMessage", { IdSend: 1 }, (response) => {
        if (response.message === "Thanh Cong") {
          setMessage(response.Data);
        }
        setLoading(false);
        scrollToBottom(); // Scroll to messages after loading
      });
    }
  };

  const handleCloseChat = () => {
    console.log("🔵 Closing chat and cleaning up socket listeners");
    cleanupSocketListeners();
    setChat(false);
  };

  useEffect(() => {
    if (isConnected && socket && chat) {
      console.log(
        "🔵 Chat, socket, or connection status changed - refreshing listeners"
      );
      setupSocketListeners();
    }
  }, [socket, isConnected, chat]);

  useEffect(() => {
    if (scrollViewRef.current && message.length > 0) {
      console.log("🔵 Scrolling to latest message");
      scrollToBottom();
    }
  }, [message]);

  // Log input changes
  const handleInputChange = (text) => {
    console.log("🔵 Input changed:", { length: text.length });
    setInputMessage(text);
  };

  const handleOpenAI = () => {
    navigation.navigate("OpenAI");
  };

  const handleBack = () => {
    console.log("🔵 Going back to chat selection");
    handleCloseChat();
  };

  if (!chat) {
    console.log("🔵 Rendering chat button");
    return (
      <View style={styles.chatButtonContainer}>
        <TouchableOpacity style={styles.chatButton} onPress={handleOpenChat}>
          <Icon name="chat" size={24} color="#fff" />
          <Text style={styles.chatButtonText}>Chat</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.aiButton} onPress={handleOpenAI}>
          <Icon name="robot" size={24} color="#fff" />
          <Text style={styles.chatButtonText}>AI</Text>
        </TouchableOpacity>
      </View>
    );
  }

  console.log("🔵 Rendering chat window");
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Icon name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chat với Admin</Text>
        <TouchableOpacity onPress={handleCloseChat}>
          <Icon name="chevron-down" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      <View style={styles.contentContainer}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#e67e22" />
          </View>
        ) : (
          <ScrollView
            ref={scrollViewRef}
            style={styles.messageContainer}
            contentContainerStyle={styles.messageContent}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={scrollToBottom}
            onLayout={scrollToBottom}
            showsVerticalScrollIndicator={false}
          >
            {message.map((ms, index) => (
              <View key={index} style={styles.messageWrapper}>
                <View
                  style={[
                    styles.messageBubble,
                    ms.IdReceiver !== 1
                      ? styles.receivedMessage
                      : styles.sentMessage,
                  ]}
                >
                  <Text
                    style={[
                      styles.messageText,
                      ms.IdReceiver !== 1 ? null : styles.sentMessageText,
                    ]}
                  >
                    {ms.containt}
                  </Text>
                  <Text
                    style={[
                      styles.messageTime,
                      ms.IdReceiver !== 1 ? null : styles.sentMessageTime,
                    ]}
                  >
                    {ms.time}
                  </Text>
                </View>
                {index === message.length - 1 && ms.IdReceiver === 1 && (
                  <View style={styles.messageStatus}>
                    <Icon
                      name={ms.Status === 1 ? "check-all" : "check"}
                      size={16}
                      color={ms.Status === 1 ? "#3fb800" : "#666"}
                    />
                    <Text style={styles.statusText}>
                      {ms.Status === 1 ? "Đã xem" : "Đã nhận"}
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </ScrollView>
        )}

        <View
          style={[
            styles.inputContainer,
            { paddingBottom: Platform.OS === "ios" ? 20 : 12 },
          ]}
        >
          <TextInput
            style={styles.input}
            value={inputMessage}
            onChangeText={handleInputChange}
            placeholder="Nhập tin nhắn..."
            placeholderTextColor="#999"
            multiline
            maxLength={1000}
            onFocus={() => {
              setTimeout(() => {
                scrollToBottom();
              }, 100);
            }}
            returnKeyType="send"
            onSubmitEditing={handleSendChat}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              !inputMessage.trim() && styles.disabledButton,
            ]}
            onPress={handleSendChat}
            disabled={!inputMessage.trim()}
          >
            <Icon name="send" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: Platform.OS === "ios" ? 0 : StatusBar.currentHeight,
    flex: 1,
    backgroundColor: "#fff",
  },
  contentContainer: {
    paddingTop: StatusBar.currentHeight + 20,
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  chatButtonContainer: {
    position: "absolute",
    bottom: 20,
    right: 20,
    flexDirection: "column",
    alignItems: "flex-end",
  },
  chatButton: {
    backgroundColor: "#e67e22",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 30,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    marginBottom: 10,
  },
  aiButton: {
    backgroundColor: "#2980b9",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 30,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  chatButtonText: {
    color: "#fff",
    fontWeight: "bold",
    marginLeft: 8,
    fontSize: 16,
  },
  header: {
    // paddingTop: 50,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    backgroundColor: "#fff",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  backButton: {
    padding: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  messageContainer: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  messageContent: {
    padding: 16,
    paddingBottom: Platform.OS === "ios" ? 100 : 20,
    flexGrow: 1,
  },
  messageWrapper: {
    marginBottom: 8,
  },
  messageBubble: {
    maxWidth: "80%",
    padding: 12,
    borderRadius: 16,
    marginBottom: 4,
  },
  receivedMessage: {
    backgroundColor: "#fff",
    alignSelf: "flex-start",
    borderTopLeftRadius: 4,
  },
  sentMessage: {
    backgroundColor: "#e67e22",
    alignSelf: "flex-end",
    borderTopRightRadius: 4,
  },
  messageText: {
    fontSize: 16,
    color: "#333",
    marginBottom: 4,
  },
  sentMessageText: {
    color: "#fff",
  },
  messageTime: {
    fontSize: 12,
    color: "#666",
    alignSelf: "flex-end",
  },
  sentMessageTime: {
    color: "#fff9",
  },
  messageStatus: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    marginTop: 2,
  },
  statusText: {
    fontSize: 12,
    color: "#666",
    marginLeft: 4,
  },
  inputContainer: {
    flexDirection: "row",
    padding: 12,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#eee",
    alignItems: "center",
  },
  input: {
    flex: 1,
    backgroundColor: "#f0f0f0",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    maxHeight: 100,
    minHeight: 40,
    fontSize: 16,
  },
  sendButton: {
    backgroundColor: "#e67e22",
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  disabledButton: {
    backgroundColor: "#f0b27a",
  },
});

export default ChatScreen;
