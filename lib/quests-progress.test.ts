import { describe, expect, it } from "vitest";

import { startOfWeekUTC } from "./date";
import { currentWeeklyPoints } from "./quests-progress";

describe("currentWeeklyPoints", () => {
  it("belum pernah direset -> reset ke 0 dan catat awal minggu ini", () => {
    const now = new Date("2026-08-05T12:00:00Z");
    const result = currentWeeklyPoints({ weeklyPoints: 40, weeklyPointsResetAt: null }, now);
    expect(result.weeklyPoints).toBe(0);
    expect(result.changed).toBe(true);
    expect(result.weeklyPointsResetAt?.getTime()).toBe(startOfWeekUTC(now).getTime());
  });

  it("resetAt masih di minggu berjalan -> weeklyPoints dipertahankan", () => {
    const weekStart = new Date("2026-08-03T00:00:00Z");
    const now = new Date("2026-08-05T12:00:00Z");
    const result = currentWeeklyPoints(
      { weeklyPoints: 40, weeklyPointsResetAt: weekStart },
      now
    );
    expect(result).toEqual({ weeklyPoints: 40, weeklyPointsResetAt: weekStart, changed: false });
  });

  it("resetAt dari minggu lalu -> direset ke 0", () => {
    const lastWeekStart = new Date("2026-07-27T00:00:00Z");
    const now = new Date("2026-08-05T12:00:00Z");
    const result = currentWeeklyPoints(
      { weeklyPoints: 999, weeklyPointsResetAt: lastWeekStart },
      now
    );
    expect(result.weeklyPoints).toBe(0);
    expect(result.changed).toBe(true);
    expect(result.weeklyPointsResetAt?.getTime()).toBe(startOfWeekUTC(now).getTime());
  });

  it("resetAt tepat sama dengan awal minggu berjalan -> tidak direset (batas inklusif)", () => {
    const now = new Date("2026-08-03T00:00:00Z");
    const weekStart = startOfWeekUTC(now);
    const result = currentWeeklyPoints(
      { weeklyPoints: 15, weeklyPointsResetAt: weekStart },
      now
    );
    expect(result.changed).toBe(false);
  });
});
