import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";

const SETTINGS_KEYS = {
  notifications: "settings_notifications",
  calendar: "settings_calendar",
  orZarua: "settings_or_zarua",
};

export default function Settings() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [calendarEnabled, setCalendarEnabled] = useState(true);
  const [orZaruaEnabled, setOrZaruaEnabled] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const notif = await AsyncStorage.getItem(SETTINGS_KEYS.notifications);
      const cal = await AsyncStorage.getItem(SETTINGS_KEYS.calendar);
      const zarua = await AsyncStorage.getItem(SETTINGS_KEYS.orZarua);

      if (notif !== null) setNotificationsEnabled(notif === "true");
      if (cal !== null) setCalendarEnabled(cal === "true");
      if (zarua !== null) setOrZaruaEnabled(zarua === "true");
    } catch (e) {
      console.error("Failed to load settings");
    }
  };

  const saveSetting = async (key: string, value: boolean) => {
    try {
      await AsyncStorage.setItem(key, value.toString());
    } catch (e) {
      Alert.alert("Error", "Failed to save setting");
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Settings</Text>

      <View style={styles.settingRow}>
        <Text style={styles.settingText}>Enable Notifications</Text>
        <Switch
          value={notificationsEnabled}
          onValueChange={(val) => {
            setNotificationsEnabled(val);
            saveSetting(SETTINGS_KEYS.notifications, val);
          }}
        />
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.settingText}>Add to Calendar Automatically</Text>
        <Switch
          value={calendarEnabled}
          onValueChange={(val) => {
            setCalendarEnabled(val);
            saveSetting(SETTINGS_KEYS.calendar, val);
          }}
        />
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.settingText}>
          Enable Or Zarua (One day earlier)
        </Text>
        <Switch
          value={orZaruaEnabled}
          onValueChange={(val) => {
            setOrZaruaEnabled(val);
            saveSetting(SETTINGS_KEYS.orZarua, val);
          }}
        />
      </View>

      <Text style={styles.note}>
        These settings will be used when you calculate vesetot.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f9f9f9" },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 30,
    textAlign: "center",
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  settingText: { fontSize: 18 },
  note: { marginTop: 40, color: "#666", textAlign: "center" },
});
