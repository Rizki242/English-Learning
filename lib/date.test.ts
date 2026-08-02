import { describe, expect, it } from "vitest";

import { DAY_IN_MS, startOfDayUTC, startOfWeekUTC } from "./date";

describe("startOfDayUTC", () => {
  it("truncates ke tengah malam UTC pada hari yang sama", () => {
    const result = startOfDayUTC(new Date("2026-08-01T23:59:59.999Z"));
    expect(result.toISOString()).toBe("2026-08-01T00:00:00.000Z");
  });
});

describe("startOfWeekUTC", () => {
  it("mengembalikan Senin yang sama kalau input sudah hari Senin", () => {
    const result = startOfWeekUTC(new Date("2026-08-03T10:00:00.000Z"));
    expect(result.toISOString()).toBe("2026-08-03T00:00:00.000Z");
  });

  it("mundur ke Senin sebelumnya untuk hari Sabtu", () => {
    const result = startOfWeekUTC(new Date("2026-08-08T10:00:00.000Z"));
    expect(result.toISOString()).toBe("2026-08-03T00:00:00.000Z");
  });

  it("mundur ke Senin sebelumnya untuk hari Minggu (ISO week, bukan minggu ala US)", () => {
    const result = startOfWeekUTC(new Date("2026-08-09T10:00:00.000Z"));
    expect(result.toISOString()).toBe("2026-08-03T00:00:00.000Z");
  });

  it("selisih tepat 7 hari dari startOfDayUTC-nya", () => {
    const now = new Date("2026-08-05T12:34:56.000Z");
    const weekStart = startOfWeekUTC(now);
    const nextWeekStart = startOfWeekUTC(new Date(weekStart.getTime() + 7 * DAY_IN_MS));
    expect(nextWeekStart.getTime()).toBe(weekStart.getTime() + 7 * DAY_IN_MS);
  });
});
