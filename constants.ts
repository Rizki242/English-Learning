/** Poin yang dibutuhkan untuk menukar satu kali isi ulang nyawa di toko. */
export const POINTS_TO_REFILL = 10;

/** Jumlah nyawa maksimum untuk user non-Pro. */
export const MAX_HEARTS = 5;

/** Berapa jam untuk memulihkan satu nyawa secara otomatis. */
export const HEART_REGEN_HOURS = 4;

/** Versi milidetik dari {@link HEART_REGEN_HOURS}, dipakai untuk perhitungan waktu. */
export const HEART_REGEN_MS = HEART_REGEN_HOURS * 60 * 60 * 1000;

/** XP yang didapat setiap menjawab satu challenge dengan benar. */
export const POINTS_PER_CHALLENGE = 10;

/** Harga langganan Pro dalam sen (USD). */
export const PRO_PRICE_IN_CENTS = 2000;

/** Target XP mingguan untuk daftar quest di halaman /quests (reset tiap Senin). */
export const quests = [
  { title: "Kumpulkan 20 XP", value: 20 },
  { title: "Kumpulkan 50 XP", value: 50 },
  { title: "Kumpulkan 100 XP", value: 100 },
  { title: "Kumpulkan 500 XP", value: 500 },
  { title: "Kumpulkan 1000 XP", value: 1000 },
];
