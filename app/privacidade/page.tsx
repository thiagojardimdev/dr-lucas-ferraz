import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BarraCelular, Cabecalho } from "../components/Cabecalho";
import { Rodape } from "../components/Rodape";
import { CONSULTORIO, DEMO } from "@/lib/consultorio";

export const metadata: Metadata = {
  title: "Privacidade e agendamento | Dr. Lucas Andrade Ferraz",
  description: "Como o consultório trata os dados do agendamento online (LGPD).",
  alternates: { canonical: "/privacidade" },
};

const secoes: { titulo: string; corpo: ReactNode }[] = [
  {
    titulo: "Resumo",
    corpo: (
      <ul className="list-disc space-y-2 pl-6">
        <li>
          <strong>Este consultório é fictício</strong>, criado por {DEMO.autor} para demonstrar este site. Os horários marcados aqui não valem como consulta, e as mensagens do
          WhatsApp chegam a quem fez o site. O texto abaixo mostra como seria a política de um consultório de verdade.
        </li>
        <li>Para marcar um horário, pedimos só <strong>nome, WhatsApp e o motivo da consulta</strong>. Uma observação é opcional.</li>
        <li>Os dados servem apenas para organizar a agenda e falar com você sobre a consulta. <strong>Não vendemos nem compartilhamos</strong> com ninguém para publicidade.</li>
        <li>O site <strong>não usa cookies de rastreamento nem de anúncios</strong>.</li>
        <li>Você pode pedir para ver, corrigir ou apagar seus dados a qualquer momento.</li>
      </ul>
    ),
  },
  {
    titulo: "1. Quem é o responsável",
    corpo: (
      <p>
        {CONSULTORIO.nome}, responsável técnico Dr. {CONSULTORIO.dentista} ({CONSULTORIO.cro}), {CONSULTORIO.endereco.rua}, {CONSULTORIO.endereco.cidade}/{CONSULTORIO.endereco.uf}. É o
        consultório quem decide sobre os dados (controlador). Fale sobre privacidade pelo WhatsApp <strong>{CONSULTORIO.whatsappFmt}</strong> ou pessoalmente.
      </p>
    ),
  },
  {
    titulo: "2. Quais dados e para quê",
    corpo: (
      <>
        <p>
          <strong>Agendamento.</strong> Nome, WhatsApp, motivo (avaliação, limpeza, retorno ou manutenção do aparelho), dia e hora escolhidos e, se você escrever, a observação. Usamos para
          reservar o horário, confirmar, lembrar e avisar sobre mudanças.
        </p>
        <p className="mt-3">
          O motivo da consulta indica que você procurou um serviço de saúde. Esse uso é permitido pela LGPD para a tutela da saúde, feita por profissional de saúde (art. 11, II, “f”), e
          também para cumprir o que você pediu (art. 7º, V). Por isso pedimos para <strong>não escrever detalhes de saúde</strong> no campo de observação: eles ficam para a consulta.
        </p>
        <p className="mt-3">
          <strong>Segurança.</strong> Para evitar abuso, o servidor conta por algumas horas quantos agendamentos saem de cada endereço de internet (IP). Esse contador não fica guardado
          com o seu nome.
        </p>
      </>
    ),
  },
  {
    titulo: "3. Seu link pessoal",
    corpo: (
      <p>
        Depois de marcar, você recebe um link só seu para conferir ou desmarcar. Quem tiver o link vê o primeiro nome, o motivo, o dia e a hora, mas não o telefone. Guarde-o como guardaria
        o cartão de retorno. Este aparelho também lembra o link (no armazenamento do navegador) para mostrar seu horário quando você voltar; apagar os dados do navegador remove essa
        lembrança.
      </p>
    ),
  },
  {
    titulo: "4. Quem vê e onde fica",
    corpo: (
      <p>
        Só o Dr. Lucas e a equipe do consultório, pelo painel protegido por senha. Os dados ficam no servidor de hospedagem do site (Vercel) e no banco de dados contratado para a agenda,
        que agem apenas sob as instruções do consultório (operadores). O site usa conexão segura (HTTPS).
      </p>
    ),
  },
  {
    titulo: "5. Por quanto tempo",
    corpo: (
      <p>
        As consultas saem da agenda do site automaticamente <strong>12 meses</strong> depois da data marcada. Isso não se confunde com o prontuário odontológico, que o consultório
        guarda à parte, nos prazos exigidos pelas normas da profissão.
      </p>
    ),
  },
  {
    titulo: "6. Seus direitos",
    corpo: (
      <p>
        Você pode confirmar se tratamos seus dados, ter acesso, corrigir, pedir a exclusão e retirar o consentimento (art. 18 da LGPD). Basta pedir pelo WhatsApp. Se achar que algo não
        foi resolvido, você pode procurar a Autoridade Nacional de Proteção de Dados (ANPD).
      </p>
    ),
  },
];

export default function Privacidade() {
  return (
    <>
      <Cabecalho />
      <main id="conteudo" className="mx-auto max-w-3xl px-4 py-16 sm:px-6 md:py-20">
        <p className="legenda text-pedra">Privacidade</p>
        <h1 className="mt-5 font-title text-4xl font-bold italic leading-tight sm:text-5xl">Seus dados no agendamento online</h1>
        <p className="mt-4 text-pedra">Texto de exemplo para o consultório revisar. Atualizado em dezembro de 2026.</p>
        <div className="mt-12 space-y-10">
          {secoes.map((s) => (
            <section key={s.titulo}>
              <h2 className="font-title text-2xl font-semibold">{s.titulo}</h2>
              <div className="mt-3 text-pedra">{s.corpo}</div>
            </section>
          ))}
        </div>
      </main>
      <Rodape />
      <BarraCelular />
    </>
  );
}
