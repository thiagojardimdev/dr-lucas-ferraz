"use client";

import { useEffect, useState } from "react";

/** Horário de atendimento lido da mesma configuração que alimenta a agenda (o consultório ajusta no painel). */
export default function HorarioAtendimento() {
  const [linhas, setLinhas] = useState<{ dias: string; horas: string }[] | null>(null);
  useEffect(() => {
    fetch("/api/horarios?dias=1", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => setLinhas(j.horario))
      .catch(() => setLinhas([]));
  }, []);
  if (!linhas) return <p className="text-porcelana/70">Carregando…</p>;
  if (!linhas.length) return <p className="text-porcelana/80">Consulte pelo WhatsApp.</p>;
  return (
    <ul className="space-y-1">
      {linhas.map((l) => (
        <li key={l.dias} className="flex flex-wrap gap-x-3">
          <span className="font-semibold">{l.dias}</span>
          <span className="text-porcelana/85">{l.horas}</span>
        </li>
      ))}
    </ul>
  );
}
