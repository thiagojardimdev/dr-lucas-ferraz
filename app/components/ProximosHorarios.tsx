"use client";

import { useEffect, useState } from "react";
import { dataCurta, DIAS_CURTOS, diaDaSemana, horaFala } from "@/lib/agenda";
import { CONSULTORIO } from "@/lib/consultorio";
import { Monograma, Seta } from "./ui";

type Resp = { hoje: string; dias: { data: string; livres: string[] }[] };

export const escolherHorario = (detalhe: { motivo: string; data?: string; inicio?: string }) => {
  window.dispatchEvent(new CustomEvent("pm:escolher", { detail: detalhe }));
  document.getElementById("agendar")?.scrollIntoView({ behavior: "smooth", block: "start" });
};

const rotuloDia = (d: string, hoje: string) => {
  if (d === hoje) return "Hoje";
  const amanha = new Date(Date.parse(`${hoje}T12:00:00Z`) + 86400000).toISOString().slice(0, 10);
  if (d === amanha) return "Amanhã";
  return `${DIAS_CURTOS[diaDaSemana(d)]}, ${dataCurta(d)}`;
};

/** Cartão do topo com os três próximos horários livres de verdade, vindos da agenda. */
export default function ProximosHorarios() {
  const [r, setR] = useState<Resp | null>(null);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    fetch("/api/horarios?proximos=3", { cache: "no-store" })
      .then((x) => (x.ok ? x.json() : Promise.reject()))
      .then(setR)
      .catch(() => setFalhou(true));
  }, []);

  const lista = r?.dias.flatMap((d) => d.livres.map((h) => ({ data: d.data, h }))) ?? [];

  return (
    <div className="cartao px-6 pb-6 pt-5 sm:px-8">
      <div className="flex items-start justify-between gap-4 border-b border-grafite/15 pb-4">
        <Monograma compacto />
        <div className="text-right">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-pedra">Cartão de retorno</p>
          <p className="text-[0.72rem] text-pedra">{CONSULTORIO.cro}</p>
        </div>
      </div>
      <h2 className="mt-5 font-title text-2xl font-semibold italic">Próximos horários livres</h2>
      <p className="mt-1 text-[0.9rem] text-pedra">Avaliação de 30 minutos. Toque para marcar.</p>

      <ul className="mt-4" aria-live="polite" aria-busy={!r && !falhou}>
        {!r && !falhou &&
          [0, 1, 2].map((i) => (
            <li key={i} className="preencher py-3">
              <span className="block h-6 w-2/3 animate-pulse rounded-sm bg-esmalte" />
            </li>
          ))}
        {lista.map(({ data, h }) => (
          <li key={data + h} className="preencher">
            <button
              type="button"
              onClick={() => escolherHorario({ motivo: "avaliacao", data, inicio: h })}
              className="group flex w-full items-baseline justify-between gap-3 py-3 text-left"
            >
              <span className="text-[0.95rem] font-medium text-pedra">{r && rotuloDia(data, r.hoje)}</span>
              <span className="flex items-center gap-2 font-title text-[1.35rem] italic transition-colors group-hover:text-coral-e">
                {horaFala(h)}
                <Seta className="h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" />
              </span>
            </button>
          </li>
        ))}
        {r && !lista.length && <li className="preencher py-3 text-pedra">Agenda cheia nos próximos dias. Fale pelo WhatsApp.</li>}
        {falhou && <li className="preencher py-3 text-pedra">Veja os horários na agenda logo abaixo.</li>}
      </ul>

      <a href="#agendar" className="mt-5 inline-flex items-center gap-2 text-[0.92rem] font-semibold underline decoration-coral decoration-2 underline-offset-4">
        Ver todos os horários <Seta className="h-4 w-4" />
      </a>
    </div>
  );
}
