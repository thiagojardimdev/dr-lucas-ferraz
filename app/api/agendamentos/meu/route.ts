import { NextRequest } from "next/server";
import { agora, podeCancelar } from "@/lib/agenda";
import { clientIp, rateLimit, sameOrigin } from "@/lib/auth";
import { publica } from "@/lib/publica";
import { alterarConsulta, buscarPorToken, lerConfig } from "@/lib/store";

const noStore = { "Cache-Control": "no-store" };
const erro = (msg: string, status = 400) => Response.json({ error: msg }, { status, headers: noStore });

/**
 * O paciente consulta ou desmarca a própria consulta com o código do link (vai no corpo, nunca na URL do servidor).
 * Corpo: { token, acao?: "cancelar" }
 */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return erro("Pedido inválido", 403);
  if (!rateLimit(`meu:${clientIp(req)}`, 40, 10 * 60 * 1000)) return erro("Muitas tentativas. Tente de novo em alguns minutos.", 429);

  const b = await req.json().catch(() => null);
  const token = String(b?.token ?? "");
  const c = await buscarPorToken(token);
  if (!c) return erro("Não encontramos este agendamento. Ele pode ter sido apagado.", 404);
  const cfg = await lerConfig();
  const ref = agora();

  if (b?.acao === "cancelar") {
    if (!podeCancelar(cfg, c, ref)) {
      return erro("Não dá mais para desmarcar por aqui. Fale com o consultório pelo WhatsApp.", 409);
    }
    const r = await alterarConsulta(c.id, (x) => ({ ...x, status: "cancelado", canceladoPor: "paciente" }));
    if (!r || r === "ocupado") return erro("Não foi possível desmarcar agora.", 500);
    return Response.json({ consulta: publica(r, cfg, ref) }, { headers: noStore });
  }

  return Response.json({ consulta: publica(c, cfg, ref) }, { headers: noStore });
}
