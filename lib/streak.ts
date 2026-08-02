import { DAY_IN_MS, startOfDayUTC } from "./date";

type StreakState = {
  streak: number;
  lastActiveAt: Date | null;
};

type StreakResult = StreakState & { changed: boolean };

/**
 * Hitung ulang streak setelah satu jawaban benar. Streak naik tepat satu
 * kali per hari kalender (UTC); kalau ada hari yang terlewat, streak reset
 * ke 1. Beberapa jawaban benar di hari yang sama tidak menambah streak lagi
 * (`changed: false`), supaya action pemanggil tahu kapan perlu menulis ke DB.
 */
export const nextStreak = (
  { streak, lastActiveAt }: StreakState,
  now: Date
): StreakResult => {
  const today = startOfDayUTC(now);

  if (lastActiveAt && startOfDayUTC(lastActiveAt).getTime() === today.getTime()) {
    return { streak, lastActiveAt, changed: false };
  }

  const yesterday = new Date(today.getTime() - DAY_IN_MS);
  const isConsecutive =
    !!lastActiveAt && startOfDayUTC(lastActiveAt).getTime() === yesterday.getTime();

  return {
    streak: isConsecutive ? streak + 1 : 1,
    lastActiveAt: now,
    changed: true,
  };
};
