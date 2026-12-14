import type { SVGProps } from "react";

/** Contorno de dente usado no monograma e nos ícones (desenho próprio, provisório até o logo oficial). */
export const DENTE =
  "M9.2 3.6c2.3 0 3.6 1.1 6.8 1.1s4.5-1.1 6.8-1.1c4 0 6.6 3.3 6 8.3-.4 3.3-1.6 5.6-2.5 8.6-.9 3.2-1.2 8.2-3.4 8.2-2.4 0-2.2-6.3-4.1-8.6-.7-.9-1.5-.9-2.2 0-1.9 2.3-1.7 8.6-4.1 8.6-2.2 0-2.5-5-3.4-8.2-.9-3-2.1-5.3-2.5-8.6-.6-5 2-8.3 6-8.3Z";

export function Dente(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <path d={DENTE} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

/** Logo do consultório fictício: "LAF" com o dente sobre o F. */
export function Monograma({ claro = false, compacto = false }: { claro?: boolean; compacto?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-3 ${claro ? "text-porcelana" : "text-grafite"}`}>
      <span className="relative font-title text-[1.9rem] font-extrabold leading-none tracking-tight">
        LA<span className="relative">F<Dente className="absolute -top-[0.55rem] left-1/2 h-4 w-4 -translate-x-1/2 text-coral" /></span>
      </span>
      {!compacto && (
        <span className="flex flex-col border-l border-current/25 pl-3 leading-tight">
          <span className="text-[0.95rem] font-semibold leading-tight">Dr. Lucas Andrade Ferraz</span>
          <span className={`hidden text-[0.66rem] font-semibold uppercase tracking-[0.18em] sm:block ${claro ? "text-porcelana/75" : "text-pedra"}`}>Odontologia estética e reabilitadora</span>
        </span>
      )}
    </span>
  );
}

export function IconeZap(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}

export function IconeInsta(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Seta(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export const botao =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-[2px] px-6 text-[0.95rem] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";
export const botaoEscuro = `${botao} bg-grafite text-porcelana hover:bg-grafite-2`;
export const botaoLinha = `${botao} border border-grafite/70 text-grafite hover:bg-grafite hover:text-porcelana`;
export const botaoZap = `${botao} bg-zap text-white hover:bg-[#166a38]`;
