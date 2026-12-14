import Agendar from "./components/Agendar";
import { Arcada } from "./components/Arcada";
import BotaoMarcar from "./components/BotaoMarcar";
import { BarraCelular, Cabecalho } from "./components/Cabecalho";
import HorarioAtendimento from "./components/HorarioAtendimento";
import ProximosHorarios from "./components/ProximosHorarios";
import { Rodape } from "./components/Rodape";
import { botaoEscuro, botaoLinha, Dente, IconeZap, Seta } from "./components/ui";
import { CONSULTORIO, TRATAMENTOS, zapLink } from "@/lib/consultorio";

const HABITOS = ["Dormir sem escovar", "Usar palito em vez de fio dental", "Ignorar sangramento na gengiva", "Só procurar dentista quando sente dor"];

const DUVIDAS = [
  {
    p: "Como funciona o agendamento pelo site?",
    r: "Você escolhe o motivo, o dia e um dos horários que aparecem livres. A agenda é a mesma que o consultório usa, então o horário fica reservado na hora para você. Depois, o consultório confirma pelo WhatsApp.",
  },
  {
    p: "E se eu precisar desmarcar?",
    r: "Ao marcar, você recebe um link do seu horário. Por ele dá para conferir e desmarcar dentro do prazo mostrado. Fora do prazo, é só chamar no WhatsApp. Desmarcar com antecedência libera o horário para outra pessoa.",
  },
  {
    p: "Estou com dor. Marco pelo site?",
    r: "Não espere pela agenda: chame direto no WhatsApp e explique o que está sentindo, para o consultório ver o melhor encaixe.",
  },
  {
    p: "Quanto custa o tratamento?",
    r: "Cada caso é único. Os valores e as opções de tratamento são explicados na avaliação, depois do exame, para você decidir com calma.",
  },
  {
    p: "Clareamento, implante ou aparelho: por onde começo?",
    r: "Pela avaliação. É nela que o Dr. Lucas examina, conversa sobre o que você quer e monta o plano de tratamento.",
  },
  {
    p: "De quanto em quanto tempo devo ir ao dentista?",
    r: "Para prevenção, o recomendado nas orientações do consultório é uma consulta a cada 6 meses. Muitos problemas começam sem dor e são mais simples de tratar no início.",
  },
];

export default function Inicio() {
  return (
    <>
      <Cabecalho />
      <main id="conteudo">
        {/* ───────── Topo ───────── */}
        <section className="relative overflow-hidden border-b border-grafite/10">
          <div className="relative mx-auto grid max-w-6xl gap-12 px-4 pb-16 pt-12 sm:px-6 md:pt-16 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:pb-24 lg:pt-20">
            <div>
              <p className="legenda surge text-pedra">Cirurgião-dentista · consultório fictício</p>
              <h1 className="desliza mt-6 font-title text-[2.7rem] font-bold italic leading-[1.02] sm:text-6xl lg:text-[5rem]" style={{ ["--i" as string]: 1 }}>
                Cuidado sem pressa para cada <span className="text-coral-e">sorriso.</span>
              </h1>
              <p className="desliza mt-6 max-w-xl text-[1.08rem] text-pedra md:text-xl" style={{ ["--i" as string]: 2 }}>
                Odontologia estética e reabilitadora com o Dr. Lucas Andrade Ferraz. Escolha o seu horário aqui mesmo, com a agenda real do consultório.
              </p>
              <div className="surge mt-9 flex flex-wrap gap-3" style={{ ["--i" as string]: 3 }}>
                <a href="#agendar" className={botaoEscuro}>
                  Agendar horário <Seta className="h-5 w-5" />
                </a>
                <a href={zapLink("Olá! Vim pelo site e gostaria de mais informações.")} target="_blank" rel="noopener noreferrer" className={botaoLinha}>
                  <IconeZap className="h-5 w-5 text-zap" /> WhatsApp
                </a>
              </div>
              <p className="surge mt-8 text-[0.85rem] text-pedra" style={{ ["--i" as string]: 4 }}>
                {CONSULTORIO.cro} · {CONSULTORIO.endereco.rua}
              </p>
            </div>
            <div className="relative">
              <Arcada className="pointer-events-none absolute left-1/2 top-1/2 hidden w-[160%] -translate-x-1/2 -translate-y-[58%] text-grafite/25 lg:block" />
              <div className="surge relative lg:rotate-[1.5deg]" style={{ ["--i" as string]: 3 }}>
                <ProximosHorarios />
              </div>
            </div>
          </div>
        </section>

        {/* ───────── O dentista ───────── */}
        <section id="dentista" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <figure className="relative bg-grafite px-8 pb-10 pt-14 text-porcelana sm:px-10">
              <Dente className="absolute right-8 top-8 h-12 w-12 text-coral" />
              <blockquote className="font-title text-[1.75rem] font-medium italic leading-snug sm:text-[2.1rem]">
                “Quem entende o próprio tratamento chega mais tranquilo na cadeira.”
              </blockquote>
              <figcaption className="mt-8 border-t border-porcelana/20 pt-5 text-[0.9rem] text-porcelana/80">
                Dr. Lucas Andrade Ferraz (personagem fictício)
              </figcaption>
            </figure>
            <div>
              <p className="legenda text-pedra">O dentista</p>
              <h2 className="mt-5 font-title text-4xl font-bold italic leading-tight sm:text-5xl">Antes de abrir seu sorriso, conheça quem cuida dele.</h2>
              <p className="mt-6 text-pedra">
                Cada consulta começa com uma conversa: o que incomoda, o que você espera e quanto tempo o tratamento leva. Depois do exame, o plano é explicado passo a passo, para
                você decidir com calma e sem surpresa no meio do caminho.
              </p>
              <ul className="mt-8 divide-y divide-grafite/12 border-y border-grafite/12">
                {[
                  ["Registro", `Cirurgião-dentista · ${CONSULTORIO.cro}`],
                  ["Formação", "Especialização em Prótese Dentária (exemplo)"],
                  ["Atualização", "Cursos de reabilitação oral (exemplo)"],
                  ["Atende em", "Endereço fictício, criado para a demonstração"],
                ].map(([k, v]) => (
                  <li key={k} className="flex flex-col gap-1 py-3.5 sm:flex-row sm:gap-6">
                    <span className="w-32 shrink-0 text-[0.75rem] font-semibold uppercase tracking-[0.18em] text-pedra sm:pt-1">{k}</span>
                    <span className="font-medium">{v}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ───────── Tratamentos ───────── */}
        <section id="tratamentos" className="border-y border-grafite/10 bg-esmalte">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="legenda text-pedra">Tratamentos</p>
                <h2 className="mt-5 max-w-2xl font-title text-4xl font-bold italic leading-tight sm:text-5xl">Atendimento completo, do cuidado diário à reabilitação.</h2>
              </div>
              <BotaoMarcar motivo="avaliacao" className={botaoEscuro}>
                Agendar avaliação
              </BotaoMarcar>
            </div>
            <ol className="mt-14 grid gap-x-14 md:grid-cols-2">
              {TRATAMENTOS.map((t, i) => (
                <li key={t.nome} className="flex gap-5 border-t border-grafite/20 py-6">
                  <span className="font-title text-2xl font-semibold italic text-coral-e" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-[1.12rem] font-semibold">{t.nome}</h3>
                    <p className="mt-1 text-[0.95rem] text-pedra">{t.texto}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-8 text-[0.88rem] text-pedra">Todo tratamento começa com uma avaliação. A indicação é sempre individual.</p>
          </div>
        </section>

        {/* ───────── Agendamento ───────── */}
        <section id="agendar" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <p className="legenda text-pedra">Agenda ao vivo</p>
          <h2 className="mt-5 max-w-3xl font-title text-4xl font-bold italic leading-tight sm:text-5xl">Escolha o seu horário. Sem esperar resposta.</h2>
          <p className="mt-5 max-w-2xl text-pedra">
            Os horários abaixo são os que estão livres agora na agenda do consultório. Marque em menos de um minuto, de dia ou de noite.
          </p>
          <div className="mt-12">
            <Agendar />
          </div>
        </section>

        {/* ───────── Prevenção ───────── */}
        <section className="overflow-hidden border-y border-grafite/10 bg-esmalte">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 md:grid-cols-[0.9fr_1.1fr] md:py-24">
            <div className="relative mx-auto w-full max-w-[15rem] md:max-w-sm">
              <div className="aspect-[3/4] -rotate-6 bg-coral shadow-[0_30px_60px_-30px_rgb(20_20_20/0.6)]" aria-hidden="true" />
              <p className="absolute inset-0 flex -rotate-6 items-center justify-center p-8 text-center font-title text-3xl font-bold italic md:text-4xl leading-tight text-white">
                Cartão vermelho
              </p>
            </div>
            <div>
              <p className="legenda text-pedra">Prevenção</p>
              <h2 className="mt-5 font-title text-4xl font-bold italic leading-tight sm:text-5xl">4 hábitos que merecem cartão vermelho.</h2>
              <ol className="mt-8 space-y-3">
                {HABITOS.map((h, i) => (
                  <li key={h} className="flex items-baseline gap-4 text-[1.1rem]">
                    <span className="font-title text-xl font-semibold italic text-coral-e">{i + 1}.</span>
                    {h}
                  </li>
                ))}
              </ol>
              <p className="mt-8 max-w-lg text-pedra">
                Esperar a dor chegar é o pior negócio para o seu sorriso: cárie no início, gengivite leve e tártaro começam em silêncio. A cada 6 meses, uma consulta. Simples assim.
              </p>
              <BotaoMarcar motivo="limpeza" className={`${botaoEscuro} mt-8`}>
                Marcar limpeza <Seta className="h-5 w-5" />
              </BotaoMarcar>
            </div>
          </div>
        </section>

        {/* ───────── Dúvidas ───────── */}
        <section id="duvidas" className="mx-auto max-w-4xl px-4 py-20 sm:px-6 md:py-28">
          <p className="legenda text-pedra">Dúvidas</p>
          <h2 className="mt-5 font-title text-4xl font-bold italic leading-tight sm:text-5xl">Perguntas frequentes</h2>
          <div className="mt-10 border-t border-grafite/20">
            {DUVIDAS.map((d) => (
              <details key={d.p} className="group border-b border-grafite/20">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[1.08rem] font-semibold [&::-webkit-details-marker]:hidden">
                  {d.p}
                  <span className="font-title text-2xl font-normal text-coral-e transition-transform group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="pb-6 pr-8 text-pedra">{d.r}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ───────── Contato ───────── */}
        <section id="contato" className="bg-grafite-2 text-porcelana">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 md:grid-cols-2 md:py-24">
            <div>
              <p className="legenda text-porcelana/75">Contato</p>
              <h2 className="mt-5 font-title text-4xl font-bold italic leading-tight sm:text-5xl">Venha conhecer o consultório.</h2>
              <dl className="mt-10 space-y-6">
                <div>
                  <dt className="text-[0.75rem] font-semibold uppercase tracking-[0.18em] text-porcelana/65">Endereço</dt>
                  <dd className="mt-1 text-lg">
                    {CONSULTORIO.endereco.rua}
                    <br />
                    {CONSULTORIO.endereco.cidade}/{CONSULTORIO.endereco.uf}
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.75rem] font-semibold uppercase tracking-[0.18em] text-porcelana/65">Atendimento</dt>
                  <dd className="mt-1">
                    <HorarioAtendimento />
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.75rem] font-semibold uppercase tracking-[0.18em] text-porcelana/65">Fale com a gente</dt>
                  <dd className="mt-3 flex flex-wrap gap-3">
                    <a href={zapLink("Olá! Vim pelo site.")} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-[2px] bg-zap px-5 font-semibold text-white">
                      <IconeZap className="h-5 w-5" /> {CONSULTORIO.whatsappFmt}
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
            <div className="relative flex min-h-80 flex-col items-center justify-center gap-4 overflow-hidden border border-porcelana/15 px-8 text-center md:min-h-full">
              <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full text-porcelana/10" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <path d="M-10 90 H410 M-10 200 H410 M120 -10 V310 M290 -10 V310 M-10 280 L410 20" stroke="currentColor" strokeWidth="10" fill="none" />
              </svg>
              <Dente className="relative h-12 w-12 text-coral" />
              <p className="relative font-title text-2xl font-semibold italic">Mapa ilustrativo</p>
              <p className="relative max-w-xs text-[0.9rem] text-porcelana/75">O consultório é fictício. Num site de verdade, aqui entra o mapa do Google com o endereço.</p>
            </div>
          </div>
        </section>
      </main>
      <Rodape />
      <BarraCelular />
    </>
  );
}
