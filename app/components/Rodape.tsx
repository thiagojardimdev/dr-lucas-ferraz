import Link from "next/link";
import { CONSULTORIO, DEMO } from "@/lib/consultorio";
import { Monograma } from "./ui";

export function Rodape() {
  return (
    <footer className="com-barra bg-grafite text-porcelana">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Monograma claro />
          <p className="mt-5 max-w-sm text-[0.92rem] text-porcelana/80">{CONSULTORIO.assinatura}</p>
        </div>
        <div className="text-[0.9rem] text-porcelana/80">
          <p className="font-semibold text-porcelana">Responsável técnico</p>
          <p className="mt-1">
            Dr. {CONSULTORIO.dentista}
            <br />
            Cirurgião-dentista · {CONSULTORIO.cro}
          </p>
        </div>
        <div className="text-[0.9rem] text-porcelana/80">
          <p className="font-semibold text-porcelana">
            {CONSULTORIO.endereco.cidade}/{CONSULTORIO.endereco.uf}
          </p>
          <p className="mt-1">{CONSULTORIO.endereco.rua}</p>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
            <Link href="/privacidade" className="underline underline-offset-4 hover:text-porcelana">
              Privacidade
            </Link>
            <Link href="/meu-horario" className="underline underline-offset-4 hover:text-porcelana">
              Meu horário
            </Link>
          </p>
        </div>
      </div>
      <p className="border-t border-porcelana/15 px-4 py-4 text-center text-[0.78rem] text-porcelana/65">
        {CONSULTORIO.nome} é um consultório fictício, criado para demonstração. Nome, registro, endereço e textos são exemplos. Site por{" "}
        <a href={DEMO.site} className="underline underline-offset-4 hover:text-porcelana">
          {DEMO.autor}
        </a>
        .
      </p>
    </footer>
  );
}
