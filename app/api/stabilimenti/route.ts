import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const [rows] = await db.query(`
      SELECT id, nome, localita, kpi_obiettivo
      FROM stabilimenti
      ORDER BY id ASC
    `);

    return NextResponse.json({ data: rows });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Errore nel recupero stabilimenti" }, { status: 500 });
  }
}
