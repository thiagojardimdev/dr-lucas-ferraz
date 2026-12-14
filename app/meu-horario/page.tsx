import type { Metadata } from "next";
import { BarraCelular, Cabecalho } from "../components/Cabecalho";
import { Rodape } from "../components/Rodape";
import MeuHorario from "./MeuHorario";

export const metadata: Metadata = {
  title: "Meu horário | Dr. Lucas Andrade Ferraz",
  robots: { index: false, follow: false },
};

export default function Pagina() {
  return (
    <>
      <Cabecalho />
      <main id="conteudo" className="mx-auto min-h-[70vh] max-w-xl px-4 py-16 sm:px-6">
        <MeuHorario />
      </main>
      <Rodape />
      <BarraCelular />
    </>
  );
}
