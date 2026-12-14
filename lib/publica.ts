import { agora, podeCancelar, type Config, type Consulta, type ConsultaPublica } from "./agenda";

/** Recorte do que o paciente pode ver da própria consulta: sem telefone, observações ou notas internas. */
export function publica(c: Consulta, cfg: Config, ref = agora()): ConsultaPublica {
  return {
    data: c.data,
    inicio: c.inicio,
    dur: c.dur,
    motivo: c.motivo,
    status: c.status,
    canceladoPor: c.canceladoPor,
    primeiroNome: c.nome.split(" ")[0],
    podeCancelar: podeCancelar(cfg, c, ref),
  };
}

/** Recorte para o painel: tudo, menos o resumo do link do paciente. */
export function paraPainel(c: Consulta) {
  const { tokenHash, ...resto } = c;
  return { ...resto, temLink: !!tokenHash };
}
