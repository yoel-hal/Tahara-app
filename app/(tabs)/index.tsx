// app/(tabs)/index.tsx
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useState } from "react";
import {
  Alert,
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
  ); // ~30 days ago
  const [onah, setOnah] = useState<"day" | "night">("day");
  const [showLastPicker, setShowLastPicker] = useState(false);
  const [showPrevPicker, setShowPrevPicker] = useState(false);
  const [results, setResults] = useState<any>(null);

  const handleCalculate = () => {
    try {
      const data = calculateAll(lastPeriod, previousPeriod, onah, {
        orZarua: false,
      });
      setResults(data);
      console.log("✅ Full calculation done!", data);
    } catch (error: any) {
      Alert.alert("Error", error.message);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Taharat Hamishpacha Calculator</Text>

      {/* Last Period */}
      <View style={styles.card}>
        <Text style={styles.label}>Last Period Date</Text>
        <TouchableOpacity
          style={styles.dateButton}
          onPress={() => setShowLastPicker(true)}
        >
          <Text style={styles.dateText}>{formatDate(lastPeriod)}</Text>
        </TouchableOpacity>
      </View>

      {/* Previous Period */}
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

      {/* Calculate Button */}
      <TouchableOpacity
        style={styles.calculateButton}
        onPress={handleCalculate}
      >
        <Text style={styles.calculateButtonText}>Calculate Vesetot</Text>
      </TouchableOpacity>

      {/* Results */}
      {results && (
        <View style={styles.resultsContainer}>
          <Text style={styles.resultTitle}>📅 Your Vesetot</Text>

          <View style={styles.resultCard}>
            <Text style={styles.resultType}>Beinonit (30 days)</Text>
            <Text style={styles.resultDate}>
              {formatDate(results.beinonit.date)}
            </Text>
            <Text style={styles.resultOnah}>
              {results.beinonit.onah === "day" ? "🌞 Day" : "🌙 Night"}
            </Text>
          </View>

          <View style={styles.resultCard}>
            <Text style={styles.resultType}>Haflaga</Text>
            <Text style={styles.resultDate}>
              {formatDate(results.haflaga.date)}
            </Text>
            <Text style={styles.resultOnah}>
              {results.haflaga.onah === "day" ? "🌞 Day" : "🌙 Night"}
            </Text>
          </View>

          <View style={styles.resultCard}>
            <Text style={styles.resultType}>Veset HaChodesh</Text>
            <Text style={styles.resultDate}>
              {formatDate(results.chodesh.date)}
            </Text>
            <Text style={styles.resultOnah}>
              {results.chodesh.onah === "day" ? "🌞 Day" : "🌙 Night"}
            </Text>
          </View>
        </View>
      )}

      {/* Date Pickers */}
      {showLastPicker && (
        <DateTimePicker
          value={lastPeriod}
          mode="date"
          display="calendar"
          onChange={(event, selectedDate) => {
            setShowLastPicker(false);
            if (selectedDate) setLastPeriod(selectedDate);
          }}
        />
      )}

      {showPrevPicker && (
        <DateTimePicker
          value={previousPeriod}
          mode="date"
          display="calendar"
          onChange={(event, selectedDate) => {
            setShowPrevPicker(false);
            if (selectedDate) setPreviousPeriod(selectedDate);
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
    marginBottom: 30,
    marginTop: 20,
  },
  card: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 15,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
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
    marginTop: 10,
    marginBottom: 30,
  },
  calculateButtonText: {
    color: "white",
    textAlign: "center",
    fontSize: 18,
    fontWeight: "bold",
  },
  resultsContainer: { marginTop: 10 },
  resultTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 15 },
  resultCard: {
    backgroundColor: "white",
    padding: 18,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 5,
    borderLeftColor: "#007AFF",
  },
  resultType: { fontSize: 16, fontWeight: "600", color: "#555" },
  resultDate: { fontSize: 19, fontWeight: "bold", marginVertical: 4 },
  resultOnah: { fontSize: 16, color: "#666" },
});
