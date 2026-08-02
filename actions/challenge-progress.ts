"use server";

import { auth } from "@clerk/nextjs/server";
import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import db from "@/db/drizzle";
import { getUserProgress, getUserSubscription } from "@/db/queries";
import { challengeProgress, challenges, userProgress } from "@/db/schema";
import { MAX_HEARTS, POINTS_PER_CHALLENGE } from "@/constants";
import { resolveAnswerOutcome } from "@/lib/answer-outcome";

type CheckAnswerResult =
  | { status: "correct"; hearts: number; streak: number; heartsLostAt: Date | null }
  | { status: "wrong"; hearts: number; streak: number; heartsLostAt: Date | null }
  | { error: "hearts" };

/**
 * Menilai jawaban di server (kunci jawaban tidak pernah dikirim ke client)
 * lalu mencatat hasilnya. Dua jalur untuk jawaban benar:
 * - Pertama kali benar  -> tambah XP (lifetime & mingguan) dan streak harian.
 * - Mengulang (praktik) -> tambah XP dan pulihkan satu nyawa.
 * Jawaban salah mengurangi satu nyawa, kecuali sedang praktik atau Pro.
 */
export const checkChallengeAnswer = async (
  challengeId: number,
  selectedOptionId: number
): Promise<CheckAnswerResult> => {
  const { userId } = await auth();

  if (!userId) throw new Error("Harus login terlebih dahulu.");

  const currentUserProgress = await getUserProgress();
  const userSubscription = await getUserSubscription();

  if (!currentUserProgress) throw new Error("Progres user tidak ditemukan.");

  const challenge = await db.query.challenges.findFirst({
    where: eq(challenges.id, challengeId),
    with: { challengeOptions: true },
  });

  if (!challenge) throw new Error("Challenge tidak ditemukan.");

  const selectedOption = challenge.challengeOptions.find(
    (option) => option.id === selectedOptionId
  );

  if (!selectedOption) throw new Error("Pilihan jawaban tidak ditemukan.");

  const { lessonId } = challenge;
  const isCorrect = selectedOption.correct;

  const existingChallengeProgress = await db.query.challengeProgress.findFirst({
    where: and(
      eq(challengeProgress.userId, userId),
      eq(challengeProgress.challengeId, challengeId)
    ),
  });

  const isPractice = !!existingChallengeProgress;
  const isPro = !!userSubscription?.isActive;

  const outcome = resolveAnswerOutcome(
    {
      hearts: currentUserProgress.hearts,
      heartsLostAt: currentUserProgress.heartsLostAt,
      streak: currentUserProgress.streak,
      lastActiveAt: currentUserProgress.lastActiveAt,
    },
    { isCorrect, isPractice, isPro, now: new Date() }
  );

  if (outcome.action === "blocked") {
    return { error: "hearts" };
  }

  let hearts = currentUserProgress.hearts;
  let heartsLostAt = currentUserProgress.heartsLostAt;
  const streak = outcome.streak;

  if (outcome.action === "correct-practice") {
    await db
      .update(challengeProgress)
      .set({ completed: true })
      .where(eq(challengeProgress.id, existingChallengeProgress!.id));

    const [updated] = await db
      .update(userProgress)
      .set({
        hearts: sql`LEAST(${userProgress.hearts} + 1, ${MAX_HEARTS})`,
        heartsLostAt: outcome.clearHeartsLostAt ? null : currentUserProgress.heartsLostAt,
        points: sql`${userProgress.points} + ${POINTS_PER_CHALLENGE}`,
        weeklyPoints: sql`${userProgress.weeklyPoints} + ${POINTS_PER_CHALLENGE}`,
        ...(outcome.streakPatch ?? {}),
      })
      .where(eq(userProgress.userId, userId))
      .returning({ hearts: userProgress.hearts });

    hearts = updated.hearts;
    heartsLostAt = outcome.clearHeartsLostAt ? null : currentUserProgress.heartsLostAt;
  } else if (outcome.action === "correct-first") {
    await db.insert(challengeProgress).values({
      challengeId,
      userId,
      completed: true,
    });

    await db
      .update(userProgress)
      .set({
        points: sql`${userProgress.points} + ${POINTS_PER_CHALLENGE}`,
        weeklyPoints: sql`${userProgress.weeklyPoints} + ${POINTS_PER_CHALLENGE}`,
        ...(outcome.streakPatch ?? {}),
      })
      .where(eq(userProgress.userId, userId));
  } else if (outcome.action === "wrong-penalty") {
    const [updated] = await db
      .update(userProgress)
      .set({
        hearts: sql`GREATEST(${userProgress.hearts} - 1, 0)`,
        heartsLostAt: outcome.heartsLostAt,
      })
      .where(eq(userProgress.userId, userId))
      .returning({ hearts: userProgress.hearts });

    hearts = updated.hearts;
    heartsLostAt = outcome.heartsLostAt;
  }

  revalidatePath("/learn");
  revalidatePath("/lesson");
  revalidatePath("/quests");
  revalidatePath("/leaderboard");
  revalidatePath("/shop");
  revalidatePath(`/lesson/${lessonId}`);

  return { status: isCorrect ? "correct" : "wrong", hearts, streak, heartsLostAt };
};
