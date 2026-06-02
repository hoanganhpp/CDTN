import React, { useState, useRef, useEffect } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  FlatList,
  ActivityIndicator,
  Text,
  Keyboard,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useSelector } from "react-redux";
import { selectToken } from "../../store/selectors/authSelectors";
import { BASE_URL } from "../../../BASE_URL";
import Toast from "react-native-toast-message";
import { Audio } from "expo-av";

import axiosInstance from "../../config/axios";

// Add debug logging utility
const DEBUG = true; // Toggle debugging
const debugLog = (area, message, data = null) => {
  if (!DEBUG) return;
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [${area}] ${message}`);
  if (data) {
    console.log("Data:", JSON.stringify(data, null, 2));
  }
};

const MESSAGE_TYPES = {
  USER: "user",
  AI: "ai",
};

const OpenAIScreen = ({ navigation }) => {
  debugLog("Init", "Initializing OpenAIScreen");

  const token = useSelector(selectToken);
  const [messages, setMessages] = useState([
    {
      id: "initial",
      type: MESSAGE_TYPES.AI,
      content: "Xin chào! Tôi là trợ lý AI, bạn cần hỗ trợ gì không?",
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recording, setRecording] = useState(null);
  const scrollViewRef = useRef();

  useEffect(() => {
    debugLog("Permission", "Requesting audio permissions");
    Audio.requestPermissionsAsync()
      .then((result) => {
        debugLog("Permission", "Audio permission result", result);
      })
      .catch((error) => {
        debugLog("Permission", "Audio permission error", error);
      });

    return () => {
      if (recording) {
        debugLog("Cleanup", "Stopping recording during cleanup");
        stopRecording();
      }
    };
  }, []);

  const startRecording = async () => {
    debugLog("Recording", "Starting recording");
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });
      debugLog("Recording", "Audio mode set successfully");

      const { recording } = await Audio.Recording.createAsync({
        android: {
          extension: ".wav",
          outputFormat: Audio.RECORDING_OPTION_ANDROID_OUTPUT_FORMAT_DEFAULT,
          audioEncoder: Audio.RECORDING_OPTION_ANDROID_AUDIO_ENCODER_DEFAULT,
          sampleRate: 44100,
          numberOfChannels: 1,
          bitRate: 128000,
        },
        ios: {
          extension: ".wav",
          audioQuality: Audio.RECORDING_OPTION_IOS_AUDIO_QUALITY_HIGH,
          sampleRate: 44100,
          numberOfChannels: 1,
          bitRate: 128000,
        },
      });
      debugLog("Recording", "Recording created successfully");

      setRecording(recording);
      setIsRecording(true);
      Toast.show({
        type: "info",
        text1: "Đang ghi âm",
        text2: "Hãy nói điều bạn muốn...",
      });
    } catch (err) {
      debugLog("Recording", "Recording error", err);
      Toast.show({ type: "error", text1: "Lỗi", text2: err.message });
    }
  };

  const stopRecording = async () => {
    debugLog("Recording", "Stopping recording");
    try {
      if (!recording) {
        debugLog("Recording", "No recording to stop");
        return;
      }

      setIsRecording(false);
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      debugLog("Recording", "Recording stopped, URI obtained", { uri });
      setRecording(null);

      // Convert audio to text
      debugLog("Audio Processing", "Starting audio conversion");
      const response = await fetch(uri);
      const blob = await response.blob();
      debugLog("Audio Processing", "Blob created", { size: blob.size });

      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = async () => {
        const base64data = reader.result.split(",")[1];
        debugLog("Audio Processing", "Base64 conversion complete", {
          dataLength: base64data.length,
        });

        try {
          const text = await convertSpeechToText(base64data);
          debugLog("Speech Recognition", "Text received", { text });

          if (text) {
            setInputMessage(text);
            Toast.show({
              type: "success",
              text1: "Nhận dạng thành công",
              text2: text,
            });
          }
        } catch (error) {
          debugLog("Speech Recognition", "Recognition error", error);
          Toast.show({
            type: "error",
            text1: "Lỗi nhận dạng",
            text2: error.message,
          });
        }
      };
    } catch (err) {
      debugLog("Recording", "Stop recording error", err);
      Toast.show({ type: "error", text1: "Lỗi", text2: err.message });
      setRecording(null);
      setIsRecording(false);
    }
  };

  const convertSpeechToText = async (audioData) => {
    debugLog("API", "Converting speech to text", {
      dataLength: audioData.length,
    });
    try {
      setIsLoading(true);
      const response = await axiosInstance.post(
        `${BASE_URL}/speech-to-text`,
        { audioData },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      debugLog("API", "Speech to text response received", response.data);
      return response.data?.text;
    } catch (error) {
      debugLog("API", "Speech to text error", error);
      throw new Error("Không thể nhận dạng giọng nói");
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim()) {
      debugLog("Message", "Attempted to send empty message");
      return;
    }

    debugLog("Message", "Sending message", { content: inputMessage });
    const userMessage = {
      id: Date.now().toString(),
      type: MESSAGE_TYPES.USER,
      content: inputMessage,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      debugLog("API", "Sending message to OpenAI", { message: inputMessage });
      const response = await axiosInstance.post(
        `${BASE_URL}/chatbot/message`,
        { message: inputMessage },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log("🔵 OpenAI response:", response.data.data.response);

      const aiReply =
        response.data?.data?.response || "Xin lỗi, tôi không hiểu ý bạn.";
      debugLog("Message", "Processing AI reply", { reply: aiReply });

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          type: MESSAGE_TYPES.AI,
          content: aiReply,
          timestamp: new Date(),
        },
      ]);
    } catch (err) {
      debugLog("API", "Error sending message", err);
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: "Không thể gửi tin nhắn. Vui lòng thử lại.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    debugLog("UI", "Messages updated, scrolling to bottom", {
      messageCount: messages.length,
    });
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => {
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

  const renderMessage = ({ item }) => {
    const isUser = item.type === MESSAGE_TYPES.USER;

    return (
      <View
        style={[
          styles.messageContainer,
          isUser ? styles.userMessageContainer : styles.aiMessageContainer,
        ]}
      >
        <View
          style={[
            styles.messageBubble,
            isUser ? styles.userMessageBubble : styles.aiMessageBubble,
          ]}
        >
          <Text style={styles.messageText}>{item.content}</Text>
          <Text style={styles.timestampText}>
            {new Date(item.timestamp).toLocaleTimeString()}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <StatusBar backgroundColor="#e67e22" barStyle="light-content" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>AI Assistant</Text>
          <Text style={styles.headerSubtitle}>Powered by OpenAI</Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      <FlatList
        ref={scrollViewRef}
        style={styles.messagesContainer}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        onContentSizeChange={() => {
          setTimeout(() => {
            scrollViewRef.current?.scrollToEnd({ animated: true });
          }, 100);
        }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.messagesContent}
      />

      <View
        style={[
          styles.inputContainer,
          { paddingBottom: Platform.OS === "ios" ? 20 : 8 },
        ]}
      >
        <TouchableOpacity
          onPress={isRecording ? stopRecording : startRecording}
          style={[styles.iconButton, isRecording && styles.recordingButton]}
        >
          <Icon
            name={isRecording ? "microphone-off" : "microphone"}
            size={24}
            color={isRecording ? "#e74c3c" : "#2980b9"}
          />
        </TouchableOpacity>

        <TextInput
          style={styles.textInput}
          placeholder="Nhập tin nhắn..."
          value={inputMessage}
          onChangeText={setInputMessage}
          multiline
          maxLength={500}
          onFocus={() => {
            setTimeout(() => {
              scrollViewRef.current?.scrollToEnd({ animated: true });
            }, 100);
          }}
        />

        <TouchableOpacity
          onPress={sendMessage}
          style={[
            styles.iconButton,
            !inputMessage.trim() && styles.disabledButton,
          ]}
          disabled={!inputMessage.trim()}
        >
          <Icon
            name="send"
            size={24}
            color={inputMessage.trim() ? "#27ae60" : "#bdc3c7"}
          />
        </TouchableOpacity>
      </View>

      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#e67e22" />
        </View>
      )}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 40,
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    backgroundColor: "#e67e22",
    padding: 16,
    alignItems: "center",
    justifyContent: "space-between",
    elevation: 4,
  },
  headerTitle: {
    fontSize: 18,
    color: "#fff",
    fontWeight: "bold",
    textAlign: "center",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#fce4ec",
    textAlign: "center",
  },
  messagesContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  messagesContent: {
    padding: 12,
    paddingBottom: Platform.OS === "ios" ? 100 : 20,
  },
  messageContainer: {
    marginVertical: 4,
    maxWidth: "85%",
  },
  userMessageContainer: {
    alignSelf: "flex-end",
  },
  aiMessageContainer: {
    alignSelf: "flex-start",
  },
  messageBubble: {
    padding: 12,
    borderRadius: 16,
    elevation: 1,
  },
  userMessageBubble: {
    backgroundColor: "#e67e22",
    borderBottomRightRadius: 4,
  },
  aiMessageBubble: {
    backgroundColor: "#f5f6fa",
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    color: "#2d3436",
    lineHeight: 20,
  },
  timestampText: {
    fontSize: 10,
    color: "#636e72",
    marginTop: 4,
    alignSelf: "flex-end",
  },
  inputContainer: {
    flexDirection: "row",
    padding: 8,
    borderTopWidth: 1,
    borderColor: "#dfe6e9",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#b2bec3",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginHorizontal: 8,
    maxHeight: 100,
    minHeight: 40,
    fontSize: 15,
  },
  iconButton: {
    padding: 8,
    borderRadius: 20,
  },
  recordingButton: {
    backgroundColor: "#fab1a0",
  },
  disabledButton: {
    opacity: 0.5,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
});

export default OpenAIScreen;
