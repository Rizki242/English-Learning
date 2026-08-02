"use client";

import { useEffect, useState } from "react";

import { HEART_REGEN_MS, MAX_HEARTS } from "@/constants";

/**
 * Sisa waktu (ms) sampai nyawa berikutnya pulih otomatis, diperbarui tiap
 * detik. `null` kalau nyawa penuh atau belum pernah kehilangan nyawa —
 * artinya tidak ada apa pun untuk dihitung mundur.
 */
export const useHeartsCountdown = (heartsLostAt: Date | null, hearts: number) => {
  const isCounting = !!heartsLostAt && hearts < MAX_HEARTS;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!isCounting) return;

    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [isCounting]);

  if (!isCounting || !heartsLostAt) return null;

  const elapsed = now - heartsLostAt.getTime();
  if (elapsed < 0) return HEART_REGEN_MS;

  return HEART_REGEN_MS - (elapsed % HEART_REGEN_MS);
};
