import React, { useState, useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StatusBar,
  Alert,
  Dimensions,
  Animated,
  Platform,
  ActivityIndicator,
  FlatList,
} from "react-native";
import { Text, Button, IconButton } from "react-native-paper";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDispatch, useSelector } from "react-redux";
import { updateUserInfo } from "../../store/slices/authSlice";
import {
  selectUser,
  selectUserAddress,
} from "../../store/selectors/authSelectors";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import * as Location from "expo-location";

const { width, height } = Dimensions.get("window");


const EditAddressScreen = ({ route, navigation }) => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const savedAddress = useSelector(selectUserAddress);

  const { currentAddress, selectedLocation: passedLocation } =
    route.params || {};
  const mapRef = useRef(null);
  const scrollViewRef = useRef(null);
  const searchInputRef = useRef(null);

  // Form data state
  const [addressData, setAddressData] = useState({
    name: currentAddress?.name || user?.Name || "",
    phone: currentAddress?.phone || user?.Phone || "",
    address: currentAddress?.address || savedAddress || "",
    city: currentAddress?.city || "",
    district: currentAddress?.district || "",
    ward: currentAddress?.ward || "",
    street: currentAddress?.street || "",
    houseNumber: currentAddress?.houseNumber || "",
    latitude: currentAddress?.latitude || null,
    longitude: currentAddress?.longitude || null,
  });

  // Map state
  const [region, setRegion] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [isMapFullscreen, setIsMapFullscreen] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [errors, setErrors] = useState({});
  const [isSaving, setSaving] = useState(false);

  // Search state
  const [searchText, setSearchText] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Animation values
  const mapHeight = useRef(new Animated.Value(200)).current;
  const formOpacity = useRef(new Animated.Value(1)).current;
  const searchResultsHeight = useRef(new Animated.Value(0)).current;

  // Load saved address from AsyncStorage if available
  useEffect(() => {
    const loadSavedAddress = async () => {
      try {
        if (!currentAddress && !savedAddress) {
          const storedAddress = await AsyncStorage.getItem("userAddress");
          if (storedAddress) {
            setAddressData((prev) => ({
              ...prev,
              ...JSON.parse(storedAddress),
            }));
          }
        }
      } catch (error) {
        console.error("Failed to load saved address:", error);
      }
    };

    loadSavedAddress();
  }, [currentAddress, savedAddress]);

  // Initialize map with user location
  useEffect(() => {
    initializeMap();
  }, []);

  // Effect for showing/hiding search results
  useEffect(() => {
    Animated.timing(searchResultsHeight, {
      toValue:
        isSearchFocused && searchResults.length > 0
          ? Math.min(searchResults.length * 50, 200)
          : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [isSearchFocused, searchResults]);

  const initializeMap = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setErrorMsg("Permission to access location was denied");
        Alert.alert(
          "Lỗi quyền",
          "Không được cấp quyền truy cập vị trí. Vui lòng kiểm tra cài đặt."
        );
        return;
      }

      // Priority order: 1. Location from route params 2. Location in addressData 3. Current device location
      if (passedLocation && passedLocation.latitude) {
        setInitialMapLocation(
          passedLocation.latitude,
          passedLocation.longitude
        );
        // Perform reverse geocoding to get address information
        reverseGeocode(passedLocation.latitude, passedLocation.longitude);
      } else if (addressData.latitude && addressData.longitude) {
        setInitialMapLocation(addressData.latitude, addressData.longitude);
      } else {
        let currentPosition = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        setInitialMapLocation(
          currentPosition.coords.latitude,
          currentPosition.coords.longitude
        );
        // Perform reverse geocoding for current location
        reverseGeocode(
          currentPosition.coords.latitude,
          currentPosition.coords.longitude
        );
      }
    } catch (error) {
      console.error("Error initializing map:", error);
      setErrorMsg("Không thể lấy vị trí");
    }
  };

  const setInitialMapLocation = (latitude, longitude) => {
    const newRegion = {
      latitude,
      longitude,
      latitudeDelta: 0.005,
      longitudeDelta: 0.005,
    };

    setRegion(newRegion);
    setSelectedLocation({ latitude, longitude });
    setAddressData((prev) => ({
      ...prev,
      latitude,
      longitude,
    }));
  };

  // Handle map press to select location
  const handleMapPress = (event) => {
    const coordinate = event.nativeEvent.coordinate;
    if (coordinate) {
      setSelectedLocation({
        latitude: coordinate.latitude,
        longitude: coordinate.longitude,
      });

      setAddressData((prev) => ({
        ...prev,
        latitude: coordinate.latitude,
        longitude: coordinate.longitude,
      }));
      reverseGeocode(coordinate.latitude, coordinate.longitude);
    }
  };

  // Get current location
  const getCurrentLocation = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Lỗi quyền", "Không được cấp quyền truy cập vị trí.");
        return;
      }

      let currentPosition = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });

      const newRegion = {
        latitude: currentPosition.coords.latitude,
        longitude: currentPosition.coords.longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      };

      setSelectedLocation({
        latitude: currentPosition.coords.latitude,
        longitude: currentPosition.coords.longitude,
      });

      setAddressData((prev) => ({
        ...prev,
        latitude: currentPosition.coords.latitude,
        longitude: currentPosition.coords.longitude,
      }));

      setRegion(newRegion);

      if (mapRef.current) {
        mapRef.current.animateToRegion(newRegion, 500);
      }

      // Perform reverse geocoding for current location
      reverseGeocode(
        currentPosition.coords.latitude,
        currentPosition.coords.longitude
      );
    } catch (error) {
      console.error("Error getting current location:", error);
      Alert.alert("Lỗi", "Không thể lấy vị trí hiện tại");
    }
  };

  // Reverse geocoding: Convert coordinates to address
  const reverseGeocode = async (latitude, longitude) => {
    try {
      const response = await fetch(
        `https://geocode.maps.co/reverse?lat=${latitude}&lon=${longitude}&api_key=68242bca16eb9025994470uxv825dc9`
      );
      if (response.status === 429) {
        Alert.alert(
          "Quá nhiều yêu cầu",
          "Bạn đang thao tác quá nhanh, vui lòng thử lại sau!"
        );
        return;
      }
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data && data.display_name) {
        // Lấy địa chỉ đầy đủ từ display_name
        const formattedAddress = data.display_name;

        // Extract address components from new format
        let street = "",
          ward = "",
          district = "",
          city = "",
          houseNumber = "",
          state = "";

        if (data.address) {
          // Số nhà có thể được lưu trong house_number hoặc housenumber
          houseNumber =
            data.address.house_number || data.address.housenumber || "";

          // Đường phố được lưu trong road, street, hoặc pedestrian
          street =
            data.address.road ||
            data.address.street ||
            data.address.pedestrian ||
            "";

          // Phường/Xã có thể được lưu trong suburb, neighbourhood, hoặc quarter
          ward =
            data.address.suburb ||
            data.address.neighbourhood ||
            data.address.quarter ||
            data.address.village ||
            "";

          // Quận/Huyện có thể nằm trong county, city_district, hoặc district
          district =
            data.address.county ||
            data.address.city_district ||
            data.address.district ||
            "";

          // Thành phố trong city hoặc town
          city = data.address.city || data.address.town || "";

          // Tỉnh/Bang trong state
          state = data.address.state || "";
        }

        // Update address data
        setAddressData((prev) => ({
          ...prev,
          address: formattedAddress,
          street,
          ward,
          district,
          city,
          houseNumber,
          state,
        }));
      } else {
        console.log("Không có kết quả địa chỉ");
      }
    } catch (error) {
      console.error("Error in reverse geocoding:", error);
    }
  };

  // Search for addresses (Geocoding)
  const searchAddress = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    try {
      setIsSearching(true);
      const encodedQuery = encodeURIComponent(query);
      const response = await fetch(
        `https://geocode.maps.co/search?q=${encodedQuery}&api_key=68242bca16eb9025994470uxv825dc9`
      );
      if (response.status === 429) {
        Alert.alert(
          "Quá nhiều yêu cầu",
          "Bạn đang thao tác quá nhanh, vui lòng thử lại sau!"
        );
        setSearchResults([]);
        return;
      }
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        setSearchResults(
          data.map((item) => ({
            id: item.place_id || item.osm_id || String(Math.random()),
            description: item.display_name || "Không có tên",
            lat: parseFloat(item.lat),
            lon: parseFloat(item.lon),
          }))
        );
      } else {
        setSearchResults([]);
        Alert.alert("Thông báo", "Không tìm thấy kết quả phù hợp.");
      }
    } catch (error) {
      console.error("Error searching for address:", error);
      setSearchResults([]);
      Alert.alert("Lỗi", `Không thể tìm kiếm địa chỉ: ${error.message}`);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchChange = (text) => {
    setSearchText(text);
    clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      searchAddress(text);
    }, 1000);
  };

  // Timer ref for debouncing search
  const searchTimerRef = useRef(null);

  // Handle selection of a search result
  const handleSelectSearchResult = async (placeId, description) => {
    try {
      // Close search results
      setIsSearchFocused(false);
      setSearchResults([]);

      // Find the selected result from search results
      const selectedResult = searchResults.find((item) => item.id === placeId);

      if (selectedResult && selectedResult.lat && selectedResult.lon) {
        // Set the search text to the selected description
        setSearchText(description);

        // Update map with coordinates from the search result
        const lat = selectedResult.lat;
        const lon = selectedResult.lon;

        // Update map
        const newRegion = {
          latitude: lat,
          longitude: lon,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        };

        setRegion(newRegion);
        setSelectedLocation({ latitude: lat, longitude: lon });

        // Update address data
        setAddressData((prev) => ({
          ...prev,
          latitude: lat,
          longitude: lon,
          address: description,
        }));

        // Animate map to new location
        if (mapRef.current) {
          mapRef.current.animateToRegion(newRegion, 500);
        }

        // Get detailed address components
        reverseGeocode(lat, lon);
      } else {
        console.error("Không tìm thấy thông tin tọa độ cho địa điểm đã chọn");
      }
    } catch (error) {
      console.error("Error selecting place:", error);
    }
  };

  // Toggle map fullscreen mode
  const toggleMapFullscreen = () => {
    const toValue = isMapFullscreen ? 200 : height - 150;
    const opacityValue = isMapFullscreen ? 1 : 0;

    Animated.parallel([
      Animated.timing(mapHeight, {
        toValue,
        duration: 300,
        useNativeDriver: false,
      }),
      Animated.timing(formOpacity, {
        toValue: opacityValue,
        duration: 300,
        useNativeDriver: false,
      }),
    ]).start();

    setIsMapFullscreen(!isMapFullscreen);

    if (isMapFullscreen && scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ x: 0, y: 0, animated: true });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!addressData.name.trim()) {
      newErrors.name = "Vui lòng nhập họ tên";
    }

    if (!addressData.phone.trim()) {
      newErrors.phone = "Vui lòng nhập số điện thoại";
    } else if (!/^[0-9+()-\s]{10,15}$/.test(addressData.phone.trim())) {
      newErrors.phone = "Số điện thoại không hợp lệ";
    }

    if (
      !addressData.address.trim() &&
      !(
        addressData.street.trim() &&
        addressData.district.trim() &&
        addressData.city.trim()
      )
    ) {
      newErrors.address = "Vui lòng nhập địa chỉ";
    }

    if (!addressData.latitude || !addressData.longitude) {
      newErrors.location = "Vui lòng chọn vị trí trên bản đồ";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveAddress = async () => {
    if (validateForm()) {
      setSaving(true);
      try {
        // Format full address if using separate fields
        let formattedAddress = addressData.address;
        if (!formattedAddress && addressData.street) {
          formattedAddress =
            `${addressData.houseNumber} ${addressData.street}, ${addressData.ward}, ${addressData.district}, ${addressData.city}`.trim();

          // Update the address field with formatted address
          setAddressData((prev) => ({
            ...prev,
            address: formattedAddress,
          }));
        }

        const addressToSave = {
          ...addressData,
          address: formattedAddress || addressData.address,
        };

        // Save to AsyncStorage for future use
        await AsyncStorage.setItem(
          "userAddress",
          JSON.stringify(addressToSave)
        );

        // Update user profile if the user is logged in
        if (user && user.id) {
          await dispatch(
            updateUserInfo({
              userId: user.id,
              Address: addressToSave.address,
            })
          ).unwrap();
        }

        // Return to the checkout screen with the new address and preserve selectedProducts
        navigation.navigate("Checkout", {
          updatedAddress: addressToSave,
          selectedProducts: route.params?.selectedProducts || [], // Pass back the products
        });
      } catch (error) {
        console.error("Error saving address:", error);
        Alert.alert("Lỗi", "Không thể lưu địa chỉ. Vui lòng thử lại sau.");
      } finally {
        setSaving(false);
      }
    }
  };

  // Search Results component
  const renderSearchResults = () => {
    if (!isSearchFocused || searchResults.length === 0) return null;

    return (
      <Animated.View
        style={[styles.searchResultsContainer, { height: searchResultsHeight }]}
      >
        {isSearching ? (
          <View style={styles.loadingSearch}>
            <ActivityIndicator size="small" color="#e67e22" />
            <Text style={{ marginLeft: 10 }}>Đang tìm kiếm...</Text>
          </View>
        ) : (
          <FlatList
            data={searchResults}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.searchResultItem}
                onPress={() =>
                  handleSelectSearchResult(item.id, item.description)
                }
              >
                <Icon name="map-marker-outline" size={18} color="#666" />
                <Text style={styles.searchResultText} numberOfLines={2}>
                  {item.description}
                </Text>
              </TouchableOpacity>
            )}
          />
        )}
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor="#fff"
        barStyle="dark-content"
        translucent={true}
      />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>THÔNG TIN GIAO HÀNG</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Icon name="magnify" size={20} color="#666" />
          <TextInput
            ref={searchInputRef}
            style={styles.searchInput}
            placeholder="Tìm kiếm địa chỉ..."
            value={searchText}
            onChangeText={handleSearchChange}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
          />
          {searchText ? (
            <TouchableOpacity
              onPress={() => {
                setSearchText("");
                setSearchResults([]);
              }}
            >
              <Icon name="close" size={20} color="#666" />
            </TouchableOpacity>
          ) : null}
        </View>
        {renderSearchResults()}
      </View>

      {/* Map Section */}
      <Animated.View style={[styles.mapContainer, { height: mapHeight }]}>
        {region ? (
          <MapView
            ref={mapRef}
            style={styles.map}
            provider={PROVIDER_GOOGLE}
            initialRegion={region}
            region={region}
            onPress={handleMapPress}
            showsUserLocation={true}
            showsMyLocationButton={false}
          >
            {selectedLocation && (
              <Marker
                coordinate={{
                  latitude: selectedLocation.latitude,
                  longitude: selectedLocation.longitude,
                }}
                title="Vị trí đã chọn"
                description="Đây là vị trí bạn đã chọn"
              />
            )}
          </MapView>
        ) : (
          <View style={styles.loadingContainer}>
            <Text>{errorMsg || "Đang tải bản đồ..."}</Text>
          </View>
        )}

        {/* Map Controls */}
        <View style={styles.mapControls}>
          <TouchableOpacity
            style={styles.mapControlButton}
            onPress={getCurrentLocation}
          >
            <Icon name="crosshairs-gps" size={22} color="#333" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.mapControlButton}
            onPress={toggleMapFullscreen}
          >
            <Icon
              name={isMapFullscreen ? "arrow-collapse" : "arrow-expand"}
              size={22}
              color="#333"
            />
          </TouchableOpacity>
        </View>

        {/* Location indicator */}
        {selectedLocation && (
          <View style={styles.locationIndicator}>
            <Text style={styles.locationText}>
              {selectedLocation.latitude.toFixed(6)},{" "}
              {selectedLocation.longitude.toFixed(6)}
            </Text>
          </View>
        )}
      </Animated.View>

      {/* Form Section */}
      <Animated.View style={{ flex: 1, opacity: formOpacity }}>
        <ScrollView
          ref={scrollViewRef}
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formContainer}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Họ và tên</Text>
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                placeholder="Nhập họ và tên người nhận"
                value={addressData.name}
                onChangeText={(text) =>
                  setAddressData((prev) => ({ ...prev, name: text }))
                }
              />
              {errors.name && (
                <Text style={styles.errorText}>{errors.name}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Số điện thoại</Text>
              <TextInput
                style={[styles.input, errors.phone && styles.inputError]}
                placeholder="Nhập số điện thoại"
                value={addressData.phone}
                keyboardType="phone-pad"
                onChangeText={(text) =>
                  setAddressData((prev) => ({ ...prev, phone: text }))
                }
              />
              {errors.phone && (
                <Text style={styles.errorText}>{errors.phone}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Địa chỉ đầy đủ</Text>
              <TextInput
                style={[styles.textArea, errors.address && styles.inputError]}
                placeholder="Nhập địa chỉ đầy đủ"
                value={addressData.address}
                multiline
                numberOfLines={3}
                onChangeText={(text) =>
                  setAddressData((prev) => ({ ...prev, address: text }))
                }
              />
              {errors.address && (
                <Text style={styles.errorText}>{errors.address}</Text>
              )}
            </View>

            {errors.location && (
              <Text
                style={[
                  styles.errorText,
                  { textAlign: "center", marginBottom: 10 },
                ]}
              >
                {errors.location}
              </Text>
            )}

            {addressData.latitude && addressData.longitude && (
              <View style={styles.locationInfoContainer}>
                <Icon name="map-marker" size={16} color="#e67e22" />
                <Text style={styles.locationInfoText}>
                  Vị trí đã chọn: {addressData.latitude.toFixed(6)},{" "}
                  {addressData.longitude.toFixed(6)}
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </Animated.View>

      {/* Footer with Save Button */}
      {!isMapFullscreen && (
        <View style={styles.footer}>
          <Button
            mode="contained"
            style={styles.saveButton}
            labelStyle={styles.saveButtonText}
            onPress={handleSaveAddress}
            loading={isSaving}
            disabled={isSaving}
          >
            {isSaving ? "Đang lưu..." : "Lưu địa chỉ"}
          </Button>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: StatusBar.currentHeight + 10 || 0,
    paddingBottom: 10,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#fff",
    zIndex: 20,
    elevation: 3,
    position: "relative",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f2f2f2",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: "#333",
  },
  searchResultsContainer: {
    position: "absolute",
    top: 60,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderRadius: 8,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    zIndex: 30,
    overflow: "hidden",
  },
  searchResultItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  searchResultText: {
    marginLeft: 10,
    fontSize: 14,
    color: "#333",
    flex: 1,
  },
  loadingSearch: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  mapContainer: {
    height: 200,
    width: "100%",
    overflow: "hidden",
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f0f0f0",
  },
  mapControls: {
    position: "absolute",
    top: 10,
    right: 10,
    zIndex: 5,
  },
  mapControlButton: {
    width: 40,
    height: 40,
    backgroundColor: "white",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  locationIndicator: {
    position: "absolute",
    bottom: 10,
    alignSelf: "center",
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  locationText: {
    color: "white",
    fontSize: 12,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  formContainer: {
    backgroundColor: "#fff",
    margin: 16,
    padding: 16,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
    marginBottom: 6,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 4,
    paddingHorizontal: 12,
    fontSize: 14,
    color: "#333",
  },
  textArea: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: "#333",
    minHeight: 80,
    textAlignVertical: "top",
  },
  inputError: {
    borderColor: "#d32f2f",
  },
  errorText: {
    color: "#d32f2f",
    fontSize: 12,
    marginTop: 4,
  },
  locationInfoContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF3E0",
    padding: 8,
    borderRadius: 4,
    marginTop: 8,
  },
  locationInfoText: {
    color: "#333",
    fontSize: 12,
    marginLeft: 4,
    flex: 1,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  saveButton: {
    backgroundColor: "#e67e22",
    paddingVertical: 6,
    borderRadius: 4,
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});

export default EditAddressScreen;
