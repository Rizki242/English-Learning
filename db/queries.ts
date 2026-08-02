import { auth } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { cache } from "react";

import { regenerateHearts } from "@/lib/hearts";
import { currentWeeklyPoints } from "@/lib/quests-progress";

import db from "./drizzle";
import {
  challengeProgress,
  courses,
  lessons,
  units,
  userProgress,
  userSubscription,
} from "./schema";

/** Berapa lama langganan masih dianggap aktif setelah tanggal berakhir. */
const DAY_IN_MS = 86_400_000;

type UserProgressRow = typeof userProgress.$inferSelect;

/**
 * Nyawa yang beregenerasi otomatis dan XP mingguan yang direset tiap Senin
 * dihitung malas (lazy) di sini, bukan lewat cron job. Kalau nilainya
 * berubah, langsung ditulis ke DB supaya bacaan berikutnya tidak perlu
 * menghitung ulang dari awal.
 */
const syncUserProgress = async <T extends UserProgressRow>(data: T): Promise<T> => {
  const now = new Date();

  const heartsResult = regenerateHearts(
    { hearts: data.hearts, heartsLostAt: data.heartsLostAt },
    now
  );
  const weeklyResult = currentWeeklyPoints(
    { weeklyPoints: data.weeklyPoints, weeklyPointsResetAt: data.weeklyPointsResetAt },
    now
  );

  if (!heartsResult.changed && !weeklyResult.changed) return data;

  const patch = {
    ...(heartsResult.changed && {
      hearts: heartsResult.hearts,
      heartsLostAt: heartsResult.heartsLostAt,
    }),
    ...(weeklyResult.changed && {
      weeklyPoints: weeklyResult.weeklyPoints,
      weeklyPointsResetAt: weeklyResult.weeklyPointsResetAt,
    }),
  };

  await db.update(userProgress).set(patch).where(eq(userProgress.userId, data.userId));

  return { ...data, ...patch };
};

export const getUserProgress = cache(async () => {
  const { userId } = await auth();

  if (!userId) return null;

  const data = await db.query.userProgress.findFirst({
    where: eq(userProgress.userId, userId),
    with: {
      activeCourse: true,
    },
  });

  if (!data) return null;

  return syncUserProgress(data);
});

export const getCourses = cache(async () => {
  return db.query.courses.findMany();
});

export const getCourseById = cache(async (courseId: number) => {
  return db.query.courses.findFirst({
    where: eq(courses.id, courseId),
    with: {
      units: {
        orderBy: (units, { asc }) => [asc(units.order)],
        with: {
          lessons: {
            orderBy: (lessons, { asc }) => [asc(lessons.order)],
          },
        },
      },
    },
  });
});

/**
 * Semua unit pada kursus aktif, dengan tiap lesson ditandai `completed`.
 * Sebuah lesson dianggap selesai kalau SEMUA challenge di dalamnya sudah dijawab benar.
 */
export const getUnits = cache(async () => {
  const { userId } = await auth();
  const currentUserProgress = await getUserProgress();

  if (!userId || !currentUserProgress?.activeCourseId) return [];

  const data = await db.query.units.findMany({
    orderBy: (units, { asc }) => [asc(units.order)],
    where: eq(units.courseId, currentUserProgress.activeCourseId),
    with: {
      lessons: {
        orderBy: (lessons, { asc }) => [asc(lessons.order)],
        with: {
          challenges: {
            orderBy: (challenges, { asc }) => [asc(challenges.order)],
            with: {
              challengeProgress: {
                where: eq(challengeProgress.userId, userId),
              },
            },
          },
        },
      },
    },
  });

  return data.map((unit) => {
    const lessonsWithCompletedStatus = unit.lessons.map((lesson) => {
      // Lesson tanpa challenge belum dianggap selesai — kalau tidak, lesson
      // kosong yang belum digarap admin akan tampil sebagai sudah tuntas.
      if (lesson.challenges.length === 0) {
        return { ...lesson, completed: false };
      }

      const allCompletedChallenges = lesson.challenges.every((challenge) => {
        return (
          challenge.challengeProgress.length > 0 &&
          challenge.challengeProgress.every((progress) => progress.completed)
        );
      });

      return { ...lesson, completed: allCompletedChallenges };
    });

    return { ...unit, lessons: lessonsWithCompletedStatus };
  });
});

/** Lesson pertama yang belum selesai — inilah tombol "Start" di peta. */
export const getCourseProgress = cache(async () => {
  const { userId } = await auth();
  const currentUserProgress = await getUserProgress();

  if (!userId || !currentUserProgress?.activeCourseId) return null;

  const unitsInActiveCourse = await db.query.units.findMany({
    orderBy: (units, { asc }) => [asc(units.order)],
    where: eq(units.courseId, currentUserProgress.activeCourseId),
    with: {
      lessons: {
        orderBy: (lessons, { asc }) => [asc(lessons.order)],
        with: {
          unit: true,
          challenges: {
            with: {
              challengeProgress: {
                where: eq(challengeProgress.userId, userId),
              },
            },
          },
        },
      },
    },
  });

  const firstUncompletedLesson = unitsInActiveCourse
    .flatMap((unit) => unit.lessons)
    .find((lesson) => {
      return lesson.challenges.some((challenge) => {
        return (
          challenge.challengeProgress.length === 0 ||
          challenge.challengeProgress.some((progress) => !progress.completed)
        );
      });
    });

  return {
    activeLesson: firstUncompletedLesson,
    activeLessonId: firstUncompletedLesson?.id,
  };
});

/**
 * Isi satu lesson. Tanpa argumen, mengambil lesson aktif saat ini —
 * dipakai oleh /lesson (lanjut belajar) maupun /lesson/[id] (mengulang).
 */
export const getLesson = cache(async (id?: number) => {
  const { userId } = await auth();

  if (!userId) return null;

  const courseProgress = await getCourseProgress();
  const lessonId = id || courseProgress?.activeLessonId;

  if (!lessonId) return null;

  const data = await db.query.lessons.findFirst({
    where: eq(lessons.id, lessonId),
    with: {
      challenges: {
        orderBy: (challenges, { asc }) => [asc(challenges.order)],
        with: {
          // `correct` sengaja tidak diambil di sini — kunci jawaban tidak
          // boleh sampai ke browser. Server memverifikasi lewat
          // checkChallengeAnswer, bukan client.
          challengeOptions: {
            columns: { correct: false },
          },
          challengeProgress: {
            where: eq(challengeProgress.userId, userId),
          },
        },
      },
    },
  });

  if (!data || !data.challenges) return null;

  const normalizedChallenges = data.challenges.map((challenge) => {
    const completed =
      challenge.challengeProgress.length > 0 &&
      challenge.challengeProgress.every((progress) => progress.completed);

    return { ...challenge, completed };
  });

  return { ...data, challenges: normalizedChallenges };
});

/** Persentase penyelesaian lesson aktif, untuk progress bar di halaman /learn. */
export const getLessonPercentage = cache(async () => {
  const courseProgress = await getCourseProgress();

  if (!courseProgress?.activeLessonId) return 0;

  const lesson = await getLesson(courseProgress.activeLessonId);

  if (!lesson) return 0;

  const completedChallenges = lesson.challenges.filter(
    (challenge) => challenge.completed
  );

  return Math.round(
    (completedChallenges.length / lesson.challenges.length) * 100
  );
});

export const getTopTenUsers = cache(async () => {
  const { userId } = await auth();

  if (!userId) return [];

  return db.query.userProgress.findMany({
    orderBy: (userProgress, { desc }) => [desc(userProgress.points)],
    limit: 10,
    columns: {
      userId: true,
      userName: true,
      userImageSrc: true,
      points: true,
    },
  });
});

export const getUserSubscription = cache(async () => {
  const { userId } = await auth();

  if (!userId) return null;

  const data = await db.query.userSubscription.findFirst({
    where: eq(userSubscription.userId, userId),
  });

  if (!data) return null;

  // Beri toleransi satu hari supaya user tidak kehilangan akses saat
  // webhook perpanjangan dari Stripe terlambat masuk.
  const isActive =
    data.stripePriceId &&
    data.stripeCurrentPeriodEnd.getTime() + DAY_IN_MS > Date.now();

  return { ...data, isActive: !!isActive };
});
