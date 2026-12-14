import { NextRequest } from "next/server";
import { dataValida, HORA_RE, PASSO, paraMin, type Status } from "@/lib/agenda";
import { canWrite, unauthorized } from "@/lib/auth";
import { paraPainel } from "@/lib/publica";
import { alterarConsulta, excluirConsulta, ID_RE } from "@/lib/store";

const noStore = { "Cache-Control": "no-store" };
const erro = (msg: string, status = 400) => Response.json({ error: msg }, { status, headers: noStore });
const STATUS: Status[] = ["pendente", "confirmado", "atendido", "faltou", "cancelado"];

/** Painel: muda o status, remarca ({ data, inicio }) ou edita a nota interna. */
export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/agenda/[id]">) {
  if (!canWrite(req)) return unauthorized();
  const { id } = await ctx.params;
  if (!ID_RE.test(id)) return erro("Consulta não encontrada.", 404);
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== "object") return erro("Pedido inválido.");

  const status = b.status === undefined ? undefined : STATUS.find((s) => s === b.status);
  if (b.status !== undefined && !status) return erro("Situação inválida.");
  const remarcar = b.data !== undefined || b.inicio !== undefined;
  const data = String(b.data ?? "");
  const inicio = String(b.inicio ?? "");
  if (remarcar && (!dataValida(data) || !HORA_RE.test(inicio) || paraMin(inicio) % PASSO)) return erro("Data ou horário inválido.");

  const r = await alterarConsulta(id, (c) => {
    if (status) {
      c.status = status;
      if (status === "cancelado") c.canceladoPor = "consultorio";
      else delete c.canceladoPor;
    }
    if (remarcar) {
      if (paraMin(inicio) + c.dur > 24 * 60) return c;
      c.data = data;
      c.inicio = inicio;
    }
    if (typeof b.nota === "string") c.nota = b.nota.trim().slice(0, 300);
    return c;
  });
  if (r === null) return erro("Consulta não encontrada.", 404);
  if (r === "ocupado") return erro("Já existe consulta nesse horário.", 409);
  return Response.json(paraPainel(r), { headers: noStore });
}

/** Painel: apaga a consulta de vez (por exemplo, a pedido do paciente). */
export async function DELETE(req: NextRequest, ctx: RouteContext<"/api/agenda/[id]">) {
  if (!canWrite(req)) return unauthorized();
  const { id } = await ctx.params;
  if (!ID_RE.test(id) || !(await excluirConsulta(id))) return erro("Consulta não encontrada.", 404);
  return Response.json({ ok: true }, { headers: noStore });
}
