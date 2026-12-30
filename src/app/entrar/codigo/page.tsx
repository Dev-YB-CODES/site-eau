import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { sair } from "../acoes";
import { Campo, Formulario } from "@/components/formulario";
import { Porta } from "@/components/porta";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import { conferirCodigo } from "./acoes";

export const metadata: Metadata = { title: "Código de verificação" };

export default async function Codigo() {
  const { data } = await (await supabaseDaSessao()).auth.getClaims();
  if (!data) redirect("/entrar");
  return (
    <Porta titulo="Código de verificação" texto="Abra o aplicativo autenticador no celular e digite os 6 números da EAU.">
      <Formulario acao={conferirCodigo} botao="Entrar" larguraTotal>
        <Campo rotulo="Código" name="codigo" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required autoFocus />
      </Formulario>
      <form action={sair}><button className="mt-5 min-h-11 text-sm font-semibold underline underline-offset-4">Usar outra conta</button></form>
    </Porta>
  );
}
