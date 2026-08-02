import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { migrate } from "drizzle-orm/neon-http/migrator";

config({ path: ".env" });

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

/**
 * Menjalankan file SQL di ./drizzle secara berurutan (hanya yang belum
 * pernah dijalankan, dilacak lewat tabel __drizzle_migrations). Dipakai
 * untuk deploy ke environment bersama/produksi -- untuk iterasi cepat di
 * database dev lokal, tetap pakai `npm run db:push`.
 */
migrate(db, { migrationsFolder: "./drizzle" })
  .then(() => {
    console.log("Migrasi selesai.");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Migrasi gagal:", error);
    process.exit(1);
  });
