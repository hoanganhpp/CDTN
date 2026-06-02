import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
  Platform,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";

const QRNotificationScreen = ({ navigation }) => {
  // Mock data cho thông báo
  const mockNotifications = [
    {
      id: "1",
      title: "Đơn hàng đã được xác nhận",
      message: "Đơn hàng #A550 của bạn đã được xác nhận và đang được chuẩn bị.",
      time: "10 phút trước",
      read: false,
      type: "order",
    },
    {
      id: "2",
      title: "Khuyến mãi mới",
      message: "Giảm 20% cho tất cả các món nước từ 14h-17h mỗi ngày!",
      time: "2 giờ trước",
      read: true,
      type: "promotion",
    },
    {
      id: "3",
      title: "Món ăn đã sẵn sàng",
      message: "Món Gà Rán đã được phục vụ tới bàn của bạn.",
      time: "1 giờ trước",
      read: false,
      type: "food",
    },
    {
      id: "4",
      title: "Chương trình khách hàng thân thiết",
      message: "Bạn đã tích lũy được 100 điểm. Đổi ngay quà tặng hấp dẫn!",
      time: "1 ngày trước",
      read: true,
      type: "reward",
    },
    {
      id: "5",
      title: "Thanh toán thành công",
      message: "Bạn đã thanh toán thành công hóa đơn bàn 101.",
      time: "2 ngày trước",
      read: true,
      type: "payment",
    },
  ];

  // Chọn icon dựa vào loại thông báo
  const getNotificationIcon = (type) => {
    switch (type) {
      case "order":
        return "clipboard-list";
      case "promotion":
        return "tag-outline";
      case "food":
        return "food";
      case "reward":
        return "gift";
      case "payment":
        return "cash";
      default:
        return "bell";
    }
  };

  // Render từng thông báo
  const renderNotificationItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.notificationItem, !item.read && styles.unreadItem]}
      onPress={() => {
        // Xử lý khi nhấn vào thông báo
        console.log("Notification pressed:", item.id);
      }}
    >
      <View style={styles.iconContainer}>
        <Icon name={getNotificationIcon(item.type)} size={24} color="#e67e22" />
      </View>
      <View style={styles.contentContainer}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{item.title}</Text>
          {!item.read && <View style={styles.unreadDot} />}
        </View>
        <Text style={styles.message}>{item.message}</Text>
        <Text style={styles.time}>{item.time}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View
      style={[
        styles.container,
        { paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0 },
      ]}
    >
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Thông Báo</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={{ marginLeft: 15 }}>
            <Icon name="dots-vertical" size={24} color="#000" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity style={[styles.tab, styles.activeTab]}>
          <Text style={styles.activeTabText}>Tất cả</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tab}>
          <Text style={styles.tabText}>Chưa đọc</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tab}>
          <Text style={styles.tabText}>Quan trọng</Text>
        </TouchableOpacity>
      </View>

      {/* Notifications List */}
      <FlatList
        data={mockNotifications}
        renderItem={renderNotificationItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
      />

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigation.navigate("QRResult")}
        >
          <Icon name="food" size={24} color="#757575" />
          <Text style={styles.navText}>Menu</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.navButton, styles.activeNavButton]}>
          <Icon name="bell" size={24} color="#e67e22" />
          <Text style={styles.activeNavText}>Thông báo</Text>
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
    backgroundColor: "#f8f8f8",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    elevation: 2,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    marginBottom: 8,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  tab: {
    paddingVertical: 14,
    marginRight: 16,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: "#e67e22",
  },
  tabText: {
    color: "#757575",
  },
  activeTabText: {
    color: "#e67e22",
    fontWeight: "bold",
  },
  listContainer: {
    padding: 16,
  },
  notificationItem: {
    flexDirection: "row",
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 8,
    marginBottom: 8,
    elevation: 1,
  },
  unreadItem: {
    backgroundColor: "#fff9f0",
  },
  iconContainer: {
    marginRight: 16,
    backgroundColor: "#fff5e6",
    height: 40,
    width: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  contentContainer: {
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  title: {
    fontWeight: "bold",
    fontSize: 16,
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#e67e22",
    marginLeft: 8,
  },
  message: {
    color: "#757575",
    marginBottom: 8,
  },
  time: {
    color: "#a0a0a0",
    fontSize: 12,
  },
  bottomNav: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingVertical: 8,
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

export default QRNotificationScreen;
