"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { Monograma, botaoEscuro } from "../components/ui";
import { campo } from "./comum";
import Painel from "./Painel";

export default function Recepcao() {
  const [logado, setLogado] = useState<boolean | null>(null);
  useEffect(() => {
    fetch("/api/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => setLogado(!!j.ok))
      .catch(() => setLogado(false));
  }, []);
  const sair = useCallback(() => setLogado(false), []);

  if (logado === null) return <div className="grid min-h-screen place-items-center text-pedra">Carregando…</div>;
  return logado ? <Painel aoSair={sair} /> : <Entrar aoEntrar={() => setLogado(true)} />;
}

function Entrar({ aoEntrar }: { aoEntrar: () => void }) {
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    setErro("");
    const r = await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ user: usuario, password: senha }) }).catch(() => null);
    setEnviando(false);
    if (r?.ok) aoEntrar();
    else setErro((await r?.json().catch(() => ({})))?.error ?? "Não foi possível entrar.");
  };

  return (
    <main className="grid min-h-screen place-items-center bg-grafite px-4">
      <form onSubmit={enviar} className="cartao w-full max-w-sm px-8 pb-8 pt-7">
        <Monograma compacto />
        <h1 className="mt-6 font-title text-3xl font-bold italic">Recepção</h1>
        <p className="mt-1 text-[0.92rem] text-pedra">Agenda do consultório: confirme pacientes, remarque e organize os horários.</p>
        <label className="mt-6 block">
          <span className="mb-1.5 block text-[0.9rem] font-medium">Usuário</span>
          <input value={usuario} onChange={(e) => setUsuario(e.target.value)} autoComplete="username" className={campo} autoFocus required maxLength={100} />
        </label>
        <label className="mt-4 block">
          <span className="mb-1.5 block text-[0.9rem] font-medium">Senha</span>
          <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" className={campo} required maxLength={200} />
        </label>
        {erro && (
          <p role="alert" className="mt-3 text-[0.9rem] font-semibold text-coral-e">
            {erro}
          </p>
        )}
        <button disabled={enviando} className={`${botaoEscuro} mt-6 w-full`}>
          {enviando ? "Entrando…" : "Entrar"}
        </button>
        <Link href="/" className="mt-4 block text-center text-[0.9rem] text-pedra hover:text-grafite">
          ← Voltar ao site
        </Link>
      </form>
    </main>
  );
}
