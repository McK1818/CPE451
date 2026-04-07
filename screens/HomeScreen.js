//===============================================================================
//=========================== Fetch-API 001 =====================================
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const App = () => {
  const [loading, setLoading] = useState(false);
  const [fetchMethod, setFetchMethod] = useState("");
  const [initialLoadDone, setInitialLoadDone] = useState(false);

  // วิธีที่ 1: ใช้ fetch กับ promises แบบ .then()
  const fetchWithPromises = () => {
    setLoading(true);
    setFetchMethod("promises");

    console.log("เริ่มดึงข้อมูลด้วย .then()");
    fetch("https://jsonplaceholder.typicode.com/posts")
      .then((response) => {
        console.log("สถานะการตอบกลับ:", response.status);
        return response.json();
      })
      .then((data) => {
        console.log("ข้อมูลโพสต์ทั้งหมด (วิธี .then()):", data);
        console.log("จำนวนโพสต์:", data.length);
        console.log("โพสต์แรก:", data[0]);
      })
      .catch((error) => {
        console.error("เกิดข้อผิดพลาด:", error);
      })
      .finally(() => {
        setLoading(false);
        setInitialLoadDone(true);
      });
  };

  // วิธีที่ 2: ใช้ fetch กับ async/await
  const fetchWithAsync = async () => {
    setLoading(true);
    setFetchMethod("async");

    try {
      console.log("เริ่มดึงข้อมูลด้วย async/await");
      const response = await fetch(
        "https://jsonplaceholder.typicode.com/posts",
      );
      console.log("สถานะการตอบกลับ (async):", response.status);

      const data = await response.json();
      console.log("ข้อมูลโพสต์ทั้งหมด (วิธี async/await):", data);
      console.log("จำนวนโพสต์ (async):", data.length);
      console.log("โพสต์แรก (async):", data[0]);
    } catch (error) {
      console.error("เกิดข้อผิดพลาด (async):", error);
    } finally {
      setLoading(false);
      setInitialLoadDone(true);
    }
  };

  // ใช้ useEffect เพื่อโหลดข้อมูลครั้งแรกอัตโนมัติเมื่อคอมโพเนนต์ถูกโหลด
  useEffect(() => {
    console.log("โหลดข้อมูลครั้งแรกอัตโนมัติ...");
    fetchWithAsync();
  }, []); // [] หมายถึงรันเพียงครั้งเดียวตอนคอมโพเนนต์ถูกโหลด

  return (
    <View style={styles.container}>
      <Text style={styles.title}>การดึงข้อมูลจาก API</Text>

      {initialLoadDone && (
        <View style={styles.initialLoadMessage}>
          <Text style={styles.initialLoadText}>
            โหลดข้อมูลครั้งแรกอัตโนมัติสำเร็จแล้ว!
          </Text>
        </View>
      )}

      <View style={styles.buttonContainer}>
        <Text style={styles.sectionTitle}>=== โหลดข้อมูลซ้ำ ===</Text>

        <TouchableOpacity
          style={styles.button}
          onPress={fetchWithPromises}
          disabled={loading}
        >
          <Text style={styles.buttonText}>ดึงข้อมูลด้วย Promises </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={fetchWithAsync}
          disabled={loading}
        >
          <Text style={styles.buttonText}>ดึงข้อมูลด้วย Async/Await</Text>
        </TouchableOpacity>
      </View>

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0066cc" />
          <Text style={styles.loadingText}>
            กำลังดึงข้อมูลด้วยวิธี{" "}
            {fetchMethod === "promises" ? "Promises" : "Async/Await"}...
          </Text>
        </View>
      )}

      {!loading && (
        <View style={styles.infoContainer}>
          <Text style={styles.text}>โปรดตรวจสอบคอนโซลล็อก (console.log)</Text>
          <Text style={styles.subText}>ข้อมูลโพสต์ถูกแสดงในคอนโซลล็อกแล้ว</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginVertical: 20,
    textAlign: "center",
  },
  initialLoadMessage: {
    backgroundColor: "#dff0d8",
    padding: 10,
    borderRadius: 5,
    marginBottom: 15,
    width: "100%",
  },
  initialLoadText: {
    color: "#3c763d",
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
  },
  buttonContainer: {
    width: "100%",
    marginBottom: 20,
    alignItems: "center",
  },
  button: {
    backgroundColor: "#0066cc",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginVertical: 10,
    alignItems: "center",
    width: "100%",
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  loadingContainer: {
    marginTop: 20,
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  infoContainer: {
    marginTop: 20,
    alignItems: "center",
  },
  text: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  subText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
});

export default App;
