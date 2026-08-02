export const DAY_IN_MS = 86_400_000;

/** Tengah malam UTC pada tanggal yang sama dengan `date`. */
export const startOfDayUTC = (date: Date) => {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  );
};

/** Senin tengah malam UTC pada minggu yang sama dengan `date` (ISO week). */
export const startOfWeekUTC = (date: Date) => {
  const start = startOfDayUTC(date);
  const day = start.getUTCDay(); // 0 = Minggu, 1 = Senin, ..., 6 = Sabtu
  const diffToMonday = (day + 6) % 7;
  start.setUTCDate(start.getUTCDate() - diffToMonday);
  return start;
};
