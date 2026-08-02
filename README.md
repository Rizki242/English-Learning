# Lingo — Duolingo Clone

Platform belajar bahasa interaktif: pilih kursus, kerjakan lesson lewat peta
berkelok, kumpulkan XP, jaga nyawa (hearts), dan berlangganan Pro untuk nyawa
tak terbatas. Dilengkapi panel admin untuk mengelola konten kursus.

## Tech stack

| Bagian | Teknologi |
|---|---|
| Framework | Next.js 16 (App Router, Server Actions, Turbopack) |
| UI | React 19, Tailwind CSS 4, shadcn/ui |
| Database | Neon (PostgreSQL) + Drizzle ORM |
| Auth | Clerk |
| Pembayaran | Stripe |
| State klien | Zustand |
| Panel admin | react-admin |

## Setup

### 1. Pasang dependensi

```bash
npm install
```

### 2. Isi environment variables

```bash
cp .env.example .env
```

Lalu isi `.env`:

| Variabel | Dari mana |
|---|---|
| `DATABASE_URL` | [neon.tech](https://neon.tech) → buat project → salin **Pooled connection** string |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | [dashboard.clerk.com](https://dashboard.clerk.com) → API Keys |
| `STRIPE_API_KEY` | [dashboard.stripe.com](https://dashboard.stripe.com/test/apikeys) → Secret key (mode test) |
| `STRIPE_WEBHOOK_SECRET` | keluaran perintah `stripe listen` (lihat bagian Stripe) |
| `CLERK_ADMIN_IDS` | Clerk → Users → klik user → **User ID** (`user_xxx`). Pisahkan dengan koma untuk lebih dari satu admin |

### 3. Siapkan database

```bash
npm run db:push    # membuat tabel dari db/schema.ts
npm run db:seed    # mengisi 4 kursus + 2 unit × 5 lesson untuk kursus Spanyol
```

Cek isinya kapan saja dengan `npm run db:studio`.

### 4. Jalankan

```bash
npm run dev
```

Buka <http://localhost:3000>, daftar akun, lalu pilih kursus **Spanyol**
(kursus lain sengaja dibiarkan kosong sebagai bahan latihan mengisi lewat
panel admin).

## Perintah yang tersedia

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan mode pengembangan |
| `npm run build` | Build produksi |
| `npm run typecheck` | Cek TypeScript tanpa emit |
| `npm run lint` | ESLint |
| `npm run test` | Menjalankan test (Vitest) |
| `npm run db:push` | Sinkronkan schema ke database langsung (dev lokal) |
| `npm run db:generate` | Buat file migrasi SQL dari perubahan `db/schema.ts` |
| `npm run db:migrate` | Jalankan migrasi yang belum diterapkan (staging/produksi) |
| `npm run db:seed` | Isi ulang data contoh (menghapus data lama) |
| `npm run db:studio` | Buka Drizzle Studio |
| `npm run assets` | Regenerasi SVG placeholder di `public/` |

### Migrasi skema

Ada dua jalur, pilih sesuai konteks:

- **`db:push`** — langsung menyamakan skema database dengan `db/schema.ts`
  tanpa riwayat. Cepat, cocok untuk iterasi di database dev lokal (seperti
  langkah 3 di atas).
- **`db:generate` + `db:migrate`** — bikin file SQL bernomor urut di
  `./drizzle` yang bisa direview, di-commit, dan dijalankan berurutan.
  Pakai jalur ini untuk staging/produksi atau database bersama, supaya ada
  jejak & bisa di-rollback secara manual.

Setelah mengubah `db/schema.ts`:

```bash
npm run db:generate -- --name deskripsi_singkat
npm run db:migrate            # terapkan ke database yang dituju .env
```

Jangan jalankan `db:migrate` ke database yang tabelnya sudah dibuat lewat
`db:push` sebelumnya — migrasi awal (`0000_initial_schema.sql`) berisi
`CREATE TABLE` dan akan gagal karena tabelnya sudah ada. Migrasi hanya
untuk database yang riwayatnya memang dikelola lewat jalur ini sejak awal.

## Stripe (langganan Pro)

Untuk menguji pembayaran di lokal, jalankan di terminal terpisah:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Salin `whsec_...` yang muncul ke `STRIPE_WEBHOOK_SECRET`, lalu buka `/shop` →
**upgrade**. Gunakan kartu tes `4242 4242 4242 4242` dengan tanggal kedaluwarsa
dan CVC bebas.

## Panel admin

Buka `/admin` dengan akun yang user id-nya tercantum di `CLERK_ADMIN_IDS`.
Dari sini kamu bisa menambah kursus, unit, lesson, challenge, dan pilihan
jawaban. Konten baru langsung muncul di `/learn`.

Urutan pembuatan konten: **Kursus → Unit → Lesson → Challenge → Pilihan jawaban**
(setiap challenge butuh tepat satu pilihan dengan `correct` bernilai true).

## Struktur proyek

```
actions/         Server actions (progres user, challenge, langganan)
app/
  (marketing)/   Landing page
  (auth)/        Halaman sign-in & sign-up Clerk
  (main)/        Halaman dengan sidebar: learn, courses, leaderboard, quests, shop
  lesson/        Layar kuis full-screen
  admin/         Panel admin (react-admin, dimuat tanpa SSR)
  api/           REST API untuk panel admin + webhook Stripe
components/      Komponen bersama (sidebar, modal, wrapper)
db/              Schema, koneksi Drizzle, dan seluruh query
hooks/           Hook kustom (pemutar efek suara)
scripts/         Seed database & generator aset
store/           Store Zustand untuk modal
proxy.ts         Middleware Clerk (Next 16 menamainya proxy, bukan middleware)
```

## Catatan tentang aset

Gambar di `public/` adalah SVG placeholder yang dihasilkan
`scripts/generate-assets.ts`, dan efek suaranya adalah nada sintetis. Silakan
ganti dengan aset sungguhan (misalnya paket karakter CC0 dari
[kenney.nl](https://kenney.nl)) — cukup pertahankan nama filenya, tidak ada kode
lain yang perlu diubah.

Kolom `audioSrc` pada pilihan jawaban sengaja dibiarkan kosong. Kalau ingin ada
pengucapan kata, isi kolom itu lewat panel admin dengan path ke file audio di
`public/`.

## Deploy ke Vercel

1. Push repo ini ke GitHub, lalu import di Vercel.
2. Salin semua variabel dari `.env` ke **Project Settings → Environment Variables**,
   dengan `NEXT_PUBLIC_APP_URL` diganti menjadi domain produksimu.
3. Di Stripe Dashboard, buat webhook endpoint ke
   `https://<domain-kamu>/api/webhooks/stripe` dengan event
   `checkout.session.completed` dan `invoice.payment_succeeded`, lalu salin
   signing secret-nya ke `STRIPE_WEBHOOK_SECRET` di Vercel.
