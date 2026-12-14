import { NextRequest, NextResponse } from "next/server";
import { checkCredentials, clearFailures, clientIp, COOKIE, createSession, isAdmin, loginBlocked, registerFailure, sameOrigin } from "@/lib/auth";

const noStore = { "Cache-Control": "no-store" };

export async function GET(req: NextRequest) {
  return Response.json({ ok: isAdmin(req) }, { headers: noStore });
}

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return Response.json({ error: "Pedido inválido" }, { status: 403, headers: noStore });
  const ip = clientIp(req);
  const wait = loginBlocked(ip);
  if (wait) {
    return Response.json({ error: `Muitas tentativas. Tente de novo em ${wait} min.` }, { status: 429, headers: noStore });
  }
  const body = await req.json().catch(() => ({}));
  const user = String(body.user ?? "").slice(0, 100);
  const password = String(body.password ?? "").slice(0, 200);
  if (!checkCredentials(user, password)) {
    registerFailure(ip);
    await new Promise((r) => setTimeout(r, 700));
    return Response.json({ error: "Usuário ou senha incorretos" }, { status: 401, headers: noStore });
  }
  clearFailures(ip);
  const s = createSession();
  const res = NextResponse.json({ ok: true }, { headers: noStore });
  res.cookies.set(COOKIE, s.value, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: s.maxAge,
  });
  return res;
}

export async function DELETE(req: NextRequest) {
  if (!sameOrigin(req)) return Response.json({ error: "Pedido inválido" }, { status: 403, headers: noStore });
  const res = NextResponse.json({ ok: true }, { headers: noStore });
  res.cookies.delete(COOKIE);
  return res;
}
