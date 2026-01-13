import { NextResponse } from "next/server";
import { db } from "../../../lib/db";

export async function GET() {
  try {
    const [rows] = await db.query(
      `
      SELECT 
        c.id,
        c.id_stabilimento,
        s.nome AS stabilimento_nome,
        s.localita,
        s.kpi_obiettivo,
        c.data,
        c.valore_kwh,
        c.costo_stimato
      FROM tbl_consumi c
      JOIN tbl_stabilimenti s ON s.id = c.id_stabilimento
      ORDER BY c.data DESC, c.id DESC
      LIMIT 200
      `
    );

    return NextResponse.json({ data: rows });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Errore nel recupero dati" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const id_stabilimento = Number(body.id_stabilimento);
    const data = String(body.data);
    const valore_kwh = Number(body.valore_kwh);
    const costo_stimato = Number(body.costo_stimato);

    if (!id_stabilimento || !data || Number.isNaN(valore_kwh) || Number.isNaN(costo_stimato)) {
      return NextResponse.json({ error: "Dati non validi" }, { status: 400 });
    }

    const [result] = await db.execute(
      `
      INSERT INTO tbl_consumi (id_stabilimento, data, valore_kwh, costo_stimato)
      VALUES (?, ?, ?, ?)
      `,
      [id_stabilimento, data, valore_kwh, costo_stimato]
    );

    return NextResponse.json({ ok: true, result });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Errore inserimento" }, { status: 500 });
  }
}
