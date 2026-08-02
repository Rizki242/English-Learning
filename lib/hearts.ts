import { HEART_REGEN_MS, MAX_HEARTS } from "@/constants";

type HeartsState = {
  hearts: number;
  heartsLostAt: Date | null;
};

type HeartsResult = HeartsState & { changed: boolean };

/**
 * Pulihkan nyawa berdasarkan waktu yang berlalu sejak kehilangan nyawa
 * pertama (`heartsLostAt` tidak direset saat kehilangan nyawa berikutnya,
 * supaya waktu tunggu tetap adil terlepas dari berapa nyawa yang hilang).
 * Begitu nyawa penuh lagi, `heartsLostAt` dikosongkan.
 */
export const regenerateHearts = (
  { hearts, heartsLostAt }: HeartsState,
  now: Date
): HeartsResult => {
  if (hearts >= MAX_HEARTS) {
    return { hearts, heartsLostAt: null, changed: heartsLostAt !== null };
  }

  if (!heartsLostAt) {
    return { hearts, heartsLostAt: null, changed: false };
  }

  const elapsed = now.getTime() - heartsLostAt.getTime();
  const regenerated = Math.floor(elapsed / HEART_REGEN_MS);

  if (regenerated <= 0) {
    return { hearts, heartsLostAt, changed: false };
  }

  const newHearts = Math.min(hearts + regenerated, MAX_HEARTS);
  const newHeartsLostAt =
    newHearts >= MAX_HEARTS
      ? null
      : new Date(heartsLostAt.getTime() + regenerated * HEART_REGEN_MS);

  return { hearts: newHearts, heartsLostAt: newHeartsLostAt, changed: true };
};
