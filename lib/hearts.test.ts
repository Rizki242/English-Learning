import { describe, expect, it } from "vitest";

import { HEART_REGEN_MS, MAX_HEARTS } from "@/constants";

import { regenerateHearts } from "./hearts";

describe("regenerateHearts", () => {
  it("nyawa sudah penuh dan tidak ada anchor -> tidak berubah", () => {
    const result = regenerateHearts({ hearts: MAX_HEARTS, heartsLostAt: null }, new Date());
    expect(result).toEqual({ hearts: MAX_HEARTS, heartsLostAt: null, changed: false });
  });

  it("nyawa penuh tapi anchor tersisa (state basi) -> anchor dibersihkan", () => {
    const result = regenerateHearts(
      { hearts: MAX_HEARTS, heartsLostAt: new Date("2026-08-01T00:00:00Z") },
      new Date("2026-08-01T01:00:00Z")
    );
    expect(result).toEqual({ hearts: MAX_HEARTS, heartsLostAt: null, changed: true });
  });

  it("nyawa berkurang tapi belum ada anchor -> tidak berubah (belum pernah kehilangan nyawa)", () => {
    const result = regenerateHearts({ hearts: 3, heartsLostAt: null }, new Date());
    expect(result).toEqual({ hearts: 3, heartsLostAt: null, changed: false });
  });

  it("belum cukup waktu untuk satu regenerasi -> tidak berubah", () => {
    const lostAt = new Date("2026-08-01T00:00:00Z");
    const now = new Date(lostAt.getTime() + HEART_REGEN_MS - 1);
    const result = regenerateHearts({ hearts: 3, heartsLostAt: lostAt }, now);
    expect(result).toEqual({ hearts: 3, heartsLostAt: lostAt, changed: false });
  });

  it("tepat satu interval berlalu -> satu nyawa pulih, anchor maju tepat satu interval (bukan direset ke now)", () => {
    const lostAt = new Date("2026-08-01T00:00:00Z");
    const now = new Date(lostAt.getTime() + HEART_REGEN_MS);
    const result = regenerateHearts({ hearts: 3, heartsLostAt: lostAt }, now);
    expect(result.hearts).toBe(4);
    expect(result.changed).toBe(true);
    expect(result.heartsLostAt?.getTime()).toBe(lostAt.getTime() + HEART_REGEN_MS);
  });

  it("beberapa interval sekaligus -> pulih sebanyak itu, dibatasi MAX_HEARTS", () => {
    const lostAt = new Date("2026-08-01T00:00:00Z");
    const now = new Date(lostAt.getTime() + 10 * HEART_REGEN_MS);
    const result = regenerateHearts({ hearts: 1, heartsLostAt: lostAt }, now);
    expect(result.hearts).toBe(MAX_HEARTS);
    expect(result.heartsLostAt).toBeNull();
  });

  it("regenerasi pas mencapai MAX_HEARTS -> anchor dikosongkan", () => {
    const lostAt = new Date("2026-08-01T00:00:00Z");
    const now = new Date(lostAt.getTime() + HEART_REGEN_MS);
    const result = regenerateHearts({ hearts: MAX_HEARTS - 1, heartsLostAt: lostAt }, now);
    expect(result.hearts).toBe(MAX_HEARTS);
    expect(result.heartsLostAt).toBeNull();
  });
});
