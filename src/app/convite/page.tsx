import type { Metadata } from "next";
import { Suspense } from "react";
import { Campo, Formulario } from "@/components/formulario";
import { Porta } from "@/components/porta";
import { definirSenha } from "./acoes";

export const metadata: Metadata = { title: "Criar senha", referrer: "no-referrer" };

export default function Convite({ searchParams }: PageProps<"/convite">) {
  return (
    <Porta titulo="Crie sua senha" texto="Com ela você entra na área restrita da EAU.">
      <Suspense fallback={<p>Carregando…</p>}>
        <Senha searchParams={searchParams} />
      </Suspense>
    </Porta>
  );
}

// Abrir a página não gasta o link: o WhatsApp abre links sozinho para montar a prévia.
// O código só é usado quando a pessoa envia a senha.
async function Senha({ searchParams }: Pick<PageProps<"/convite">, "searchParams">) {
  const { codigo, tipo } = await searchParams;
  if (typeof codigo !== "string" || typeof tipo !== "string")
    return <p>Este link está incompleto. Peça outro ao administrador da EAU.</p>;
  return (
    <Formulario acao={definirSenha} botao="Salvar senha e entrar" larguraTotal>
      <input type="hidden" name="codigo" value={codigo} />
      <input type="hidden" name="tipo" value={tipo} />
      <Campo rotulo="Nova senha" name="senha" type="password" autoComplete="new-password" required minLength={10} ajuda="Pelo menos 10 caracteres." />
      <Campo rotulo="Repita a senha" name="confirmacao" type="password" autoComplete="new-password" required />
    </Formulario>
  );
}
