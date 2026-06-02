import React from "react";
import { View, Image, Dimensions } from "react-native";
import AppIntroSlider from "react-native-app-intro-slider";
import { Text, useTheme } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { introStyles } from "./styles/intro.styles";

const { width, height } = Dimensions.get("window");

const slides = [
  {
    key: 1,
    title: "Chào mừng đến với Restaurant Staff",
    text: "Quản lý hoạt động của nhà hàng hiệu quả",
    image: require("../../../assets/2.png"),
  },
  {
    key: 2,
    title: "Quản lý đơn hàng",
    text: "Quản lý đơn hàng, theo dõi trạng thái và quản lý giao hàng",
    image: require("../../../assets/1.png"),
  },
  {
    key: 3,
    title: "Cập nhật thời gian thực",
    text: "Nhận thông báo tức thời cho các đơn hàng mới và cập nhật",
    image: require("../../../assets/2.png"),
  },
];

const IntroSliderScreen = ({ navigation }) => {
  const theme = useTheme();

  const renderItem = ({ item }) => {
    return (
      <View style={introStyles.slide}>
        <Image source={item.image} style={introStyles.image} />
        <View style={introStyles.textContainer}>
          <Text style={[introStyles.title, { color: "orange" }]}>
            {item.title}
          </Text>
          <Text style={[introStyles.text, { color: theme.colors.gray600 }]}>
            {item.text}
          </Text>
        </View>
      </View>
    );
  };

  const renderNextButton = () => {
    return (
      <View style={introStyles.buttonCircle}>
        <Text style={[introStyles.buttonText, { color: "orange" }]}>Next</Text>
      </View>
    );
  };

  const renderDoneButton = () => {
    return (
      <View style={introStyles.buttonCircle}>
        <Text style={[introStyles.buttonText, { color: "orange" }]}>
          Get Started
        </Text>
      </View>
    );
  };

  const handleDone = async () => {
    try {
      await AsyncStorage.setItem("hasSeenIntro", "true");
      navigation.navigate("Login");
    } catch (error) {
      console.error("Error saving intro status:", error);
      navigation.navigate("Login");
    }
  };

  return (
    <View style={[introStyles.container, { backgroundColor: "white" }]}>
      <AppIntroSlider
        data={slides}
        renderItem={renderItem}
        renderDoneButton={renderDoneButton}
        renderNextButton={renderNextButton}
        onDone={handleDone}
        dotStyle={[introStyles.dot, { backgroundColor: "orange" }]}
        activeDotStyle={[introStyles.activeDot, { backgroundColor: "orange" }]}
      />
    </View>
  );
};

export default IntroSliderScreen;
