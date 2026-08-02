import { describe, expect, it } from "vitest";

import { formatDuration } from "./format-duration";

describe("formatDuration", () => {
  it("di bawah satu jam -> format m:ss", () => {
    expect(formatDuration(65_000)).toBe("1:05");
  });

  it("satu jam persis -> format h:mm:ss", () => {
    expect(formatDuration(3_600_000)).toBe("1:00:00");
  });

  it("lebih dari satu jam -> jam, menit, detik dipadding dua digit", () => {
    expect(formatDuration(3 * 3_600_000 + 5 * 60_000 + 9_000)).toBe("3:05:09");
  });

  it("nol atau negatif -> 0:00", () => {
    expect(formatDuration(0)).toBe("0:00");
    expect(formatDuration(-500)).toBe("0:00");
  });

  it("dibulatkan ke atas ke detik terdekat", () => {
    expect(formatDuration(1_500)).toBe("0:02");
  });
});
