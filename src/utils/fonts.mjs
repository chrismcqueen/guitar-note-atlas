// The expo-font config plugin embeds these fonts at build time. Android and
// web register each font under its nickname, but iOS only finds an embedded
// font by its built-in PostScript name, so styles resolve names per platform.
export const IOS_FONT_NAMES = {
  blackout: "Blackout-Midnight",
  basicManual: "SVBasicManual-Bold",
  jrHand: "Jrhand",
  opus: "OpusTextStd",
  opusChords: "OpusChordsSansStd",
  proletarsk: "Proletarsk",
};

export function resolveFontFamily(nickname, os) {
  if (!Object.prototype.hasOwnProperty.call(IOS_FONT_NAMES, nickname)) throw new Error(`Unknown font nickname: ${nickname}`);
  return os === "ios" ? IOS_FONT_NAMES[nickname] : nickname;
}
