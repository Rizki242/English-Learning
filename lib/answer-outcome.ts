import { MAX_HEARTS } from "@/constants";

import { nextStreak } from "./streak";

type UserProgressState = {
  hearts: number;
  heartsLostAt: Date | null;
  streak: number;
  lastActiveAt: Date | null;
};

type Params = {
  isCorrect: boolean;
  isPractice: boolean;
  isPro: boolean;
  now: Date;
};

type StreakPatch = { streak: number; lastActiveAt: Date | null } | null;

export type AnswerOutcome =
  | { action: "blocked"; streak: number }
  | { action: "correct-practice"; streak: number; streakPatch: StreakPatch; clearHeartsLostAt: boolean }
  | { action: "correct-first"; streak: number; streakPatch: StreakPatch }
  | { action: "wrong-penalty"; streak: number; heartsLostAt: Date }
  | { action: "wrong-no-penalty"; streak: number };

/**
 * Menentukan apa yang harus terjadi setelah satu jawaban dinilai, tanpa
 * menyentuh DB. Dipisah dari `checkChallengeAnswer` supaya cabang-cabang
 * (blocked/practice/first-time/wrong) bisa diuji langsung, sama seperti
 * {@link regenerateHearts} dan {@link nextStreak}.
 */
export const resolveAnswerOutcome = (
  progress: UserProgressState,
  { isCorrect, isPractice, isPro, now }: Params
): AnswerOutcome => {
  if (progress.hearts === 0 && !isPractice && !isPro) {
    return { action: "blocked", streak: progress.streak };
  }

  if (isCorrect) {
    const streakResult = nextStreak(
      { streak: progress.streak, lastActiveAt: progress.lastActiveAt },
      now
    );
    const streakPatch: StreakPatch = streakResult.changed
      ? { streak: streakResult.streak, lastActiveAt: streakResult.lastActiveAt }
      : null;

    if (isPractice) {
      const willBeFull = progress.hearts + 1 >= MAX_HEARTS;
      return {
        action: "correct-practice",
        streak: streakResult.streak,
        streakPatch,
        clearHeartsLostAt: willBeFull,
      };
    }

    return { action: "correct-first", streak: streakResult.streak, streakPatch };
  }

  if (!isPractice && !isPro) {
    return {
      action: "wrong-penalty",
      streak: progress.streak,
      heartsLostAt: progress.heartsLostAt ?? now,
    };
  }

  return { action: "wrong-no-penalty", streak: progress.streak };
};
