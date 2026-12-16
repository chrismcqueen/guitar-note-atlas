import React, { useContext, useRef } from "react";
import { Platform, View, StyleSheet } from "react-native";

import { ViewportContext } from "../ViewportContext";
import { Store } from "../../../Store";
import { FooterButton } from "./FooterButton";
import { ScaleDegreeButton } from "./ScaleDegreeButton";
import { useFooter } from "./useFooter";
import { theme } from "../../utils/theme";
import { PHONE_FOOTER_HEIGHT, TABLET_FOOTER_HEIGHT } from "../../utils/practiceLayout.mjs";
import {
  getFooterGeometry,
  footerDegreeIndexFromGestureX,
  footerGestureDistance,
  isDegreeChoiceSelected,
  toggleDegreeRange,
} from "../../utils/footerSelection.mjs";

export const Footer = () => {
  const { rotated, scale } = useContext(ViewportContext);
  const { dimensions, globalState, footerInsets: insets, setGlobalState } = useContext(Store);
  const { degrees, getMatchingScale, handleClear, handleAll } = useFooter();
  const isTablet = dimensions.width >= 1000 && dimensions.height >= 550;
  const { paddingLeft, paddingRight } = getFooterGeometry(dimensions, insets);
  const degreeRowWidth = useRef(0);
  const dragInitialDegrees = useRef([]);
  const dragStartIndex = useRef(0);
  const dragCurrentIndex = useRef(null);
  const touchStartPoint = useRef({ x: 0, y: 0 });
  const useVerticalGestureAxis = Platform.OS !== "android" && rotated;
  const indexAtGestureEvent = (event) => footerDegreeIndexFromGestureX(
    footerGestureDistance(
      touchStartPoint.current,
      { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY },
      useVerticalGestureAxis,
    ),
    degreeRowWidth.current * scale,
    degrees.length,
    dragStartIndex.current,
  );

  const paintThroughIndex = (index) => {
    if (index === dragCurrentIndex.current) return;
    dragCurrentIndex.current = index;

    setGlobalState((currentState) => {
      const nextDegrees = toggleDegreeRange(
        dragInitialDegrees.current,
        degrees,
        dragStartIndex.current,
        index,
      );
      const matchingScale = getMatchingScale(nextDegrees);
      const scale = matchingScale
        ? { ...matchingScale, degrees: nextDegrees }
        : { title: "", long_title: "", menu_title: "", degrees: nextDegrees };
      return { ...currentState, scale };
    });
  };

  const finishDrag = () => {
    dragCurrentIndex.current = null;
    dragInitialDegrees.current = [];
  };

  return (
    <View
      style={[
        styles.container,
        isTablet && styles.tabletContainer,
        { paddingLeft, paddingRight },
      ]}
    >
      <FooterButton onPress={handleClear}>Clear</FooterButton>
      <View
        onLayout={(event) => {
          degreeRowWidth.current = event.nativeEvent.layout.width;
        }}
        onMoveShouldSetResponderCapture={(event) => Math.abs(footerGestureDistance(
          touchStartPoint.current,
          { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY },
          useVerticalGestureAxis,
        )) > 4}
        onResponderGrant={(event) => {
          dragCurrentIndex.current = null;
          paintThroughIndex(indexAtGestureEvent(event));
        }}
        onResponderMove={(event) => {
          paintThroughIndex(indexAtGestureEvent(event));
        }}
        onResponderRelease={finishDrag}
        onResponderTerminate={finishDrag}
        style={styles.scaleDegreeContainer}
      >
        {degrees.map((d, i) => {
          const selected = globalState.scale.degrees.includes(d.d);
          const altSelected = globalState.scale.degrees.includes(d.e);
          return (
            <ScaleDegreeButton
              key={i}
              d={d.d}
              e={d.e}
              selected={selected}
              altSelected={altSelected}
              nextSelected={i + 1 < degrees.length && isDegreeChoiceSelected(globalState.scale.degrees, degrees[i + 1])}
              onTouchStart={(event) => {
                dragStartIndex.current = i;
                dragInitialDegrees.current = [...globalState.scale.degrees];
                touchStartPoint.current = {
                  x: event.nativeEvent.pageX,
                  y: event.nativeEvent.pageY,
                };
              }}
            />
          );
        })}
      </View>
      <FooterButton onPress={handleAll}>All</FooterButton>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.white,
    borderBottomColor: theme.colors.blue,
    borderBottomWidth: 8,
    flexDirection: "row",
    flexShrink: 0,
    justifyContent: "center",
    alignItems: "center",
    minHeight: PHONE_FOOTER_HEIGHT,
  },
  scaleDegreeContainer: {
    flexDirection: "row",
    justifyContent: "center",
  },
  tabletContainer: {
    minHeight: TABLET_FOOTER_HEIGHT,
  },
});
