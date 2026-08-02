import { startOfWeekUTC } from "./date";

type WeeklyPointsState = {
  weeklyPoints: number;
  weeklyPointsResetAt: Date | null;
};

type WeeklyPointsResult = WeeklyPointsState & { changed: boolean };

/**
 * Reset XP mingguan begitu memasuki minggu baru (Senin, tengah malam UTC).
 * Dipanggil setiap kali progres user dibaca, supaya reset terjadi walau
 * user tidak menjawab apa pun tepat saat pergantian minggu.
 */
export const currentWeeklyPoints = (
  { weeklyPoints, weeklyPointsResetAt }: WeeklyPointsState,
  now: Date
): WeeklyPointsResult => {
  const weekStart = startOfWeekUTC(now);

  if (weeklyPointsResetAt && weeklyPointsResetAt.getTime() >= weekStart.getTime()) {
    return { weeklyPoints, weeklyPointsResetAt, changed: false };
  }

  return { weeklyPoints: 0, weeklyPointsResetAt: weekStart, changed: true };
};
