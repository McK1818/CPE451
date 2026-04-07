import { Button, Text, View } from "react-native";
import { styles } from "../App";

const CompCScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>CompC Screen</Text>

      <View style={styles.buttonContainer}>
        <Button
          title="ไปหน้า A"
          onPress={() => navigation.navigate("Screen A")}
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="ไปหน้า B"
          onPress={() => navigation.navigate("Screen B")}
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button title="กลับหน้าหลัก" onPress={() => navigation.popToTop()} />
      </View>
    </View>
  );
};

export default CompCScreen;
