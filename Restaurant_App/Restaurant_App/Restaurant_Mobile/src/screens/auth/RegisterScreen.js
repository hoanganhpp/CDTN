import React, { useState, useRef, useEffect } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
} from "react-native";
import {
  Text,
  TextInput,
  Button,
  ActivityIndicator,
  RadioButton,
  ProgressBar,
} from "react-native-paper";
import { useDispatch } from "react-redux";
import { register, verifyOTP, sendOTP } from "../../store/slices/authSlice";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";

const RegisterScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const [currentStep, setCurrentStep] = useState(1);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [gender, setGender] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [timer, setTimer] = useState(60);
  const [token, setToken] = useState("");
  const [passwordStrength, setPasswordStrength] = useState(0);

  const otpInputRefs = useRef([]);

  // Timer for OTP
  useEffect(() => {
    let interval;
    if (currentStep === 2 && timer > 0) {
      interval = setInterval(() => {
        setTimer((prevTimer) => prevTimer - 1);
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [currentStep, timer]);

  // Validate phone number
  const validatePhone = () => {
    const phoneRegex = /^[0-9]{10}$/;
    if (!phone) {
      setErrors({ phone: "Vui lòng nhập số điện thoại" });
      return false;
    } else if (!phoneRegex.test(phone)) {
      setErrors({ phone: "Số điện thoại phải có 10 chữ số" });
      return false;
    }
    setErrors({});
    return true;
  };

  // Handle sending OTP
  const handleSendOTP = async () => {
    if (validatePhone()) {
      setCurrentStep(2);
    }
  };

  // Handle OTP verification
  const handleVerifyOTP = async () => {
    const otpValue = otp.join("");
    if (otpValue.length !== 6) {
      Alert.alert("Lỗi", "Vui lòng nhập đủ 6 số OTP");
      return;
    }

    setLoading(true);
    try {
      const response = await dispatch(
        verifyOTP({ phoneNumber: phone, otp: otpValue })
      ).unwrap();

      console.log("🔵 OTP verification response:", response);

      if (response.userExists) {
        Alert.alert(
          "Tài khoản đã tồn tại",
          "Số điện thoại này đã được đăng ký. Bạn có thể đăng nhập ngay.",
          [
            {
              text: "Đăng nhập",
              onPress: () => {
                navigation.navigate("Login");
              },
            },
          ]
        );
      } else if (response.token) {
        setToken(response.token);
        setCurrentStep(3);
      } else {
        Alert.alert("Lỗi", "Không thể xác thực OTP. Vui lòng thử lại.");
      }
    } catch (error) {
      console.log("🔴 OTP verification error:", error);
      Alert.alert(
        "Lỗi",
        error?.message || "Mã OTP không chính xác. Vui lòng thử lại."
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle OTP input change
  const handleOtpChange = (index, value) => {
    if (value.length > 1) {
      value = value.charAt(value.length - 1);
    }

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto focus to next input
    if (value && index < 5) {
      otpInputRefs.current[index + 1].focus();
    }
  };

  // Handle password validation
  const validatePassword = (value) => {
    setPassword(value);

    // Check password strength
    let strength = 0;
    if (value.length >= 6) strength += 0.3;
    if (/[A-Z]/.test(value)) strength += 0.3;
    if (/[0-9]/.test(value)) strength += 0.2;
    if (/[^A-Za-z0-9]/.test(value)) strength += 0.2;

    setPasswordStrength(strength);

    // Clear errors
    if (errors.password) {
      setErrors({ ...errors, password: null });
    }
  };

  // Handle complete registration
  const handleCompleteRegistration = async () => {
    // Validate password
    if (!password) {
      setErrors({ ...errors, password: "Vui lòng nhập mật khẩu" });
      return;
    }

    if (password.length < 6) {
      setErrors({ ...errors, password: "Mật khẩu phải có ít nhất 6 ký tự" });
      return;
    }

    if (!/[A-Z]/.test(password)) {
      setErrors({ ...errors, password: "Mật khẩu phải có ít nhất 1 chữ hoa" });
      return;
    }

    // Validate confirm password
    if (password !== confirmPassword) {
      setErrors({ ...errors, confirmPassword: "Mật khẩu xác nhận không khớp" });
      return;
    }

    // Validate gender
    if (!gender) {
      setErrors({ ...errors, gender: "Vui lòng chọn giới tính" });
      return;
    }

    setLoading(true);
    try {
      console.log("🔵 Sending registration data:", {
        token,
        password,
        gender,
      });

      const response = await dispatch(
        register({
          token: token,
          Pass: password,
          Gender: gender,
        })
      ).unwrap();

      console.log("🔵 Registration response:", response);
      console.log("🔵 Registration response:", response.massege);

      if (response.massege == "Thanh cong") {
        setCurrentStep(4);
      } else {
        Alert.alert(
          "Đăng ký thất bại",
          response?.message || "Có lỗi xảy ra, vui lòng thử lại sau"
        );
      }
    } catch (error) {
      console.log("🔴 Registration error:", error);
      Alert.alert(
        "Đăng ký thất bại",
        error?.message || "Có lỗi xảy ra, vui lòng thử lại sau"
      );
    } finally {
      setLoading(false);
    }
  };

  // Render step indicators
  const renderStepIndicators = () => {
    return (
      <View style={styles.stepIndicatorContainer}>
        <View style={styles.stepRow}>
          <View
            style={[
              styles.stepCircle,
              currentStep >= 1 && styles.activeStepCircle,
            ]}
          >
            <Text
              style={[
                styles.stepNumber,
                currentStep >= 1 && styles.activeStepNumber,
              ]}
            >
              1
            </Text>
          </View>
          <View
            style={[
              styles.stepCircle,
              currentStep >= 3 && styles.activeStepCircle,
            ]}
          >
            <Text
              style={[
                styles.stepNumber,
                currentStep >= 3 && styles.activeStepNumber,
              ]}
            >
              2
            </Text>
          </View>
          <View
            style={[
              styles.stepCircle,
              currentStep >= 4 && styles.activeStepCircle,
            ]}
          >
            <Text
              style={[
                styles.stepNumber,
                currentStep >= 4 && styles.activeStepNumber,
              ]}
            >
              {currentStep >= 4 ? <Icon name="check" size={16} /> : "3"}
            </Text>
          </View>
        </View>
        <View style={styles.progressContainer}>
          <View
            style={[
              styles.progressLine,
              {
                width:
                  currentStep === 1
                    ? "0%"
                    : currentStep === 2
                    ? "0%"
                    : currentStep === 3
                    ? "50%"
                    : "100%",
              },
            ]}
          />
          <View style={styles.progressBackground} />
        </View>
        <View style={styles.stepLabelRow}>
          <Text
            style={[
              styles.stepLabel,
              currentStep >= 1 && styles.activeStepLabel,
            ]}
          >
            Xác minh SĐT
          </Text>
          <Text
            style={[
              styles.stepLabel,
              currentStep >= 3 && styles.activeStepLabel,
            ]}
          >
            Tạo mật khẩu
          </Text>
          <Text
            style={[
              styles.stepLabel,
              currentStep >= 4 && styles.activeStepLabel,
            ]}
          >
            Hoàn thành
          </Text>
        </View>
      </View>
    );
  };

  // Render phone input step
  const renderPhoneStep = () => {
    return (
      <>
        <View style={styles.inputContainer}>
          <TextInput
            label="Số điện thoại"
            value={phone}
            onChangeText={setPhone}
            mode="outlined"
            outlineColor="#ddd"
            activeOutlineColor="#e67e22"
            style={[styles.textInput, styles.textInputWithIcon]}
            // contentStyle={{ paddingLeft: 8 }}
            keyboardType="phone-pad"
            error={!!errors.phone}
            left={<TextInput.Icon icon="phone" color="#666" size={20} />}
            disabled={loading}
            labelStyle={styles.textInputLabel}
          />
          {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
        </View>

        <Button
          mode="contained"
          onPress={handleSendOTP}
          style={styles.button}
          labelStyle={styles.buttonText}
          loading={loading}
          disabled={loading}
        >
          {loading ? "Đang xử lý..." : "Tiếp tục"}
        </Button>
      </>
    );
  };

  // Render OTP verification step
  const renderOtpStep = () => {
    return (
      <>
        <View style={styles.phoneDisplay}>
          <Icon name="phone-message" size={24} color="#e67e22" />
          <Text style={styles.phoneText}>(+84) {phone}</Text>
        </View>

        <Text style={styles.otpInstructions}>
          Mã xác thực đã được gửi đến số điện thoại của bạn
        </Text>

        <View style={styles.otpContainer}>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <TextInput
              key={index}
              ref={(ref) => (otpInputRefs.current[index] = ref)}
              style={styles.otpInput}
              keyboardType="numeric"
              maxLength={1}
              value={otp[index]}
              onChangeText={(value) => handleOtpChange(index, value)}
              mode="outlined"
              outlineColor="#ddd"
              activeOutlineColor="#e67e22"
              disabled={loading}
            />
          ))}
        </View>

        <Text style={styles.timerText}>
          {timer > 0
            ? `Vui lòng chờ ${timer} giây để gửi lại`
            : "Bạn có thể gửi lại mã OTP"}
        </Text>

        <Button
          mode="contained"
          onPress={handleVerifyOTP}
          style={styles.button}
          labelStyle={styles.buttonText}
          loading={loading}
          disabled={loading}
        >
          {loading ? "Đang xác thực..." : "Xác nhận"}
        </Button>

        {timer === 0 && !loading && (
          <TouchableOpacity
            onPress={() => {
              handleSendOTP();
              setTimer(60);
            }}
            disabled={loading}
          >
            <Text style={styles.resendText}>Gửi lại mã</Text>
          </TouchableOpacity>
        )}
      </>
    );
  };

  // Render password and gender step
  const renderPasswordStep = () => {
    return (
      <>
        <View style={styles.inputContainer}>
          <TextInput
            label="Mật khẩu"
            value={password}
            onChangeText={validatePassword}
            mode="outlined"
            outlineColor="#ddd"
            activeOutlineColor="#e67e22"
            style={[styles.textInput, styles.textInputWithIcon]}
            // contentStyle={{ paddingLeft: 8 }}
            secureTextEntry={!showPassword}
            error={!!errors.password}
            left={<TextInput.Icon icon="lock" color="#666" size={20} />}
            right={
              <TextInput.Icon
                icon={showPassword ? "eye-off" : "eye"}
                color="#666"
                size={20}
                onPress={() => setShowPassword(!showPassword)}
              />
            }
            disabled={loading}
            labelStyle={styles.textInputLabel}
          />
          {errors.password && (
            <Text style={styles.errorText}>{errors.password}</Text>
          )}

          <View style={styles.passwordStrengthContainer}>
            <ProgressBar
              progress={passwordStrength}
              color={
                passwordStrength < 0.3
                  ? "#FF0000"
                  : passwordStrength < 0.6
                  ? "#FFA500"
                  : "#4CAF50"
              }
              style={styles.passwordStrengthBar}
            />
          </View>

          <View style={styles.passwordRequirements}>
            <Text
              style={[
                styles.requirementText,
                password.length >= 6 ? styles.validRequirement : null,
              ]}
            >
              <Icon
                name={password.length >= 6 ? "check-circle" : "circle-outline"}
                size={14}
                color={password.length >= 6 ? "#4CAF50" : "#666"}
              />{" "}
              Ít nhất 6 ký tự
            </Text>
            <Text
              style={[
                styles.requirementText,
                /[A-Z]/.test(password) ? styles.validRequirement : null,
              ]}
            >
              <Icon
                name={
                  /[A-Z]/.test(password) ? "check-circle" : "circle-outline"
                }
                size={14}
                color={/[A-Z]/.test(password) ? "#4CAF50" : "#666"}
              />{" "}
              Có ít nhất 1 chữ hoa
            </Text>
          </View>
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            label="Nhập lại mật khẩu"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            mode="outlined"
            outlineColor="#ddd"
            activeOutlineColor="#e67e22"
            style={[styles.textInput, styles.textInputWithIcon]}
            // contentStyle={{ paddingLeft: 8 }}
            secureTextEntry={!showConfirmPassword}
            error={!!errors.confirmPassword}
            left={<TextInput.Icon icon="lock-check" color="#666" size={20} />}
            right={
              <TextInput.Icon
                icon={showConfirmPassword ? "eye-off" : "eye"}
                color="#666"
                size={20}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              />
            }
            disabled={loading}
            labelStyle={styles.textInputLabel}
          />
          {errors.confirmPassword && (
            <Text style={styles.errorText}>{errors.confirmPassword}</Text>
          )}
        </View>

        <View style={styles.genderContainer}>
          <Text style={styles.genderLabel}>Giới tính</Text>
          <View style={styles.genderOptions}>
            <TouchableOpacity
              style={[
                styles.genderOption,
                gender === "1" && styles.selectedGenderOption,
              ]}
              onPress={() => setGender("1")}
              disabled={loading}
            >
              <Icon
                name="gender-male"
                size={24}
                color={gender === "1" ? "#76E3FE" : "#666"}
              />
              <Text
                style={[
                  styles.genderText,
                  gender === "1" && { color: "#76E3FE" },
                ]}
              >
                Nam
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.genderOption,
                gender === "2" && styles.selectedGenderOption,
              ]}
              onPress={() => setGender("2")}
              disabled={loading}
            >
              <Icon
                name="gender-female"
                size={24}
                color={gender === "2" ? "#F57CB3" : "#666"}
              />
              <Text
                style={[
                  styles.genderText,
                  gender === "2" && { color: "#F57CB3" },
                ]}
              >
                Nữ
              </Text>
            </TouchableOpacity>
          </View>
          {errors.gender && (
            <Text style={styles.errorText}>{errors.gender}</Text>
          )}
        </View>

        <Button
          mode="contained"
          onPress={handleCompleteRegistration}
          style={styles.button}
          labelStyle={styles.buttonText}
          loading={loading}
          disabled={loading}
        >
          {loading ? "Đang xử lý..." : "Hoàn thành"}
        </Button>
      </>
    );
  };

  // Render success step
  const renderSuccessStep = () => {
    return (
      <View style={styles.successContainer}>
        <Icon name="check-circle" size={80} color="#4CAF50" />
        <Text style={styles.successTitle}>Đăng ký thành công</Text>
        <Text style={styles.successMessage}>
          Tài khoản của bạn đã được tạo thành công
        </Text>
        <Button
          mode="contained"
          onPress={() => navigation.navigate("Login")}
          style={[styles.button, styles.loginButton]}
          labelStyle={styles.buttonText}
        >
          Đăng nhập ngay
        </Button>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#fff"
        translucent={true}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header with back button */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              if (currentStep > 1 && currentStep < 4) {
                setCurrentStep(currentStep - 1);
              } else {
                navigation.goBack();
              }
            }}
          >
            <Icon name="arrow-left" size={24} color="#333" />
          </TouchableOpacity>
        </View>

        {/* Step indicators */}
        {renderStepIndicators()}

        {/* Logo and title */}
        <View style={styles.logoContainer}>
          <Image
            source={require("../../../assets/icon.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.title}>
            {currentStep === 1
              ? "Đăng ký tài khoản"
              : currentStep === 2
              ? "Xác minh số điện thoại"
              : currentStep === 3
              ? "Tạo mật khẩu"
              : "Đăng ký thành công"}
          </Text>
          {currentStep < 4 && (
            <Text style={styles.subtitle}>
              {currentStep === 1
                ? "Nhập số điện thoại để bắt đầu đăng ký"
                : currentStep === 2
                ? "Nhập mã OTP được gửi đến điện thoại của bạn"
                : "Tạo mật khẩu và chọn giới tính của bạn"}
            </Text>
          )}
        </View>

        {/* Form fields based on current step */}
        <View style={styles.formContainer}>
          {currentStep === 1 && renderPhoneStep()}
          {currentStep === 2 && renderOtpStep()}
          {currentStep === 3 && renderPasswordStep()}
          {currentStep === 4 && renderSuccessStep()}
        </View>

        {/* Login Link */}
        {currentStep < 4 && !loading && (
          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Đã có tài khoản? </Text>
            <TouchableOpacity onPress={() => navigation.navigate("Login")}>
              <Text style={styles.loginLink}>Đăng nhập ngay</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  header: {
    paddingTop: StatusBar.currentHeight + 10,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    padding: 5,
  },
  stepIndicatorContainer: {
    paddingHorizontal: 40,
    marginTop: 20,
  },
  stepRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  stepCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
  },
  activeStepCircle: {
    backgroundColor: "#2dc258",
  },
  stepNumber: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#666",
  },
  activeStepNumber: {
    color: "#fff",
  },
  progressContainer: {
    position: "relative",
    height: 2,
    marginBottom: 10,
  },
  progressBackground: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: "#f0f0f0",
  },
  progressLine: {
    position: "absolute",
    top: 0,
    left: 0,
    height: 2,
    backgroundColor: "#2dc258",
    zIndex: 1,
  },
  stepLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  stepLabel: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
    width: 80,
  },
  activeStepLabel: {
    color: "#2dc258",
    fontWeight: "500",
  },
  logoContainer: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 20,
  },
  logo: {
    width: 80,
    height: 80,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginTop: 10,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 5,
    textAlign: "center",
    paddingHorizontal: 40,
  },
  formContainer: {
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === "ios" ? 20 : 0,
  },
  inputContainer: {
    marginBottom: 12,
  },
  input: {
    backgroundColor: "#fff",
    paddingLeft: 4,
  },
  textInputContainer: {
    marginBottom: 12,
  },
  textInput: {
    backgroundColor: "#fff",
    height: 48,
    fontSize: 15,
  },
  textInputWithIcon: {
    paddingLeft: 32,
  },
  textInputLabel: {
    backgroundColor: "#fff",
    paddingHorizontal: 3,
    marginLeft: 28,
    fontSize: 14,
  },
  button: {
    backgroundColor: "#e67e22",
    paddingVertical: 8,
    borderRadius: 5,
    marginTop: 10,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  errorText: {
    color: "#d32f2f",
    fontSize: 12,
    marginTop: 4,
    marginLeft: 5,
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 10,
  },
  loginText: {
    fontSize: 14,
    color: "#666",
  },
  loginLink: {
    fontSize: 14,
    color: "#e67e22",
    fontWeight: "500",
  },
  phoneDisplay: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 20,
    backgroundColor: "#f9f9f9",
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  phoneText: {
    fontSize: 16,
    fontWeight: "500",
    marginLeft: 10,
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 16,
    paddingHorizontal: 20,
  },
  otpInput: {
    width: 40,
    height: 45,
    textAlign: "center",
    fontSize: 16,
  },
  otpInstructions: {
    textAlign: "center",
    color: "#666",
    marginTop: 10,
  },
  timerText: {
    textAlign: "center",
    color: "#666",
    marginBottom: 20,
  },
  resendText: {
    textAlign: "center",
    color: "#e67e22",
    fontWeight: "500",
    marginTop: 10,
  },
  passwordStrengthContainer: {
    marginTop: 10,
    marginBottom: 5,
  },
  passwordStrengthBar: {
    height: 6,
    borderRadius: 3,
  },
  passwordRequirements: {
    marginTop: 10,
    marginBottom: 10,
  },
  requirementText: {
    fontSize: 12,
    color: "#666",
    marginBottom: 5,
  },
  validRequirement: {
    color: "#4CAF50",
  },
  genderContainer: {
    marginVertical: 15,
  },
  genderLabel: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 10,
    color: "#333",
  },
  genderOptions: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  genderOption: {
    alignItems: "center",
    padding: 15,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    width: "45%",
  },
  selectedGenderOption: {
    borderColor: "#e67e22",
    backgroundColor: "rgba(230, 126, 34, 0.05)",
  },
  genderText: {
    marginTop: 5,
    fontSize: 14,
    color: "#666",
  },
  successContainer: {
    alignItems: "center",
    paddingVertical: 20,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginTop: 20,
    marginBottom: 10,
  },
  successMessage: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 30,
  },
  loginButton: {
    width: "100%",
  },
});

export default RegisterScreen;
