import Link from "next/link";
import { Dente } from "./components/ui";

export default function NaoEncontrada() {
  return (
    <main className="grid min-h-screen place-items-center bg-porcelana px-4 text-center">
      <div>
        <Dente className="mx-auto h-16 w-16 text-coral" />
        <h1 className="mt-8 font-title text-5xl font-bold italic">Essa página não está na agenda.</h1>
        <p className="mt-4 text-pedra">O endereço que você procurou não existe ou mudou de lugar.</p>
        <Link href="/" className="mt-10 inline-flex min-h-12 items-center rounded-[2px] bg-grafite px-6 font-semibold text-porcelana">
          Voltar ao início
        </Link>
      </div>
    </main>
  );
}
