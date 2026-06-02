import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Button, useTheme } from "react-native-paper";
import { useDispatch, useSelector } from "react-redux";
import { verifyOTP } from "../../store/slices/authSlice";
import { otpStyles } from "./styles/otp.styles";

const OTPVerificationScreen = ({ navigation }) => {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const otpInputs = useRef([]);
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);
  const theme = useTheme();

  const handleOtpChange = (text, index) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    // Auto focus next input
    if (text && index < 5) {
      otpInputs.current[index + 1].focus();
    }
  };

  const handleVerify = async () => {
    const otpString = otp.join("");
    if (otpString.length === 6) {
      try {
        await dispatch(verifyOTP(otpString)).unwrap();
      } catch (err) {
        console.error("OTP verification failed:", err);
      }
    }
  };

  const handleResendOTP = () => {
    // Implement resend OTP logic
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={[otpStyles.container, { backgroundColor: theme.colors.light }]}
    >
      <View style={otpStyles.content}>
        <View style={otpStyles.header}>
          <Text style={[otpStyles.title, { color: theme.colors.primary }]}>
            Verify OTP
          </Text>
          <Text style={[otpStyles.subtitle, { color: theme.colors.gray600 }]}>
            Enter the 6-digit code sent to your phone
          </Text>
        </View>

        <View style={otpStyles.otpContainer}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => (otpInputs.current[index] = ref)}
              style={[
                otpStyles.otpInput,
                { borderColor: theme.colors.gray400 },
              ]}
              maxLength={1}
              keyboardType="number-pad"
              value={digit}
              onChangeText={(text) => handleOtpChange(text, index)}
            />
          ))}
        </View>

        {error && (
          <Text style={[otpStyles.error, { color: theme.colors.danger }]}>
            {error}
          </Text>
        )}

        <Button
          mode="contained"
          onPress={handleVerify}
          loading={loading}
          style={[otpStyles.button, { backgroundColor: theme.colors.primary }]}
        >
          Verify
        </Button>

        <View style={otpStyles.resendContainer}>
          <Text style={[otpStyles.resendText, { color: theme.colors.gray600 }]}>
            Didn't receive the code?
          </Text>
          <TouchableOpacity onPress={handleResendOTP}>
            <Text
              style={[otpStyles.resendLink, { color: theme.colors.primary }]}
            >
              Resend
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

export default OTPVerificationScreen;
