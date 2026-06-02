import { SOCKET_EVENTS } from "../config/socketConfig";
import socketService from "../socketService";
import { store } from "../../store";
// import { getNoti } from "../../store/actions/notiActions";
import Toast from "react-native-toast-message";

export const initBillEventListeners = () => {
  socketService.on(SOCKET_EVENTS.REP_UPDATE_BILL, () => {
    console.log("Bill update received");

    const state = store.getState();
    const token = state.auth?.token;

    if (token) {
      //   store.dispatch(getNoti(token));
      // store.dispatch(getLengthCard(token));

      Toast.show({
        type: "info",
        text1: "Cập nhật hóa đơn",
        text2: "Trạng thái hóa đơn của bạn đã được cập nhật",
        position: "top",
        visibilityTime: 3000,
      });
    } else {
      console.warn("BillEvents - No token available for bill update");
    }
  });
};

export const removeBillEventListeners = () => {
  console.log("BillEvents - Removing bill event listeners");
  socketService.off(SOCKET_EVENTS.REP_UPDATE_BILL);
};
