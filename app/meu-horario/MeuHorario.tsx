"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { type ConsultaPublica, dataExtenso, horaFala } from "@/lib/agenda";
import { motivoPorId, zapLink } from "@/lib/consultorio";
import { CartaoRetorno } from "../components/CartaoRetorno";
import { AcoesDoCartao, esquecerHorario } from "../components/acoes";
import { botaoEscuro, botaoLinha, IconeZap } from "../components/ui";

const CARIMBO = {
  pendente: { texto: "Aguardando confirmação", tom: "espera" },
  confirmado: { texto: "Confirmada", tom: "ok" },
  atendido: { texto: "Atendida", tom: "ok" },
  faltou: { texto: "Não compareceu", tom: "cancelado" },
  cancelado: { texto: "Desmarcada", tom: "cancelado" },
} as const;

/** O código vem depois do # do link: o navegador não o envia ao servidor nem a outros sites. */
export default function MeuHorario() {
  const token = useSyncExternalStore(
    (f) => {
      window.addEventListener("hashchange", f);
      return () => window.removeEventListener("hashchange", f);
    },
    () => window.location.hash.slice(1),
    () => null,
  );
  const [c, setC] = useState<ConsultaPublica | null>(null);
  const [erro, setErro] = useState("");
  const [confirmando, setConfirmando] = useState(false);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    const t = token;
    if (!t) return;
    fetch("/api/agendamentos/meu", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: t }) })
      .then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (r.ok) setC(j.consulta);
        else {
          setErro(j.error ?? "Não foi possível abrir este horário.");
          if (r.status === 404) esquecerHorario(t);
        }
      })
      .catch(() => setErro("Sem conexão. Tente de novo."));
  }, [token]);

  const desmarcar = async () => {
    if (!token) return;
    setOcupado(true);
    setErro("");
    const r = await fetch("/api/agendamentos/meu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, acao: "cancelar" }),
    }).catch(() => null);
    const j = await r?.json().catch(() => ({}));
    setOcupado(false);
    setConfirmando(false);
    if (r?.ok) {
      setC(j.consulta);
      esquecerHorario(token);
    } else setErro(j?.error ?? "Não foi possível desmarcar agora.");
  };

  if (token === null) return <p className="text-pedra">Carregando…</p>;

  if (!token || (!c && erro)) {
    return (
      <div>
        <p className="legenda text-pedra">Meu horário</p>
        <h1 className="mt-4 font-title text-4xl font-bold italic">{token ? "Horário não encontrado" : "Abra pelo link do seu horário"}</h1>
        <p className="mt-4 text-pedra">
          {token ? erro : "Quando você marca pelo site, recebe um link só seu. Abra por ele para conferir ou desmarcar."} Se precisar, fale com o consultório.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/#agendar" className={botaoEscuro}>
            Marcar um horário
          </Link>
          <a href={zapLink("Olá! Preciso de ajuda com meu horário.")} target="_blank" rel="noopener noreferrer" className={botaoLinha}>
            <IconeZap className="h-5 w-5 text-zap" /> WhatsApp
          </a>
        </div>
      </div>
    );
  }

  if (!c) return <p className="text-pedra" aria-live="polite">Abrindo seu horário…</p>;

  const motivo = motivoPorId(c.motivo)?.nome ?? "Consulta";
  const ativo = c.status === "pendente" || c.status === "confirmado";
  return (
    <div>
      <p className="legenda text-pedra">Meu horário</p>
      <h1 className="mt-4 font-title text-4xl font-bold italic">Olá, {c.primeiroNome}.</h1>
      <CartaoRetorno
        className="mt-8"
        linhas={[
          { rotulo: "Paciente", valor: c.primeiroNome },
          { rotulo: "Motivo", valor: motivo },
          { rotulo: "Dia", valor: dataExtenso(c.data) },
          { rotulo: "Hora", valor: horaFala(c.inicio) },
        ]}
        carimbo={{ ...CARIMBO[c.status] }}
      >
        {ativo && <AcoesDoCartao token={token} consulta={c} />}
      </CartaoRetorno>

      {erro && (
        <p role="alert" className="mt-5 border-l-2 border-coral-e bg-coral-claro/60 px-3 py-2 text-coral-e">
          {erro}
        </p>
      )}

      {ativo && c.podeCancelar && (
        <div className="mt-8 border-t border-grafite/15 pt-6">
          {!confirmando ? (
            <button type="button" onClick={() => setConfirmando(true)} className="font-semibold text-coral-e underline underline-offset-4">
              Preciso desmarcar
            </button>
          ) : (
            <div role="group" aria-label="Confirmar desmarcação">
              <p className="font-medium">Desmarcar {motivo.toLowerCase()} de {dataExtenso(c.data)} às {horaFala(c.inicio)}?</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" onClick={desmarcar} disabled={ocupado} className={botaoEscuro}>
                  {ocupado ? "Desmarcando…" : "Sim, desmarcar"}
                </button>
                <button type="button" onClick={() => setConfirmando(false)} className={botaoLinha}>
                  Manter horário
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      {ativo && !c.podeCancelar && (
        <p className="mt-8 border-t border-grafite/15 pt-6 text-pedra">
          Para desmarcar ou mudar o horário agora,{" "}
          <a href={zapLink(`Olá! Preciso falar sobre meu horário de ${dataExtenso(c.data)} às ${horaFala(c.inicio)}.`)} target="_blank" rel="noopener noreferrer" className="font-semibold text-zap underline underline-offset-4">
            fale pelo WhatsApp
          </a>
          .
        </p>
      )}
      {c.status === "cancelado" && (
        <Link href="/#agendar" className={`${botaoEscuro} mt-8`}>
          Marcar novo horário
        </Link>
      )}
    </div>
  );
}
