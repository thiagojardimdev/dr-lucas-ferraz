"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useId, useRef, useState } from "react";
import { type ConsultaPublica, dataCurta, dataExtenso, DIAS_CURTOS, diaDaSemana, horaFala, paraMin } from "@/lib/agenda";
import { CONSULTORIO, MOTIVOS, motivoPorId, zapLink } from "@/lib/consultorio";
import { CartaoRetorno } from "./CartaoRetorno";
import { AcoesDoCartao, guardarHorario, useHorariosGuardados } from "./acoes";
import { botaoEscuro, botaoLinha, IconeZap } from "./ui";

type Horarios = {
  hoje: string;
  motivo: string;
  dias: { data: string; livres: string[] }[];
  aviso: string;
  confirmacaoAutomatica: boolean;
  cancelamentoHoras: number;
};
type Pre = { motivo: string; data?: string; inicio?: string };

const campo =
  "mt-1.5 w-full rounded-[2px] border border-grafite/25 bg-papel px-3.5 py-3 text-grafite placeholder-pedra-2 outline-none transition focus:border-grafite focus:ring-2 focus:ring-coral/40";

const mascaraTelefone = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

const turnos = (livres: string[]) =>
  [
    { nome: "Manhã", lista: livres.filter((h) => paraMin(h) < 720) },
    { nome: "Tarde", lista: livres.filter((h) => paraMin(h) >= 720 && paraMin(h) < 1080) },
    { nome: "Noite", lista: livres.filter((h) => paraMin(h) >= 1080) },
  ].filter((t) => t.lista.length);

/** Agendamento com horários reais: motivo → dia → horário → dados. O cartão de retorno ao lado vai se preenchendo. */
export default function Agendar() {
  const uid = useId();
  const [motivo, setMotivo] = useState<string>("");
  const [h, setH] = useState<Horarios | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [data, setData] = useState("");
  const [inicio, setInicio] = useState("");
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [obs, setObs] = useState("");
  const [aceite, setAceite] = useState(false);
  const [isca, setIsca] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [feito, setFeito] = useState<{ token: string; consulta: ConsultaPublica } | null>(null);
  const guardados = useHorariosGuardados();
  const pre = useRef<Pre | null>(null);
  const passoDados = useRef<HTMLDivElement>(null);
  const caixaResultado = useRef<HTMLDivElement>(null);

  const carregar = useCallback(async (m: string) => {
    setCarregando(true);
    try {
      const r = await fetch(`/api/horarios?dias=31&motivo=${m}`, { cache: "no-store" });
      if (!r.ok) throw new Error();
      const j: Horarios = await r.json();
      setH(j);
      const p = pre.current;
      pre.current = null;
      const primeiro = j.dias.find((d) => d.livres.length)?.data ?? "";
      if (p?.data && j.dias.some((d) => d.data === p.data && p.inicio && d.livres.includes(p.inicio))) {
        setData(p.data);
        setInicio(p.inicio!);
        setTimeout(() => passoDados.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 350);
      } else {
        if (p?.inicio) setErro("Esse horário acabou de ser ocupado. Escolha outro, por favor.");
        setData((atual) => (j.dias.some((d) => d.data === atual && d.livres.length) ? atual : primeiro));
        setInicio("");
      }
    } catch {
      setH(null);
      setErro("Não conseguimos carregar a agenda agora. Tente de novo ou fale pelo WhatsApp.");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    const ouvir = (e: Event) => {
      const d = (e as CustomEvent<Pre>).detail;
      setFeito(null);
      setErro("");
      pre.current = d;
      setMotivo(d.motivo);
      void carregar(d.motivo);
    };
    window.addEventListener("pm:escolher", ouvir);
    return () => window.removeEventListener("pm:escolher", ouvir);
  }, [carregar]);

  const escolherMotivo = (m: string) => {
    setErro("");
    setMotivo(m);
    setInicio("");
    void carregar(m);
  };

  const dia = h?.dias.find((d) => d.data === data);
  const mot = motivoPorId(motivo);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setErro("");
    if (!mot || !data || !inicio) return setErro("Escolha o motivo, o dia e o horário.");
    setEnviando(true);
    try {
      const r = await fetch("/api/agendamentos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ motivo, data, inicio, nome, telefone, obs, aceite, site: isca }),
      });
      if (r.status === 204) return;
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        setErro(j.error ?? "Não foi possível agendar agora. Tente de novo.");
        if (r.status === 409) {
          setInicio("");
          void carregar(motivo);
        }
        return;
      }
      guardarHorario({ token: j.token, data, inicio });
      setFeito(j);
      setTimeout(() => caixaResultado.current?.focus(), 50);
    } catch {
      setErro("Sem conexão. Confira a internet e tente de novo.");
    } finally {
      setEnviando(false);
    }
  };

  const recomecar = () => {
    setFeito(null);
    setInicio("");
    setObs("");
    void carregar(motivo);
  };

  if (feito) {
    const c = feito.consulta;
    return (
      <div ref={caixaResultado} tabIndex={-1} className="mx-auto max-w-xl outline-none" aria-live="polite">
        <p className="legenda text-coral-e">Horário reservado</p>
        <h3 className="mt-3 font-title text-3xl font-semibold italic sm:text-4xl">Pronto, {c.primeiroNome}! Seu horário está guardado.</h3>
        <p className="mt-3 text-pedra">
          {c.status === "confirmado"
            ? "Sua consulta já está confirmada."
            : "O consultório vai confirmar pelo WhatsApp. Até lá, o horário fica reservado para você."}
        </p>
        <CartaoRetorno
          className="mt-8"
          linhas={[
            { rotulo: "Paciente", valor: c.primeiroNome },
            { rotulo: "Motivo", valor: motivoPorId(c.motivo)?.nome },
            { rotulo: "Dia", valor: dataExtenso(c.data) },
            { rotulo: "Hora", valor: horaFala(c.inicio) },
          ]}
          carimbo={c.status === "confirmado" ? { texto: "Confirmada", tom: "ok" } : { texto: "Aguardando confirmação", tom: "espera" }}
        >
          <AcoesDoCartao token={feito.token} consulta={c} avisarConsultorio />
        </CartaoRetorno>
        <button type="button" onClick={recomecar} className="mt-6 text-[0.95rem] font-semibold underline decoration-coral decoration-2 underline-offset-4">
          Marcar outro horário
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:gap-14" noValidate>
      <div className="min-w-0 space-y-10">
        {guardados.length > 0 && (
          <p className="border-l-2 border-coral bg-papel px-4 py-3 text-[0.95rem]">
            Você já marcou {guardados.length > 1 ? "horários" : "um horário"} por este aparelho:{" "}
            {guardados.map((g, i) => (
              <span key={g.token}>
                {i > 0 && " · "}
                <Link href={`/meu-horario#${g.token}`} className="font-semibold underline decoration-coral underline-offset-4">
                  {dataCurta(g.data)} às {horaFala(g.inicio)}
                </Link>
              </span>
            ))}
          </p>
        )}

        <fieldset className="min-w-0">
          <legend className="flex items-baseline gap-3 font-title text-2xl font-semibold">
            <span className="italic text-coral-e">1.</span> O que você precisa?
          </legend>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {MOTIVOS.map((m) => (
              <label key={m.id} className="group relative cursor-pointer">
                <input
                  type="radio"
                  name={`${uid}-motivo`}
                  value={m.id}
                  checked={motivo === m.id}
                  onChange={() => escolherMotivo(m.id)}
                  className="peer sr-only"
                />
                <span className="block h-full border border-grafite/20 bg-papel px-4 py-4 transition peer-checked:border-grafite peer-checked:bg-grafite peer-checked:text-porcelana peer-focus-visible:ring-2 peer-focus-visible:ring-coral group-hover:border-grafite/60">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-semibold">{m.nome}</span>
                    <span className="text-[0.78rem] opacity-75">{m.dur} min</span>
                  </span>
                  <span className="mt-1 block text-[0.88rem] leading-snug opacity-80">{m.detalhe}</span>
                </span>
              </label>
            ))}
          </div>
          <p className="mt-4 text-[0.92rem] text-pedra">
            Está com dor ou é urgência?{" "}
            <a
              href={zapLink("Olá! Estou com dor / urgência e preciso de atendimento.")}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-zap underline underline-offset-4"
            >
              Fale agora pelo WhatsApp
            </a>
            , sem esperar pela agenda.
          </p>
        </fieldset>

        {motivo && (
          <fieldset className="min-w-0" aria-busy={carregando}>
            <legend className="flex items-baseline gap-3 font-title text-2xl font-semibold">
              <span className="italic text-coral-e">2.</span> Escolha o dia
            </legend>
            {h?.aviso && <p className="mt-3 border-l-2 border-coral bg-papel px-4 py-2 text-[0.95rem]">{h.aviso}</p>}
            {carregando && !h ? (
              <p className="mt-5 text-pedra">Carregando a agenda…</p>
            ) : h ? (
              <div className="rolagem relative -mx-4 mt-5 flex snap-x gap-2 overflow-x-auto px-4 pb-3 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
                {h.dias.map((d) => {
                  const vazio = !d.livres.length;
                  return (
                    <label key={d.data} className={`relative snap-start ${vazio ? "cursor-not-allowed" : "cursor-pointer"}`}>
                      <input
                        type="radio"
                        name={`${uid}-dia`}
                        value={d.data}
                        checked={data === d.data}
                        disabled={vazio}
                        onChange={() => {
                          setData(d.data);
                          setInicio("");
                          setErro("");
                        }}
                        className="peer sr-only"
                      />
                      <span
                        className={`flex w-[4.4rem] flex-col items-center border py-2.5 transition peer-checked:border-grafite peer-checked:bg-grafite peer-checked:text-porcelana peer-focus-visible:ring-2 peer-focus-visible:ring-coral ${
                          vazio ? "border-transparent text-pedra-2 line-through decoration-1" : "border-grafite/20 bg-papel hover:border-grafite/60"
                        }`}
                        aria-label={`${dataExtenso(d.data)}${vazio ? ", sem horários" : `, ${d.livres.length} horários`}`}
                      >
                        <span className="text-[0.7rem] font-semibold uppercase tracking-[0.14em]">{d.data === h.hoje ? "hoje" : DIAS_CURTOS[diaDaSemana(d.data)]}</span>
                        <span className="font-title text-2xl font-semibold italic leading-tight">{Number(d.data.slice(8))}</span>
                        <span className="text-[0.7rem]">{dataCurta(d.data).split(" ")[1]}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            ) : null}
          </fieldset>
        )}

        {motivo && dia && (
          <fieldset className="min-w-0">
            <legend className="flex items-baseline gap-3 font-title text-2xl font-semibold">
              <span className="italic text-coral-e">3.</span> Escolha o horário
            </legend>
            <p className="mt-1 text-[0.92rem] text-pedra">{dataExtenso(dia.data).replace(/^./, (x) => x.toUpperCase())}</p>
            {dia.livres.length ? (
              <div className="mt-4 space-y-4">
                {turnos(dia.livres).map((t) => (
                  <div key={t.nome}>
                    <p className="text-[0.75rem] font-semibold uppercase tracking-[0.18em] text-pedra">{t.nome}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {t.lista.map((hh) => (
                        <label key={hh} className="relative cursor-pointer">
                          <input
                            type="radio"
                            name={`${uid}-hora`}
                            value={hh}
                            checked={inicio === hh}
                            onChange={() => {
                              setInicio(hh);
                              setErro("");
                            }}
                            className="peer sr-only"
                          />
                          <span className="inline-flex min-h-11 min-w-[4.6rem] items-center justify-center border border-grafite/20 bg-papel px-3 font-title text-lg italic transition peer-checked:border-coral-e peer-checked:bg-coral-e peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-coral hover:border-grafite/60">
                            {hh}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-pedra">Sem horários neste dia. Escolha outro.</p>
            )}
          </fieldset>
        )}

        {motivo && inicio && (
          <div ref={passoDados}>
            <fieldset className="min-w-0">
              <legend className="flex items-baseline gap-3 font-title text-2xl font-semibold">
                <span className="italic text-coral-e">4.</span> Seus dados
              </legend>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[0.92rem] font-medium">Nome completo</span>
                  <input value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" required maxLength={80} className={campo} />
                </label>
                <label className="block">
                  <span className="text-[0.92rem] font-medium">WhatsApp com DDD</span>
                  <input
                    value={telefone}
                    onChange={(e) => setTelefone(mascaraTelefone(e.target.value))}
                    inputMode="tel"
                    autoComplete="tel-national"
                    placeholder="(33) 9 0000-0000"
                    required
                    className={campo}
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="text-[0.92rem] font-medium">Quer contar algo antes? (opcional)</span>
                  <textarea
                    value={obs}
                    onChange={(e) => setObs(e.target.value)}
                    rows={2}
                    maxLength={240}
                    placeholder="Ex.: prefiro ser avisado por mensagem."
                    className={campo}
                  />
                  <span className="mt-1 block text-[0.8rem] text-pedra">Não precisa escrever detalhes de saúde: isso fica para a consulta.</span>
                </label>
                <label className="absolute -left-[9999px]" aria-hidden="true">
                  Site
                  <input value={isca} onChange={(e) => setIsca(e.target.value)} tabIndex={-1} autoComplete="off" />
                </label>
              </div>
              <label className="mt-5 flex cursor-pointer items-start gap-3 text-[0.92rem]">
                <input type="checkbox" checked={aceite} onChange={(e) => setAceite(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-grafite" required />
                <span>
                  Concordo que o consultório use meu nome e WhatsApp para organizar a agenda e falar comigo sobre esta consulta.{" "}
                  <Link href="/privacidade" className="underline underline-offset-4">
                    Como os dados são tratados
                  </Link>
                  .
                </span>
              </label>
            </fieldset>
          </div>
        )}
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <CartaoRetorno
          linhas={[
            { rotulo: "Paciente", valor: nome.trim().split(" ")[0] },
            { rotulo: "Motivo", valor: mot?.nome },
            { rotulo: "Dia", valor: data && motivo ? dataExtenso(data) : "" },
            { rotulo: "Hora", valor: inicio ? `${horaFala(inicio)} · ${mot?.dur} min` : "" },
          ]}
        >
          {erro && (
            <p role="alert" className="mt-5 border-l-2 border-coral-e bg-coral-claro/60 px-3 py-2 text-[0.92rem] text-coral-e">
              {erro}
            </p>
          )}
          <button type="submit" disabled={enviando || !inicio} className={`${botaoEscuro} mt-6 w-full`}>
            {enviando ? "Reservando…" : inicio ? "Reservar este horário" : "Escolha um horário"}
          </button>
          <p className="mt-3 text-[0.82rem] leading-snug text-pedra">
            {h?.confirmacaoAutomatica
              ? "A consulta fica confirmada na hora."
              : "O horário fica reservado e o consultório confirma pelo WhatsApp."}{" "}
            Dá para desmarcar pelo link que você recebe.
          </p>
        </CartaoRetorno>
        <a
          href={zapLink("Olá! Gostaria de marcar uma consulta.")}
          target="_blank"
          rel="noopener noreferrer"
          className={`${botaoLinha} mt-4 w-full`}
        >
          <IconeZap className="h-5 w-5 text-zap" /> Prefiro marcar pelo WhatsApp
        </a>
        <p className="mt-3 text-center text-[0.8rem] text-pedra">{CONSULTORIO.whatsappFmt}</p>
      </div>
    </form>
  );
}
