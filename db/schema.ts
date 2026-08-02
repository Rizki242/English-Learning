import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/** Satu bahasa yang bisa dipelajari, mis. "Spanyol". */
export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  imageSrc: text("image_src").notNull(),
});

/** Kelompok lesson di dalam sebuah kursus, mis. "Unit 1 — Perkenalan". */
export const units = pgTable(
  "units",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    courseId: integer("course_id")
      .references(() => courses.id, { onDelete: "cascade" })
      .notNull(),
    order: integer("order").notNull(),
  },
  (table) => [index("units_course_id_idx").on(table.courseId)]
);

/** Satu pelajaran; isinya beberapa challenge. */
export const lessons = pgTable(
  "lessons",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    unitId: integer("unit_id")
      .references(() => units.id, { onDelete: "cascade" })
      .notNull(),
    order: integer("order").notNull(),
  },
  (table) => [index("lessons_unit_id_idx").on(table.unitId)]
);

/**
 * SELECT = pilih gambar yang benar, ASSIST = pilih terjemahan yang benar
 * (tanpa gambar, hanya teks).
 */
export const challengesEnum = pgEnum("type", ["SELECT", "ASSIST"]);

export const challenges = pgTable(
  "challenges",
  {
    id: serial("id").primaryKey(),
    lessonId: integer("lesson_id")
      .references(() => lessons.id, { onDelete: "cascade" })
      .notNull(),
    type: challengesEnum("type").notNull(),
    question: text("question").notNull(),
    order: integer("order").notNull(),
  },
  (table) => [index("challenges_lesson_id_idx").on(table.lessonId)]
);

export const challengeOptions = pgTable(
  "challenge_options",
  {
    id: serial("id").primaryKey(),
    challengeId: integer("challenge_id")
      .references(() => challenges.id, { onDelete: "cascade" })
      .notNull(),
    text: text("text").notNull(),
    correct: boolean("correct").notNull(),
    imageSrc: text("image_src"),
    audioSrc: text("audio_src"),
  },
  (table) => [index("challenge_options_challenge_id_idx").on(table.challengeId)]
);

/** Menandai bahwa seorang user sudah menjawab benar sebuah challenge. */
export const challengeProgress = pgTable(
  "challenge_progress",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    challengeId: integer("challenge_id")
      .references(() => challenges.id, { onDelete: "cascade" })
      .notNull(),
    completed: boolean("completed").notNull().default(false),
  },
  (table) => [
    // Satu user hanya boleh punya satu baris progres per challenge — mencegah
    // baris duplikat akibat klik ganda/kondisi balapan dan menjaga query
    // upsert (cek existing lalu insert) tetap konsisten.
    uniqueIndex("challenge_progress_user_challenge_idx").on(
      table.userId,
      table.challengeId
    ),
  ]
);

export const userProgress = pgTable("user_progress", {
  userId: text("user_id").primaryKey(),
  userName: text("user_name").notNull().default("User"),
  userImageSrc: text("user_image_src").notNull().default("/mascot.svg"),
  activeCourseId: integer("active_course_id").references(() => courses.id, {
    onDelete: "cascade",
  }),
  hearts: integer("hearts").notNull().default(5),
  points: integer("points").notNull().default(0),
  /** Waktu nyawa pertama kali hilang sejak terakhir penuh; dasar perhitungan regenerasi otomatis. */
  heartsLostAt: timestamp("hearts_lost_at"),
  /** Jumlah hari berturut-turut user menjawab minimal satu challenge dengan benar. */
  streak: integer("streak").notNull().default(0),
  lastActiveAt: timestamp("last_active_at"),
  /** XP yang dikumpulkan dalam minggu berjalan; dipakai untuk progres misi dan direset tiap Senin. */
  weeklyPoints: integer("weekly_points").notNull().default(0),
  weeklyPointsResetAt: timestamp("weekly_points_reset_at"),
});

export const userSubscription = pgTable("user_subscription", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  stripeCustomerId: text("stripe_customer_id").notNull().unique(),
  stripeSubscriptionId: text("stripe_subscription_id").notNull().unique(),
  stripePriceId: text("stripe_price_id").notNull(),
  stripeCurrentPeriodEnd: timestamp("stripe_current_period_end").notNull(),
});

/* ---------------------------------------------------------------------------
 * Relations — didefinisikan dua arah supaya query bertingkat
 * (course -> units -> lessons -> challenges -> options) cukup satu panggilan.
 * ------------------------------------------------------------------------- */

export const coursesRelations = relations(courses, ({ many }) => ({
  userProgress: many(userProgress),
  units: many(units),
}));

export const unitsRelations = relations(units, ({ many, one }) => ({
  course: one(courses, {
    fields: [units.courseId],
    references: [courses.id],
  }),
  lessons: many(lessons),
}));

export const lessonsRelations = relations(lessons, ({ one, many }) => ({
  unit: one(units, {
    fields: [lessons.unitId],
    references: [units.id],
  }),
  challenges: many(challenges),
}));

export const challengesRelations = relations(challenges, ({ one, many }) => ({
  lesson: one(lessons, {
    fields: [challenges.lessonId],
    references: [lessons.id],
  }),
  challengeOptions: many(challengeOptions),
  challengeProgress: many(challengeProgress),
}));

export const challengeOptionsRelations = relations(
  challengeOptions,
  ({ one }) => ({
    challenge: one(challenges, {
      fields: [challengeOptions.challengeId],
      references: [challenges.id],
    }),
  })
);

export const challengeProgressRelations = relations(
  challengeProgress,
  ({ one }) => ({
    challenge: one(challenges, {
      fields: [challengeProgress.challengeId],
      references: [challenges.id],
    }),
  })
);

export const userProgressRelations = relations(userProgress, ({ one }) => ({
  activeCourse: one(courses, {
    fields: [userProgress.activeCourseId],
    references: [courses.id],
  }),
}));
