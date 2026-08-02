"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import db from "@/db/drizzle";
import { getCourseById, getUserProgress } from "@/db/queries";
import { userProgress } from "@/db/schema";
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

/** Menukar poin dengan nyawa penuh di halaman /shop. */
export const refillHearts = async () => {
  const currentUserProgress = await getUserProgress();

  if (!currentUserProgress) throw new Error("Progres user tidak ditemukan.");

  // Update atomik dengan guard di WHERE supaya dua klik/tab bersamaan tidak
  // bisa menukar poin dua kali untuk satu isi ulang nyawa.
  const [updated] = await db
    .update(userProgress)
    .set({
      hearts: MAX_HEARTS,
      heartsLostAt: null,
      points: sql`${userProgress.points} - ${POINTS_TO_REFILL}`,
    })
    .where(
      and(
        eq(userProgress.userId, currentUserProgress.userId),
        sql`${userProgress.hearts} < ${MAX_HEARTS}`,
        sql`${userProgress.points} >= ${POINTS_TO_REFILL}`
      )
    )
    .returning({ hearts: userProgress.hearts });

  if (!updated) {
    if (currentUserProgress.hearts === MAX_HEARTS) throw new Error("Nyawa sudah penuh.");
    throw new Error("Poin tidak cukup.");
  }

  revalidatePath("/shop");
  revalidatePath("/learn");
  revalidatePath("/quests");
  revalidatePath("/leaderboard");
};
