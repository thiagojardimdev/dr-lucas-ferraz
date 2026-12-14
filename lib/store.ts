import { createHash, randomBytes, randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import {
  ATIVOS,
  CONFIG_PADRAO,
  HORA_RE,
  agora,
  blocos,
  dataValida,
  diasEntre,
  intervalo,
  paraMin,
  somaDias,
  sobrepoe,
  type Bloqueio,
  type Config,
  type Consulta,
  type Dia,
} from "./agenda";
import { CONSULTORIO } from "./consultorio";

// Redis (Upstash / Vercel Marketplace) quando configurado; senão, arquivo local.
const R_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const R_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const useRedis = !!(R_URL && R_TOKEN);
const DIR = process.env.VERCEL ? "/tmp/dr-lucas-ferraz" : path.join(process.cwd(), "data");

/** Consultas com mais de 12 meses saem da agenda (política de retenção descrita em /privacidade). */
const RETENCAO_DIAS = 365;

/** Sem Redis, na Vercel os dados ficam em /tmp: somem e não são vistos por todas as instâncias. */
export const storageInfo = () => ({ redis: useRedis, persistent: useRedis || !process.env.VERCEL });

async function redis<T>(...cmd: (string | number)[]): Promise<T> {
  const r = await fetch(R_URL!, {
    method: "POST",
    headers: { Authorization: `Bearer ${R_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
    cache: "no-store",
  });
  const j = await r.json();
  if (j.error) throw new Error("Falha no banco de dados");
  return j.result as T;
}

async function lerArquivo(nome: string) {
  try {
    return await fs.readFile(path.join(DIR, nome), "utf8");
  } catch {
    return null;
  }
}
async function gravarArquivo(nome: string, dados: string) {
  await fs.mkdir(DIR, { recursive: true });
  const p = path.join(DIR, nome);
  await fs.writeFile(`${p}.tmp`, dados);
  await fs.rename(`${p}.tmp`, p);
}

// Fila: no modo arquivo, uma gravação por vez (evita dois pacientes no mesmo horário).
let fila: Promise<unknown> = Promise.resolve();
function exclusivo<T>(fn: () => Promise<T>): Promise<T> {
  const p = fila.then(fn);
  fila = p.catch(() => undefined);
  return p;
}

export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");
export const novoToken = () => randomBytes(18).toString("base64url");
export const TOKEN_RE = /^[A-Za-z0-9_-]{24}$/;
export const ID_RE = /^[a-f0-9-]{36}$/;

const ativa = (c: Consulta) => ATIVOS.includes(c.status);
const chaves = (c: Consulta) => (ativa(c) ? blocos(c.inicio, c.dur).map((h) => `pm:slot:${c.data}:${h}`) : []);

/* ───────────── Leitura ───────────── */

async function lerTodasArquivo(): Promise<Consulta[]> {
  const raw = await lerArquivo("consultas.json");
  try {
    const l = raw ? JSON.parse(raw) : [];
    return Array.isArray(l) ? l : [];
  } catch {
    return [];
  }
}

async function lerTodas(): Promise<Consulta[]> {
  if (!useRedis) return lerTodasArquivo();
  const raw = await redis<string[]>("HGETALL", "pm:consultas");
  const out: Consulta[] = [];
  for (let i = 1; i < raw.length; i += 2) {
    try {
      out.push(JSON.parse(raw[i]));
    } catch {}
  }
  return out;
}

/** Todas as consultas (inclui exemplos na primeira vez e apaga as antigas). */
export async function listarConsultas(): Promise<Consulta[]> {
  await semear();
  const todas = await lerTodas();
  const corte = somaDias(agora().data, -RETENCAO_DIAS);
  const velhas = todas.filter((c) => c.data < corte);
  for (const c of velhas) await excluirConsulta(c.id);
  return todas.filter((c) => c.data >= corte);
}

export async function consultasAtivasEntre(de: string, ate: string) {
  return (await listarConsultas()).filter((c) => ativa(c) && c.data >= de && c.data <= ate);
}

export async function buscarConsulta(id: string) {
  if (!ID_RE.test(id)) return null;
  if (useRedis) {
    const raw = await redis<string | null>("HGET", "pm:consultas", id);
    return raw ? (JSON.parse(raw) as Consulta) : null;
  }
  return (await lerTodasArquivo()).find((c) => c.id === id) ?? null;
}

export async function buscarPorToken(token: string) {
  if (!TOKEN_RE.test(token)) return null;
  const h = hashToken(token);
  if (useRedis) {
    const id = await redis<string | null>("GET", `pm:tok:${h}`);
    return id ? buscarConsulta(id) : null;
  }
  return (await lerTodasArquivo()).find((c) => c.tokenHash === h) ?? null;
}

/* ───────────── Escrita ───────────── */

async function travar(chs: string[], id: string) {
  const feitas: string[] = [];
  for (const k of chs) {
    const ok = await redis<string | null>("SET", k, id, "NX");
    if (ok === "OK" || (await redis<string | null>("GET", k)) === id) {
      if (ok === "OK") feitas.push(k);
      continue;
    }
    for (const f of feitas) await redis("DEL", f);
    return false;
  }
  return true;
}

async function soltar(chs: string[], id: string) {
  for (const k of chs) if ((await redis<string | null>("GET", k)) === id) await redis("DEL", k);
}

const conflita = (lista: Consulta[], c: Consulta) =>
  ativa(c) && lista.some((o) => o.id !== c.id && ativa(o) && o.data === c.data && sobrepoe(intervalo(o), intervalo(c)));

/** Grava uma consulta nova. Devolve false se o horário foi tomado nesse meio-tempo. */
export async function criarConsulta(c: Consulta, token?: string) {
  if (token) c.tokenHash = hashToken(token);
  if (useRedis) {
    if (!(await travar(chaves(c), c.id))) return false;
    await redis("HSET", "pm:consultas", c.id, JSON.stringify(c));
    if (c.tokenHash) await redis("SET", `pm:tok:${c.tokenHash}`, c.id);
    return true;
  }
  return exclusivo(async () => {
    const lista = await lerTodasArquivo();
    if (conflita(lista, c)) return false;
    lista.push(c);
    await gravarArquivo("consultas.json", JSON.stringify(lista));
    return true;
  });
}

/** Altera uma consulta (status, remarcação, nota). Devolve "ocupado" se o novo horário já estiver tomado. */
export async function alterarConsulta(id: string, mudar: (c: Consulta) => Consulta): Promise<Consulta | "ocupado" | null> {
  if (useRedis) {
    const antes = await buscarConsulta(id);
    if (!antes) return null;
    const depois = { ...mudar(structuredClone(antes)), id, atualizadoEm: new Date().toISOString() };
    const velhas = chaves(antes);
    const novas = chaves(depois);
    if (!(await travar(novas.filter((k) => !velhas.includes(k)), id))) return "ocupado";
    await redis("HSET", "pm:consultas", id, JSON.stringify(depois));
    await soltar(velhas.filter((k) => !novas.includes(k)), id);
    return depois;
  }
  return exclusivo(async () => {
    const lista = await lerTodasArquivo();
    const i = lista.findIndex((c) => c.id === id);
    if (i < 0) return null;
    const depois = { ...mudar(structuredClone(lista[i])), id, atualizadoEm: new Date().toISOString() };
    if (conflita(lista, depois)) return "ocupado";
    lista[i] = depois;
    await gravarArquivo("consultas.json", JSON.stringify(lista));
    return depois;
  });
}

/** Exclusão definitiva (pedido do paciente pela LGPD ou limpeza). */
export async function excluirConsulta(id: string) {
  if (useRedis) {
    const c = await buscarConsulta(id);
    if (!c) return false;
    await soltar(chaves(c), id);
    if (c.tokenHash) await redis("DEL", `pm:tok:${c.tokenHash}`);
    await redis("HDEL", "pm:consultas", id);
    return true;
  }
  return exclusivo(async () => {
    const lista = await lerTodasArquivo();
    const resto = lista.filter((c) => c.id !== id);
    if (resto.length === lista.length) return false;
    await gravarArquivo("consultas.json", JSON.stringify(resto));
    return true;
  });
}

export async function excluirExemplos() {
  const lista = await lerTodas();
  let n = 0;
  for (const c of lista) if (c.exemplo && (await excluirConsulta(c.id))) n++;
  return n;
}

/* ───────────── Exemplos (só na primeira vez) ───────────── */

let semeando: Promise<void> | null = null;
const semear = () => (semeando ??= semearUmaVez().catch(() => { semeando = null; }));

async function semearUmaVez() {
  const feito = useRedis ? await redis<string | null>("GET", "pm:semeado") : await lerArquivo("semeado");
  if (feito) return;
  if (useRedis) {
    if ((await redis<string | null>("SET", "pm:semeado", "1", "NX")) !== "OK") return;
  } else await gravarArquivo("semeado", "1");

  const hoje = agora().data;
  const cfg = await lerConfig();
  const util = (n: number) => {
    let d = hoje;
    let k = 0;
    while (k < n) {
      d = somaDias(d, 1);
      const dia = cfg.dias[new Date(`${d}T12:00:00Z`).getUTCDay()];
      if (dia?.aberto && dia.periodos.length) k++;
    }
    return d;
  };
  const agoraIso = new Date().toISOString();
  const ex = (data: string, inicio: string, motivo: string, dur: number, nome: string, status: Consulta["status"], obs = ""): Consulta => ({
    id: randomUUID(),
    data,
    inicio,
    dur,
    motivo,
    nome,
    telefone: CONSULTORIO.whatsapp,
    obs,
    nota: "",
    status,
    origem: "site",
    criadoEm: agoraIso,
    atualizadoEm: agoraIso,
    exemplo: true,
  });
  const exemplos = [
    ex(util(1), "08:00", "avaliacao", 30, "Maria (exemplo)", "confirmado", "Quero saber sobre clareamento."),
    ex(util(1), "09:00", "limpeza", 60, "João (exemplo)", "pendente"),
    ex(util(1), "14:30", "aparelho", 30, "Lívia (exemplo)", "confirmado"),
    ex(util(2), "10:00", "retorno", 30, "Carlos (exemplo)", "pendente"),
    ex(util(2), "15:00", "avaliacao", 30, "Ana (exemplo)", "pendente", "Prefiro horário depois do trabalho."),
    ex(util(3), "08:30", "limpeza", 60, "Rita (exemplo)", "confirmado"),
  ];
  for (const c of exemplos) await criarConsulta(c);
}

/* ───────────── Configuração da agenda ───────────── */

export async function lerConfig(): Promise<Config> {
  const raw = useRedis ? await redis<string | null>("GET", "pm:config") : await lerArquivo("config.json");
  if (!raw) return structuredClone(CONFIG_PADRAO);
  try {
    return normalizarConfig(JSON.parse(raw));
  } catch {
    return structuredClone(CONFIG_PADRAO);
  }
}

export async function salvarConfig(x: unknown) {
  const cfg = normalizarConfig(x);
  const dados = JSON.stringify(cfg);
  if (useRedis) await redis("SET", "pm:config", dados);
  else await gravarArquivo("config.json", dados);
  return cfg;
}

type Solto = Record<string, unknown>;
const solto = (v: unknown): Solto => (v && typeof v === "object" ? (v as Solto) : {});
const lista = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const texto = (v: unknown) => String(v ?? "");

const inteiro = (v: unknown, min: number, max: number, padrao: number) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : padrao;
};

function normalizarDia(bruto: unknown): Dia {
  const d = solto(bruto);
  const periodos = lista(d.periodos)
    .slice(0, 3)
    .map((v) => {
      const p = solto(v);
      return { ini: texto(p.ini), fim: texto(p.fim) };
    })
    .filter((p) => HORA_RE.test(p.ini) && HORA_RE.test(p.fim) && paraMin(p.ini) < paraMin(p.fim))
    .sort((a, b) => paraMin(a.ini) - paraMin(b.ini))
    .filter((p, i, arr) => i === 0 || paraMin(p.ini) >= paraMin(arr[i - 1].fim));
  return { aberto: !!d.aberto && periodos.length > 0, periodos };
}

export function normalizarConfig(bruto: unknown): Config {
  const x = solto(bruto);
  const hoje = agora().data;
  const dias = Array.from({ length: 7 }, (_, i) => normalizarDia(Array.isArray(x.dias) ? x.dias[i] : CONFIG_PADRAO.dias[i]));
  const bloqueios: Bloqueio[] = lista(x.bloqueios)
    .slice(0, 300)
    .map((v) => {
      const b = solto(v);
      const ini = texto(b.ini);
      const fim = texto(b.fim);
      const parcial = HORA_RE.test(ini) && HORA_RE.test(fim) && paraMin(ini) < paraMin(fim);
      return {
        id: /^[\w-]{1,40}$/.test(texto(b.id)) ? texto(b.id) : randomUUID(),
        data: texto(b.data),
        ini: parcial ? ini : "",
        fim: parcial ? fim : "",
        motivo: texto(b.motivo).trim().slice(0, 80),
      };
    })
    .filter((b) => dataValida(b.data) && diasEntre(hoje, b.data) >= 0)
    .sort((a, b) => (a.data + a.ini).localeCompare(b.data + b.ini));
  return {
    dias,
    antecedenciaHoras: inteiro(x.antecedenciaHoras, 0, 72, CONFIG_PADRAO.antecedenciaHoras),
    horizonteDias: inteiro(x.horizonteDias, 3, 90, CONFIG_PADRAO.horizonteDias),
    cancelamentoHoras: inteiro(x.cancelamentoHoras, 0, 72, CONFIG_PADRAO.cancelamentoHoras),
    confirmacaoAutomatica: x.confirmacaoAutomatica === true,
    aviso: texto(x.aviso).trim().slice(0, 200),
    bloqueios,
  };
}
