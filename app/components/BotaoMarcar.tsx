"use client";

import type { ReactNode } from "react";
import { escolherHorario } from "./ProximosHorarios";

/** Leva ao agendamento já com o motivo escolhido. */
export default function BotaoMarcar({ motivo, className, children }: { motivo: string; className: string; children: ReactNode }) {
  return (
    <a
      href="#agendar"
      onClick={(e) => {
        e.preventDefault();
        escolherHorario({ motivo });
      }}
      className={className}
    >
      {children}
    </a>
  );
}
