"use client";

import Link from "next/link";
import { FormEvent, ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  agora,
  ATIVOS,
  type Config,
  dataCurta,
  dataExtenso,
  DIAS_CURTOS,
  diaDaSemana,
  horaFala,
  intervalo,
  paraHora,
  paraMin,
  PASSO,
  somaDias,
  sobrepoe,
  STATUS_NOME,
  telefoneFmt,
} from "@/lib/agenda";
import { MOTIVOS } from "@/lib/consultorio";
import { botaoEscuro, botaoLinha, IconeZap, Monograma } from "../components/ui";
import { campo, type ConsultaPainel, mensagens, nomeMotivo, STATUS_COR, zapPaciente } from "./comum";
import Configuracao from "./Configuracao";

type Dados = { hoje: string; consultas: ConsultaPainel[]; config: Config; storage: { redis: boolean; persistent: boolean } };
type Aviso = { id: number; texto: string; tipo: "ok" | "erro" };
type Modal = { tipo: "nova"; data: string; inicio: string } | { tipo: "remarcar"; c: ConsultaPainel } | null;

const ativa = (c: ConsultaPainel) => ATIVOS.includes(c.status);
const mini = "inline-flex min-h-9 items-center gap-1.5 rounded-[2px] border px-3 text-[0.82rem] font-semibold transition-colors";

export default function Painel({ aoSair }: { aoSair: () => void }) {
  const [dados, setDados] = useState<Dados | null>(null);
  const [janela, setJanela] = useState<{ de: string; ate: string } | null>(null);
  const [sel, setSel] = useState("");
  const [faixa, setFaixa] = useState("");
  const [aba, setAba] = useState<"agenda" | "confirmar" | "config">("agenda");
  const [modal, setModal] = useState<Modal>(null);
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const pendentesAntes = useRef<number | null>(null);

  const avisar = useCallback((texto: string, tipo: Aviso["tipo"] = "ok") => {
    const id = Math.random();
    setAvisos((a) => [...a, { id, texto, tipo }]);
    setTimeout(() => setAvisos((a) => a.filter((x) => x.id !== id)), 3800);
  }, []);

  const api = useCallback(
    async (url: string, init?: RequestInit) => {
      const r = await fetch(url, { ...init, headers: { "Content-Type": "application/json" }, cache: "no-store" });
      if (r.status === 401) {
        aoSair();
        throw new Error("Sessão encerrada. Entre de novo.");
      }
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error ?? "Algo deu errado. Tente de novo.");
      return j;
    },
    [aoSair],
  );

  const carregar = useCallback(
    (de?: string, ate?: string) =>
      api(`/api/agenda${de && ate ? `?de=${de}&ate=${ate}` : ""}`)
        .then((j: Dados) => {
          setDados(j);
          setJanela({ de: de ?? somaDias(j.hoje, -30), ate: ate ?? somaDias(j.hoje, 60) });
          setSel((s) => s || j.hoje);
          setFaixa((f) => f || j.hoje);
          const pend = j.consultas.filter((c) => c.status === "pendente" && c.data >= j.hoje).length;
          if (pendentesAntes.current !== null && pend > pendentesAntes.current) avisar("Novo agendamento pelo site!");
          pendentesAntes.current = pend;
        })
        .catch((e: Error) => avisar(e.message, "erro")),
    [api, avisar],
  );

  useEffect(() => {
    void carregar();
  }, [carregar]);

  // Atualiza sozinho a cada minuto e quando a aba volta a ficar visível.
  useEffect(() => {
    const atualizar = () => document.visibilityState === "visible" && janela && void carregar(janela.de, janela.ate);
    const t = setInterval(atualizar, 60000);
    document.addEventListener("visibilitychange", atualizar);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", atualizar);
    };
  }, [carregar, janela]);

  const irPara = (d: string) => {
    setSel(d);
    if (janela && (d < janela.de || d > janela.ate)) void carregar(somaDias(d, -30), somaDias(d, 60));
  };

  const pendentes = useMemo(
    () => (dados ? dados.consultas.filter((c) => c.status === "pendente" && c.data >= dados.hoje) : []),
    [dados],
  );

  useEffect(() => {
    document.title = `${pendentes.length ? `(${pendentes.length}) ` : ""}Recepção · Dr. Lucas Andrade Ferraz`;
  }, [pendentes.length]);

  const trocar = (c: ConsultaPainel) =>
    setDados((d) => (d ? { ...d, consultas: d.consultas.map((x) => (x.id === c.id ? c : x)) } : d));

  const mudar = async (c: ConsultaPainel, corpo: Record<string, unknown>, ok: string) => {
    try {
      trocar(await api(`/api/agenda/${c.id}`, { method: "PATCH", body: JSON.stringify(corpo) }));
      avisar(ok);
    } catch (e) {
      avisar((e as Error).message, "erro");
    }
  };

  const excluir = async (c: ConsultaPainel) => {
    if (!confirm(`Apagar de vez a consulta de ${c.nome}? Os dados do paciente saem da agenda e isso não pode ser desfeito.`)) return;
    try {
      await api(`/api/agenda/${c.id}`, { method: "DELETE" });
      setDados((d) => (d ? { ...d, consultas: d.consultas.filter((x) => x.id !== c.id) } : d));
      avisar("Consulta apagada.");
    } catch (e) {
      avisar((e as Error).message, "erro");
    }
  };

  const apagarExemplos = async () => {
    if (!confirm("Apagar todas as consultas de exemplo da agenda?")) return;
    try {
      const j = await api("/api/agenda?exemplos=1", { method: "DELETE" });
      avisar(`${j.removidas} consulta(s) de exemplo apagada(s).`);
      if (janela) await carregar(janela.de, janela.ate);
    } catch (e) {
      avisar((e as Error).message, "erro");
    }
  };

  const sairDaConta = async () => {
    await fetch("/api/auth", { method: "DELETE" }).catch(() => null);
    aoSair();
  };

  if (!dados) return <div className="grid min-h-screen place-items-center text-pedra">Carregando a agenda…</div>;

  const temExemplos = dados.consultas.some((c) => c.exemplo);
  const doDia = dados.consultas.filter((c) => c.data === sel);
  const hojeAtivas = dados.consultas.filter((c) => c.data === dados.hoje && ativa(c) && c.status !== "atendido" && c.status !== "faltou").length;
  const semana = dados.consultas.filter((c) => ativa(c) && c.data >= dados.hoje && c.data <= somaDias(dados.hoje, 6)).length;

  return (
    <div className="min-h-screen bg-porcelana">
      <header className="bg-grafite text-porcelana">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4">
            <Monograma claro compacto />
            <span className="border-l border-porcelana/25 pl-4 font-title text-xl italic">Recepção</span>
          </div>
          <div className="flex items-center gap-4 text-[0.88rem]">
            <Link href="/" target="_blank" className="underline-offset-4 hover:underline">
              Ver o site
            </Link>
            <button onClick={sairDaConta} className="rounded-[2px] border border-porcelana/30 px-3 py-1.5 hover:bg-porcelana hover:text-grafite">
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6">
        {!dados.storage.persistent && (
          <p className="mb-4 border-l-4 border-alerta bg-alerta-claro px-4 py-3 text-[0.92rem] text-alerta">
            <strong>Agenda sem banco de dados.</strong> Neste endereço publicado, os agendamentos ficam guardados só por pouco tempo e podem não aparecer aqui. Para uso de verdade, é
            preciso ligar o banco (Upstash Redis).
          </p>
        )}
        {temExemplos && (
          <p className="mb-4 flex flex-wrap items-center justify-between gap-3 border border-grafite/15 bg-papel px-4 py-3 text-[0.92rem]">
            <span>
              A agenda tem <strong>consultas de exemplo</strong> (com “(exemplo)” no nome) só para mostrar como funciona.
            </span>
            <button onClick={apagarExemplos} className={`${mini} border-grafite/30 hover:bg-grafite hover:text-porcelana`}>
              Apagar exemplos
            </button>
          </p>
        )}

        <div className="grid grid-cols-3 gap-3">
          {[
            ["Hoje", hojeAtivas, "consultas"],
            ["A confirmar", pendentes.length, "pedidos"],
            ["7 dias", semana, "consultas"],
          ].map(([k, n, s]) => (
            <div key={k} className="border border-grafite/12 bg-papel px-4 py-3">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-pedra">{k}</p>
              <p className="font-title text-3xl font-semibold italic">
                {n} <span className="font-sans text-[0.8rem] font-normal not-italic text-pedra">{s}</span>
              </p>
            </div>
          ))}
        </div>

        <div role="tablist" aria-label="Seções do painel" className="mt-6 flex gap-1 overflow-x-auto border-b border-grafite/15">
          {(
            [
              ["agenda", "Agenda"],
              ["confirmar", `A confirmar${pendentes.length ? ` (${pendentes.length})` : ""}`],
              ["config", "Horários e folgas"],
            ] as const
          ).map(([id, nome]) => (
            <button
              key={id}
              role="tab"
              aria-selected={aba === id}
              onClick={() => setAba(id)}
              className={`-mb-px whitespace-nowrap border-b-2 px-4 py-3 text-[0.95rem] font-semibold ${aba === id ? "border-coral text-grafite" : "border-transparent text-pedra hover:text-grafite"}`}
            >
              {nome}
            </button>
          ))}
        </div>

        {aba === "agenda" && (
          <section className="mt-6" aria-label="Agenda do dia">
            <div className="flex items-center gap-2">
              <button onClick={() => setFaixa(somaDias(faixa, -7))} className={`${mini} border-grafite/25`} aria-label="Semana anterior">
                ←
              </button>
              <div className="rolagem flex flex-1 gap-1.5 overflow-x-auto pb-1">
                {Array.from({ length: 14 }, (_, i) => somaDias(faixa, i)).map((d) => {
                  const n = dados.consultas.filter((c) => c.data === d && ativa(c)).length;
                  const pend = dados.consultas.some((c) => c.data === d && c.status === "pendente");
                  const fechado = !dados.config.dias[diaDaSemana(d)]?.aberto;
                  return (
                    <button
                      key={d}
                      onClick={() => irPara(d)}
                      aria-pressed={sel === d}
                      className={`relative flex w-14 shrink-0 flex-col items-center border py-1.5 text-center transition ${
                        sel === d ? "border-grafite bg-grafite text-porcelana" : `border-grafite/15 bg-papel hover:border-grafite/50 ${fechado ? "text-pedra-2" : ""}`
                      }`}
                    >
                      <span className="text-[0.66rem] font-semibold uppercase tracking-wider">{d === dados.hoje ? "hoje" : DIAS_CURTOS[diaDaSemana(d)]}</span>
                      <span className="font-title text-xl font-semibold italic leading-tight">{Number(d.slice(8))}</span>
                      <span className="text-[0.66rem]">{n ? `${n} cons.` : "—"}</span>
                      {pend && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-coral" aria-label="tem pedido a confirmar" />}
                    </button>
                  );
                })}
              </div>
              <button onClick={() => setFaixa(somaDias(faixa, 7))} className={`${mini} border-grafite/25`} aria-label="Próxima semana">
                →
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => {
                  setFaixa(dados.hoje);
                  irPara(dados.hoje);
                }}
                className="text-[0.85rem] font-semibold underline underline-offset-4"
              >
                Voltar para hoje
              </button>
              <label className="text-[0.85rem] text-pedra">
                ou ir para{" "}
                <input
                  type="date"
                  value={sel}
                  onChange={(e) => {
                    if (!e.target.value) return;
                    setFaixa(e.target.value);
                    irPara(e.target.value);
                  }}
                  className="rounded-[2px] border border-grafite/25 bg-white px-2 py-1 text-grafite"
                />
              </label>
            </div>

            <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
              <h2 className="font-title text-3xl font-bold italic">{dataExtenso(sel).replace(/^./, (x) => x.toUpperCase())}</h2>
              <button onClick={() => setModal({ tipo: "nova", data: sel, inicio: "" })} className={`${botaoEscuro} min-h-11`}>
                + Marcar consulta
              </button>
            </div>

            <Dia
              data={sel}
              consultas={doDia}
              config={dados.config}
              hoje={dados.hoje}
              aoMarcar={(inicio) => setModal({ tipo: "nova", data: sel, inicio })}
              cartao={(c) => <Cartao key={c.id} c={c} mudar={mudar} excluir={excluir} remarcar={() => setModal({ tipo: "remarcar", c })} />}
            />
          </section>
        )}

        {aba === "confirmar" && (
          <section className="mt-6" aria-label="Pedidos a confirmar">
            <p className="text-pedra">Pedidos feitos pelo site que ainda não foram confirmados. O horário já está reservado.</p>
            <div className="mt-5 space-y-3">
              {pendentes.length === 0 && <p className="border border-dashed border-grafite/25 px-4 py-8 text-center text-pedra">Nada para confirmar agora.</p>}
              {pendentes.map((c) => (
                <div key={c.id}>
                  <p className="mb-1 text-[0.8rem] font-semibold uppercase tracking-[0.14em] text-pedra">{dataExtenso(c.data)}</p>
                  <Cartao c={c} mudar={mudar} excluir={excluir} remarcar={() => setModal({ tipo: "remarcar", c })} />
                </div>
              ))}
            </div>
          </section>
        )}

        {aba === "config" && (
          <Configuracao
            config={dados.config}
            api={api}
            avisar={avisar}
            aoSalvar={(config) => setDados((d) => (d ? { ...d, config } : d))}
          />
        )}
      </main>

      {modal && (
        <FormConsulta
          modal={modal}
          dados={dados}
          api={api}
          aoFechar={() => setModal(null)}
          aoSalvar={(c, msg) => {
            setDados((d) => (d ? { ...d, consultas: [...d.consultas.filter((x) => x.id !== c.id), c] } : d));
            avisar(msg);
          }}
        />
      )}

      <div className="fixed bottom-4 right-4 z-50 space-y-2" aria-live="polite">
        {avisos.map((a) => (
          <p key={a.id} className={`px-4 py-3 text-[0.92rem] font-semibold shadow-lg ${a.tipo === "ok" ? "bg-grafite text-porcelana" : "bg-coral-e text-white"}`}>
            {a.texto}
          </p>
        ))}
      </div>
    </div>
  );
}

/* ───────── Dia em linhas de 30 min ───────── */

function Dia({
  data,
  consultas,
  config,
  hoje,
  aoMarcar,
  cartao,
}: {
  data: string;
  consultas: ConsultaPainel[];
  config: Config;
  hoje: string;
  aoMarcar: (inicio: string) => void;
  cartao: (c: ConsultaPainel) => ReactNode;
}) {
  const dia = config.dias[diaDaSemana(data)];
  const periodos = dia?.aberto ? dia.periodos : [];
  const ativas = consultas.filter(ativa).sort((a, b) => paraMin(a.inicio) - paraMin(b.inicio));
  const canceladas = consultas.filter((c) => !ativa(c));
  const bloqueios = config.bloqueios.filter((b) => b.data === data);
  const diaTodo = bloqueios.find((b) => !b.ini);
  const ref = agora();

  const linhas = montarLinhas(periodos, ativas, data < hoje ? Infinity : data === hoje ? ref.min : -1);

  return (
    <div className="mt-5">
      {!periodos.length && !ativas.length && (
        <p className="border border-dashed border-grafite/25 px-4 py-8 text-center text-pedra">
          Consultório fechado neste dia. Dá para marcar um encaixe pelo botão “Marcar consulta”.
        </p>
      )}
      {diaTodo && <p className="mb-3 border-l-4 border-grafite bg-esmalte px-4 py-2 text-[0.92rem]">Dia bloqueado{diaTodo.motivo ? `: ${diaTodo.motivo}` : ""}. O site não oferece horários.</p>}
      <ol className="space-y-0.5">
        {linhas.map((l) => {
          if (l.tipo === "consulta")
            return (
              <li key={l.c.id} className="flex gap-4 py-1.5">
                <span className="w-12 shrink-0 pt-3 text-right font-title text-lg font-semibold italic">{horaFala(l.c.inicio)}</span>
                <div className="min-w-0 flex-1">{cartao(l.c)}</div>
              </li>
            );
          if (l.tipo === "intervalo")
            return (
              <li key={`i${l.ini}`} className="flex items-center gap-4 py-1.5 text-[0.8rem] text-pedra-2">
                <span className="w-12 shrink-0 text-right">{horaFala(paraHora(l.ini))}</span>
                <span className="flex-1 border-t border-dashed border-grafite/15" />
                <span>intervalo até {horaFala(paraHora(l.fim))}</span>
              </li>
            );
          const bloq = diaTodo ?? bloqueios.find((b) => sobrepoe([l.t, l.t + PASSO], [paraMin(b.ini), paraMin(b.fim)]));
          return (
            <li key={l.t} className="flex items-center gap-4 py-1">
              <span className="w-12 shrink-0 text-right text-[0.9rem] text-pedra">{horaFala(paraHora(l.t))}</span>
              {bloq ? (
                <span className="flex-1 border border-grafite/10 bg-[repeating-linear-gradient(135deg,transparent_0_6px,rgb(20_20_20/0.05)_6px_8px)] px-3 py-2 text-[0.85rem] text-pedra">
                  Bloqueado{bloq.motivo ? ` · ${bloq.motivo}` : ""}
                </span>
              ) : l.passou ? (
                <span className="flex-1 border-t border-grafite/10" />
              ) : (
                <button
                  onClick={() => aoMarcar(paraHora(l.t))}
                  className="group flex flex-1 items-center justify-between border border-dashed border-grafite/20 px-3 py-2 text-left text-[0.85rem] text-pedra hover:border-grafite/60 hover:text-grafite"
                >
                  <span>livre</span>
                  <span className="font-semibold opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">+ marcar</span>
                </button>
              )}
            </li>
          );
        })}
      </ol>
      {canceladas.length > 0 && (
        <div className="mt-8">
          <h3 className="text-[0.78rem] font-semibold uppercase tracking-[0.16em] text-pedra">Desmarcadas neste dia</h3>
          <div className="mt-2 space-y-2">{canceladas.map(cartao)}</div>
        </div>
      )}
    </div>
  );
}

type Linha = { tipo: "consulta"; c: ConsultaPainel } | { tipo: "intervalo"; ini: number; fim: number } | { tipo: "livre"; t: number; passou: boolean };

/** Linhas de 30 em 30 min do dia: consultas, horários livres e intervalos (almoço, fora do expediente). */
function montarLinhas(periodos: Config["dias"][number]["periodos"], ativas: ConsultaPainel[], agoraMin: number): Linha[] {
  const pontos = [...periodos.flatMap((p) => [paraMin(p.ini), paraMin(p.fim)]), ...ativas.flatMap((c) => intervalo(c))];
  if (!pontos.length) return [];
  const out: Linha[] = [];
  const fim = Math.max(...pontos);
  let intervaloIni: number | null = null;
  const fechar = (t: number) => {
    if (intervaloIni !== null) out.push({ tipo: "intervalo", ini: intervaloIni, fim: t });
    intervaloIni = null;
  };
  for (let t = Math.floor(Math.min(...pontos) / PASSO) * PASSO; t < fim; ) {
    const c = ativas.find((x) => paraMin(x.inicio) >= t && paraMin(x.inicio) < t + PASSO);
    if (c) {
      fechar(t);
      out.push({ tipo: "consulta", c });
      t = Math.max(t + PASSO, Math.ceil((paraMin(c.inicio) + c.dur) / PASSO) * PASSO);
    } else if (ativas.some((x) => sobrepoe([t, t + PASSO], intervalo(x)))) {
      t += PASSO;
    } else if (!periodos.some((p) => t >= paraMin(p.ini) && t + PASSO <= paraMin(p.fim))) {
      if (intervaloIni === null) intervaloIni = t;
      t += PASSO;
    } else {
      fechar(t);
      out.push({ tipo: "livre", t, passou: t < agoraMin });
      t += PASSO;
    }
  }
  fechar(fim);
  return out;
}

/* ───────── Cartão de cada consulta ───────── */

function Cartao({
  c,
  mudar,
  excluir,
  remarcar,
}: {
  c: ConsultaPainel;
  mudar: (c: ConsultaPainel, corpo: Record<string, unknown>, ok: string) => Promise<void>;
  excluir: (c: ConsultaPainel) => Promise<void>;
  remarcar: () => void;
}) {
  const [nota, setNota] = useState<string | null>(null);
  const zap = (texto: string) => zapPaciente(c, texto);
  const linkZap = (texto: string, rotulo: string, aoClicar?: () => void) =>
    c.telefone ? (
      <a href={zap(texto)} target="_blank" rel="noopener noreferrer" onClick={aoClicar} className={`${mini} border-zap/40 bg-zap text-white hover:bg-[#166a38]`}>
        <IconeZap className="h-4 w-4" /> {rotulo}
      </a>
    ) : null;

  return (
    <article className={`border bg-papel px-4 py-3 ${c.status === "pendente" ? "border-alerta/40 border-l-4 border-l-alerta" : "border-grafite/12"}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="text-[1.05rem] font-semibold">
            {c.nome}
            {c.exemplo && <span className="ml-2 align-middle text-[0.7rem] font-semibold uppercase tracking-wider text-pedra-2">exemplo</span>}
          </h4>
          <p className="text-[0.88rem] text-pedra">
            {nomeMotivo(c.motivo)} · {horaFala(c.inicio)}–{horaFala(paraHora(paraMin(c.inicio) + c.dur))} · {c.origem === "site" ? "marcou pelo site" : "marcada no painel"}
          </p>
          {c.telefone && (
            <a href={`tel:+55${c.telefone}`} className="text-[0.88rem] font-medium underline-offset-4 hover:underline">
              {telefoneFmt(c.telefone)}
            </a>
          )}
        </div>
        <span className={`border px-2 py-0.5 text-[0.75rem] font-semibold ${STATUS_COR[c.status]}`}>
          {STATUS_NOME[c.status]}
          {c.status === "cancelado" && c.canceladoPor ? (c.canceladoPor === "paciente" ? " pelo paciente" : " pelo consultório") : ""}
        </span>
      </div>
      {c.obs && <p className="mt-2 border-l-2 border-grafite/20 pl-3 text-[0.9rem] italic text-pedra">“{c.obs}”</p>}
      {nota === null ? (
        c.nota && <p className="mt-2 text-[0.88rem]"><span className="font-semibold">Nota interna:</span> {c.nota}</p>
      ) : (
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            void mudar(c, { nota }, "Nota salva.").then(() => setNota(null));
          }}
        >
          <input value={nota} onChange={(e) => setNota(e.target.value)} maxLength={300} placeholder="Só a equipe vê esta nota" className={`${campo} py-2`} autoFocus />
          <button className={`${mini} border-grafite bg-grafite text-porcelana`}>Salvar</button>
          <button type="button" onClick={() => setNota(null)} className={`${mini} border-grafite/25`}>
            Cancelar
          </button>
        </form>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {c.status === "pendente" && (
          <>
            {linkZap(mensagens.confirmar(c), "Confirmar e avisar", () => void mudar(c, { status: "confirmado" }, "Consulta confirmada."))}
            <button onClick={() => mudar(c, { status: "confirmado" }, "Consulta confirmada.")} className={`${mini} border-ok/40 text-ok hover:bg-ok-claro`}>
              Só confirmar
            </button>
          </>
        )}
        {c.status === "confirmado" && (
          <>
            {linkZap(mensagens.lembrar(c), "Lembrar")}
            <button onClick={() => mudar(c, { status: "atendido" }, "Marcada como atendida.")} className={`${mini} border-grafite/25 hover:bg-esmalte`}>
              Atendida
            </button>
            <button onClick={() => mudar(c, { status: "faltou" }, "Marcada como falta.")} className={`${mini} border-grafite/25 hover:bg-esmalte`}>
              Faltou
            </button>
          </>
        )}
        {(c.status === "atendido" || c.status === "faltou") && (
          <button onClick={() => mudar(c, { status: "confirmado" }, "Situação desfeita.")} className={`${mini} border-grafite/25 hover:bg-esmalte`}>
            Desfazer
          </button>
        )}
        {(c.status === "pendente" || c.status === "confirmado") && (
          <>
            <button onClick={remarcar} className={`${mini} border-grafite/25 hover:bg-esmalte`}>
              Remarcar
            </button>
            {c.telefone ? (
              <a
                href={zap(mensagens.desmarcar(c))}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void mudar(c, { status: "cancelado" }, "Consulta desmarcada e horário liberado.")}
                className={`${mini} border-coral-e/40 text-coral-e hover:bg-coral-claro`}
              >
                Desmarcar e avisar
              </a>
            ) : (
              <button onClick={() => mudar(c, { status: "cancelado" }, "Consulta desmarcada.")} className={`${mini} border-coral-e/40 text-coral-e hover:bg-coral-claro`}>
                Desmarcar
              </button>
            )}
          </>
        )}
        {c.status === "cancelado" && (
          <button onClick={() => mudar(c, { status: "confirmado" }, "Consulta reativada.")} className={`${mini} border-grafite/25 hover:bg-esmalte`}>
            Reativar
          </button>
        )}
        {nota === null && (
          <button onClick={() => setNota(c.nota)} className={`${mini} border-grafite/25 hover:bg-esmalte`}>
            {c.nota ? "Editar nota" : "Nota"}
          </button>
        )}
        <button onClick={() => excluir(c)} className={`${mini} border-transparent text-pedra hover:text-coral-e`}>
          Apagar
        </button>
      </div>
    </article>
  );
}

/* ───────── Marcar e remarcar ───────── */

function FormConsulta({
  modal,
  dados,
  api,
  aoFechar,
  aoSalvar,
}: {
  modal: NonNullable<Modal>;
  dados: Dados;
  api: (url: string, init?: RequestInit) => Promise<ConsultaPainel>;
  aoFechar: () => void;
  aoSalvar: (c: ConsultaPainel, msg: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const editando = modal.tipo === "remarcar" ? modal.c : null;
  const [data, setData] = useState(editando?.data ?? (modal.tipo === "nova" ? modal.data : ""));
  const [inicio, setInicio] = useState(editando?.inicio ?? (modal.tipo === "nova" ? modal.inicio : ""));
  const [motivo, setMotivo] = useState<string>(editando?.motivo ?? "avaliacao");
  const [dur, setDur] = useState(editando?.dur ?? 30);
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [nota, setNota] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [feito, setFeito] = useState<ConsultaPainel | null>(null);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  const opcoes = useMemo(() => {
    const dia = dados.config.dias[diaDaSemana(data)];
    const outras = dados.consultas.filter((c) => c.data === data && ativa(c) && c.id !== editando?.id);
    const bloq = dados.config.bloqueios.filter((b) => b.data === data);
    const out: { h: string; rotulo: string; livre: boolean }[] = [];
    const ref = agora();
    for (let t = 6 * 60; t + dur <= 22 * 60; t += PASSO) {
      if (data < ref.data || (data === ref.data && t < ref.min)) continue;
      if (outras.some((c) => sobrepoe([t, t + dur], intervalo(c)))) continue;
      const noHorario = !!dia?.aberto && dia.periodos.some((p) => t >= paraMin(p.ini) && t + dur <= paraMin(p.fim));
      const bloqueado = bloq.some((b) => !b.ini || sobrepoe([t, t + dur], [paraMin(b.ini), paraMin(b.fim)]));
      const livre = noHorario && !bloqueado;
      out.push({ h: paraHora(t), livre, rotulo: `${paraHora(t)}${livre ? "" : bloqueado ? " · bloqueado (encaixe)" : " · fora do horário (encaixe)"}` });
    }
    return out;
  }, [data, dur, dados, editando?.id]);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setErro("");
    if (!inicio || !opcoes.some((o) => o.h === inicio)) return setErro("Escolha um horário da lista.");
    setSalvando(true);
    try {
      if (editando) {
        const c = await api(`/api/agenda/${editando.id}`, { method: "PATCH", body: JSON.stringify({ data, inicio }) });
        aoSalvar(c, "Consulta remarcada.");
        setFeito(c);
      } else {
        const c = await api("/api/agenda", { method: "POST", body: JSON.stringify({ data, inicio, motivo, dur, nome, telefone, nota }) });
        aoSalvar(c, "Consulta marcada.");
        ref.current?.close();
      }
    } catch (x) {
      setErro((x as Error).message);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <dialog
      ref={ref}
      onClose={aoFechar}
      className="m-auto w-[min(34rem,calc(100vw-2rem))] border border-grafite/20 bg-porcelana p-0 text-grafite backdrop:bg-grafite/60"
      aria-labelledby="titulo-form"
    >
      <div className="max-h-[85vh] overflow-y-auto p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id="titulo-form" className="font-title text-2xl font-bold italic">
            {editando ? `Remarcar ${editando.nome}` : "Marcar consulta"}
          </h2>
          <button onClick={() => ref.current?.close()} className={`${mini} border-grafite/25`} aria-label="Fechar">
            ✕
          </button>
        </div>

        {feito ? (
          <div className="mt-5">
            <p>
              Remarcada para <strong>{dataExtenso(feito.data)}</strong> às <strong>{horaFala(feito.inicio)}</strong>.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {feito.telefone && (
                <a href={zapPaciente(feito, mensagens.remarcada(feito))} target="_blank" rel="noopener noreferrer" className={`${botaoEscuro} bg-zap hover:bg-[#166a38]`}>
                  <IconeZap className="h-5 w-5" /> Avisar o paciente
                </a>
              )}
              <button onClick={() => ref.current?.close()} className={botaoLinha}>
                Fechar
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={enviar} className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[0.88rem] font-medium">Dia</span>
              <input type="date" value={data} onChange={(e) => setData(e.target.value)} required className={campo} />
            </label>
            {!editando && (
              <label className="block">
                <span className="mb-1 block text-[0.88rem] font-medium">Duração</span>
                <select value={dur} onChange={(e) => setDur(Number(e.target.value))} className={campo}>
                  {[30, 60, 90, 120].map((m) => (
                    <option key={m} value={m}>
                      {m} min
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className={`block ${editando ? "" : "sm:col-span-2"}`}>
              <span className="mb-1 block text-[0.88rem] font-medium">Horário</span>
              <select value={inicio} onChange={(e) => setInicio(e.target.value)} required className={campo}>
                <option value="">Escolha…</option>
                {opcoes.map((o) => (
                  <option key={o.h} value={o.h}>
                    {o.rotulo}
                  </option>
                ))}
              </select>
              <span className="mt-1 block text-[0.78rem] text-pedra">Só aparecem horários sem outra consulta. Encaixes fora do horário são permitidos aqui.</span>
            </label>
            {!editando && (
              <>
                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-[0.88rem] font-medium">Motivo</span>
                  <select
                    value={motivo}
                    onChange={(e) => {
                      setMotivo(e.target.value);
                      setDur(MOTIVOS.find((m) => m.id === e.target.value)?.dur ?? 30);
                    }}
                    className={campo}
                  >
                    {MOTIVOS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.nome}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-[0.88rem] font-medium">Nome do paciente</span>
                  <input value={nome} onChange={(e) => setNome(e.target.value)} required maxLength={80} className={campo} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[0.88rem] font-medium">WhatsApp (opcional)</span>
                  <input value={telefone} onChange={(e) => setTelefone(e.target.value)} inputMode="tel" placeholder="(33) 9 0000-0000" className={campo} />
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-[0.88rem] font-medium">Nota interna (opcional)</span>
                  <input value={nota} onChange={(e) => setNota(e.target.value)} maxLength={300} className={campo} />
                </label>
              </>
            )}
            {erro && (
              <p role="alert" className="text-[0.9rem] font-semibold text-coral-e sm:col-span-2">
                {erro}
              </p>
            )}
            <div className="flex gap-2 sm:col-span-2">
              <button disabled={salvando} className={`${botaoEscuro} flex-1`}>
                {salvando ? "Salvando…" : editando ? "Remarcar" : "Marcar"}
              </button>
              <button type="button" onClick={() => ref.current?.close()} className={botaoLinha}>
                Cancelar
              </button>
            </div>
            {editando && (
              <p className="text-[0.82rem] text-pedra sm:col-span-2">
                Atual: {dataCurta(editando.data)} às {horaFala(editando.inicio)} · {DIAS_CURTOS[diaDaSemana(editando.data)]}
              </p>
            )}
          </form>
        )}
      </div>
    </dialog>
  );
}
