// src/logic/cycleCalculator.js
import { HDate } from "@hebcal/core";
import dayjs from "dayjs";

export const calculateBeinonit = (lastPeriod, onah) => ({
  type: "Beinonit",
  date: dayjs(lastPeriod).add(29, "day").toDate(),
  onah,
});

export const calculateHaflaga = (lastPeriod, previousPeriod, onah) => {
  if (!previousPeriod) throw new Error("Previous period date is required");
  const diffDays = dayjs(lastPeriod).diff(previousPeriod, "day");
  return {
    type: "Haflaga",
    date: dayjs(lastPeriod).add(diffDays, "day").toDate(),
    onah,
  };
};

export const calculateChodesh = (lastPeriod, onah) => ({
  type: "Veset HaChodesh",
  date: new HDate(lastPeriod).add(1, "M").greg(),
  onah,
});

// חישוב אור זרוע - עונה אחת לפני
const calculateOrZaruaForVeset = (veset) => {
  const { date, onah } = veset;
  if (onah === "day") {
    return {
      ...veset,
      type: "Or Zarua",
      date: dayjs(date).subtract(1, "day").toDate(),
      onah: "night",
      isOrZarua: true,
    };
  } else {
    return {
      ...veset,
      type: "Or Zarua",
      date: dayjs(date).subtract(1, "day").toDate(),
      onah: "day",
      isOrZarua: true,
    };
  }
};

export const calculateAll = (
  lastPeriod,
  previousPeriod,
  onah,
  options = {},
) => {
  const beinonit = calculateBeinonit(lastPeriod, onah);
  const haflaga = calculateHaflaga(lastPeriod, previousPeriod, onah);
  const chodesh = calculateChodesh(lastPeriod, onah);

  const results = { beinonit, haflaga, chodesh };

  if (options.orZarua) {
    results.orZarua = {
      beinonit: calculateOrZaruaForVeset(beinonit),
      haflaga: calculateOrZaruaForVeset(haflaga),
      chodesh: calculateOrZaruaForVeset(chodesh),
    };
  }

  return results;
};

export default calculateAll;
