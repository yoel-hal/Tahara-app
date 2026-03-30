// app/(tabs)/index.tsx
import { HDate } from "@hebcal/core";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Calendar from "expo-calendar";
import * as Notifications from "expo-notifications";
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

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getHebrewDate = (date: Date) => {
    try {
      const hd = new HDate(date);
      return hd.toString("he");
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

      Alert.alert("✅ Success!", "Vesetot calculated successfully.");
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  const addReminders = async (results: any, orZaruaEnabled: boolean) => {
    const notifEnabled =
      (await AsyncStorage.getItem("settings_notifications")) !== "false";
    const calendarEnabled =
      (await AsyncStorage.getItem("settings_calendar")) !== "false";

    const vesets = [
      {
        name: "Beinonit",
        data:
          orZaruaEnabled && results.orZarua
            ? results.orZarua.beinonit
            : results.beinonit,
      },
      {
        name: "Haflaga",
        data:
          orZaruaEnabled && results.orZarua
            ? results.orZarua.haflaga
            : results.haflaga,
      },
      {
        name: "HaChodesh",
        data:
          orZaruaEnabled && results.orZarua
            ? results.orZarua.chodesh
            : results.chodesh,
      },
    ];

    for (const veset of vesets) {
      const eventDate = new Date(veset.data.date);

      // === Calendar ===
      if (calendarEnabled && Platform.OS !== "web") {
        try {
          const { status } = await Calendar.requestCalendarPermissionsAsync();
          if (status === "granted") {
            const calendars = await Calendar.getCalendarsAsync(
              Calendar.EntityTypes.EVENT,
            );
            const target =
              calendars.find((c) => c.allowsModifications) || calendars[0];

            await Calendar.createEventAsync(target.id, {
              title: `${veset.name} - Taharat Hamishpacha`,
              startDate: eventDate,
              endDate: new Date(eventDate.getTime() + 2 * 60 * 60 * 1000),
              allDay: true,
              notes: `Onah: ${veset.data.onah}\nHebrew: ${getHebrewDate(eventDate)}`,
            });
          }
        } catch (e) {
          console.log("Calendar skipped:", e);
        }
      }

      // === Notification (Fixed) ===
      if (notifEnabled) {
        const triggerDate = new Date(eventDate);
        triggerDate.setDate(triggerDate.getDate() - 1); // 1 day before

        await Notifications.scheduleNotificationAsync({
          content: {
            title: `🔔 ${veset.name} Tomorrow`,
            body: `Tomorrow (${formatDate(eventDate)}) is a veset - ${veset.data.onah} onah\nHebrew: ${getHebrewDate(eventDate)}`,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: triggerDate,
          },
        });
      }
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Taharat Hamishpacha Calculator</Text>

      {/* Date Inputs + Onah (same as before) */}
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
        style={[styles.calculateButton, loading && { opacity: 0.7 }]}
        onPress={handleCalculate}
        disabled={loading}
      >
        <Text style={styles.calculateButtonText}>
          {loading ? "Calculating..." : "Calculate Vesetot"}
        </Text>
      </TouchableOpacity>

      {/* Results with Hebrew Date */}
      {results && (
        <View style={styles.resultsContainer}>
          <Text style={styles.resultTitle}>📅 Your Vesetot</Text>

          {["beinonit", "haflaga", "chodesh"].map((key) => {
            const res = results.orZarua?.[key] || results[key];
            const isOrZarua = !!results.orZarua;
            return (
              <View key={key} style={styles.resultCard}>
                <Text style={styles.resultType}>
                  {key === "beinonit"
                    ? "Beinonit (30 days)"
                    : key === "haflaga"
                      ? "Haflaga"
                      : "Veset HaChodesh"}
                  {isOrZarua && " (Or Zarua)"}
                </Text>
                <Text style={styles.resultDate}>{formatDate(res.date)}</Text>
                <Text style={styles.hebrewDate}>
                  Hebrew: {getHebrewDate(res.date)}
                </Text>
                <Text style={styles.resultOnah}>
                  {res.onah === "day" ? "🌞 Day" : "🌙 Night"}
                </Text>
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
    shadowOpacity: 0.1,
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
    marginVertical: 20,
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
  hebrewDate: { fontSize: 16, color: "#007AFF", marginVertical: 2 },
  resultOnah: { fontSize: 16, color: "#666" },
});
