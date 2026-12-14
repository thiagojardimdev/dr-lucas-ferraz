import { randomUUID } from "crypto";
import { NextRequest } from "next/server";
import { agora, dataValida, HORA_RE, PASSO, paraMin, type Consulta, somaDias, telefoneLimpo } from "@/lib/agenda";
import { canWrite, isAdmin, unauthorized } from "@/lib/auth";
import { motivoPorId } from "@/lib/consultorio";
import { paraPainel } from "@/lib/publica";
import { criarConsulta, excluirExemplos, lerConfig, listarConsultas, storageInfo } from "@/lib/store";

const noStore = { "Cache-Control": "no-store" };
const erro = (msg: string, status = 400) => Response.json({ error: msg }, { status, headers: noStore });

/** Painel: consultas de um intervalo (padrão: 30 dias para trás e 60 para frente) e a configuração. */
export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return unauthorized();
  const q = req.nextUrl.searchParams;
  const hoje = agora().data;
  const de = dataValida(q.get("de") ?? "") ? q.get("de")! : somaDias(hoje, -30);
  const ate = dataValida(q.get("ate") ?? "") ? q.get("ate")! : somaDias(hoje, 60);
  const consultas = (await listarConsultas())
    .filter((c) => c.data >= de && c.data <= ate)
    .sort((a, b) => (a.data + a.inicio).localeCompare(b.data + b.inicio))
    .map(paraPainel);
  return Response.json({ hoje, consultas, config: await lerConfig(), storage: storageInfo() }, { headers: noStore });
}

/** Painel: encaixe ou consulta marcada por telefone. Pode ficar fora do horário de atendimento, mas não em cima de outra. */
export async function POST(req: NextRequest) {
  if (!canWrite(req)) return unauthorized();
  const b = await req.json().catch(() => null);
  const motivo = motivoPorId(String(b?.motivo ?? ""));
  const data = String(b?.data ?? "");
  const inicio = String(b?.inicio ?? "");
  const dur = Math.round(Number(b?.dur) / PASSO) * PASSO;
  const nome = String(b?.nome ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
  const telefone = telefoneLimpo(b?.telefone);
  if (!motivo) return erro("Escolha o motivo.");
  if (!dataValida(data) || !HORA_RE.test(inicio) || paraMin(inicio) % PASSO) return erro("Data ou horário inválido.");
  if (!(dur >= PASSO && dur <= 240) || paraMin(inicio) + dur > 24 * 60) return erro("Duração inválida.");
  if (nome.length < 2) return erro("Informe o nome do paciente.");
  if (String(b?.telefone ?? "").trim() && !telefone) return erro("Telefone inválido.");

  const quando = new Date().toISOString();
  const c: Consulta = {
    id: randomUUID(),
    data,
    inicio,
    dur,
    motivo: motivo.id,
    nome,
    telefone,
    obs: "",
    nota: String(b?.nota ?? "").trim().slice(0, 300),
    status: "confirmado",
    origem: "painel",
    criadoEm: quando,
    atualizadoEm: quando,
  };
  if (!(await criarConsulta(c))) return erro("Já existe consulta nesse horário.", 409);
  return Response.json(paraPainel(c), { status: 201, headers: noStore });
}

/** Painel: apaga as consultas de exemplo (?exemplos=1). */
export async function DELETE(req: NextRequest) {
  if (!canWrite(req)) return unauthorized();
  if (req.nextUrl.searchParams.get("exemplos") !== "1") return erro("Pedido inválido.");
  const removidas = await excluirExemplos();
  return Response.json({ removidas }, { headers: noStore });
}
