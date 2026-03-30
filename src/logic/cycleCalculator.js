// src/logic/cycleCalculator.js
// Production-quality Taharat Hamishpacha cycle calculator
// Uses real Date objects + dayjs + @hebcal/core

import { HDate } from "@hebcal/core";
import dayjs from "dayjs";

/**
 * Calculates Beinonit (average 30-day cycle)
 * +29 days from last period (includes the day itself)
 */
export const calculateBeinonit = (lastPeriod, onah) => {
  console.log("🚀 Calculating Beinonit...");
  const beinonitDate = dayjs(lastPeriod).add(29, "day").toDate();
  console.log("✅ Beinonit result:", beinonitDate.toDateString());
  return {
    type: "Beinonit",
    date: beinonitDate,
    onah: onah,
  };
};

/**
 * Calculates Veset Haflaga (based on interval between last two periods)
 */
export const calculateHaflaga = (lastPeriod, previousPeriod, onah) => {
  console.log("🚀 Calculating Haflaga...");
  if (!previousPeriod) {
    throw new Error("Previous period date is required for Haflaga calculation");
  }
  const diffDays = dayjs(lastPeriod).diff(previousPeriod, "day");
  console.log(`📏 Days between periods: ${diffDays}`);
  const haflagaDate = dayjs(lastPeriod).add(diffDays, "day").toDate();
  console.log("✅ Haflaga result:", haflagaDate.toDateString());
  return {
    type: "Haflaga",
    date: haflagaDate,
    onah: onah,
  };
};

/**
 * Calculates Veset HaChodesh (same Hebrew date next month)
 * Handles edge cases (months with 29 days) automatically via @hebcal/core
 */
export const calculateChodesh = (lastPeriod, onah) => {
  console.log("🚀 Calculating Veset HaChodesh...");

  const lastHd = new HDate(lastPeriod);
  console.log("📅 Last Hebrew date:", lastHd.toString());

  // Clone + advance exactly one Hebrew month (safest way, handles leap years & short months)
  const chodeshHd = new HDate(lastHd).add(1, "M");
  console.log("📅 Next Hebrew date for Chodesh:", chodeshHd.toString());

  const chodeshDate = chodeshHd.greg(); // returns real JS Date object
  console.log("✅ HaChodesh result:", chodeshDate.toDateString());

  return {
    type: "Veset HaChodesh",
    date: chodeshDate,
    onah: onah,
  };
};

/**
 * Main function - calculates ALL three vesetot at once
 * Optional Or Zarua flag (you can enable it later in UI)
 */
export const calculateAll = (
  lastPeriod,
  previousPeriod,
  onah,
  options = {},
) => {
  console.log("🔥 Starting full cycle calculation...");
  console.log(
    "Inputs → Last:",
    lastPeriod?.toDateString(),
    "Prev:",
    previousPeriod?.toDateString(),
    "Onah:",
    onah,
  );

  const beinonit = calculateBeinonit(lastPeriod, onah);
  const haflaga = calculateHaflaga(lastPeriod, previousPeriod, onah);
  const chodesh = calculateChodesh(lastPeriod, onah);

  const results = {
    beinonit,
    haflaga,
    chodesh,
    orZaruaEnabled: !!options.orZarua, // true = user wants "one earlier onah" later
  };

  console.log("🎉 All calculations finished!");
  console.log("Results:", results);
  return results;
};

// Default export for convenience (you can use either way)
export default calculateAll;
