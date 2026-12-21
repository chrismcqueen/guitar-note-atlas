import React, { useContext, useState } from "react";
import { StyleSheet, Text, View, Animated, Platform, Pressable, ScrollView } from "react-native";
import * as Linking from "expo-linking";

import { OverlayStore, Store } from "../../Store";
import { font } from "../utils/font";
import { theme } from "../utils/theme";
import { storeGlobalState } from "../utils/functions";
import { pressedOpacity } from "../utils/pressable";
import { getOptionsDrawerWidth } from "../utils/screenBounds.mjs";
import { KEY_NAVIGATION_MODES } from "../utils/keyNavigation.mjs";
import { getStoreListing } from "../utils/storeListing.mjs";

const STORE_OPEN_FAILED_MESSAGE = "Couldn't open the store. Try again later.";

// Never throws or rejects (e.g. no store or mail app installed); resolves to whether it opened.
const openExternal = async (url) => {
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
};

const Options = ({ interactionDisabled = false, mounted, transition, viewport }) => {
  const { dimensions, insets, setShowTutorial, globalState, setGlobalState } = useContext(Store);
  const { setShowOptions, showOptions } = useContext(OverlayStore);
  const viewportWidth = viewport?.width || dimensions.width;
  const viewportHeight = viewport?.height || dimensions.height;
  const scrollViewportHeight = viewportHeight;
  const width = getOptionsDrawerWidth(viewportWidth);
  const isTablet = dimensions.width >= 1000 && dimensions.height >= 550;
  const useCompactStars = !isTablet && width < 300;
  const isShortViewport = scrollViewportHeight < 500;
  const bottomScrollPadding = Platform.OS === "android" && !isTablet
    ? Math.max(insets.bottom + 16, 44)
    : isShortViewport
      ? Math.max(insets.bottom + 16, 44)
      : Math.max(insets.bottom, 16);

  const storeListing = getStoreListing(Platform.OS);
  const [storeOpenFailed, setStoreOpenFailed] = useState(false);

  const options = ["View Tutorial", "Show Scale Degrees", "Enable Bass Mode", "Enable Left Hand", "Enable 4ths/5ths Mode", "Hide Anchor Frets", "Flip Upside Down", "Rate Us", "Give Us Feedback"];

  const updateOption = (name) => {
    const nextState = {
      ...globalState,
      options: { ...globalState.options, [name]: !globalState.options[name] },
    };
    setGlobalState(nextState);
    storeGlobalState(nextState);
  };

  const toggleCircleNavigation = () => {
    const circleEnabled = globalState.options.keyNavigation === KEY_NAVIGATION_MODES.CIRCLE;
    const nextState = {
      ...globalState,
      options: {
        ...globalState.options,
        keyNavigation: circleEnabled ? KEY_NAVIGATION_MODES.CHROMATIC : KEY_NAVIGATION_MODES.CIRCLE,
      },
    };
    setGlobalState(nextState);
    storeGlobalState(nextState);
  };

  const isSelected = (option) => {
    switch (option) {
      case "Show Scale Degrees":
        return globalState.options.showScaleDegree;
      case "Enable Bass Mode":
        return globalState.options.bassMode;
      case "Enable Left Hand":
        return globalState.options.leftHand;
      case "Flip Upside Down":
        return globalState.options.upsideDown;
      case "Hide Anchor Frets":
        return globalState.options.hideAnchorFrets;
      case "Enable 4ths/5ths Mode":
        return globalState.options.keyNavigation === KEY_NAVIGATION_MODES.CIRCLE;
      default:
        return false;
    }
  };

  const handlePress = (option) => {
    switch (option) {
      case "View Tutorial":
        setShowOptions(false);
        setShowTutorial(true);
        break;
      case "Show Scale Degrees":
        updateOption("showScaleDegree");
        break;
      case "Enable Bass Mode":
        updateOption("bassMode");
        break;
      case "Enable Left Hand":
        updateOption("leftHand");
        break;
      case "Flip Upside Down":
        updateOption("upsideDown");
        break;
      case "Hide Anchor Frets":
        updateOption("hideAnchorFrets");
        break;
      case "Enable 4ths/5ths Mode":
        toggleCircleNavigation();
        break;
      case "Rate Us":
        if (storeListing.url) {
          openExternal(storeListing.url).then((opened) => setStoreOpenFailed(!opened));
        }
        break;
      case "Give Us Feedback":
        openExternal("mailto:guitarnoteatlas@gmail.com?subject=Feedback!");
    }
  };

  if (!mounted) return null;

  return (
      <View
        accessibilityElementsHidden={interactionDisabled}
        importantForAccessibility={interactionDisabled ? "no-hide-descendants" : "auto"}
        pointerEvents={interactionDisabled ? "none" : "auto"}
        style={styles.modalContainer}
      >
      {showOptions ? (
        <View
          pointerEvents="none"
          style={[
            styles.backdrop,
            {
              height: viewportHeight,
              width: viewportWidth,
            },
          ]}
        />
      ) : null}
        <Pressable
          android_disableSound
          accessibilityLabel="Close options"
          onPress={() => setShowOptions(false)}
          style={[styles.dismissArea, { height: viewportHeight, width: viewportWidth - width }]}
        />
        <View style={[styles.drawerSlot, { width }]}>
          <Animated.View
            style={[
              styles.options,
              {
                height: scrollViewportHeight,
                width: width,
                transform: [{ translateX: transition.interpolate({
                  inputRange: [0, 1],
                  outputRange: [width, 0],
                }) }],
              },
            ]}
          >
            <ScrollView
              bounces={false}
              contentContainerStyle={styles.optionsContent}
              nestedScrollEnabled={Platform.OS === "android"}
              overScrollMode="always"
              showsVerticalScrollIndicator={false}
              style={styles.optionsScroll}
            >
              {options.map((option, i) => {
                const selected = isSelected(option);
                if (option === "Rate Us" && !storeListing.url) {
                  const message = storeListing.unavailableMessage;
                  return (
                    <View
                      accessible
                      accessibilityLabel={`Rate Us, ${message.charAt(0).toLowerCase()}${message.slice(1)}`}
                      key={i}
                      style={[styles.itemRow, isTablet && styles.tabletItemRow]}
                    >
                      <Text style={styles.item}>{option}</Text>
                      <Text style={styles.secondary}>{message}</Text>
                    </View>
                  );
                }
                return (
                <Pressable android_disableSound accessibilityRole="button" key={i} onPress={() => handlePress(option)} style={pressedOpacity}>
                  <View style={[styles.itemRow, isTablet && styles.tabletItemRow]}>
                    <Text style={styles.item}>{option}</Text>
                    {option === "Rate Us" && storeOpenFailed ? (
                      <Text accessibilityLiveRegion="polite" style={styles.secondary}>
                        {STORE_OPEN_FAILED_MESSAGE}
                      </Text>
                    ) : option === "Rate Us" ? (
                      <Text
                        accessibilityLabel="five stars"
                        numberOfLines={1}
                        style={[styles.stars, useCompactStars && styles.compactStars]}
                      >
                        ★★★★★
                      </Text>
                    ) : (
                      <Text
                        accessibilityElementsHidden={!selected}
                        importantForAccessibility={selected ? "auto" : "no-hide-descendants"}
                        style={[styles.checkmark, !selected && styles.checkmarkHidden]}
                      >
                        ✓
                      </Text>
                    )}
                  </View>
                </Pressable>
                );
              })}
              <View pointerEvents="none" style={{ height: bottomScrollPadding }} />
            </ScrollView>
          </Animated.View>
        </View>
      </View>
  );
};

export default Options;

const styles = StyleSheet.create({
  modalContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2000,
  },
  backdrop: {
    backgroundColor: theme.colors.overlay,
    left: 0,
    position: "absolute",
    top: 0,
    zIndex: 0,
  },
  dismissArea: {
    left: 0,
    position: "absolute",
    top: 0,
    zIndex: 1,
  },
  drawerSlot: {
    backgroundColor: theme.colors.blue,
    bottom: 0,
    position: "absolute",
    right: 0,
    top: 0,
    zIndex: 2,
  },
  options: {
    backgroundColor: theme.colors.blue,
  },
  optionsScroll: {
    flex: 1,
  },
  optionsContent: {
    paddingHorizontal: 0,
    paddingTop: 0,
  },
  item: {
    color: theme.colors.white,
    fontFamily: font("proletarsk"),
    flex: 1,
  },
  itemRow: {
    alignItems: "center",
    flexDirection: "row",
    minHeight: 44,
    paddingLeft: 14,
    paddingRight: 12,
    position: "relative",
  },
  tabletItemRow: {
    minHeight: 48,
  },
  secondary: {
    color: theme.colors.white,
    flexShrink: 1,
    fontFamily: font("proletarsk"),
    fontSize: 14,
    marginLeft: 8,
    maxWidth: "50%",
    textAlign: "right",
  },
  checkmark: {
    color: theme.colors.white,
    fontFamily: font("proletarsk"),
    fontSize: 20,
    textAlign: "center",
    width: 24,
  },
  checkmarkHidden: {
    opacity: 0,
  },
  stars: {
    color: theme.colors.white,
    fontSize: 15,
    letterSpacing: 1,
    textAlign: "right",
  },
  compactStars: {
    flexShrink: 0,
    fontSize: 13,
    letterSpacing: 0,
    marginLeft: 8,
  },
});
