import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Alert,
  Platform,
} from "react-native";
import { CameraView, useCameraPermissions, CameraType } from "expo-camera";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { ActivityIndicator, Button } from "react-native-paper";

const QRScanScreen = ({ navigation }) => {
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);

  const [permission, requestPermission] = useCameraPermissions();

  const handleBarCodeScanned = useCallback(
    ({ type, data }) => {
      if (loading || scanned || !cameraReady) return;
      console.log("QR scanned:", { type, data });
      setScanned(true);
      setLoading(true);

      try {
        if (
          typeof data === "string" &&
          data.startsWith("http") &&
          data.includes("token=")
        ) {
          const url = new URL(data);
          const orderToken = url.searchParams.get("token");
          setTimeout(() => {
            setLoading(false);
            navigation.navigate("QRResult", {
              qrData: data,
              type: "token",
              orderToken,
            });
          }, 300);
          return;
        }
        if (data.startsWith("table:")) {
          const tableId = data.replace("table:", "");
          setTimeout(() => {
            setLoading(false);
            navigation.navigate("QRResult", {
              qrData: data,
              type: "table",
              tableId,
            });
          }, 300);
        } else if (data.startsWith("order:")) {
          const orderId = data.replace("order:", "");
          setTimeout(() => {
            setLoading(false);
            navigation.navigate("QRResult", {
              qrData: data,
              type: "order",
              orderId,
            });
          }, 300);
        } else {
          setTimeout(() => {
            setLoading(false);
            Alert.alert(
              "Thông báo",
              "Mã QR không hợp lệ. Vui lòng quét mã QR của nhà hàng.",
              [{ text: "OK", onPress: () => setScanned(false) }]
            );
          }, 300);
        }
      } catch (error) {
        console.error("Lỗi xử lý mã QR:", error);
        setLoading(false);
        Alert.alert("Lỗi", "Không thể xử lý mã QR. Vui lòng thử lại.", [
          { text: "OK", onPress: () => setScanned(false) },
        ]);
      }
    },
    [loading, scanned, cameraReady, navigation]
  );

  // Chuyển đổi trạng thái đèn flash
  const toggleFlash = useCallback(() => {
    setTorchOn((prev) => !prev);
  }, []);

  // Mock functions để kiểm tra
  const handleMockScanTable = useCallback(() => {
    handleBarCodeScanned({ type: "qr", data: "table:101" });
  }, [handleBarCodeScanned]);

  const handleMockScanOrder = useCallback(() => {
    handleBarCodeScanned({ type: "qr", data: "order:A550" });
  }, [handleBarCodeScanned]);

  // Xử lý khi camera sẵn sàng
  const onCameraReady = useCallback(() => {
    setCameraReady(true);
  }, []);

  if (!permission) {
    // Quyền camera vẫn đang loading
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#e67e22" />
        <Text style={styles.permissionText}>Đang kiểm tra quyền camera...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    // Quyền camera chưa được cấp
    return (
      <View style={styles.permissionContainer}>
        <Icon name="camera-off" size={64} color="#bbb" />
        <Text style={styles.permissionTitle}>Không thể truy cập camera</Text>
        <Text style={styles.permissionSubText}>
          Ứng dụng cần quyền truy cập camera để quét mã QR.
        </Text>
        <Button
          mode="contained"
          onPress={requestPermission}
          style={styles.permissionButton}
          buttonColor="#e67e22"
        >
          Cấp quyền
        </Button>
        <View style={styles.mockButtonsContainerPermissionDenied}>
          <Button
            mode="contained"
            onPress={handleMockScanTable}
            style={styles.mockButton}
            buttonColor="#e67e22"
          >
            Mock Scan Bàn (101)
          </Button>
          <Button
            mode="contained"
            onPress={handleMockScanOrder}
            style={styles.mockButton}
            buttonColor="#e67e22"
          >
            Mock Scan Đơn (A550)
          </Button>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      <CameraView
        style={styles.camera}
        facing={CameraType}
        enableTorch={torchOn}
        onMountError={(error) => {
          console.error("Lỗi camera:", error);
          Alert.alert(
            "Lỗi",
            "Không thể khởi tạo camera. Vui lòng thử lại sau."
          );
        }}
        onCameraReady={onCameraReady}
        onBarcodeScannerSettings={{
          barCodeTypes: ["qr"],
        }}
        barcodeScannerEnabled={!scanned}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
      >
        <View style={styles.overlay}>
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => navigation.goBack()}
            >
              <Icon name="arrow-left" size={28} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>QUÉT MÃ QR</Text>
            <TouchableOpacity style={styles.headerButton} onPress={toggleFlash}>
              <Icon
                name={torchOn ? "flashlight" : "flashlight-off"}
                size={28}
                color="#fff"
              />
            </TouchableOpacity>
          </View>

          <View style={styles.scanArea}>
            <View style={styles.scanCorner} />
            <View style={[styles.scanCorner, styles.topRight]} />
            <View style={[styles.scanCorner, styles.bottomLeft]} />
            <View style={[styles.scanCorner, styles.bottomRight]} />
          </View>

          <Text style={styles.scanText}>Đặt mã QR vào trong khung hình</Text>

          <View style={styles.mockButtonsContainerCameraActive}>
            <Button
              mode="outlined"
              onPress={handleMockScanTable}
              style={styles.mockButtonCamera}
              labelStyle={styles.mockButtonCameraText}
            >
              Mock Bàn (101)
            </Button>
            <Button
              mode="outlined"
              onPress={handleMockScanOrder}
              style={styles.mockButtonCamera}
              labelStyle={styles.mockButtonCameraText}
            >
              Mock Đơn (A550)
            </Button>
          </View>

          {loading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color="#e67e22" />
            </View>
          )}

          {scanned && !loading && (
            <TouchableOpacity
              style={styles.rescanButton}
              onPress={() => setScanned(false)}
            >
              <Text style={styles.rescanButtonText}>Quét lại</Text>
            </TouchableOpacity>
          )}
        </View>
      </CameraView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={[styles.navButton, styles.activeNavButton]}>
          <Icon name="qrcode-scan" size={24} color="#e67e22" />
          <Text style={styles.activeNavText}>Quét</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigation.navigate("QRResult")}
        >
          <Icon name="food" size={24} color="#757575" />
          <Text style={styles.navText}>Menu</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigation.navigate("QRNotification")}
        >
          <Icon name="bell" size={24} color="#757575" />
          <Text style={styles.navText}>Thông báo</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigation.navigate("QRCart")}
        >
          <Icon name="cart" size={24} color="#757575" />
          <Text style={styles.navText}>Giỏ hàng</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigation.navigate("QRBill")}
        >
          <Icon name="receipt" size={24} color="#757575" />
          <Text style={styles.navText}>Hóa đơn</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: "transparent",
    justifyContent: "space-between",
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: Platform.OS === "ios" ? 44 : StatusBar.currentHeight || 20,
  },
  headerButton: {
    padding: 8,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  scanArea: {
    width: 250,
    height: 250,
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  scanCorner: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 30,
    height: 30,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: "#e67e22",
  },
  topRight: {
    top: 0,
    right: 0,
    left: undefined,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderLeftWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    top: undefined,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    top: undefined,
    left: undefined,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderTopWidth: 0,
    borderLeftWidth: 0,
  },
  scanText: {
    color: "#fff",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 30,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 20,
  },
  rescanButton: {
    backgroundColor: "#e67e22",
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 5,
    alignSelf: "center",
    marginBottom: 40,
  },
  rescanButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  permissionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 20,
  },
  permissionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 20,
    color: "#333",
    textAlign: "center",
  },
  permissionText: {
    fontSize: 16,
    fontWeight: "normal",
    marginTop: 20,
    color: "#333",
    textAlign: "center",
  },
  permissionSubText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginTop: 10,
    marginBottom: 30,
  },
  permissionButton: {
    paddingVertical: 8,
    paddingHorizontal: 24,
    borderRadius: 5,
    marginBottom: 20,
  },
  mockButtonsContainerPermissionDenied: {
    marginTop: 20,
    width: "80%",
    gap: 10,
  },
  mockButton: {
    marginVertical: 5,
  },
  mockButtonsContainerCameraActive: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  mockButtonCamera: {
    borderColor: "rgba(255, 255, 255, 0.7)",
    borderWidth: 1,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    flex: 1,
    marginHorizontal: 5,
  },
  mockButtonCameraText: {
    color: "#fff",
    fontSize: 12,
  },
  refreshButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  // Styles for bottom navigation
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingVertical: 8,
    elevation: 8,
    height: 70,
  },
  navButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  activeNavButton: {
    borderTopWidth: 2,
    borderTopColor: "#e67e22",
    marginTop: -2,
  },
  navText: {
    fontSize: 12,
    color: "#757575",
    marginTop: 4,
  },
  activeNavText: {
    fontSize: 12,
    color: "#e67e22",
    marginTop: 4,
  },
});

export default QRScanScreen;
