// src/logic/cycleCalculator.js
import { HDate } from "@hebcal/core";
import dayjs from "dayjs";

/**
 * חישוב אור זרוע - עונה אחת לפני (לפי ההגדרה ההלכתית הנכונה)
 */
const calculateOrZarua = (vesetDate, onah) => {
  if (onah === "day") {
    // ווסת ביום → אור זרוע = הלילה שלפני
    const nightBefore = dayjs(vesetDate).subtract(1, "day").toDate();
    return {
      type: "Or Zarua",
      date: nightBefore,
      onah: "night",
      isOrZarua: true,
    };
  } else {
    // ווסת בלילה → אור זרוע = היום שלפני
    const dayBefore = dayjs(vesetDate).subtract(1, "day").toDate();
    return {
      type: "Or Zarua",
      date: dayBefore,
      onah: "day",
      isOrZarua: true,
    };
  }
};

/* שאר הפונקציות נשארות אותו דבר */
export const calculateBeinonit = (lastPeriod, onah) => {
  console.log("🚀 Calculating Beinonit...");
  const date = dayjs(lastPeriod).add(29, "day").toDate();
  console.log("✅ Beinonit:", date.toDateString());
  return { type: "Beinonit", date, onah };
};

export const calculateHaflaga = (lastPeriod, previousPeriod, onah) => {
  console.log("🚀 Calculating Haflaga...");
  if (!previousPeriod) throw new Error("Previous period date is required");
  const diff = dayjs(lastPeriod).diff(previousPeriod, "day");
  const date = dayjs(lastPeriod).add(diff, "day").toDate();
  console.log("✅ Haflaga:", date.toDateString());
  return { type: "Haflaga", date, onah };
};

export const calculateChodesh = (lastPeriod, onah) => {
  console.log("🚀 Calculating Veset HaChodesh...");
  const hd = new HDate(lastPeriod);
  const nextHd = new HDate(hd).add(1, "M");
  const date = nextHd.greg();
  console.log("✅ HaChodesh:", date.toDateString());
  return { type: "Veset HaChodesh", date, onah };
};

export const calculateAll = (
  lastPeriod,
  previousPeriod,
  onah,
  options = {},
) => {
  console.log("🔥 Starting full cycle calculation...");

  const beinonit = calculateBeinonit(lastPeriod, onah);
  const haflaga = calculateHaflaga(lastPeriod, previousPeriod, onah);
  const chodesh = calculateChodesh(lastPeriod, onah);

  const results = {
    beinonit,
    haflaga,
    chodesh,
    orZaruaEnabled: !!options.orZarua,
  };

  if (options.orZarua) {
    results.orZarua = {
      beinonit: calculateOrZarua(beinonit.date, beinonit.onah),
      haflaga: calculateOrZarua(haflaga.date, haflaga.onah),
      chodesh: calculateOrZarua(chodesh.date, chodesh.onah),
    };
  }

  console.log("🎉 Calculation finished with Or Zarua:", options.orZarua);
  return results;
};

export default calculateAll;
