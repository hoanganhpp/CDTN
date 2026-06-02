import React, { useEffect } from "react";

// Suppress all warnings and errors
// console.warn = () => {};
// console.error = () => {};

import { NavigationContainer } from "@react-navigation/native";
import { Provider as StoreProvider } from "react-redux";
import { store } from "./src/store";
import AppNavigator from "./src/navigation/AppNavigator";
import { Provider as PaperProvider } from "react-native-paper";
import { paperTheme } from "./src/config/theme";
import Toast from "react-native-toast-message";
import { toastConfig } from "./src/config/toast";
import FontLoader from "./src/config/FontLoader";
import * as SplashScreen from "expo-splash-screen";
import { SocketProvider, OrderSocketProvider } from "./src/socket";

SplashScreen.preventAutoHideAsync().catch(() => {
  /* ignore error */
});

const App = () => {
  return (
    <FontLoader>
      <StoreProvider store={store}>
        <SocketProvider>
          <OrderSocketProvider>
            <PaperProvider theme={paperTheme}>
              <NavigationContainer>
                <AppNavigator />
              </NavigationContainer>
              <Toast config={toastConfig} />
            </PaperProvider>
          </OrderSocketProvider>
        </SocketProvider>
      </StoreProvider>
    </FontLoader>
  );
};

export default App;
