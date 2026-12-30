import type { Metadata } from "next";
import { Suspense } from "react";
import { Campo, Formulario } from "@/components/formulario";
import { Porta } from "@/components/porta";
import { entrar } from "./acoes";

export const metadata: Metadata = { title: "Entrar" };

export default function Entrar({ searchParams }: PageProps<"/entrar">) {
  return (
    <Porta titulo="Área restrita" texto="Acesso da equipe e dos clientes da EAU.">
      <Suspense>
        <Aviso searchParams={searchParams} />
      </Suspense>
      <Formulario acao={entrar} botao="Entrar" larguraTotal>
        <Campo rotulo="E-mail" name="email" type="email" autoComplete="username" required />
        <Campo rotulo="Senha" name="senha" type="password" autoComplete="current-password" required />
      </Formulario>
      <p className="mt-6 text-sm text-grafite">
        Esqueceu a senha? Peça ao escritório um novo link de acesso.
      </p>
    </Porta>
  );
}

async function Aviso({ searchParams }: Pick<PageProps<"/entrar">, "searchParams">) {
  if ((await searchParams).motivo !== "sem-acesso") return null;
  return (
    <p className="mb-5 border border-linha border-l-[3px] border-l-erro bg-papel/60 px-3.5 py-2.5 text-sm font-medium text-erro">
      Sua conta está sem acesso à área restrita. Fale com o escritório.
    </p>
  );
}
