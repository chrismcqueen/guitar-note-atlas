import { useFonts } from "expo-font";

// The expo-font config plugin does nothing on web, so load the fonts at
// runtime. A load error falls back to system fonts instead of blocking startup.
export const useAppFonts = () => {
  const [loaded, error] = useFonts({
    blackout: require("./fonts/Blackout-Midnight.ttf"),
    basicManual: require("./fonts/SVBasicManual-Bold.ttf"),
    jrHand: require("./fonts/jr-hand.ttf"),
    opus: require("./fonts/OpusTextStd.otf"),
    opusChords: require("./fonts/OpusChordsSansStd.otf"),
    proletarsk: require("./fonts/Proletarsk.ttf"),
  });
  return loaded || !!error;
};
