import React, { useEffect, useState } from "react";
import { View, Text, Button, StyleSheet, ScrollView } from "react-native";
import { useOrderSocket } from "../../socket";

/**
 * Test component for verifying the OrderSocketProvider functionality
 */
const OrderSocketTest = () => {
  const {
    isConnected,
    joinOrderRoom,
    leaveOrderRoom,
    reconnect,
    lastOrderUpdate,
    orderNotifications,
    clearNotifications,
  } = useOrderSocket();

  const [logs, setLogs] = useState([]);

  // Add a log entry
  const addLog = (message) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prevLogs) => [
      { message, timestamp, id: Date.now() },
      ...prevLogs.slice(0, 19), // Keep last 20 logs
    ]);
  };

  // Log connection status changes
  useEffect(() => {
    addLog(`Socket connected: ${isConnected}`);
  }, [isConnected]);

  // Log order updates
  useEffect(() => {
    if (lastOrderUpdate) {
      addLog(`Order update received: ${lastOrderUpdate.type}`);
    }
  }, [lastOrderUpdate]);

  // Handle room join
  const handleJoinRoom = () => {
    const roomName = `table_${Math.floor(Math.random() * 100)}`;
    const result = joinOrderRoom(roomName);
    addLog(`Join room ${roomName}: ${result ? "Success" : "Failed"}`);
  };

  // Handle room leave
  const handleLeaveRoom = () => {
    const roomName = "table_1"; // Example room
    const result = leaveOrderRoom(roomName);
    addLog(`Leave room ${roomName}: ${result ? "Success" : "Failed"}`);
  };

  // Handle reconnect
  const handleReconnect = () => {
    const result = reconnect();
    addLog(`Reconnect attempt: ${result ? "Initiated" : "Failed"}`);
  };

  // Clear logs
  const handleClearLogs = () => {
    setLogs([]);
    addLog("Logs cleared");
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Order Socket Test</Text>
        <Text
          style={[
            styles.connectionStatus,
            { color: isConnected ? "#4caf50" : "#f44336" },
          ]}
        >
          {isConnected ? "Connected" : "Disconnected"}
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <Button title="Join Room" onPress={handleJoinRoom} />
        <Button title="Leave Room" onPress={handleLeaveRoom} />
        <Button title="Reconnect" onPress={handleReconnect} />
        <Button title="Clear Logs" onPress={handleClearLogs} />
      </View>

      <View style={styles.notificationContainer}>
        <Text style={styles.sectionTitle}>
          Notifications ({orderNotifications.length})
        </Text>
        {orderNotifications.length > 0 && (
          <Button
            title="Clear Notifications"
            onPress={clearNotifications}
            color="#f44336"
          />
        )}
      </View>

      <Text style={styles.sectionTitle}>Logs</Text>
      <ScrollView style={styles.logContainer}>
        {logs.map((log) => (
          <View key={log.id} style={styles.logEntry}>
            <Text style={styles.logTimestamp}>{log.timestamp}</Text>
            <Text style={styles.logMessage}>{log.message}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
  },
  connectionStatus: {
    fontWeight: "bold",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  notificationContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
  },
  logContainer: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 8,
  },
  logEntry: {
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  logTimestamp: {
    fontSize: 12,
    color: "#888",
    marginBottom: 4,
  },
  logMessage: {
    fontSize: 14,
  },
});

export default OrderSocketTest;
