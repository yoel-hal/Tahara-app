// app/(tabs)/index.tsx
import { HDate } from "@hebcal/core";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useState } from "react";
import {
  Alert,
  SafeAreaView,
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
    date.toLocaleDateString("he-IL", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });

  const getHebrewDate = (date: Date) => {
    try {
      return new HDate(date).toString("he");
    } catch {
      return "";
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
      Alert.alert("✅ הצלחה", "הווסתות חושבו בהצלחה");
    } catch (error: any) {
      Alert.alert("שגיאה", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.title}>מחשבון טהרת המשפחה</Text>

        {/* Last Period */}
        <View style={styles.card}>
          <Text style={styles.label}>תאריך מחזור אחרון</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowLastPicker(!showLastPicker)}
          >
            <Text style={styles.dateText}>{formatDate(lastPeriod)}</Text>
          </TouchableOpacity>
          {showLastPicker && (
            <DateTimePicker
              value={lastPeriod}
              mode="date"
              display="inline"
              textColor="#1a1a1a"
              accentColor="#2563eb"
              themeVariant="light"
              onChange={(event, selectedDate) => {
                if (selectedDate) setLastPeriod(selectedDate);
              }}
            />
          )}
        </View>

        {/* Previous Period */}
        <View style={styles.card}>
          <Text style={styles.label}>תאריך מחזור קודם</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowPrevPicker(!showPrevPicker)}
          >
            <Text style={styles.dateText}>{formatDate(previousPeriod)}</Text>
          </TouchableOpacity>
          {showPrevPicker && (
            <DateTimePicker
              value={previousPeriod}
              mode="date"
              display="inline"
              textColor="#1a1a1a"
              accentColor="#2563eb"
              themeVariant="light"
              onChange={(event, selectedDate) => {
                if (selectedDate) setPreviousPeriod(selectedDate);
              }}
            />
          )}
        </View>

        {/* Onah */}
        <View style={styles.card}>
          <Text style={styles.label}>עונת הראייה</Text>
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
                🌞 יום
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.onahButton,
                onah === "night" && styles.onahSelected,
              ]}
              onPress={() => setOnah("night")}
            >
              <Text
                style={[
                  styles.onahText,
                  onah === "night" && styles.onahTextSelected,
                ]}
              >
                🌙 לילה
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

        {/* Results */}
        {results && (
          <View style={styles.resultsContainer}>
            <Text style={styles.resultTitle}>הווסתות שחושבו</Text>
            {["beinonit", "haflaga", "chodesh"].map((key) => {
              const base = results[key];
              const orZaruaVeset = results.orZarua?.[key];
              const isOrZaruaEnabled = !!results.orZarua;

              return (
                <View key={key} style={styles.vesetGroup}>
                  <Text style={styles.vesetName}>
                    {key === "beinonit"
                      ? "וסת הבינונית"
                      : key === "haflaga"
                        ? "וסת ההפלגה"
                        : "וסת החודש"}
                  </Text>

                  <View style={styles.resultCard}>
                    <Text style={styles.resultType}>חיוב בסיסי</Text>
                    <Text style={styles.resultDate}>
                      {formatDate(base.date)}
                    </Text>
                    <Text style={styles.hebrewDate}>
                      {getHebrewDate(base.date)}
                    </Text>
                    <Text style={styles.resultOnah}>
                      {base.onah === "day" ? "🌞 יום" : "🌙 לילה"}
                    </Text>
                  </View>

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
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f8f9fa" },
  container: { flex: 1 },
  scrollContent: { padding: 20 },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 30,
    color: "#1a1a1a",
  },

  card: {
    backgroundColor: "white",

    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 6,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
    color: "#2c3e50",
  },
  dateButton: {
    backgroundColor: "#f1f5f9",

    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1c77e5",
    //    borderColor: "#cbd5e1",
  },
  dateText: {
    fontSize: 17.5,
    color: "#1e2937",
    fontWeight: "500",
  },

  onahContainer: { flexDirection: "row", gap: 12 },
  onahButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#f1f5f9",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#cbcee1",
  },
  onahSelected: {
    backgroundColor: "#dbeafe",
    borderColor: "#2563eb",
  },
  onahText: { fontSize: 17, fontWeight: "600", color: "#1e2937" },
  onahTextSelected: { color: "#2563eb" },

  calculateButton: {
    backgroundColor: "#2563eb",
    padding: 18,
    borderRadius: 14,
    marginVertical: 25,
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
    color: "#1a1a1a",
  },
  vesetGroup: { marginBottom: 25 },
  vesetName: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
    color: "#1a1a1a",
  },

  resultCard: {
    backgroundColor: "white",
    padding: 18,
    borderRadius: 14,
    marginBottom: 12,
    borderLeftWidth: 5,
    borderLeftColor: "#2563eb",
  },
  orZaruaCard: {
    borderLeftColor: "#f59e0b",
    backgroundColor: "#fffbeb",
  },
  resultType: {
    fontSize: 15,
    fontWeight: "600",
    color: "#64748b",
    marginBottom: 6,
  },
  resultDate: { fontSize: 18, fontWeight: "bold", color: "#1e2937" },
  hebrewDate: { fontSize: 16, color: "#2563eb", marginVertical: 6 },
  resultOnah: { fontSize: 17, marginTop: 4, color: "#334155" },
});
