import mqtt from "mqtt";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

// 📌 ตั้งค่า MQTT (ต้องใช้ Topic เดียวกับใน Wokwi)
const MQTT_BROKER = "wss://broker.emqx.io:8084/mqtt";
const SENSOR_TOPIC = "spu/demo/sensor";
const LED_TOPIC = "spu/demo/led";

export default function App() {
  const clientRef = useRef(null);
  const [status, setStatus] = useState("disconnected");

  // State สำหรับเก็บค่าเซ็นเซอร์และสถานะ LED
  const [temperature, setTemperature] = useState("--");
  const [humidity, setHumidity] = useState("--");
  const [isLedOn, setIsLedOn] = useState(false);

  useEffect(() => {
    const client = mqtt.connect(MQTT_BROKER, {
      clientId: `rn_dashboard_${Math.random().toString(16).slice(2, 8)}`,
      clean: true,
      reconnectPeriod: 4000,
    });

    clientRef.current = client;

    client.on("connect", () => {
      setStatus("connected");
      // Subscribe รับค่าจากเซ็นเซอร์
      client.subscribe(SENSOR_TOPIC, (err) => {
        if (err) console.log("Subscribe error:", err);
      });
    });

    client.on("message", (topic, payload) => {
      if (topic === SENSOR_TOPIC) {
        try {
          const data = JSON.parse(payload.toString());
          setTemperature(data.temp !== undefined ? data.temp.toFixed(1) : "--");
          setHumidity(
            data.humidity !== undefined ? data.humidity.toFixed(1) : "--",
          );
        } catch (e) {
          console.log("Error parsing JSON", e);
        }
      }
    });

    client.on("reconnect", () => setStatus("reconnecting"));
    client.on("error", () => setStatus("error"));
    client.on("close", () => setStatus("disconnected"));

    return () => client.end();
  }, []);

  // ฟังก์ชันสลับสถานะ LED และส่งคำสั่งผ่าน MQTT
  const toggleLed = () => {
    if (!clientRef.current || status !== "connected") return;

    const newState = !isLedOn;
    setIsLedOn(newState);

    // ส่งข้อความ "ON" หรือ "OFF" ไปที่บอร์ด
    clientRef.current.publish(LED_TOPIC, newState ? "ON" : "OFF");
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        {/* ── Header ── */}
        <View style={styles.header}>
          <Text style={styles.title}>IoT Smart Dashboard</Text>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.dot,
                {
                  backgroundColor:
                    status === "connected" ? "#4caf50" : "#f44336",
                },
              ]}
            />
            <Text style={styles.statusText}>{status}</Text>
          </View>
        </View>

        {/* ── Sensor Data ── */}
        <View style={styles.sensorContainer}>
          <View style={[styles.card, styles.tempCard]}>
            <Text style={styles.cardTitle}>Temperature</Text>
            <Text style={styles.cardValue}>{temperature} °C</Text>
          </View>
          <View style={[styles.card, styles.humCard]}>
            <Text style={styles.cardTitle}>Humidity</Text>
            <Text style={styles.cardValue}>{humidity} %</Text>
          </View>
        </View>

        {/* ── Device Control ── */}
        <View style={styles.controlContainer}>
          <Text style={styles.sectionTitle}>Device Control</Text>
          <View style={styles.ledCard}>
            <View>
              <Text style={styles.ledTitle}>LED Status</Text>
              <Text
                style={{
                  color: isLedOn ? "#4caf50" : "#888",
                  fontWeight: "bold",
                }}
              >
                {isLedOn ? "Currently ON" : "Currently OFF"}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.toggleBtn, isLedOn ? styles.btnOn : styles.btnOff]}
              onPress={toggleLed}
              disabled={status !== "connected"}
            >
              <Text style={styles.btnText}>
                {isLedOn ? "TURN OFF" : "TURN ON"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f0f2f5" },
  header: {
    padding: 24,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderColor: "#e0e0e0",
  },
  title: { fontSize: 24, fontWeight: "bold", color: "#1a1a1a" },
  statusRow: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
  statusText: { fontSize: 14, color: "#666", textTransform: "capitalize" },
  sensorContainer: {
    flexDirection: "row",
    padding: 16,
    gap: 16,
    justifyContent: "space-between",
  },
  card: {
    flex: 1,
    padding: 20,
    borderRadius: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tempCard: { backgroundColor: "#fff0ed" },
  humCard: { backgroundColor: "#e8f4fd" },
  cardTitle: {
    fontSize: 14,
    color: "#555",
    marginBottom: 8,
    fontWeight: "600",
  },
  cardValue: { fontSize: 32, fontWeight: "bold", color: "#1a1a1a" },
  controlContainer: { padding: 16 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  ledCard: {
    flexDirection: "row",
    backgroundColor: "#ffffff",
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "space-between",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  ledTitle: { fontSize: 16, fontWeight: "600", color: "#333", marginBottom: 4 },
  toggleBtn: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  btnOn: { backgroundColor: "#f44336" }, // ถ้าเปิดอยู่ ปุ่มจะเป็นสีแดงให้ปิด
  btnOff: { backgroundColor: "#4caf50" }, // ถ้าปิดอยู่ ปุ่มจะเป็นสีเขียวให้เปิด
  btnText: { color: "#ffffff", fontWeight: "bold", fontSize: 14 },
});
