import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import type { NextRequest } from "next/server";

export const COOKIE = "pm_session";
const MAX_AGE = 60 * 60 * 8; // 8h

// Em produção, usuário, senha e segredo vêm SÓ das variáveis de ambiente da Vercel
// (ADMIN_USER, ADMIN_PASSWORD, SESSION_SECRET). Se faltarem, o login fica bloqueado
// (valores aleatórios) em vez de cair numa senha padrão escrita no código.
const PROD = process.env.NODE_ENV === "production";
const ADMIN_USER = process.env.ADMIN_USER || (PROD ? randomBytes(16).toString("hex") : "consultorio");
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || (PROD ? randomBytes(32).toString("hex") : "teste-local");
const SECRET = process.env.SESSION_SECRET || (PROD ? randomBytes(32).toString("hex") : "lf-dev-secret");

const sign = (payload: string) => createHmac("sha256", SECRET).update(payload).digest("hex");

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkCredentials(user: string, pass: string) {
  // Avalia as duas comparações sempre, para não revelar pelo tempo de resposta qual campo errou.
  const u = safeEqual(user.trim().toLowerCase(), ADMIN_USER.toLowerCase());
  const p = safeEqual(pass, ADMIN_PASSWORD);
  return u && p;
}

export function createSession() {
  const exp = String(Date.now() + MAX_AGE * 1000);
  return { value: `${exp}.${sign(exp)}`, maxAge: MAX_AGE };
}

export function isAdmin(req: NextRequest) {
  const raw = req.cookies.get(COOKIE)?.value;
  if (!raw) return false;
  const [exp, sig] = raw.split(".");
  if (!exp || !sig || !safeEqual(sig, sign(exp))) return false;
  return Number(exp) > Date.now();
}

/**
 * Proteção contra CSRF: pedidos que alteram dados precisam vir do próprio site.
 * O navegador sempre envia Origin em POST/PUT/DELETE feitos por fetch.
 */
export function sameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

/** Libera escrita só para o consultório logado e vindo do próprio site. */
export const canWrite = (req: NextRequest) => sameOrigin(req) && isAdmin(req);

export const unauthorized = () => Response.json({ error: "Não autorizado" }, { status: 401, headers: { "Cache-Control": "no-store" } });

// Limite de tentativas de login por IP (melhor esforço: vale por instância do servidor).
const attempts = new Map<string, { count: number; until: number }>();
const WINDOW = 15 * 60 * 1000;
const MAX_TRIES = 5;

export function clientIp(req: NextRequest) {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
}

export function loginBlocked(ip: string) {
  const a = attempts.get(ip);
  if (!a) return 0;
  if (a.until < Date.now()) {
    attempts.delete(ip);
    return 0;
  }
  return a.count >= MAX_TRIES ? Math.ceil((a.until - Date.now()) / 60000) : 0;
}

export function registerFailure(ip: string) {
  const a = attempts.get(ip);
  if (!a || a.until < Date.now()) attempts.set(ip, { count: 1, until: Date.now() + WINDOW });
  else a.count++;
  if (attempts.size > 5000) attempts.clear();
}

export const clearFailures = (ip: string) => attempts.delete(ip);

// Limite genérico de requisições por IP para rotas públicas que gravam algo (mesmo esquema do login).
const hits = new Map<string, { count: number; until: number }>();

/** Devolve true se a requisição pode seguir; conta a tentativa. */
export function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || h.until < now) {
    hits.set(key, { count: 1, until: now + windowMs });
    if (hits.size > 10000) hits.clear();
    return true;
  }
  h.count++;
  return h.count <= max;
}
