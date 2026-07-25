/**
 * Membuat aset placeholder di `public/`: bendera kursus, maskot, ikon UI, dan
 * kartu emoji untuk challenge tipe SELECT.
 *
 * Semua gambar dibuat sebagai SVG sederhana supaya proyek tidak bergantung
 * pada aset berbayar. Silakan tukar isinya dengan aset sungguhan (misalnya
 * paket karakter CC0 dari kenney.nl) tanpa perlu mengubah kode lain —
 * cukup pertahankan nama filenya.
 *
 * Jalankan: npm run assets
 */
import fs from "node:fs";
import path from "node:path";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const EMOJI_DIR = path.join(PUBLIC_DIR, "emoji");

const write = (relativePath: string, contents: string) => {
  const target = path.join(PUBLIC_DIR, relativePath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, contents.trim() + "\n");
};

/** Kartu emoji: satu emoji besar di tengah kotak putih membulat. */
const emojiCard = (emoji: string) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <rect width="100" height="100" rx="16" fill="#ffffff"/>
  <text x="50" y="50" font-size="58" text-anchor="middle" dominant-baseline="central"
        font-family="'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif">${emoji}</text>
</svg>
`;

/** Bendera gaya sederhana: beberapa bidang warna dalam bingkai membulat. */
const flag = (bands: string[], horizontal = false) => {
  const size = 100 / bands.length;
  const rects = bands
    .map((color, index) =>
      horizontal
        ? `<rect x="0" y="${index * size}" width="100" height="${size}" fill="${color}"/>`
        : `<rect x="${index * size}" y="0" width="${size}" height="100" fill="${color}"/>`
    )
    .join("\n  ");

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <defs><clipPath id="c"><rect width="100" height="100" rx="14"/></clipPath></defs>
  <g clip-path="url(#c)">
  ${rects}
  </g>
</svg>
`;
};

/** Maskot burung sederhana dengan ekspresi yang bisa diganti. */
const mascot = (options: {
  body: string;
  eyeState: "open" | "sad" | "cross";
  beak?: string;
}) => {
  const { body, eyeState, beak = "#ff9600" } = options;

  const eye = (cx: number) => {
    if (eyeState === "cross") {
      return `<g stroke="#4b4b4b" stroke-width="4" stroke-linecap="round">
        <line x1="${cx - 6}" y1="40" x2="${cx + 6}" y2="52"/>
        <line x1="${cx + 6}" y1="40" x2="${cx - 6}" y2="52"/>
      </g>`;
    }
    return `<circle cx="${cx}" cy="46" r="9" fill="#ffffff"/>
      <circle cx="${cx}" cy="${eyeState === "sad" ? 49 : 46}" r="5" fill="#4b4b4b"/>`;
  };

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <ellipse cx="60" cy="70" rx="42" ry="40" fill="${body}"/>
  <ellipse cx="60" cy="78" rx="27" ry="26" fill="#ffffff" opacity="0.35"/>
  ${eye(45)}
  ${eye(75)}
  <path d="M60 58 l12 9 -12 9 -12 -9 z" fill="${beak}"/>
  <path d="M22 62 q-14 12 -2 22 q8 -8 10 -18 z" fill="${body}"/>
  <path d="M98 62 q14 12 2 22 q-8 -8 -10 -18 z" fill="${body}"/>
</svg>
`;
};

const heart = (color = "#ff4b4b") => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <path fill="${color}" d="M12 21s-8.5-5.4-8.5-11A5 5 0 0 1 12 6.6 5 5 0 0 1 20.5 10c0 5.6-8.5 11-8.5 11z"/>
</svg>
`;

const points = () => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <circle cx="12" cy="12" r="10" fill="#ffc800"/>
  <path fill="#ff9600" d="M12 5.5l1.9 4 4.4.6-3.2 3.1.8 4.4-3.9-2.1-3.9 2.1.8-4.4L5.7 10l4.4-.6z"/>
</svg>
`;

const unlimited = () => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <path fill="none" stroke="#ff4b4b" stroke-width="2.6" stroke-linecap="round"
        d="M8.2 8.4a3.6 3.6 0 1 0 0 7.2c2.6 0 3.4-2.4 3.8-3.6.4-1.2 1.2-3.6 3.8-3.6a3.6 3.6 0 1 1 0 7.2c-2.6 0-3.4-2.4-3.8-3.6"/>
</svg>
`;

const quests = () => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <path fill="#ce82ff" d="M12 2l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.1 6.1 20.2l1.2-6.6L2.5 9l6.6-.9z"/>
</svg>
`;

const leaderboard = () => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <rect x="3" y="12" width="5" height="9" rx="1.4" fill="#1cb0f6"/>
  <rect x="9.5" y="7" width="5" height="14" rx="1.4" fill="#58cc02"/>
  <rect x="16" y="14" width="5" height="7" rx="1.4" fill="#ffc800"/>
</svg>
`;

const learn = () => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <path fill="#58cc02" d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z"/>
  <path fill="#46a302" d="M6.5 18H19v3H6.5A1.5 1.5 0 0 1 6.5 18z"/>
</svg>
`;

const shop = () => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <path fill="#ff9600" d="M4 8h16l-1.3 11.2A2 2 0 0 1 16.7 21H7.3a2 2 0 0 1-2-1.8z"/>
  <path fill="none" stroke="#4b4b4b" stroke-width="2" stroke-linecap="round" d="M8.5 8V6.5a3.5 3.5 0 1 1 7 0V8"/>
</svg>
`;

const finishTrophy = () => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <path fill="#ffc800" d="M35 20h50v26a25 25 0 0 1-50 0z"/>
  <path fill="#ff9600" d="M52 72h16v18H52z"/>
  <rect x="38" y="90" width="44" height="12" rx="4" fill="#ff9600"/>
  <path fill="none" stroke="#ffc800" stroke-width="7" d="M35 26H24v10a14 14 0 0 0 13 14M85 26h11v10a14 14 0 0 1-13 14"/>
</svg>
`;

const main = () => {
  // Bendera kursus (urutan warna mengikuti bendera negara masing-masing).
  write("es.svg", flag(["#c60b1e", "#ffc400", "#c60b1e"], true));
  write("it.svg", flag(["#009246", "#ffffff", "#ce2b37"]));
  write("fr.svg", flag(["#002395", "#ffffff", "#ed2939"]));
  write("jp.svg", `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <defs><clipPath id="c"><rect width="100" height="100" rx="14"/></clipPath></defs>
  <g clip-path="url(#c)">
    <rect width="100" height="100" fill="#ffffff"/>
    <circle cx="50" cy="50" r="26" fill="#bc002d"/>
  </g>
</svg>
`);
  // Union Jack yang disederhanakan, dipakai untuk kursus Inggris.
  write("gb.svg", `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <defs><clipPath id="c"><rect width="100" height="100" rx="14"/></clipPath></defs>
  <g clip-path="url(#c)">
    <rect width="100" height="100" fill="#00247d"/>
    <g stroke="#ffffff" stroke-width="18">
      <line x1="0" y1="0" x2="100" y2="100"/>
      <line x1="100" y1="0" x2="0" y2="100"/>
    </g>
    <g stroke="#cf142b" stroke-width="8">
      <line x1="0" y1="0" x2="100" y2="100"/>
      <line x1="100" y1="0" x2="0" y2="100"/>
    </g>
    <rect x="40" width="20" height="100" fill="#ffffff"/>
    <rect y="40" width="100" height="20" fill="#ffffff"/>
    <rect x="44" width="12" height="100" fill="#cf142b"/>
    <rect y="44" width="100" height="12" fill="#cf142b"/>
  </g>
</svg>
`);

  // Maskot dengan berbagai ekspresi.
  write("mascot.svg", mascot({ body: "#58cc02", eyeState: "open" }));
  write("mascot_sad.svg", mascot({ body: "#7ad63a", eyeState: "sad" }));
  write("mascot_bad.svg", mascot({ body: "#ff9c9c", eyeState: "cross" }));

  // Ikon UI.
  write("heart.svg", heart());
  write("points.svg", points());
  write("unlimited.svg", unlimited());
  write("quests.svg", quests());
  write("leaderboard.svg", leaderboard());
  write("learn.svg", learn());
  write("shop.svg", shop());
  write("finish.svg", finishTrophy());

  // Kartu emoji untuk challenge SELECT. Kunci harus sama dengan slug
  // yang dihasilkan seed (lihat `slugify` di scripts/seed.ts).
  const emojis: Record<string, string> = {
    pria: "🧑",
    wanita: "👩",
    "anak-laki-laki": "👦",
    "anak-perempuan": "👧",
    teman: "🤝",
    kucing: "🐱",
    anjing: "🐶",
    burung: "🐦",
    ikan: "🐟",
    kuda: "🐴",
    roti: "🍞",
    apel: "🍎",
    nasi: "🍚",
    susu: "🥛",
    keju: "🧀",
    merah: "🟥",
    biru: "🟦",
    hijau: "🟩",
    kuning: "🟨",
    hitam: "⬛",
    satu: "1️⃣",
    dua: "2️⃣",
    tiga: "3️⃣",
    empat: "4️⃣",
    lima: "5️⃣",
    ibu: "👩‍🍼",
    ayah: "👨",
    "saudara-laki-laki": "👬",
    "saudara-perempuan": "👭",
    kakek: "👴",
    rumah: "🏠",
    pintu: "🚪",
    meja: "🪑",
    "tempat-tidur": "🛏️",
    jendela: "🪟",
    matahari: "☀️",
    hujan: "🌧️",
    salju: "❄️",
    angin: "🌬️",
    awan: "☁️",
    mobil: "🚗",
    kereta: "🚆",
    pesawat: "✈️",
    pantai: "🏖️",
    kota: "🏙️",
    hari: "🌞",
    malam: "🌙",
    minggu: "📅",
    tahun: "🗓️",
    jam: "⏰",
  };

  fs.mkdirSync(EMOJI_DIR, { recursive: true });
  for (const [slug, emoji] of Object.entries(emojis)) {
    write(path.join("emoji", `${slug}.svg`), emojiCard(emoji));
  }

  console.log(
    `Aset dibuat: ${Object.keys(emojis).length} kartu emoji + ikon & maskot di public/`
  );
};

main();
