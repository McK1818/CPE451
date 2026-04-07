import mqtt from "mqtt";
import { useEffect, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
// 📌 นำเข้า SafeArea จาก react-native-safe-area-context เพื่อจัดการขอบจอและรอยบากได้ดีที่สุด
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

const MQTT_BROKER = "wss://broker.emqx.io:8084/mqtt";
const CHAT_TOPIC = "spu/demo/chat"; // 📌 ต้องใช้ Topic เดียวกันทั้ง 2 เครื่อง

export default function App() {
  const clientRef = useRef(null);
  const [status, setStatus] = useState("disconnected");

  // State สำหรับชื่อผู้ใช้ และ ข้อความ
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState("");
  const [chatHistory, setChatHistory] = useState([]);

  useEffect(() => {
    const client = mqtt.connect(MQTT_BROKER, {
      clientId: `rn_chat_${Math.random().toString(16).slice(2, 8)}`,
      clean: true,
      reconnectPeriod: 4000,
    });

    clientRef.current = client;

    client.on("connect", () => {
      setStatus("connected");
      client.subscribe(CHAT_TOPIC, (err) => {
        if (err) console.log("Subscribe error:", err);
      });
    });

    client.on("message", (topic, payload) => {
      try {
        const parsedData = JSON.parse(payload.toString());

        // 🛠️ แก้ปัญหา Key ซ้ำ: ตรวจสอบว่ามีข้อความ ID นี้ในประวัติแล้วหรือยัง
        setChatHistory((prev) => {
          const isDuplicate = prev.some((msg) => msg.id === parsedData.id);
          if (isDuplicate) return prev; // ถ้ามีแล้ว ไม่ต้องทำอะไร
          return [parsedData, ...prev]; // ถ้ายังไม่มี ให้เพิ่มเข้าไป
        });
      } catch (e) {
        // 🛠️ กรณีไม่ใช่ JSON ให้สุ่ม ID เผื่อไว้เพื่อไม่ให้ซ้ำ
        const fallbackId = Date.now().toString() + Math.random().toString();
        setChatHistory((prev) => [
          { sender: "Unknown", text: payload.toString(), id: fallbackId },
          ...prev,
        ]);
      }
    });

    client.on("reconnect", () => setStatus("reconnecting"));
    client.on("error", () => setStatus("error"));
    client.on("close", () => setStatus("disconnected"));

    return () => client.end();
  }, []);

  const sendMessage = () => {
    if (!clientRef.current || status !== "connected" || !message.trim()) return;

    // ถ้าไม่ได้กรอกชื่อ ให้ใช้คำว่า Anonymous
    const currentName = username.trim() !== "" ? username.trim() : "Anonymous";

    const payloadObject = {
      id: Date.now().toString(),
      sender: currentName,
      text: message.trim(),
    };

    clientRef.current.publish(CHAT_TOPIC, JSON.stringify(payloadObject));
    setMessage("");
  };

  const renderMessageItem = ({ item }) => {
    const currentName = username.trim() !== "" ? username.trim() : "Anonymous";
    const isMe = item.sender === currentName; // เช็คว่าข้อความนี้เราเป็นคนส่งหรือไม่

    return (
      <View
        style={[
          styles.messageWrapper,
          isMe ? styles.messageWrapperRight : styles.messageWrapperLeft,
        ]}
      >
        {!isMe && <Text style={styles.senderName}>{item.sender}</Text>}
        <View
          style={[
            styles.messageBubble,
            isMe ? styles.myBubble : styles.otherBubble,
          ]}
        >
          <Text
            style={[
              styles.messageText,
              isMe ? { color: "#fff" } : { color: "#000" },
            ]}
          >
            {item.text}
          </Text>
        </View>
      </View>
    );
  };

  return (
    // 📌 หุ้มแอปด้วย SafeAreaProvider เสมอเมื่อใช้ react-native-safe-area-context
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          {/* ── Header Area ── */}
          <View style={styles.header}>
            <Text style={styles.title}>MQTT Chat</Text>
            <Text style={styles.statusText}>Status: {status}</Text>

            {/* ช่องกรอกชื่อผู้ใช้ */}
            <TextInput
              style={styles.nameInput}
              value={username}
              onChangeText={setUsername}
              placeholder="ใส่ชื่อของคุณ (เช่น Alexsander I)"
            />
          </View>

          {/* ── Chat History ── */}
          <FlatList
            data={chatHistory}
            // 🛠️ แก้ปัญหา Key ซ้ำ: เอา index มาผูกกับ id รับรองว่าไม่ซ้ำ 100%
            keyExtractor={(item, index) =>
              item.id ? `${item.id}-${index}` : index.toString()
            }
            renderItem={renderMessageItem}
            inverted
            contentContainerStyle={styles.chatContainer}
            showsVerticalScrollIndicator={false}
          />

          {/* ── Input Area ── */}
          <View style={styles.inputArea}>
            <TextInput
              style={styles.textInput}
              value={message}
              onChangeText={setMessage}
              placeholder="พิมพ์ข้อความ..."
              returnKeyType="send"
              onSubmitEditing={sendMessage}
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                {
                  backgroundColor: status === "connected" ? "#007bff" : "#ccc",
                },
              ]}
              onPress={sendMessage}
              disabled={status !== "connected"}
            >
              <Text style={styles.sendButtonText}>Send</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#ffffff" },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: "#ffffff",
    // ลบ paddingTop แบบเก่าทิ้ง เพราะ SafeAreaView จัดการให้แล้ว
  },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 4 },
  statusText: { fontSize: 14, color: "#333", marginBottom: 16 },
  nameInput: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
  },
  chatContainer: { paddingHorizontal: 16, paddingVertical: 10 },
  messageWrapper: { marginBottom: 12, maxWidth: "80%" },
  messageWrapperRight: { alignSelf: "flex-end" },
  messageWrapperLeft: { alignSelf: "flex-start" },
  senderName: { fontSize: 12, color: "#666", marginBottom: 4, marginLeft: 4 },
  messageBubble: { padding: 12, borderRadius: 16 },
  myBubble: { backgroundColor: "#007bff", borderBottomRightRadius: 4 },
  otherBubble: { backgroundColor: "#f1f1f1", borderBottomLeftRadius: 4 },
  messageText: { fontSize: 16 },
  inputArea: {
    flexDirection: "row",
    padding: 16,
    backgroundColor: "#ffffff",
    alignItems: "center",
    borderTopWidth: 1,
    borderColor: "#f0f0f0", // เพิ่มเส้นขอบบางๆ คั่นช่องพิมพ์
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
    marginRight: 12,
  },
  sendButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
  },
  sendButtonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
