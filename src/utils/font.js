import { Platform } from "react-native";
import { resolveFontFamily } from "./fonts.mjs";

// Returns the platform font family for a bundled font nickname.
export const font = (nickname) => resolveFontFamily(nickname, Platform.OS);
