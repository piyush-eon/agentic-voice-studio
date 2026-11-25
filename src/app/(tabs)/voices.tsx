import { Text, View, StyleSheet } from "react-native";

export default function Voices() {
  return (
    <View style={styles.container}>
      <Text>Voices</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
