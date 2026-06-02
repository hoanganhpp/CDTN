# Socket Integration Documentation

This folder contains the socket integration for the Restaurant Staff app.

## Structure

- `config/`: Contains socket configuration files
- `events/`: Contains event handlers for different socket events
- `providers/`: Contains socket provider components
- `checkConnection.js`: Utility to check socket connection
- `index.js`: Exports all socket-related functionality
- `socketService.js`: Main socket service singleton

## Socket Events

The app uses the following socket events:

### Connection Events

- `connect`: Triggered when the socket connects
- `disconnect`: Triggered when the socket disconnects
- `connect_error`: Triggered when there's a connection error
- `reconnect`: Triggered when the socket reconnects
- `connectuser`: Triggered when a user connects to the socket
- `disconnection`: Triggered when a user disconnects from the socket

### Bill Events

- `createbill`: Create a new bill
- `repbill`: Receive a new bill
- `newBill`: Notify about a new bill
- `repNewbill`: Receive notification about a new bill
- `updatebill`: Update a bill's status
- `repUpdateBill`: Receive notification about a bill update

### Order Events

- `confirm`: Confirm an order
- `repConfirm`: Receive confirmation for an order
- `ship`: Ship an order
- `repship`: Receive notification about order shipping

### Table Management Events

- `createProductTable`: Create a product for a table
- `notiBillTable`: Receive notification about a table bill
- `checkoutuser`: Request checkout for a user
- `checkoutsuccess`: Complete checkout with payment
- `repcheckoutsuccess`: Receive notification about checkout completion
- `updateProduct`: Update a product's status

### Chat Events

- `chat`: Send a chat message
- `repchat`: Receive a chat message
- `sendMessage`: Send a chat message (alternative event)

### Room Events

- `join_room`: Join a socket room
- `leave_room`: Leave a socket room

## Socket Rooms

The app uses the following socket rooms:

- `restaurant_staff`: General staff room
- `kitchen_staff`: Room for kitchen staff
- `waiters`: Room for waiters
- `admin`: Room for administrators

## Usage Examples

### Basic Socket Connection

```javascript
import socketService from "../socket/socketService";

// Connect to the socket server
const token = "..."; // JWT token
const socket = socketService.connect(token);

// Disconnect from the socket server
socketService.disconnect();
```

### Joining and Leaving Rooms

```javascript
import socketService from "../socket/socketService";
import { SOCKET_ROOMS } from "../socket/config/socketConfig";

// Join the kitchen staff room
socketService.joinRoom(SOCKET_ROOMS.KITCHEN);

// Leave the kitchen staff room
socketService.leaveRoom(SOCKET_ROOMS.KITCHEN);
```

### Using the Order Hook

```javascript
import React from "react";
import { View, Text, Button } from "react-native";
import { useOrderSocket } from "../socket/events/orderSocketEvents";

const OrderScreen = () => {
  const {
    isConnected,
    isLoading,
    error,
    orders,
    tableNotifications,
    createBill,
    confirmOrder,
    updateBill,
    shipOrder,
    requestCheckout,
    completeCheckout,
  } = useOrderSocket();

  const handleCreateBill = () => {
    const billData = {
      // Bill data
    };
    createBill(billData);
  };

  const handleConfirmOrder = (orderId, userId) => {
    confirmOrder(orderId, userId);
  };

  const handleUpdateBill = (billId, accountId, status) => {
    updateBill(billId, accountId, status, (result) => {
      console.log("Bill update result:", result);
    });
  };

  const handleShipOrder = (userId) => {
    shipOrder(userId);
  };

  const handleRequestCheckout = () => {
    requestCheckout();
  };

  const handleCompleteCheckout = (price, tableId) => {
    completeCheckout(price, tableId);
  };

  return (
    <View>
      <Text>
        Connection status: {isConnected ? "Connected" : "Disconnected"}
      </Text>

      {error && <Text>Error: {error}</Text>}

      <Button
        title="Create Bill"
        onPress={handleCreateBill}
        disabled={isLoading || !isConnected}
      />

      <Button
        title="Request Checkout"
        onPress={handleRequestCheckout}
        disabled={isLoading || !isConnected}
      />

      <Text>Orders:</Text>
      {orders.map((order) => (
        <View key={order.IdBill}>
          <Text>Bill ID: {order.IdBill}</Text>
          <Text>Status: {order.Status}</Text>
          <Button
            title="Confirm Order"
            onPress={() => handleConfirmOrder(order.IdBill, order.IdAcc)}
            disabled={isLoading || !isConnected}
          />
          <Button
            title="Ship Order"
            onPress={() => handleShipOrder(order.IdAcc)}
            disabled={isLoading || !isConnected || order.Status < 1}
          />
          <Button
            title="Complete Order"
            onPress={() => handleUpdateBill(order.IdBill, order.IdAcc, 3)}
            disabled={isLoading || !isConnected || order.Status < 2}
          />
        </View>
      ))}

      <Text>Table Notifications:</Text>
      {tableNotifications.map((notification, index) => (
        <View key={index}>
          <Text>Table: {notification.data}</Text>
          <Text>Message: {notification.message}</Text>
          <Text>
            Time: {new Date(notification.timestamp).toLocaleTimeString()}
          </Text>
        </View>
      ))}
    </View>
  );
};

export default OrderScreen;
```
