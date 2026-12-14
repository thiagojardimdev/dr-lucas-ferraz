import { NextRequest } from "next/server";
import { canWrite, isAdmin, unauthorized } from "@/lib/auth";
import { lerConfig, salvarConfig } from "@/lib/store";

const noStore = { "Cache-Control": "no-store" };

/** Painel: configuração completa (inclui o motivo interno dos bloqueios, que não sai na rota pública). */
export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return unauthorized();
  return Response.json(await lerConfig(), { headers: noStore });
}

export async function PUT(req: NextRequest) {
  if (!canWrite(req)) return unauthorized();
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== "object") return Response.json({ error: "Pedido inválido." }, { status: 400, headers: noStore });
  return Response.json(await salvarConfig(b), { headers: noStore });
}
