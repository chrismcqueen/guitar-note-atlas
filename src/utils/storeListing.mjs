export const APP_STORE_URL = "https://apps.apple.com/us/app/guitar-note-atlas/id971847390";

// There is no Google Play listing yet. Do not add one until it exists.
export function getStoreListing(platform) {
  if (platform === "ios" || platform === "web") {
    return { url: APP_STORE_URL };
  }
  if (platform === "android") {
    return { url: null, unavailableMessage: "Not available on Android yet" };
  }
  return { url: null, unavailableMessage: "Not available on this platform yet" };
}
