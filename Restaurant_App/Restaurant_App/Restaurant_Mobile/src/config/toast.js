import Toast from "react-native-toast-message";
import { View, Text, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";

export const showToast = (type, text1, text2 = "") => {
  Toast.show({
    type,
    text1,
    text2,
    position: "top",
    visibilityTime: 4000,
    autoHide: true,
    topOffset: 50,
    bottomOffset: 40,
  });
};

export const toastConfig = {
  success: (props) => (
    <View style={[styles.container, styles.successContainer]}>
      <Icon name="checkmark-circle" size={24} color="#fff" />
      <View style={styles.textContainer}>
        <Text style={styles.title}>{props.text1}</Text>
        {props.text2 && <Text style={styles.message}>{props.text2}</Text>}
      </View>
    </View>
  ),
  error: (props) => (
    <View style={[styles.container, styles.errorContainer]}>
      <Icon name="close-circle" size={24} color="#fff" />
      <View style={styles.textContainer}>
        <Text style={styles.title}>{props.text1}</Text>
        {props.text2 && <Text style={styles.message}>{props.text2}</Text>}
      </View>
    </View>
  ),
  info: (props) => (
    <View style={[styles.container, styles.infoContainer]}>
      <Icon name="information-circle" size={24} color="#fff" />
      <View style={styles.textContainer}>
        <Text style={styles.title}>{props.text1}</Text>
        {props.text2 && <Text style={styles.message}>{props.text2}</Text>}
      </View>
    </View>
  ),
  warning: (props) => (
    <View style={[styles.container, styles.warningContainer]}>
      <Icon name="warning" size={24} color="#fff" />
      <View style={styles.textContainer}>
        <Text style={styles.title}>{props.text1}</Text>
        {props.text2 && <Text style={styles.message}>{props.text2}</Text>}
      </View>
    </View>
  ),
};

const styles = StyleSheet.create({
  container: {
    height: 60,
    width: "90%",
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    marginHorizontal: 16,
    marginTop: 8,
  },
  successContainer: {
    backgroundColor: "#4CAF50",
  },
  errorContainer: {
    backgroundColor: "#F44336",
  },
  infoContainer: {
    backgroundColor: "#2196F3",
  },
  warningContainer: {
    backgroundColor: "#FF9800",
  },
  textContainer: {
    marginLeft: 12,
    flex: 1,
  },
  title: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  message: {
    color: "#fff",
    fontSize: 14,
    marginTop: 2,
  },
});
