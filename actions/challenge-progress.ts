"use server";

import { auth } from "@clerk/nextjs/server";
import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import db from "@/db/drizzle";
import { getUserProgress, getUserSubscription } from "@/db/queries";
import { challengeProgress, challenges, userProgress } from "@/db/schema";
import { MAX_HEARTS, POINTS_PER_CHALLENGE } from "@/constants";
import { nextStreak } from "@/lib/streak";

type CheckAnswerResult =
  | { status: "correct"; hearts: number; streak: number }
  | { status: "wrong"; hearts: number; streak: number }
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

  // Tanpa nyawa, jawaban (benar maupun salah) tidak boleh dicatat — kecuali
  // sedang mengulang lesson yang sudah selesai atau berlangganan Pro.
  if (currentUserProgress.hearts === 0 && !isPractice && !isPro) {
    return { error: "hearts" };
  }

  let hearts = currentUserProgress.hearts;
  let streak = currentUserProgress.streak;

  if (isCorrect) {
    const now = new Date();
    const streakResult = nextStreak(
      { streak: currentUserProgress.streak, lastActiveAt: currentUserProgress.lastActiveAt },
      now
    );
    streak = streakResult.streak;
    const streakPatch = streakResult.changed
      ? { streak: streakResult.streak, lastActiveAt: streakResult.lastActiveAt }
      : {};

    if (isPractice) {
      await db
        .update(challengeProgress)
        .set({ completed: true })
        .where(eq(challengeProgress.id, existingChallengeProgress.id));

      // Nyawa yang pulih lewat praktik ikut membersihkan penanda regenerasi
      // otomatis kalau hasilnya sudah penuh lagi.
      const willBeFull = currentUserProgress.hearts + 1 >= MAX_HEARTS;

      const [updated] = await db
        .update(userProgress)
        .set({
          hearts: sql`LEAST(${userProgress.hearts} + 1, ${MAX_HEARTS})`,
          heartsLostAt: willBeFull ? null : currentUserProgress.heartsLostAt,
          points: sql`${userProgress.points} + ${POINTS_PER_CHALLENGE}`,
          weeklyPoints: sql`${userProgress.weeklyPoints} + ${POINTS_PER_CHALLENGE}`,
          ...streakPatch,
        })
        .where(eq(userProgress.userId, userId))
        .returning({ hearts: userProgress.hearts });

      hearts = updated.hearts;
    } else {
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
          ...streakPatch,
        })
        .where(eq(userProgress.userId, userId));
    }
  } else if (!isPractice && !isPro) {
    // Anchor waktu regenerasi tetap di kehilangan nyawa yang pertama, supaya
    // waktu tunggu tidak molor tiap kali salah jawab lagi.
    const heartsLostAt = currentUserProgress.heartsLostAt ?? new Date();

    const [updated] = await db
      .update(userProgress)
      .set({
        hearts: sql`GREATEST(${userProgress.hearts} - 1, 0)`,
        heartsLostAt,
      })
      .where(eq(userProgress.userId, userId))
      .returning({ hearts: userProgress.hearts });

    hearts = updated.hearts;
  }

  revalidatePath("/learn");
  revalidatePath("/lesson");
  revalidatePath("/quests");
  revalidatePath("/leaderboard");
  revalidatePath("/shop");
  revalidatePath(`/lesson/${lessonId}`);

  return { status: isCorrect ? "correct" : "wrong", hearts, streak };
};
