"use client";

import { useState } from "react";

type Stabilimento = { id: number; nome: string };

export default function AddConsumoForm({ stabilimenti }: { stabilimenti: Stabilimento[] }) {
  const [idStab, setIdStab] = useState(stabilimenti[0]?.id ?? 1);
  const [data, setData] = useState("2025-01-21");
  const [kwh, setKwh] = useState("");
  const [costo, setCosto] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);

    const res = await fetch("/api/consumi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id_stabilimento: idStab,
        data,
        valore_kwh: Number(kwh),
        costo_stimato: Number(costo),
      }),
    });

    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setStatus(j.error || "Errore inserimento");
      return;
    }

    setStatus("Inserito ✅ (ricarica la pagina per vedere il nuovo record)");
    setKwh("");
    setCosto("");
  }

  return (
    <form onSubmit={onSubmit} className="mt-4 rounded-xl border p-4">
      <h2 className="text-lg font-semibold">Nuova rilevazione</h2>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <label className="text-sm">
          Stabilimento
          <select
            className="mt-1 w-full rounded-md border p-2"
            value={idStab}
            onChange={(e) => setIdStab(Number(e.target.value))}
          >
            {stabilimenti.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nome}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm">
          Data
          <input
            className="mt-1 w-full rounded-md border p-2"
            type="date"
            value={data}
            onChange={(e) => setData(e.target.value)}
          />
        </label>

        <label className="text-sm">
          kWh
          <input
            className="mt-1 w-full rounded-md border p-2"
            inputMode="decimal"
            value={kwh}
            onChange={(e) => setKwh(e.target.value)}
            placeholder="es. 450.5"
            required
          />
        </label>

        <label className="text-sm">
          Costo stimato (€)
          <input
            className="mt-1 w-full rounded-md border p-2"
            inputMode="decimal"
            value={costo}
            onChange={(e) => setCosto(e.target.value)}
            placeholder="es. 112.62"
            required
          />
        </label>
      </div>

      <button className="mt-4 rounded-md bg-black text-white px-4 py-2">
        Inserisci
      </button>

      {status && <p className="mt-2 text-sm text-gray-700">{status}</p>}
    </form>
  );
}
