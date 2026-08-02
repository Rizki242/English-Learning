import { describe, expect, it } from "vitest";

import { nextStreak } from "./streak";

describe("nextStreak", () => {
  it("mulai dari 0 dengan lastActiveAt null -> streak jadi 1", () => {
    const result = nextStreak({ streak: 0, lastActiveAt: null }, new Date("2026-08-01T10:00:00Z"));
    expect(result).toMatchObject({ streak: 1, changed: true });
    expect(result.lastActiveAt?.toISOString()).toBe("2026-08-01T10:00:00.000Z");
  });

  it("jawaban benar kedua di hari yang sama tidak menambah streak", () => {
    const result = nextStreak(
      { streak: 3, lastActiveAt: new Date("2026-08-01T09:00:00Z") },
      new Date("2026-08-01T22:00:00Z")
    );
    expect(result).toEqual({
      streak: 3,
      lastActiveAt: new Date("2026-08-01T09:00:00Z"),
      changed: false,
    });
  });

  it("hari berikutnya (berturut-turut) -> streak naik satu", () => {
    const result = nextStreak(
      { streak: 3, lastActiveAt: new Date("2026-08-01T09:00:00Z") },
      new Date("2026-08-02T01:00:00Z")
    );
    expect(result.streak).toBe(4);
    expect(result.changed).toBe(true);
  });

  it("lewat tengah malam UTC tetap dihitung berturut-turut walau jarak < 24 jam", () => {
    const result = nextStreak(
      { streak: 5, lastActiveAt: new Date("2026-08-01T23:50:00Z") },
      new Date("2026-08-02T00:10:00Z")
    );
    expect(result.streak).toBe(6);
    expect(result.changed).toBe(true);
  });

  it("ada hari yang terlewat -> streak reset ke 1", () => {
    const result = nextStreak(
      { streak: 10, lastActiveAt: new Date("2026-08-01T09:00:00Z") },
      new Date("2026-08-03T09:00:00Z")
    );
    expect(result.streak).toBe(1);
    expect(result.changed).toBe(true);
  });

  it("gap 2 hari penuh (48 jam) tetap reset ke 1, bukan naik", () => {
    const result = nextStreak(
      { streak: 10, lastActiveAt: new Date("2026-08-01T00:00:00Z") },
      new Date("2026-08-03T00:00:01Z")
    );
    expect(result.streak).toBe(1);
  });
});
