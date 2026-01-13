import { db } from "@/lib/db";
import AddConsumoForm from "@/components/AddConsumoForm";

type Stabilimento = {
  id: number;
  nome: string;
  localita: string;
  kpi_obiettivo: string | number;
};

type ConsumoRow = {
  id: number;
  stabilimento_nome: string;
  localita: string;
  data: string;
  valore_kwh: string | number;
  costo_stimato: string | number;
};

async function getStabilimenti(): Promise<Stabilimento[]> {
  const [rows] = await db.query(`
    SELECT id, nome, localita, kpi_obiettivo
    FROM stabilimenti
    ORDER BY id ASC
  `);

  return rows as Stabilimento[];
}

async function getConsumi(): Promise<ConsumoRow[]> {
  const [rows] = await db.query(`
    SELECT
      c.id,
      s.nome AS stabilimento_nome,
      s.localita,
      DATE_FORMAT(c.data, '%Y-%m-%d') AS data,
      c.valore_kwh,
      c.costo_stimato
    FROM consumi c
    JOIN stabilimenti s ON s.id = c.id_stabilimento
    ORDER BY c.data DESC, c.id DESC
    LIMIT 200
  `);

  return rows as ConsumoRow[];
}

export default async function Page() {
  const stabilimenti = await getStabilimenti();
  const consumi = await getConsumi();

  return (
    <main className="min-h-screen p-6">
      <h1 className="text-2xl font-bold">EcoMetrics Dashboard</h1>
      <p className="text-sm text-gray-600 mt-1">
        Monitoraggio consumi energetici e KPI per stabilimento
      </p>

      {/* Griglia Stabilimenti */}
      <section className="mt-6">
        <h2 className="text-lg font-semibold">Stabilimenti</h2>

        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stabilimenti.map((s) => (
            <div key={s.id} className="rounded-xl border p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold">{s.nome}</h3>
                  <p className="text-sm text-gray-600">{s.localita}</p>
                </div>
                <span className="shrink-0 text-xs rounded-full bg-gray-100 px-2 py-1">
                  KPI: {s.kpi_obiettivo} kWh/g
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Form inserimento (CRUD - CREATE) */}
      <section className="mt-8">
        <AddConsumoForm
          stabilimenti={stabilimenti.map((s) => ({ id: s.id, nome: s.nome }))}
        />
      </section>

      {/* Tabella Consumi */}
      <section className="mt-8">
        <h2 className="text-lg font-semibold">Consumi (ultimi record)</h2>

        <div className="mt-3 overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="text-left">
                <th className="p-3">Data</th>
                <th className="p-3">Stabilimento</th>
                <th className="p-3">Località</th>
                <th className="p-3">kWh</th>
                <th className="p-3">Costo (€)</th>
              </tr>
            </thead>

            <tbody>
              {consumi.length === 0 ? (
                <tr>
                  <td className="p-3 text-gray-500" colSpan={5}>
                    Nessun dato disponibile
                  </td>
                </tr>
              ) : (
                consumi.map((c) => (
                  <tr key={c.id} className="border-t">
                    <td className="p-3">{c.data}</td>
                    <td className="p-3">{c.stabilimento_nome}</td>
                    <td className="p-3">{c.localita}</td>
                    <td className="p-3">{c.valore_kwh}</td>
                    <td className="p-3">{c.costo_stimato}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
