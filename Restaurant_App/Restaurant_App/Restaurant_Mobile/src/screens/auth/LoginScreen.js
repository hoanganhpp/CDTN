import React, { useState, useEffect } from "react";
import {
  View,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from "react-native";
import { TextInput, Text, Button } from "react-native-paper";
import { useDispatch, useSelector } from "react-redux";
import { loginQR, login, clearError } from "../../store/slices/authSlice";
import { showToast } from "../../config/toast";
import { loginStyles } from "./styles/login.styles";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";

const LoginScreen = ({ navigation }) => {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();
  const { loading, error, isAuthenticated } = useSelector(
    (state) => state.auth
  );

  // Clear error when component mounts or unmounts
  useEffect(() => {
    dispatch(clearError());
    return () => dispatch(clearError());
  }, [dispatch]);

  // Redirect if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigation.reset({
        index: 0,
        routes: [{ name: "MainTabs" }],
      });
    }
  }, [isAuthenticated, navigation]);

  const handleLogin = async () => {
    if (!phone || !password) {
      showToast("error", "Vui lòng nhập số điện thoại và mật khẩu");
      return;
    }

    try {
      const result = await dispatch(
        login({ Phone: phone, Pass: password })
      ).unwrap();
      console.log("Login result:", result);
      showToast("success", "Đăng nhập thành công!");
    } catch (err) {
      console.error("Login failed:", err);
      if (typeof err === "string") {
        showToast("error", err);
      } else {
        showToast("error", "Đăng nhập thất bại. Vui lòng thử lại.");
      }
    }
  };

  const handleForgotPassword = () => {
    navigation.navigate("ForgotPassword");
  };

  const handleRegister = () => {
    navigation.navigate("Register");
  };

  const handleScanQR = async () => {
    navigation.navigate("QRStack");
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={loginStyles.container}
    >
      <View style={loginStyles.content}>
        <View style={loginStyles.formContainer}>
          <Text style={loginStyles.title}>Đăng nhập</Text>

          <TextInput
            label="Số điện thoại"
            value={phone}
            onChangeText={setPhone}
            mode="outlined"
            style={loginStyles.input}
            keyboardType="phone-pad"
            outlineColor="#e1e1e1"
            activeOutlineColor="#0091ea"
          />

          <TextInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            mode="outlined"
            style={loginStyles.input}
            secureTextEntry
            outlineColor="#e1e1e1"
            activeOutlineColor="#0091ea"
          />

          <TouchableOpacity
            onPress={handleForgotPassword}
            style={loginStyles.forgotPasswordContainer}
          >
            <Text style={loginStyles.forgotPasswordText}>Quên mật khẩu</Text>
          </TouchableOpacity>

          {error && <Text style={loginStyles.errorText}>{error}</Text>}

          <TouchableOpacity
            onPress={handleLogin}
            disabled={loading}
            style={loginStyles.loginButton}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={loginStyles.loginButtonText}>Đăng nhập</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleScanQR}
            style={styles.qrButton}
            activeOpacity={0.8}
          >
            <Icon
              name="qrcode-scan"
              size={24}
              color="#fff"
              style={styles.qrIcon}
            />
            <Text style={styles.qrButtonText}>Quét QR</Text>
          </TouchableOpacity>

          <View style={loginStyles.socialLoginContainer}>
            <Text style={loginStyles.socialLoginText}>Hoặc đăng nhập với</Text>
            <View style={loginStyles.socialButtonsContainer}>
              <TouchableOpacity style={loginStyles.socialButton}>
                <Text style={loginStyles.socialButtonText}>G</Text>
              </TouchableOpacity>
              <TouchableOpacity style={loginStyles.socialButton}>
                <Text style={loginStyles.socialButtonText}>f</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={loginStyles.footer}>
          <Text style={loginStyles.footerText}>Bạn mới biết đến GOGI? </Text>
          <TouchableOpacity onPress={handleRegister}>
            <Text style={loginStyles.footerLink}>Đăng ký</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  qrButton: {
    backgroundColor: "#4CAF50",
    borderRadius: 5,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    flexDirection: "row",
  },
  qrButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  qrIcon: {
    marginRight: 8,
  },
});

export default LoginScreen;
