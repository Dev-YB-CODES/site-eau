import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ehAdministrador, type Funcao } from "./permissoes";
import { supabaseDaSessao } from "./supabase/servidor";

/** Quem está logado, com perfil ativo na equipe. Chame em toda página e ação do painel. */
export const exigirPerfil = cache(async () => {
  const supabase = await supabaseDaSessao();
  const { data } = await supabase.auth.getClaims();
  if (!data) redirect("/entrar");

  const [{ data: perfil, error }, codigo] = await Promise.all([
    supabase.from("perfis").select("*").eq("id", data.claims.sub).maybeSingle(),
    supabase.rpc("precisa_codigo"),
  ]);
  const falha = error ?? codigo.error;
  if (falha) throw new Error(`Falha ao ler o perfil: ${falha.message}`);
  if (codigo.data) redirect("/entrar/codigo");
  if (perfil?.ativo) return perfil;
  const { data: cliente } = await supabase.from("acessos_cliente").select("id").eq("id", data.claims.sub).eq("ativo", true).maybeSingle();
  redirect(cliente ? "/cliente" : "/entrar?motivo=sem-acesso");
});

/** Barra quem não tem a função. Uso: exigirFuncao(ehEscritorio). */
export async function exigirFuncao(permitida: (f: Funcao) => boolean) {
  const perfil = await exigirPerfil();
  if (!permitida(perfil.funcao)) redirect("/painel");
  return perfil;
}
export const exigirAdministrador = () => exigirFuncao(ehAdministrador);

/** Cliente da EAU com acesso à área do cliente. */
export const exigirCliente = cache(async () => {
  const supabase = await supabaseDaSessao();
  const { data } = await supabase.auth.getClaims();
  if (!data) redirect("/entrar");
  const { data: acesso, error } = await supabase.from("acessos_cliente").select("id, nome").eq("id", data.claims.sub).eq("ativo", true).maybeSingle();
  if (error) throw new Error(`Falha ao ler o acesso: ${error.message}`);
  if (!acesso) redirect("/entrar?motivo=sem-acesso");
  return acesso;
});
