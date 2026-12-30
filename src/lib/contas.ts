import "server-only";
import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "./supabase/servidor";
import type { Estado } from "./validacao";

const FALHA: Estado = { erro: "Não foi possível concluir. Tente de novo." };

function montarLink(codigo: string, tipo: "invite" | "recovery") {
  const site = process.env.SITE_URL;
  if (!site) throw new Error("Falta SITE_URL no .env.local");
  const url = new URL("/convite", site);
  url.search = new URLSearchParams({ codigo, tipo }).toString();
  return url.toString();
}

/** Cria a conta e devolve o link de convite. Chame só depois de exigirAdministrador(). Desfaz a conta se o cadastro falhar. */
export async function criarConta(email: string, ok: string, cadastrar: (id: string) => PromiseLike<{ error: { code?: string; message: string } | null }>): Promise<Estado> {
  const admin = supabaseAdmin();
  const { data, error } = await admin.auth.admin.generateLink({ type: "invite", email });
  if (error) {
    console.error("criarConta", error.code, error.message);
    return error.code === "email_exists" ? { erro: "Já existe uma conta com este e-mail." } : FALHA;
  }
  const { error: erroCadastro } = await cadastrar(data.user.id);
  if (erroCadastro) {
    console.error("criarConta: cadastro", erroCadastro.code, erroCadastro.message);
    // Um convite repetido devolve a mesma conta: só apaga se ela não pertence a ninguém.
    if (erroCadastro.code === "23505") return { erro: "Este e-mail já tem acesso." };
    await admin.auth.admin.deleteUser(data.user.id);
    return FALHA;
  }
  revalidatePath("/painel", "layout");
  return { ok, link: montarLink(data.properties.hashed_token, "invite") };
}

/** Link novo para quem perdeu o convite ou a senha. Chame só depois de exigirAdministrador(). */
export async function linkDeAcesso(email: string): Promise<Estado> {
  const { data, error } = await supabaseAdmin().auth.admin.generateLink({ type: "recovery", email });
  if (error) {
    console.error("linkDeAcesso", error.code, error.message);
    return FALHA;
  }
  return { ok: "Link criado. O anterior deixou de valer.", link: montarLink(data.properties.hashed_token, "recovery") };
}
