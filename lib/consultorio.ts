/** Consultório fictício, criado para demonstração no portfólio. Nome, registro, endereço e textos são exemplos. */
export const CONSULTORIO = {
  nome: "Consultório Dr. Lucas Andrade Ferraz",
  curto: "Dr. Lucas Andrade Ferraz",
  dentista: "Lucas Andrade Ferraz",
  cro: "CRO-MG 00000 (fictício)",
  area: "Odontologia Estética & Reabilitadora",
  lema: "Cuidado sem pressa para cada sorriso.",
  assinatura: "Odontologia explicada em detalhe, feita com calma.",
  whatsapp: "31983202569",
  whatsappFmt: "(31) 98320-2569",
  endereco: { rua: "Rua das Acácias, 120 (endereço fictício)", bairro: "", cidade: "Vale do Jequitinhonha", uf: "MG" },
};

/** Avisos de demonstração: as mensagens do site vão para o WhatsApp do estúdio que fez o site. */
export const DEMO = {
  autor: "Thiago Jardim",
  site: "https://www.thiagojardim.dev",
  aviso: "Consultório fictício, criado para demonstração",
};

export const zapLink = (texto: string, numero = CONSULTORIO.whatsapp) =>
  `https://wa.me/55${numero.replace(/\D/g, "")}?text=${encodeURIComponent(texto)}`;

/** Tratamentos de exemplo. */
export const TRATAMENTOS = [
  { nome: "Limpeza e raspagem", texto: "Remove placa e tártaro, cuida da gengiva e deixa o sorriso em dia. É a consulta que evita as outras." },
  { nome: "Clareamento dental", texto: "Dentes mais brancos com acompanhamento, sem abrir mão do cafezinho. Começa com uma avaliação." },
  { nome: "Restaurações estéticas", texto: "Resina na cor do dente para devolver forma e função, inclusive provisório imediato." },
  { nome: "Implantes dentários", texto: "Repõe o dente que falta com estabilidade para mastigar e sorrir sem medo." },
  { nome: "Próteses fixas e removíveis", texto: "Soluções para quem perdeu um ou vários dentes, planejadas caso a caso." },
  { nome: "Cirurgias e extração de siso", texto: "Procedimentos feitos com planejamento, cuidado com a dor e orientação para a recuperação." },
  { nome: "Aparelho ortodôntico", texto: "Alinhar os dentes vai além da estética: ajuda na mastigação e evita desgaste e dor na mandíbula." },
  { nome: "Tratamento de canal", texto: "Trata a polpa do dente para aliviar a dor e manter o dente natural no lugar." },
  { nome: "Harmonização orofacial", texto: "Procedimentos para o equilíbrio do rosto e do sorriso, indicados depois de avaliação." },
];

/** Motivos que o paciente pode marcar pelo site. A duração ocupa blocos de 30 min na agenda. */
export const MOTIVOS = [
  { id: "avaliacao", nome: "Avaliação", detalhe: "Primeira consulta ou caso novo. Clareamento, implante, aparelho e prótese começam aqui.", dur: 30 },
  { id: "limpeza", nome: "Limpeza e raspagem", detalhe: "Consulta preventiva. O ideal é uma a cada 6 meses.", dur: 60 },
  { id: "retorno", nome: "Retorno de tratamento", detalhe: "Para quem já é paciente e vai continuar um tratamento.", dur: 30 },
  { id: "aparelho", nome: "Manutenção do aparelho", detalhe: "Ajuste mensal de quem já usa aparelho.", dur: 30 },
] as const;

export type MotivoId = (typeof MOTIVOS)[number]["id"];
export const motivoPorId = (id: string) => MOTIVOS.find((m) => m.id === id);
