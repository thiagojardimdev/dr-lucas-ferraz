"use client";

import { FormEvent, useState } from "react";
import { type Bloqueio, type Config, dataExtenso, DIAS_SEMANA, horaFala } from "@/lib/agenda";
import { botaoEscuro } from "../components/ui";
import { campo } from "./comum";

const ORDEM = [1, 2, 3, 4, 5, 6, 0];
const mini = "inline-flex min-h-9 items-center rounded-[2px] border px-3 text-[0.82rem] font-semibold";

/** Horário de atendimento, regras do agendamento e bloqueios (folgas, férias, compromissos). */
export default function Configuracao({
  config,
  api,
  avisar,
  aoSalvar,
}: {
  config: Config;
  api: (url: string, init?: RequestInit) => Promise<Config>;
  avisar: (t: string, tipo?: "ok" | "erro") => void;
  aoSalvar: (c: Config) => void;
}) {
  const [cfg, setCfg] = useState<Config>(() => structuredClone(config));
  const [salvando, setSalvando] = useState(false);
  const [novo, setNovo] = useState<Omit<Bloqueio, "id">>({ data: "", ini: "", fim: "", motivo: "" });
  const [diaInteiro, setDiaInteiro] = useState(true);

  const salvar = async (proximo: Config, msg = "Configuração salva.") => {
    setSalvando(true);
    try {
      const salvo = await api("/api/config", { method: "PUT", body: JSON.stringify(proximo) });
      setCfg(structuredClone(salvo));
      aoSalvar(salvo);
      avisar(msg);
    } catch (e) {
      avisar((e as Error).message, "erro");
    } finally {
      setSalvando(false);
    }
  };

  const mudarDia = (i: number, f: (d: Config["dias"][number]) => void) =>
    setCfg((c) => {
      const n = structuredClone(c);
      f(n.dias[i]);
      return n;
    });

  const addBloqueio = (e: FormEvent) => {
    e.preventDefault();
    if (!novo.data) return avisar("Escolha o dia do bloqueio.", "erro");
    if (!diaInteiro && (!novo.ini || !novo.fim || novo.ini >= novo.fim)) return avisar("Confira o horário de início e fim.", "erro");
    const b: Bloqueio = { ...novo, id: `b${Date.now().toString(36)}`, ini: diaInteiro ? "" : novo.ini, fim: diaInteiro ? "" : novo.fim };
    void salvar({ ...cfg, bloqueios: [...cfg.bloqueios, b] }, "Bloqueio adicionado. O site já não oferece esses horários.");
    setNovo({ data: "", ini: "", fim: "", motivo: "" });
  };

  return (
    <div className="mt-6 grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void salvar(cfg);
        }}
      >
        <h2 className="font-title text-2xl font-bold italic">Horário de atendimento</h2>
        <p className="mt-1 text-[0.92rem] text-pedra">É daqui que o site tira os horários livres e o horário mostrado no contato.</p>
        <div className="mt-5 divide-y divide-grafite/10 border-y border-grafite/10">
          {ORDEM.map((i) => {
            const d = cfg.dias[i];
            return (
              <div key={i} className="flex flex-wrap items-center gap-3 py-3">
                <label className="flex w-32 items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={d.aberto}
                    onChange={(e) =>
                      mudarDia(i, (x) => {
                        x.aberto = e.target.checked;
                        if (x.aberto && !x.periodos.length) x.periodos = [{ ini: "08:00", fim: "12:00" }];
                      })
                    }
                    className="h-5 w-5 accent-grafite"
                  />
                  {DIAS_SEMANA[i]}
                </label>
                {d.aberto ? (
                  <div className="flex flex-1 flex-wrap items-center gap-2">
                    {d.periodos.map((p, k) => (
                      <span key={k} className="inline-flex items-center gap-1 border border-grafite/15 bg-white px-2 py-1">
                        <input
                          type="time"
                          step={1800}
                          value={p.ini}
                          aria-label={`${DIAS_SEMANA[i]}, início do período ${k + 1}`}
                          onChange={(e) => mudarDia(i, (x) => void (x.periodos[k].ini = e.target.value))}
                          className="bg-transparent"
                        />
                        <span className="text-pedra">às</span>
                        <input
                          type="time"
                          step={1800}
                          value={p.fim}
                          aria-label={`${DIAS_SEMANA[i]}, fim do período ${k + 1}`}
                          onChange={(e) => mudarDia(i, (x) => void (x.periodos[k].fim = e.target.value))}
                          className="bg-transparent"
                        />
                        <button
                          type="button"
                          onClick={() => mudarDia(i, (x) => void x.periodos.splice(k, 1))}
                          className="ml-1 px-1 text-pedra hover:text-coral-e"
                          aria-label={`Remover período ${k + 1} de ${DIAS_SEMANA[i]}`}
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                    {d.periodos.length < 3 && (
                      <button type="button" onClick={() => mudarDia(i, (x) => void x.periodos.push({ ini: "14:00", fim: "18:00" }))} className={`${mini} border-grafite/25`}>
                        + período
                      </button>
                    )}
                  </div>
                ) : (
                  <span className="text-pedra">Fechado</span>
                )}
              </div>
            );
          })}
        </div>

        <h2 className="mt-10 font-title text-2xl font-bold italic">Regras do agendamento</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <label className="block text-[0.88rem]">
            <span className="mb-1 block font-medium">Antecedência mínima</span>
            <select value={cfg.antecedenciaHoras} onChange={(e) => setCfg({ ...cfg, antecedenciaHoras: Number(e.target.value) })} className={campo}>
              {[0, 1, 2, 4, 12, 24, 48].map((h) => (
                <option key={h} value={h}>
                  {h ? `${h} h` : "sem mínimo"}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-[0.88rem]">
            <span className="mb-1 block font-medium">Agenda aberta até</span>
            <select value={cfg.horizonteDias} onChange={(e) => setCfg({ ...cfg, horizonteDias: Number(e.target.value) })} className={campo}>
              {[7, 14, 21, 30, 45, 60, 90].map((d) => (
                <option key={d} value={d}>
                  {d} dias à frente
                </option>
              ))}
            </select>
          </label>
          <label className="block text-[0.88rem]">
            <span className="mb-1 block font-medium">Paciente desmarca até</span>
            <select value={cfg.cancelamentoHoras} onChange={(e) => setCfg({ ...cfg, cancelamentoHoras: Number(e.target.value) })} className={campo}>
              {[0, 2, 4, 12, 24, 48].map((h) => (
                <option key={h} value={h}>
                  {h ? `${h} h antes` : "a qualquer hora"}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="mt-5 flex items-start gap-3 text-[0.92rem]">
          <input type="checkbox" checked={cfg.confirmacaoAutomatica} onChange={(e) => setCfg({ ...cfg, confirmacaoAutomatica: e.target.checked })} className="mt-0.5 h-5 w-5 accent-grafite" />
          <span>
            <strong>Confirmar automaticamente</strong> os horários marcados pelo site. Desligado, eles chegam como “a confirmar”.
          </span>
        </label>
        <label className="mt-5 block text-[0.88rem]">
          <span className="mb-1 block font-medium">Aviso no agendamento (opcional)</span>
          <input
            value={cfg.aviso}
            onChange={(e) => setCfg({ ...cfg, aviso: e.target.value })}
            maxLength={200}
            placeholder="Ex.: Em janeiro o consultório atende só pela manhã."
            className={campo}
          />
        </label>
        <button disabled={salvando} className={`${botaoEscuro} mt-6`}>
          {salvando ? "Salvando…" : "Salvar horários e regras"}
        </button>
      </form>

      <div>
        <h2 className="font-title text-2xl font-bold italic">Folgas e bloqueios</h2>
        <p className="mt-1 text-[0.92rem] text-pedra">Feriados, férias, cursos ou um compromisso: o site deixa de oferecer esses horários. O motivo só a equipe vê.</p>
        <form onSubmit={addBloqueio} className="mt-5 space-y-3 border border-grafite/12 bg-papel p-4">
          <label className="block text-[0.88rem]">
            <span className="mb-1 block font-medium">Dia</span>
            <input type="date" value={novo.data} onChange={(e) => setNovo({ ...novo, data: e.target.value })} className={campo} required />
          </label>
          <label className="flex items-center gap-2 text-[0.9rem]">
            <input type="checkbox" checked={diaInteiro} onChange={(e) => setDiaInteiro(e.target.checked)} className="h-5 w-5 accent-grafite" />
            Dia inteiro
          </label>
          {!diaInteiro && (
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-[0.88rem]">
                <span className="mb-1 block font-medium">Das</span>
                <input type="time" step={1800} value={novo.ini} onChange={(e) => setNovo({ ...novo, ini: e.target.value })} className={campo} />
              </label>
              <label className="block text-[0.88rem]">
                <span className="mb-1 block font-medium">Até</span>
                <input type="time" step={1800} value={novo.fim} onChange={(e) => setNovo({ ...novo, fim: e.target.value })} className={campo} />
              </label>
            </div>
          )}
          <label className="block text-[0.88rem]">
            <span className="mb-1 block font-medium">Motivo (interno)</span>
            <input value={novo.motivo} onChange={(e) => setNovo({ ...novo, motivo: e.target.value })} maxLength={80} placeholder="Ex.: curso de implante" className={campo} />
          </label>
          <button disabled={salvando} className={`${botaoEscuro} w-full`}>
            Bloquear
          </button>
        </form>
        <ul className="mt-5 space-y-2">
          {cfg.bloqueios.length === 0 && <li className="text-[0.9rem] text-pedra">Nenhum bloqueio futuro.</li>}
          {cfg.bloqueios.map((b) => (
            <li key={b.id} className="flex items-center justify-between gap-3 border border-grafite/12 bg-white px-3 py-2 text-[0.9rem]">
              <span>
                <strong>{dataExtenso(b.data)}</strong>
                <br />
                {b.ini ? `${horaFala(b.ini)} às ${horaFala(b.fim)}` : "dia inteiro"}
                {b.motivo ? ` · ${b.motivo}` : ""}
              </span>
              <button
                onClick={() => salvar({ ...cfg, bloqueios: cfg.bloqueios.filter((x) => x.id !== b.id) }, "Bloqueio removido.")}
                className={`${mini} border-grafite/25 hover:border-coral-e hover:text-coral-e`}
              >
                Remover
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
