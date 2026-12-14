/**
 * Regras da agenda, usadas no servidor (que decide) e no navegador (que só mostra).
 * Datas são "AAAA-MM-DD" e horas "HH:MM" no horário de Brasília; a grade é de 30 minutos.
 */

export const PASSO = 30;
export const FUSO = "America/Sao_Paulo";

export type Status = "pendente" | "confirmado" | "atendido" | "faltou" | "cancelado";
export const ATIVOS: Status[] = ["pendente", "confirmado", "atendido", "faltou"];

export type Consulta = {
  id: string;
  data: string;
  inicio: string;
  dur: number;
  motivo: string;
  nome: string;
  telefone: string;
  obs: string;
  nota: string;
  status: Status;
  origem: "site" | "painel";
  criadoEm: string;
  atualizadoEm: string;
  canceladoPor?: "paciente" | "consultorio";
  exemplo?: boolean;
  tokenHash?: string;
};

/** O que o paciente vê ao abrir o próprio link. */
export type ConsultaPublica = Pick<Consulta, "data" | "inicio" | "dur" | "motivo" | "status" | "canceladoPor"> & {
  primeiroNome: string;
  podeCancelar: boolean;
};

export type Periodo = { ini: string; fim: string };
export type Dia = { aberto: boolean; periodos: Periodo[] };
export type Bloqueio = { id: string; data: string; ini: string; fim: string; motivo: string };

export type Config = {
  dias: Dia[];
  antecedenciaHoras: number;
  horizonteDias: number;
  cancelamentoHoras: number;
  confirmacaoAutomatica: boolean;
  aviso: string;
  bloqueios: Bloqueio[];
};

const manhaTarde = (): Dia => ({ aberto: true, periodos: [{ ini: "08:00", fim: "12:00" }, { ini: "14:00", fim: "18:00" }] });

/** Horário de exemplo até o consultório informar o real (ajustável no painel). Índice 0 = domingo. */
export const CONFIG_PADRAO: Config = {
  dias: [
    { aberto: false, periodos: [] },
    manhaTarde(),
    manhaTarde(),
    manhaTarde(),
    manhaTarde(),
    manhaTarde(),
    { aberto: true, periodos: [{ ini: "08:00", fim: "12:00" }] },
  ],
  antecedenciaHoras: 2,
  horizonteDias: 30,
  cancelamentoHoras: 4,
  confirmacaoAutomatica: false,
  aviso: "",
  bloqueios: [],
};

export const DIAS_SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
export const DIAS_CURTOS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const MESES_CURTOS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

export const DATA_RE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
export const HORA_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export const paraMin = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
export const paraHora = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

const utc = (d: string) => Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8, 10)));
export const somaDias = (d: string, n: number) => new Date(utc(d) + n * 86400000).toISOString().slice(0, 10);
export const diasEntre = (a: string, b: string) => Math.round((utc(b) - utc(a)) / 86400000);
export const diaDaSemana = (d: string) => new Date(utc(d)).getUTCDay();
export const dataValida = (d: string) => DATA_RE.test(d) && new Date(utc(d)).toISOString().slice(0, 10) === d;

/** Data e minuto atuais em Brasília. */
export function agora(ref = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(ref)
      .map((x) => [x.type, x.value]),
  );
  return { data: `${p.year}-${p.month}-${p.day}`, min: (Number(p.hour) % 24) * 60 + Number(p.minute) };
}

/** Minutos desde a meia-noite de `base` até `data hora` (pode passar de 1440). */
const absoluto = (base: string, data: string, min: number) => diasEntre(base, data) * 1440 + min;

export function dataExtenso(d: string) {
  return `${DIAS_SEMANA[diaDaSemana(d)].toLowerCase()}, ${Number(d.slice(8, 10))} de ${MESES[Number(d.slice(5, 7)) - 1]}`;
}
export const dataCurta = (d: string) => `${Number(d.slice(8, 10))} ${MESES_CURTOS[Number(d.slice(5, 7)) - 1]}`;
export const horaFala = (h: string) => (h.endsWith(":00") ? `${Number(h.slice(0, 2))}h` : `${Number(h.slice(0, 2))}h${h.slice(3)}`);

export const sobrepoe = (a: [number, number], b: [number, number]) => a[0] < b[1] && b[0] < a[1];

export const intervalo = (c: Pick<Consulta, "inicio" | "dur">): [number, number] => [paraMin(c.inicio), paraMin(c.inicio) + c.dur];

/** Blocos de 30 min que uma consulta ocupa ("HH:MM" de cada um). */
export const blocos = (inicio: string, dur: number) =>
  Array.from({ length: Math.ceil(dur / PASSO) }, (_, i) => paraHora(paraMin(inicio) + i * PASSO));

/**
 * Horários livres de um dia para uma consulta de `dur` minutos.
 * `ocupadas` são as consultas ativas daquele dia.
 */
export function horariosLivres(cfg: Config, data: string, dur: number, ocupadas: Pick<Consulta, "inicio" | "dur">[], ref = agora()) {
  if (!dataValida(data)) return [];
  const distancia = diasEntre(ref.data, data);
  if (distancia < 0 || distancia > cfg.horizonteDias) return [];
  const dia = cfg.dias[diaDaSemana(data)];
  if (!dia?.aberto) return [];
  const bloqueios = cfg.bloqueios.filter((b) => b.data === data);
  if (bloqueios.some((b) => !b.ini)) return [];
  const tomados: [number, number][] = [
    ...ocupadas.map(intervalo),
    ...bloqueios.map((b): [number, number] => [paraMin(b.ini), paraMin(b.fim)]),
  ];
  const limite = ref.min + cfg.antecedenciaHoras * 60;
  const livres: string[] = [];
  for (const p of dia.periodos) {
    const fim = paraMin(p.fim);
    for (let t = Math.ceil(paraMin(p.ini) / PASSO) * PASSO; t + dur <= fim; t += PASSO) {
      if (absoluto(ref.data, data, t) < limite) continue;
      if (tomados.some((x) => sobrepoe([t, t + dur], x))) continue;
      livres.push(paraHora(t));
    }
  }
  return livres;
}

/** Ainda dá para o paciente desmarcar sozinho? */
export function podeCancelar(cfg: Config, c: Pick<Consulta, "data" | "inicio" | "status">, ref = agora()) {
  if (c.status !== "pendente" && c.status !== "confirmado") return false;
  return absoluto(ref.data, c.data, paraMin(c.inicio)) - ref.min >= cfg.cancelamentoHoras * 60;
}

/** Resumo do horário de atendimento para o site ("Seg a sex · 8h–12h e 14h–18h"). */
export function resumoHorario(cfg: Config) {
  const grupos: { dias: number[]; txt: string }[] = [];
  for (const i of [1, 2, 3, 4, 5, 6, 0]) {
    const d = cfg.dias[i];
    if (!d?.aberto || !d.periodos.length) continue;
    const txt = d.periodos.map((p) => `${horaFala(p.ini)}–${horaFala(p.fim)}`).join(" e ");
    const ult = grupos[grupos.length - 1];
    const seguido = ult && ult.txt === txt && (ult.dias[ult.dias.length - 1] + 1) % 7 === i;
    if (seguido) ult.dias.push(i);
    else grupos.push({ dias: [i], txt });
  }
  const nome = (i: number) => DIAS_CURTOS[i].replace(/^./, (c) => c.toUpperCase());
  return grupos.map((g) => ({
    dias: g.dias.length > 2 ? `${nome(g.dias[0])} a ${DIAS_CURTOS[g.dias[g.dias.length - 1]]}` : g.dias.map(nome).join(" e "),
    horas: g.txt,
  }));
}

export const STATUS_NOME: Record<Status, string> = {
  pendente: "A confirmar",
  confirmado: "Confirmada",
  atendido: "Atendida",
  faltou: "Faltou",
  cancelado: "Desmarcada",
};

export const telefoneFmt = (t: string) =>
  t.length === 11 ? `(${t.slice(0, 2)}) ${t.slice(2, 7)}-${t.slice(7)}` : t.length === 10 ? `(${t.slice(0, 2)}) ${t.slice(2, 6)}-${t.slice(6)}` : t;

/** Normaliza telefone brasileiro: só dígitos, sem 55, com DDD. Devolve "" se inválido. */
export function telefoneLimpo(v: unknown) {
  const d = String(v ?? "").replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "").replace(/^0/, "");
  if (!/^[1-9]\d{9,10}$/.test(d)) return "";
  if (d.length === 11 && d[2] !== "9") return "";
  return d;
}

/** Arquivo .ics para o paciente salvar no calendário do celular. */
export function arquivoCalendario(c: Pick<Consulta, "data" | "inicio" | "dur">, titulo: string, local: string, detalhe: string) {
  const fmt = (d: string, min: number) => {
    // Brasília é UTC-3 o ano todo (sem horário de verão desde 2019).
    const ms = Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8, 10))) + (min + 180) * 60000;
    return new Date(ms).toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  };
  const esc = (s: string) => s.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  const ini = paraMin(c.inicio);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Consultorio Dr Lucas Andrade Ferraz//Agenda//PT",
    "BEGIN:VEVENT",
    `UID:${c.data}-${c.inicio.replace(":", "")}-${Math.random().toString(36).slice(2)}@drlucasferraz`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART:${fmt(c.data, ini)}`,
    `DTEND:${fmt(c.data, ini + c.dur)}`,
    `SUMMARY:${esc(titulo)}`,
    `LOCATION:${esc(local)}`,
    `DESCRIPTION:${esc(detalhe)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(titulo)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
