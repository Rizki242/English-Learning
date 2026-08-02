import { describe, expect, it } from "vitest";

import { resolveAnswerOutcome } from "./answer-outcome";

const now = new Date("2026-08-02T10:00:00Z");

describe("resolveAnswerOutcome", () => {
  it("hearts habis, bukan practice, bukan pro -> blocked", () => {
    const result = resolveAnswerOutcome(
      { hearts: 0, heartsLostAt: new Date("2026-08-02T08:00:00Z"), streak: 3, lastActiveAt: null },
      { isCorrect: true, isPractice: false, isPro: false, now }
    );
    expect(result.action).toBe("blocked");
  });

  it("hearts habis tapi sedang practice -> tetap boleh jalan", () => {
    const result = resolveAnswerOutcome(
      { hearts: 0, heartsLostAt: null, streak: 3, lastActiveAt: null },
      { isCorrect: true, isPractice: true, isPro: false, now }
    );
    expect(result.action).not.toBe("blocked");
  });

  it("hearts habis tapi Pro -> tetap boleh jalan", () => {
    const result = resolveAnswerOutcome(
      { hearts: 0, heartsLostAt: null, streak: 3, lastActiveAt: null },
      { isCorrect: true, isPractice: false, isPro: true, now }
    );
    expect(result.action).not.toBe("blocked");
  });

  it("benar, pertama kali -> correct-first, streak ikut naik", () => {
    const result = resolveAnswerOutcome(
      { hearts: 5, heartsLostAt: null, streak: 2, lastActiveAt: new Date("2026-08-01T09:00:00Z") },
      { isCorrect: true, isPractice: false, isPro: false, now }
    );
    expect(result).toMatchObject({
      action: "correct-first",
      streak: 3,
      streakPatch: { streak: 3 },
    });
  });

  it("benar, practice, nyawa belum penuh -> heartsLostAt tidak dikosongkan", () => {
    const result = resolveAnswerOutcome(
      { hearts: 2, heartsLostAt: new Date("2026-08-02T06:00:00Z"), streak: 1, lastActiveAt: now },
      { isCorrect: true, isPractice: true, isPro: false, now }
    );
    expect(result).toMatchObject({ action: "correct-practice", clearHeartsLostAt: false });
  });

  it("benar, practice, nyawa jadi penuh -> clearHeartsLostAt true", () => {
    const result = resolveAnswerOutcome(
      { hearts: 4, heartsLostAt: new Date("2026-08-02T06:00:00Z"), streak: 1, lastActiveAt: now },
      { isCorrect: true, isPractice: true, isPro: false, now }
    );
    expect(result).toMatchObject({ action: "correct-practice", clearHeartsLostAt: true });
  });

  it("benar tapi sudah pernah benar hari ini -> streakPatch null (tidak perlu ditulis ulang)", () => {
    const result = resolveAnswerOutcome(
      { hearts: 5, heartsLostAt: null, streak: 3, lastActiveAt: now },
      { isCorrect: true, isPractice: false, isPro: false, now }
    );
    expect(result).toMatchObject({ action: "correct-first", streakPatch: null });
  });

  it("salah, bukan practice, bukan pro, belum pernah kehilangan nyawa -> anchor heartsLostAt ke sekarang", () => {
    const result = resolveAnswerOutcome(
      { hearts: 5, heartsLostAt: null, streak: 1, lastActiveAt: null },
      { isCorrect: false, isPractice: false, isPro: false, now }
    );
    expect(result).toMatchObject({ action: "wrong-penalty" });
    if (result.action === "wrong-penalty") {
      expect(result.heartsLostAt.toISOString()).toBe(now.toISOString());
    }
  });

  it("salah lagi setelah sebelumnya sudah kehilangan nyawa -> anchor tidak molor", () => {
    const anchor = new Date("2026-08-02T01:00:00Z");
    const result = resolveAnswerOutcome(
      { hearts: 3, heartsLostAt: anchor, streak: 1, lastActiveAt: null },
      { isCorrect: false, isPractice: false, isPro: false, now }
    );
    expect(result).toMatchObject({ action: "wrong-penalty" });
    if (result.action === "wrong-penalty") {
      expect(result.heartsLostAt.toISOString()).toBe(anchor.toISOString());
    }
  });

  it("salah saat practice -> tidak ada penalti nyawa", () => {
    const result = resolveAnswerOutcome(
      { hearts: 5, heartsLostAt: null, streak: 1, lastActiveAt: null },
      { isCorrect: false, isPractice: true, isPro: false, now }
    );
    expect(result.action).toBe("wrong-no-penalty");
  });

  it("salah saat Pro -> tidak ada penalti nyawa", () => {
    const result = resolveAnswerOutcome(
      { hearts: 5, heartsLostAt: null, streak: 1, lastActiveAt: null },
      { isCorrect: false, isPractice: false, isPro: true, now }
    );
    expect(result.action).toBe("wrong-no-penalty");
  });
});
