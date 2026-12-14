import Link from "next/link";
import { CONSULTORIO, DEMO, zapLink } from "@/lib/consultorio";
import { botaoEscuro, IconeZap, Monograma } from "./ui";

const LINKS = [
  { href: "/#dentista", nome: "O dentista" },
  { href: "/#tratamentos", nome: "Tratamentos" },
  { href: "/#duvidas", nome: "Dúvidas" },
  { href: "/#contato", nome: "Contato" },
];

export function Cabecalho() {
  return (
    <header className="sticky top-0 z-40 border-b border-grafite/10 bg-porcelana/95">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:bg-grafite focus:px-4 focus:py-2 focus:text-porcelana">
        Pular para o conteúdo
      </a>
      <p className="bg-grafite px-4 py-1.5 text-center text-[0.75rem] text-porcelana/85">
        {DEMO.aviso} · Site por{" "}
        <a href={DEMO.site} className="font-semibold text-porcelana underline underline-offset-2">
          {DEMO.autor}
        </a>
      </p>
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" aria-label={`${CONSULTORIO.nome}, início`}>
          <Monograma />
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-7 text-[0.93rem] font-medium lg:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-coral-e">
              {l.nome}
            </Link>
          ))}
          <Link href="/#agendar" className={`${botaoEscuro} min-h-11 px-5`}>
            Agendar horário
          </Link>
        </nav>
        <details className="group relative lg:hidden">
          <summary className="flex h-11 cursor-pointer list-none items-center gap-2 border border-grafite/25 px-3 text-[0.9rem] font-semibold [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Menu</span>
            <span className="hidden group-open:inline">Fechar</span>
          </summary>
          <nav aria-label="Principal" className="absolute right-0 top-14 w-64 border border-grafite/15 bg-papel p-2 shadow-xl">
            {[...LINKS, { href: "/#agendar", nome: "Agendar horário" }].map((l) => (
              <Link key={l.href} href={l.href} className="block px-4 py-3 font-medium hover:bg-esmalte">
                {l.nome}
              </Link>
            ))}
            <a href={zapLink("Olá! Vim pelo site.")} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-3 font-medium text-zap hover:bg-esmalte">
              <IconeZap className="h-5 w-5" /> WhatsApp
            </a>
          </nav>
        </details>
      </div>
    </header>
  );
}

/** Barra fixa no celular: agendar e WhatsApp sempre à mão. */
export function BarraCelular() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-grafite/15 bg-porcelana/95 p-2.5 md:hidden">
      <Link href="/#agendar" className={`${botaoEscuro} flex-1`}>
        Agendar horário
      </Link>
      <a
        href={zapLink("Olá! Vim pelo site.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar pelo WhatsApp"
        className="inline-flex min-h-12 w-14 items-center justify-center rounded-[2px] bg-zap text-white"
      >
        <IconeZap className="h-6 w-6" />
      </a>
    </div>
  );
}
