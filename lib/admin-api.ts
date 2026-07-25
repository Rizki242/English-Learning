import { NextResponse } from "next/server";
import { asc, count, eq } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";

import db from "@/db/drizzle";
import { getIsAdmin } from "@/lib/admin";

/**
 * Pabrik route handler CRUD untuk panel admin.
 *
 * Kelima resource (courses, units, lessons, challenges, challengeOptions)
 * hanya berbeda pada tabelnya, jadi logikanya cukup ditulis sekali di sini.
 *
 * Header `Content-Range` wajib ada karena itulah cara ra-data-simple-rest
 * mengetahui jumlah total baris untuk paginasi.
 */
type AnyTable = PgTable & {
  id: import("drizzle-orm/pg-core").PgColumn;
};

const forbidden = () => new NextResponse("Unauthorized", { status: 401 });

export const createCollectionHandlers = (table: AnyTable, resource: string) => {
  const GET = async () => {
    if (!(await getIsAdmin())) return forbidden();

    const data = await db.select().from(table).orderBy(asc(table.id));
    const [{ value: total }] = await db
      .select({ value: count() })
      .from(table);

    return NextResponse.json(data, {
      headers: {
        "Content-Range": `${resource} 0-${Math.max(data.length - 1, 0)}/${total}`,
        "Access-Control-Expose-Headers": "Content-Range",
      },
    });
  };

  const POST = async (req: Request) => {
    if (!(await getIsAdmin())) return forbidden();

    const body = await req.json();
    const [data] = await db.insert(table).values(body).returning();

    return NextResponse.json(data);
  };

  return { GET, POST };
};

export const createItemHandlers = (table: AnyTable) => {
  type Context = { params: Promise<{ id: string }> };

  const GET = async (_req: Request, { params }: Context) => {
    if (!(await getIsAdmin())) return forbidden();

    const { id } = await params;
    const [data] = await db
      .select()
      .from(table)
      .where(eq(table.id, Number(id)));

    return NextResponse.json(data ?? null);
  };

  const PUT = async (req: Request, { params }: Context) => {
    if (!(await getIsAdmin())) return forbidden();

    const { id } = await params;
    const body = await req.json();

    // `id` tidak boleh ikut di-update; react-admin selalu menyertakannya.
    delete body.id;

    const [data] = await db
      .update(table)
      .set(body)
      .where(eq(table.id, Number(id)))
      .returning();

    return NextResponse.json(data);
  };

  const DELETE = async (_req: Request, { params }: Context) => {
    if (!(await getIsAdmin())) return forbidden();

    const { id } = await params;
    const [data] = await db
      .delete(table)
      .where(eq(table.id, Number(id)))
      .returning();

    return NextResponse.json(data);
  };

  return { GET, PUT, DELETE };
};
