// app/(tabs)/index.tsx
import { HDate } from "@hebcal/core";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { calculateAll } from "../../src/logic/cycleCalculator";

export default function Index() {
  const [lastPeriod, setLastPeriod] = useState(new Date());
  const [previousPeriod, setPreviousPeriod] = useState(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
  );
  const [onah, setOnah] = useState<"day" | "night">("day");
  const [showLastPicker, setShowLastPicker] = useState(false);
  const [showPrevPicker, setShowPrevPicker] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const formatDate = (date: Date) =>
    date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const getHebrewDate = (date: Date) => {
    try {
      return new HDate(date).toString("he");
    } catch {
      return "—";
    }
  };

  const handleCalculate = async () => {
    setLoading(true);
    try {
      const orZaruaEnabled =
        (await AsyncStorage.getItem("settings_or_zarua")) === "true";
      const data = calculateAll(lastPeriod, previousPeriod, onah, {
        orZarua: orZaruaEnabled,
      });
      setResults(data);
      await addReminders(data, orZaruaEnabled);
      Alert.alert("✅ הצלחה", "הווסתות חושבו בהצלחה");
    } catch (error: any) {
      Alert.alert("שגיאה", error.message);
    } finally {
      setLoading(false);
    }
  };

  const addReminders = async (results: any, orZaruaEnabled: boolean) => {
    // ... (הפונקציה נשארת כמו שהייתה - אם צריך אני יכול לשלוח שוב)
    // כרגע משאירים אותה פשוטה
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Taharat Hamishpacha Calculator</Text>

      {/* Date Inputs */}
      <View style={styles.card}>
        <Text style={styles.label}>Last Period Date</Text>
        <TouchableOpacity
          style={styles.dateButton}
          onPress={() => setShowLastPicker(true)}
        >
          <Text style={styles.dateText}>{formatDate(lastPeriod)}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Previous Period Date</Text>
        <TouchableOpacity
          style={styles.dateButton}
          onPress={() => setShowPrevPicker(true)}
        >
          <Text style={styles.dateText}>{formatDate(previousPeriod)}</Text>
        </TouchableOpacity>
      </View>

      {/* Onah Selector */}
      <View style={styles.card}>
        <Text style={styles.label}>Onah</Text>
        <View style={styles.onahContainer}>
          <TouchableOpacity
            style={[styles.onahButton, onah === "day" && styles.onahSelected]}
            onPress={() => setOnah("day")}
          >
            <Text
              style={[
                styles.onahText,
                onah === "day" && styles.onahTextSelected,
              ]}
            >
              🌞 Day
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.onahButton, onah === "night" && styles.onahSelected]}
            onPress={() => setOnah("night")}
          >
            <Text
              style={[
                styles.onahText,
                onah === "night" && styles.onahTextSelected,
              ]}
            >
              🌙 Night
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        style={styles.calculateButton}
        onPress={handleCalculate}
        disabled={loading}
      >
        <Text style={styles.calculateButtonText}>
          {loading ? "מחשב..." : "חשב ווסתות"}
        </Text>
      </TouchableOpacity>

      {/* ==================== RESULTS ==================== */}
      {results && (
        <View style={styles.resultsContainer}>
          <Text style={styles.resultTitle}>📅 הווסתות שחושבו</Text>

          {["beinonit", "haflaga", "chodesh"].map((key) => {
            const base = results[key];
            const orZaruaVeset = results.orZarua?.[key];
            const isOrZaruaEnabled = !!results.orZarua;

            return (
              <View key={key} style={styles.vesetGroup}>
                <Text style={styles.vesetName}>
                  {key === "beinonit"
                    ? "בינונית (30 יום)"
                    : key === "haflaga"
                      ? "הפלגה"
                      : "וסת החודש"}
                </Text>

                {/* חיוב בסיסי */}
                <View style={styles.resultCard}>
                  <Text style={styles.resultType}>חיוב בסיסי</Text>
                  <Text style={styles.resultDate}>{formatDate(base.date)}</Text>
                  <Text style={styles.hebrewDate}>
                    {getHebrewDate(base.date)}
                  </Text>
                  <Text style={styles.resultOnah}>
                    {base.onah === "day" ? "🌞 יום" : "🌙 לילה"}
                  </Text>
                </View>

                {/* אור זרוע */}
                {isOrZaruaEnabled && orZaruaVeset && (
                  <View style={[styles.resultCard, styles.orZaruaCard]}>
                    <Text style={styles.resultType}>חומרת אור זרוע</Text>
                    <Text style={styles.resultDate}>
                      {formatDate(orZaruaVeset.date)}
                    </Text>
                    <Text style={styles.hebrewDate}>
                      {getHebrewDate(orZaruaVeset.date)}
                    </Text>
                    <Text style={styles.resultOnah}>
                      {orZaruaVeset.onah === "day" ? "🌞 יום" : "🌙 לילה"}
                    </Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      )}

      {/* Date Pickers */}
      {Platform.OS !== "web" && (showLastPicker || showPrevPicker) && (
        <DateTimePicker
          value={showLastPicker ? lastPeriod : previousPeriod}
          mode="date"
          display={Platform.OS === "ios" ? "inline" : "calendar"}
          onChange={(event, selectedDate) => {
            if (selectedDate) {
              if (showLastPicker) setLastPeriod(selectedDate);
              else setPreviousPeriod(selectedDate);
            }
            if (Platform.OS !== "ios") {
              setShowLastPicker(false);
              setShowPrevPicker(false);
            }
          }}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9f9f9", padding: 20 },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 20,
  },
  card: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  label: { fontSize: 16, fontWeight: "600", marginBottom: 8, color: "#444" },
  dateButton: { backgroundColor: "#f0f0f0", padding: 14, borderRadius: 10 },
  dateText: { fontSize: 17 },
  onahContainer: { flexDirection: "row", gap: 12 },
  onahButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
  },
  onahSelected: {
    backgroundColor: "#d1e7ff",
    borderWidth: 2,
    borderColor: "#007AFF",
  },
  onahText: { fontSize: 17, fontWeight: "600" },
  onahTextSelected: { color: "#007AFF" },
  calculateButton: {
    backgroundColor: "#007AFF",
    padding: 18,
    borderRadius: 12,
    marginVertical: 20,
  },
  calculateButtonText: {
    color: "white",
    textAlign: "center",
    fontSize: 18,
    fontWeight: "bold",
  },

  resultsContainer: { marginTop: 10 },
  resultTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  vesetGroup: { marginBottom: 25 },
  vesetName: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
    color: "#333",
  },

  resultCard: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    borderLeftWidth: 5,
    borderLeftColor: "#007AFF",
  },
  orZaruaCard: {
    borderLeftColor: "#FF9500", // כתום להבדלה
    backgroundColor: "#fff9f0",
  },
  resultType: {
    fontSize: 15,
    fontWeight: "600",
    color: "#555",
    marginBottom: 4,
  },
  resultDate: { fontSize: 18, fontWeight: "bold" },
  hebrewDate: { fontSize: 16, color: "#007AFF", marginVertical: 4 },
  resultOnah: { fontSize: 17, marginTop: 6 },
});
