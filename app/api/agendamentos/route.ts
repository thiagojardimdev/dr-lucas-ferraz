import { randomUUID } from "crypto";
import { NextRequest } from "next/server";
import { agora, dataValida, horariosLivres, type Consulta, HORA_RE, telefoneLimpo } from "@/lib/agenda";
import { clientIp, rateLimit, sameOrigin } from "@/lib/auth";
import { motivoPorId } from "@/lib/consultorio";
import { consultasAtivasEntre, criarConsulta, lerConfig, listarConsultas, novoToken } from "@/lib/store";
import { publica } from "@/lib/publica";

const noStore = { "Cache-Control": "no-store" };
const erro = (msg: string, status = 400, extra?: Record<string, string>) =>
  Response.json({ error: msg }, { status, headers: { ...noStore, ...extra } });

/**
 * Paciente marca um horário pelo site.
 * O servidor confere tudo de novo: motivo, data, se o horário ainda está livre, telefone e limites por IP e por telefone.
 */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return erro("Pedido inválido", 403);
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== "object") return erro("Pedido inválido");
  // Campo invisível: pessoas não preenchem, robôs sim. Responde como sucesso para não ensinar o robô.
  if (String(b.site ?? "").trim()) return new Response(null, { status: 204, headers: noStore });

  const motivo = motivoPorId(String(b.motivo ?? ""));
  const data = String(b.data ?? "");
  const inicio = String(b.inicio ?? "");
  const nome = String(b.nome ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
  const telefone = telefoneLimpo(b.telefone);
  const obs = String(b.obs ?? "").replace(/\s+/g, " ").trim().slice(0, 240);

  if (!motivo) return erro("Escolha o motivo da consulta.");
  if (!dataValida(data) || !HORA_RE.test(inicio)) return erro("Escolha o dia e o horário.");
  if (nome.length < 2) return erro("Informe seu nome.");
  if (!telefone) return erro("Informe um WhatsApp válido, com DDD.");
  if (b.aceite !== true) return erro("É preciso concordar com o uso dos dados para o agendamento.");

  // Conta só pedidos completos: erro de digitação não gasta o limite do paciente.
  if (!rateLimit(`agendar:${clientIp(req)}`, 6, 60 * 60 * 1000)) {
    return erro("Muitos agendamentos seguidos deste aparelho. Fale com o consultório pelo WhatsApp.", 429, { "Retry-After": "3600" });
  }

  const ref = agora();
  const ativasDoTelefone = (await listarConsultas()).filter(
    (c) => c.telefone === telefone && (c.status === "pendente" || c.status === "confirmado") && c.data >= ref.data,
  );
  if (ativasDoTelefone.length >= 2) {
    return erro("Este número já tem dois horários marcados. Para marcar outro, fale com o consultório pelo WhatsApp.", 409);
  }

  const cfg = await lerConfig();
  const ocupadas = await consultasAtivasEntre(data, data);
  if (!horariosLivres(cfg, data, motivo.dur, ocupadas, ref).includes(inicio)) {
    return erro("Esse horário não está mais livre. Escolha outro, por favor.", 409);
  }

  const token = novoToken();
  const quando = new Date().toISOString();
  const c: Consulta = {
    id: randomUUID(),
    data,
    inicio,
    dur: motivo.dur,
    motivo: motivo.id,
    nome,
    telefone,
    obs,
    nota: "",
    status: cfg.confirmacaoAutomatica ? "confirmado" : "pendente",
    origem: "site",
    criadoEm: quando,
    atualizadoEm: quando,
  };
  if (!(await criarConsulta(c, token))) return erro("Esse horário não está mais livre. Escolha outro, por favor.", 409);

  return Response.json({ token, consulta: publica(c, cfg, ref) }, { status: 201, headers: noStore });
}
