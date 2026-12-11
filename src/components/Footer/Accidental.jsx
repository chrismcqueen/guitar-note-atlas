import { Text, StyleSheet } from "react-native";
import { font } from "../../utils/font";

export const Accidental = ({ children }) => {
  return <Text style={styles.accidental}>{children}</Text>;
};

const styles = StyleSheet.create({
  accidental: {
    fontFamily: font("opus"),
  },
});
