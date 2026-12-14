import { type Consulta, dataExtenso, horaFala } from "@/lib/agenda";
import { CONSULTORIO, motivoPorId, zapLink } from "@/lib/consultorio";

export type ConsultaPainel = Omit<Consulta, "tokenHash"> & { temLink: boolean };

export const campo =
  "w-full rounded-[2px] border border-grafite/25 bg-white px-3 py-2.5 text-grafite outline-none transition focus:border-grafite focus:ring-2 focus:ring-coral/40";

export const nomeMotivo = (id: string) => motivoPorId(id)?.nome ?? "Consulta";
const primeiro = (n: string) => n.replace(/\s*\(exemplo\)$/, "").split(" ")[0];
const quando = (c: Pick<Consulta, "data" | "inicio">) => `${dataExtenso(c.data)}, às ${horaFala(c.inicio)}`;

/** Mensagens prontas para o paciente (o consultório revisa e envia pelo próprio WhatsApp). */
export const mensagens = {
  confirmar: (c: ConsultaPainel) =>
    `Olá, ${primeiro(c.nome)}! Aqui é do ${CONSULTORIO.nome}. Sua consulta (${nomeMotivo(c.motivo).toLowerCase()}) está confirmada para ${quando(c)}. Endereço: ${CONSULTORIO.endereco.rua}, ${CONSULTORIO.endereco.cidade}. Até lá!`,
  lembrar: (c: ConsultaPainel) =>
    `Olá, ${primeiro(c.nome)}! Passando para lembrar da sua consulta com o Dr. Lucas: ${quando(c)}. Podemos contar com você? Se precisar remarcar, é só responder.`,
  remarcada: (c: ConsultaPainel) =>
    `Olá, ${primeiro(c.nome)}! Sua consulta com o Dr. Lucas foi remarcada para ${quando(c)}. Se esse horário não for bom, responda que a gente ajusta.`,
  desmarcar: (c: ConsultaPainel) =>
    `Olá, ${primeiro(c.nome)}! Aqui é do ${CONSULTORIO.nome}. Precisamos desmarcar sua consulta de ${quando(c)}. Podemos remarcar? Me diga o melhor dia e horário para você.`,
};

export const zapPaciente = (c: ConsultaPainel, texto: string) => (c.telefone ? zapLink(texto, c.telefone) : "");

export const STATUS_COR: Record<Consulta["status"], string> = {
  pendente: "bg-alerta-claro text-alerta border-alerta/30",
  confirmado: "bg-ok-claro text-ok border-ok/30",
  atendido: "bg-esmalte text-grafite border-grafite/20",
  faltou: "bg-coral-claro text-coral-e border-coral-e/30",
  cancelado: "bg-white text-pedra border-grafite/15 line-through",
};
