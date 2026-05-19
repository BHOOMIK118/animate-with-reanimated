import React, { FC, useState, useEffect } from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Dimensions,
  Text
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Search, Filter, X } from "lucide-react-native";
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
  interpolate,
} from "react-native-reanimated";

interface SearchableHeaderProps {
  title: string;
  onBack?: () => void;
  searchQuery: string;
  onSearchChange: (text: string) => void;
  isFilterExpanded?: boolean;
  onFilterToggle?: () => void;
  placeholder?: string;
}

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// Hardcoded theme matching the app's aesthetic
const theme = {
  background: "#FFFFFF",
  text: { primary: "#111827", secondary: "#6B7280", tertiary: "#9CA3AF" },
  button: { tertiary: "#F3F4F6" },
  dividerColor: "#E5E7EB",
  primary: "#000000",
};

export const SearchableHeader: FC<SearchableHeaderProps> = ({
  title,
  onBack,
  searchQuery,
  onSearchChange,
  isFilterExpanded = false,
  onFilterToggle,
  placeholder = "Search by tag or name...",
}) => {
  const insets = useSafeAreaInsets();
  const [isSearchActive, setIsSearchActive] = useState(false);
  const searchAnim = useSharedValue(0);

  useEffect(() => {
    searchAnim.value = withSpring(isSearchActive ? 1 : 0, {
      damping: 18,
      stiffness: 120,
      overshootClamping: true,
    });
  }, [isSearchActive]);

  const titleStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(searchAnim.value, [0, 0.5], [1, 0]),
      transform: [
        {
          translateX: interpolate(searchAnim.value, [0, 1], [0, -30]),
        },
      ],
    };
  });

  const searchContainerStyle = useAnimatedStyle(() => {
    // Width calculation:
    // SCREEN_WIDTH - (16 left padding + 48 close btn + 8 gap + 16 right padding) = 88
    const maxWidth = SCREEN_WIDTH - 88; 
    return {
      width: interpolate(searchAnim.value, [0, 1], [48, maxWidth]),
      opacity: interpolate(searchAnim.value, [0, 0.2, 1], [0, 0, 1]),
      transform: [
        {
          translateX: interpolate(searchAnim.value, [0, 1], [20, 0]),
        },
      ],
    };
  });

  const searchIconStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(searchAnim.value, [0, 1], [1, 0]),
      transform: [{ scale: interpolate(searchAnim.value, [0, 1], [1, 0]) }],
    };
  });

  const handleToggleSearch = () => {
    setIsSearchActive(!isSearchActive);
    if (isSearchActive) {
      onSearchChange("");
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + 12,
          backgroundColor: theme.background,
        },
      ]}
    >
      <View style={styles.content}>
        {/* Back / Close Button */}
        <Animated.View
          style={[
            { overflow: "hidden" },
            useAnimatedStyle(() => {
              return {
                width: onBack ? 48 : interpolate(searchAnim.value, [0, 1], [0, 48]),
                opacity: onBack ? 1 : searchAnim.value,
              };
            }),
          ]}
        >
          <TouchableOpacity
            onPress={isSearchActive ? handleToggleSearch : onBack}
            style={[styles.iconButton, { backgroundColor: theme.button.tertiary }]}
            activeOpacity={0.9}
          >
            <MaterialCommunityIcons
              name={isSearchActive || !onBack ? "close" : "arrow-left"}
              size={24}
              color={theme.text.primary}
            />
          </TouchableOpacity>
        </Animated.View>

        {/* Animated Title */}
        <Animated.View
          style={[
            styles.titleContainer,
            titleStyle,
            useAnimatedStyle(() => ({
              paddingLeft: onBack ? 12 : interpolate(searchAnim.value, [0, 1], [0, 12]),
            })),
          ]}
        >
          {!isSearchActive && (
            <Text
              style={[styles.titleText, { color: theme.text.primary }]}
              numberOfLines={1}
            >
              {title}
            </Text>
          )}
        </Animated.View>

        {/* Animated Search Bar Container */}
        <Animated.View
          style={[
            styles.searchWrapper,
            { backgroundColor: theme.button.tertiary, borderColor: theme.dividerColor },
            searchContainerStyle,
          ]}
        >
          <Search size={18} color={theme.text.tertiary} style={styles.searchIconInside} />
          <TextInput
            style={[
              styles.searchInput,
              { color: theme.text.primary },
            ]}
            placeholder={placeholder}
            placeholderTextColor={theme.text.tertiary}
            value={searchQuery}
            onChangeText={onSearchChange}
            autoFocus={isSearchActive}
          />
          
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => onSearchChange("")} style={styles.clearBtn}>
              <X size={14} color={theme.text.secondary} />
            </TouchableOpacity>
          )}

          {onFilterToggle && (
            <TouchableOpacity
              onPress={onFilterToggle}
              style={[
                styles.filterBtn,
                { borderLeftColor: theme.dividerColor },
              ]}
            >
              <Filter
                size={18}
                color={isFilterExpanded ? theme.primary : theme.text.secondary}
              />
            </TouchableOpacity>
          )}
        </Animated.View>

        {/* Initial Search Toggle Button */}
        {!isSearchActive && (
          <Animated.View style={[searchIconStyle, { position: 'absolute', right: 16 }]}>
            <TouchableOpacity
              onPress={handleToggleSearch}
              style={[styles.iconButton, { backgroundColor: theme.button.tertiary }]}
              activeOpacity={0.9}
            >
              <Search size={22} color={theme.text.primary} />
            </TouchableOpacity>
          </Animated.View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 12,
    zIndex: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    height: 48,
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  titleContainer: {
    flex: 1,
    justifyContent: "center",
  },
  titleText: {
    fontSize: 26,
    fontWeight: "800",
  },
  searchWrapper: {
    position: "absolute",
    right: 16,
    height: 48,
    borderRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    overflow: "hidden",
  },
  searchIconInside: {
    marginLeft: 15,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 10,
    fontSize: 14,
    height: "100%",
  },
  clearBtn: {
    padding: 8,
  },
  filterBtn: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderLeftWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
