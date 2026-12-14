import { NextRequest } from "next/server";
import { agora, dataValida, horariosLivres, resumoHorario, somaDias } from "@/lib/agenda";
import { motivoPorId } from "@/lib/consultorio";
import { consultasAtivasEntre, lerConfig } from "@/lib/store";

const noStore = { "Cache-Control": "no-store" };

/**
 * Horários livres, públicos. Não devolve nada sobre quem marcou: só as horas vagas.
 * ?de=AAAA-MM-DD&dias=1..31&motivo=avaliacao  ou  ?proximos=1..6 (primeiros horários livres de avaliação)
 */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const ref = agora();
  const cfg = await lerConfig();
  const motivo = motivoPorId(q.get("motivo") ?? "avaliacao") ?? motivoPorId("avaliacao")!;
  const proximos = Math.min(6, Math.max(0, Number(q.get("proximos")) || 0));

  const deParam = q.get("de") ?? "";
  const de = dataValida(deParam) && deParam > ref.data ? deParam : ref.data;
  const total = proximos ? cfg.horizonteDias + 1 : Math.min(31, Math.max(1, Number(q.get("dias")) || 14));
  const ate = somaDias(de, total - 1);
  const ocupadas = await consultasAtivasEntre(de, ate);

  const dias: { data: string; livres: string[] }[] = [];
  let achados = 0;
  for (let i = 0; i < total; i++) {
    const data = somaDias(de, i);
    const livres = horariosLivres(cfg, data, motivo.dur, ocupadas.filter((c) => c.data === data), ref);
    if (proximos) {
      if (!livres.length) continue;
      const parte = livres.slice(0, proximos - achados);
      dias.push({ data, livres: parte });
      achados += parte.length;
      if (achados >= proximos) break;
    } else dias.push({ data, livres });
  }

  return Response.json(
    {
      hoje: ref.data,
      motivo: motivo.id,
      dias,
      horizonte: somaDias(ref.data, cfg.horizonteDias),
      horario: resumoHorario(cfg),
      aviso: cfg.aviso,
      confirmacaoAutomatica: cfg.confirmacaoAutomatica,
      cancelamentoHoras: cfg.cancelamentoHoras,
    },
    { headers: noStore },
  );
}
