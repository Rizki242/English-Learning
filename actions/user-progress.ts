"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import db from "@/db/drizzle";
import { getCourseById, getUserProgress, getUserSubscription } from "@/db/queries";
import { challengeProgress, challenges, userProgress } from "@/db/schema";
import { MAX_HEARTS, POINTS_TO_REFILL } from "@/constants";

/** Memilih kursus aktif. Dipanggil dari halaman /courses. */
export const upsertUserProgress = async (courseId: number) => {
  const { userId } = await auth();
  const user = await currentUser();

  if (!userId || !user) throw new Error("Harus login terlebih dahulu.");

  const course = await getCourseById(courseId);

  if (!course) throw new Error("Kursus tidak ditemukan.");

  // Kursus tanpa lesson akan membuat /learn kosong, jadi ditolak sejak awal.
  if (!course.units.length || !course.units.some((unit) => unit.lessons.length)) {
    throw new Error("Kursus ini belum punya lesson.");
  }

  const profile = {
    activeCourseId: courseId,
    userName: user.firstName || "User",
    userImageSrc: user.imageUrl || "/mascot.svg",
  };

  const existingUserProgress = await getUserProgress();

  if (existingUserProgress) {
    await db.update(userProgress).set(profile).where(eq(userProgress.userId, userId));
  } else {
    await db.insert(userProgress).values({ userId, ...profile });
  }

  revalidatePath("/courses");
  revalidatePath("/learn");
  redirect("/learn");
};

/** Mengurangi satu nyawa setelah jawaban salah. */
export const reduceHearts = async (challengeId: number) => {
  const { userId } = await auth();

  if (!userId) throw new Error("Harus login terlebih dahulu.");

  const currentUserProgress = await getUserProgress();
  const userSubscription = await getUserSubscription();

  if (!currentUserProgress) throw new Error("Progres user tidak ditemukan.");

  const challenge = await db.query.challenges.findFirst({
    where: eq(challenges.id, challengeId),
  });

  if (!challenge) throw new Error("Challenge tidak ditemukan.");

  const existingChallengeProgress = await db.query.challengeProgress.findFirst({
    where: and(
      eq(challengeProgress.userId, userId),
      eq(challengeProgress.challengeId, challengeId)
    ),
  });

  // Saat mengulang lesson yang sudah selesai, salah jawab tidak memotong nyawa.
  const isPractice = !!existingChallengeProgress;

  if (isPractice) return { error: "practice" };
  if (userSubscription?.isActive) return { error: "subscription" };
  if (currentUserProgress.hearts === 0) return { error: "hearts" };

  await db
    .update(userProgress)
    .set({ hearts: Math.max(currentUserProgress.hearts - 1, 0) })
    .where(eq(userProgress.userId, userId));

  revalidatePath("/shop");
  revalidatePath("/learn");
  revalidatePath("/quests");
  revalidatePath("/leaderboard");
  revalidatePath(`/lesson/${challenge.lessonId}`);
};

/** Menukar poin dengan nyawa penuh di halaman /shop. */
export const refillHearts = async () => {
  const currentUserProgress = await getUserProgress();

  if (!currentUserProgress) throw new Error("Progres user tidak ditemukan.");
  if (currentUserProgress.hearts === MAX_HEARTS) throw new Error("Nyawa sudah penuh.");
  if (currentUserProgress.points < POINTS_TO_REFILL) throw new Error("Poin tidak cukup.");

  await db
    .update(userProgress)
    .set({
      hearts: MAX_HEARTS,
      points: currentUserProgress.points - POINTS_TO_REFILL,
    })
    .where(eq(userProgress.userId, currentUserProgress.userId));

  revalidatePath("/shop");
  revalidatePath("/learn");
  revalidatePath("/quests");
  revalidatePath("/leaderboard");
};
