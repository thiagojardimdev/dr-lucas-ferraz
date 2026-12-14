"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { agora, arquivoCalendario, type ConsultaPublica, dataExtenso, horaFala } from "@/lib/agenda";
import { CONSULTORIO, motivoPorId, zapLink } from "@/lib/consultorio";
import { botaoLinha, botaoZap, IconeZap } from "./ui";

const CHAVE = "pm-horarios";
type Guardado = { token: string; data: string; inicio: string };

/** Lembrança neste aparelho dos horários marcados (só o código do link, data e hora). */
export function lerHorariosGuardados(): Guardado[] {
  try {
    const l = JSON.parse(localStorage.getItem(CHAVE) ?? "[]");
    const hoje = agora().data;
    return Array.isArray(l) ? l.filter((g: Guardado) => typeof g?.token === "string" && g.data >= hoje).slice(0, 4) : [];
  } catch {
    return [];
  }
}

const VAZIO: Guardado[] = [];
let cache: Guardado[] | null = null;
const ouvintes = new Set<() => void>();
const avisarOuvintes = () => {
  cache = null;
  ouvintes.forEach((f) => f());
};

/** Horários guardados neste aparelho, atualizados quando se marca ou desmarca. */
export function useHorariosGuardados() {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => (cache ??= lerHorariosGuardados()),
    () => VAZIO,
  );
}

export function guardarHorario(g: Guardado) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify([g, ...lerHorariosGuardados().filter((x) => x.token !== g.token)].slice(0, 4)));
  } catch {}
  avisarOuvintes();
}

export function esquecerHorario(token: string) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(lerHorariosGuardados().filter((x) => x.token !== token)));
  } catch {}
  avisarOuvintes();
}

/** Botões do cartão: salvar no calendário, guardar o link e (logo depois de marcar) avisar o consultório. */
export function AcoesDoCartao({ token, consulta, avisarConsultorio = false }: { token: string; consulta: ConsultaPublica; avisarConsultorio?: boolean }) {
  const [copiado, setCopiado] = useState(false);
  const link = typeof window === "undefined" ? "" : `${window.location.origin}/meu-horario#${token}`;
  const motivo = motivoPorId(consulta.motivo)?.nome ?? "Consulta";
  const local = `${CONSULTORIO.nome}, ${CONSULTORIO.endereco.rua}, ${CONSULTORIO.endereco.cidade} - ${CONSULTORIO.endereco.uf}`;

  const calendario = () => {
    const ics = arquivoCalendario(consulta, `${motivo} · Dr. Lucas Andrade Ferraz`, local, `Ver ou desmarcar: ${link}`);
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `consulta-${consulta.data}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      window.prompt("Copie o link do seu horário:", link);
    }
  };

  const mensagem = `Olá! Acabei de agendar pelo site: ${motivo}, ${dataExtenso(consulta.data)} às ${horaFala(consulta.inicio)}. Nome: ${consulta.primeiroNome}.`;

  return (
    <div className="mt-6 space-y-3">
      {avisarConsultorio && (
        <a href={zapLink(mensagem)} target="_blank" rel="noopener noreferrer" className={`${botaoZap} w-full`}>
          <IconeZap className="h-5 w-5" /> Avisar o consultório no WhatsApp
        </a>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={calendario} className={`${botaoLinha} w-full`}>
          Salvar no calendário
        </button>
        <button type="button" onClick={copiar} className={`${botaoLinha} w-full`} aria-live="polite">
          {copiado ? "Link copiado!" : "Copiar link do horário"}
        </button>
      </div>
      <p className="text-[0.82rem] leading-snug text-pedra">
        Guarde o link: é por ele que você confere ou desmarca. {avisarConsultorio && <Link href={`/meu-horario#${token}`} className="font-semibold underline underline-offset-4">Abrir agora</Link>}
      </p>
    </div>
  );
}
