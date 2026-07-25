import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL belum diisi. Salin .env.example menjadi .env.");
}

const sql = neon(process.env.DATABASE_URL);

const db = drizzle(sql, { schema });

export default db;
