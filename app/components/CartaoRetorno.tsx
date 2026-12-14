import type { ReactNode } from "react";
import { CONSULTORIO } from "@/lib/consultorio";
import { Monograma } from "./ui";

type Linha = { rotulo: string; valor?: string };
type Carimbo = { texto: string; tom: "ok" | "espera" | "cancelado" };

/** O cartãozinho de papel que o dentista entrega com a data do retorno. Usado no topo, no agendamento e no link do paciente. */
export function CartaoRetorno({
  titulo = "Cartão de retorno",
  linhas,
  carimbo,
  children,
  className = "",
}: {
  titulo?: string;
  linhas: Linha[];
  carimbo?: Carimbo;
  children?: ReactNode;
  className?: string;
}) {
  const tom =
    carimbo?.tom === "ok" ? "border-ok text-ok" : carimbo?.tom === "cancelado" ? "border-pedra text-pedra" : "border-coral-e text-coral-e";
  return (
    <div className={`cartao px-6 pb-6 pt-5 sm:px-8 ${className}`}>
      <div className="flex items-start justify-between gap-4 border-b border-grafite/15 pb-4">
        <Monograma compacto />
        <div className="text-right">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-pedra">{titulo}</p>
          <p className="text-[0.72rem] text-pedra">{CONSULTORIO.cro}</p>
        </div>
      </div>
      <dl className="mt-2">
        {linhas.map((l) => (
          <div key={l.rotulo} className="preencher flex items-baseline gap-3 py-2.5">
            <dt className="w-20 shrink-0 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-pedra">{l.rotulo}</dt>
            <dd className={`min-h-7 font-title text-[1.15rem] italic ${l.valor ? "text-grafite" : "text-pedra-2"}`}>{l.valor || "—"}</dd>
          </div>
        ))}
      </dl>
      {carimbo && (
        <p
          key={carimbo.texto}
          className={`carimbo mt-5 inline-block -rotate-3 border-2 px-3 py-1 text-[0.72rem] font-bold uppercase tracking-[0.2em] ${tom}`}
        >
          {carimbo.texto}
        </p>
      )}
      {children}
    </div>
  );
}
