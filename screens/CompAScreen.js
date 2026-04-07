import { Button, Text, View } from "react-native";
import { styles } from "../App";

const CompAScreen = ({ navigation, route }) => {
  const { itemId, itemName } = route.params ?? {};
  return (
    <View style={styles.container}>
      <Text style={styles.title}>CompA Screen</Text>
      <View style={{ marginBottom: 20, alignItems: "center" }}>
        <Text>itemId: {JSON.stringify(itemId)}</Text>
        <Text>itemName: {JSON.stringify(itemName)}</Text>
      </View>
      <View style={styles.buttonContainer}>
        <Button
          title="ไปหน้า B"
          onPress={() => navigation.navigate("Screen B")}
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="ไปหน้า C"
          onPress={() => navigation.navigate("Screen C")}
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button title="กลับหน้าหลัก" onPress={() => navigation.popToTop()} />
      </View>
    </View>
  );
};

export default CompAScreen;
