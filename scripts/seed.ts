import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import * as schema from "../db/schema";

config({ path: ".env" });

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

/**
 * Kosakata bersama: satu daftar konsep (glos Indonesia + emoji) dipakai oleh
 * setiap kursus bahasa, tinggal beda kolom kata asingnya (es/en). Ini supaya
 * emoji dan padanan Indonesianya tidak perlu ditulis dua kali per bahasa.
 */
type Word = { es: string; en: string; id: string; emoji: string };

const VOCAB: Record<string, Word[]> = {
  "Perkenalan": [
    { es: "el hombre", en: "man", id: "pria", emoji: "🧑" },
    { es: "la mujer", en: "woman", id: "wanita", emoji: "👩" },
    { es: "el niño", en: "boy", id: "anak laki-laki", emoji: "👦" },
    { es: "la niña", en: "girl", id: "anak perempuan", emoji: "👧" },
    { es: "el amigo", en: "friend", id: "teman", emoji: "🤝" },
  ],
  "Hewan": [
    { es: "el gato", en: "cat", id: "kucing", emoji: "🐱" },
    { es: "el perro", en: "dog", id: "anjing", emoji: "🐶" },
    { es: "el pájaro", en: "bird", id: "burung", emoji: "🐦" },
    { es: "el pez", en: "fish", id: "ikan", emoji: "🐟" },
    { es: "el caballo", en: "horse", id: "kuda", emoji: "🐴" },
  ],
  "Makanan": [
    { es: "el pan", en: "bread", id: "roti", emoji: "🍞" },
    { es: "la manzana", en: "apple", id: "apel", emoji: "🍎" },
    { es: "el arroz", en: "rice", id: "nasi", emoji: "🍚" },
    { es: "la leche", en: "milk", id: "susu", emoji: "🥛" },
    { es: "el queso", en: "cheese", id: "keju", emoji: "🧀" },
  ],
  "Warna": [
    { es: "rojo", en: "red", id: "merah", emoji: "🟥" },
    { es: "azul", en: "blue", id: "biru", emoji: "🟦" },
    { es: "verde", en: "green", id: "hijau", emoji: "🟩" },
    { es: "amarillo", en: "yellow", id: "kuning", emoji: "🟨" },
    { es: "negro", en: "black", id: "hitam", emoji: "⬛" },
  ],
  "Angka": [
    { es: "uno", en: "one", id: "satu", emoji: "1️⃣" },
    { es: "dos", en: "two", id: "dua", emoji: "2️⃣" },
    { es: "tres", en: "three", id: "tiga", emoji: "3️⃣" },
    { es: "cuatro", en: "four", id: "empat", emoji: "4️⃣" },
    { es: "cinco", en: "five", id: "lima", emoji: "5️⃣" },
  ],
  "Keluarga": [
    { es: "la madre", en: "mother", id: "ibu", emoji: "👩‍🍼" },
    { es: "el padre", en: "father", id: "ayah", emoji: "👨" },
    { es: "el hermano", en: "brother", id: "saudara laki-laki", emoji: "👬" },
    { es: "la hermana", en: "sister", id: "saudara perempuan", emoji: "👭" },
    { es: "el abuelo", en: "grandfather", id: "kakek", emoji: "👴" },
  ],
  "Rumah": [
    { es: "la casa", en: "house", id: "rumah", emoji: "🏠" },
    { es: "la puerta", en: "door", id: "pintu", emoji: "🚪" },
    { es: "la mesa", en: "table", id: "meja", emoji: "🪑" },
    { es: "la cama", en: "bed", id: "tempat tidur", emoji: "🛏️" },
    { es: "la ventana", en: "window", id: "jendela", emoji: "🪟" },
  ],
  "Cuaca": [
    { es: "el sol", en: "sun", id: "matahari", emoji: "☀️" },
    { es: "la lluvia", en: "rain", id: "hujan", emoji: "🌧️" },
    { es: "la nieve", en: "snow", id: "salju", emoji: "❄️" },
    { es: "el viento", en: "wind", id: "angin", emoji: "🌬️" },
    { es: "la nube", en: "cloud", id: "awan", emoji: "☁️" },
  ],
  "Perjalanan": [
    { es: "el coche", en: "car", id: "mobil", emoji: "🚗" },
    { es: "el tren", en: "train", id: "kereta", emoji: "🚆" },
    { es: "el avión", en: "airplane", id: "pesawat", emoji: "✈️" },
    { es: "la playa", en: "beach", id: "pantai", emoji: "🏖️" },
    { es: "la ciudad", en: "city", id: "kota", emoji: "🏙️" },
  ],
  "Waktu": [
    { es: "el día", en: "day", id: "hari", emoji: "🌞" },
    { es: "la noche", en: "night", id: "malam", emoji: "🌙" },
    { es: "la semana", en: "week", id: "minggu", emoji: "📅" },
    { es: "el año", en: "year", id: "tahun", emoji: "🗓️" },
    { es: "la hora", en: "hour", id: "jam", emoji: "⏰" },
  ],
};

const UNIT_PLAN = [
  {
    title: "Unit 1",
    description: "Pelajari dasar-dasarnya",
    lessons: ["Perkenalan", "Hewan", "Makanan", "Warna", "Angka"],
  },
  {
    title: "Unit 2",
    description: "Perluas kosakata harianmu",
    lessons: ["Keluarga", "Rumah", "Cuaca", "Perjalanan", "Waktu"],
  },
];

/** Kursus yang diisi konten lengkap. Kursus lain (Italia, Prancis, Jepang)
 * sengaja dibiarkan kosong sebagai bahan latihan mengisi lewat panel admin. */
const LANGUAGE_COURSES = [
  { title: "Spanyol", imageSrc: "/es.svg", wordKey: "es" as const },
  { title: "Inggris", imageSrc: "/gb.svg", wordKey: "en" as const },
];

const OTHER_COURSES = [
  { title: "Italia", imageSrc: "/it.svg" },
  { title: "Prancis", imageSrc: "/fr.svg" },
  { title: "Jepang", imageSrc: "/jp.svg" },
];

/**
 * Nama file gambar dibuat dari kata Indonesianya, bukan dari emoji, supaya
 * nama file tetap ASCII dan aman di semua filesystem (termasuk Windows).
 * Sengaja dipakai untuk SEMUA kursus bahasa: konsepnya sama (mis. "kucing"),
 * jadi satu file emoji bisa dipakai ulang lintas bahasa.
 */
export const slugify = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Ambil 3 kata lain dari daftar sebagai pilihan pengecoh. */
const pickDistractors = (all: Word[], correct: Word, count = 3) => {
  return all.filter((word) => word.id !== correct.id).slice(0, count);
};

const shuffle = <T,>(items: T[]) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const main = async () => {
  try {
    console.log("Mengosongkan database...");

    // Urutannya penting: tabel anak lebih dulu, walau sudah ada cascade.
    await db.delete(schema.challengeProgress);
    await db.delete(schema.challengeOptions);
    await db.delete(schema.challenges);
    await db.delete(schema.lessons);
    await db.delete(schema.units);
    await db.delete(schema.userProgress);
    await db.delete(schema.userSubscription);
    await db.delete(schema.courses);

    console.log("Membuat kursus...");

    const insertedCourses = await db
      .insert(schema.courses)
      .values([
        ...LANGUAGE_COURSES.map(({ title, imageSrc }) => ({ title, imageSrc })),
        ...OTHER_COURSES,
      ])
      .returning();

    console.log("Membuat unit, lesson, dan challenge...");

    for (const languageCourse of LANGUAGE_COURSES) {
      const course = insertedCourses.find(
        (c) => c.title === languageCourse.title
      )!;

      for (const [unitIndex, unitPlan] of UNIT_PLAN.entries()) {
        const [unit] = await db
          .insert(schema.units)
          .values({
            courseId: course.id,
            title: unitPlan.title,
            description: unitPlan.description,
            order: unitIndex + 1,
          })
          .returning();

        for (const [lessonIndex, lessonTitle] of unitPlan.lessons.entries()) {
          const [lesson] = await db
            .insert(schema.lessons)
            .values({
              unitId: unit.id,
              title: lessonTitle,
              order: lessonIndex + 1,
            })
            .returning();

          const words = VOCAB[lessonTitle];
          let challengeOrder = 1;

          for (const word of words) {
            const foreignText = word[languageCourse.wordKey];

            // SELECT: "Manakah 'kucing'?" -> pilih kartu bergambar.
            const [selectChallenge] = await db
              .insert(schema.challenges)
              .values({
                lessonId: lesson.id,
                type: "SELECT",
                question: `Manakah "${word.id}"?`,
                order: challengeOrder++,
              })
              .returning();

            const selectOptions = shuffle([
              { word, correct: true },
              ...pickDistractors(words, word).map((distractor) => ({
                word: distractor,
                correct: false,
              })),
            ]);

            await db.insert(schema.challengeOptions).values(
              selectOptions.map((option) => ({
                challengeId: selectChallenge.id,
                text: option.word[languageCourse.wordKey],
                correct: option.correct,
                imageSrc: `/emoji/${slugify(option.word.id)}.svg`,
                audioSrc: null,
              }))
            );

            // ASSIST: hanya teks, pilih terjemahan Indonesianya.
            const [assistChallenge] = await db
              .insert(schema.challenges)
              .values({
                lessonId: lesson.id,
                type: "ASSIST",
                question: foreignText,
                order: challengeOrder++,
              })
              .returning();

            const assistOptions = shuffle([
              { text: word.id, correct: true },
              ...pickDistractors(words, word).map((distractor) => ({
                text: distractor.id,
                correct: false,
              })),
            ]);

            await db.insert(schema.challengeOptions).values(
              assistOptions.map((option) => ({
                challengeId: assistChallenge.id,
                text: option.text,
                correct: option.correct,
                imageSrc: null,
                audioSrc: null,
              }))
            );
          }
        }
      }
    }

    console.log("Seed selesai.");
  } catch (error) {
    console.error(error);
    throw new Error("Seed gagal.");
  }
};

main();
