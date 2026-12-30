"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import type { Estado } from "@/lib/validacao";

const credenciais = z.object({ email: z.string().trim().min(1), senha: z.string().min(1) });

export async function entrar(_: Estado, dados: FormData): Promise<Estado> {
  const lido = credenciais.safeParse(Object.fromEntries(dados));
  if (!lido.success) return { erro: "Informe o e-mail e a senha." };

  const supabase = await supabaseDaSessao();
  const { error } = await supabase.auth.signInWithPassword({ email: lido.data.email, password: lido.data.senha });
  if (error?.code === "over_request_rate_limit") return { erro: "Muitas tentativas. Aguarde alguns minutos." };
  if (error?.code === "user_banned") return { erro: "Sua conta está sem acesso ao painel. Fale com o administrador da EAU." };
  // Só erros 4xx são de credencial; os demais são falha do serviço.
  if (error && (!error.status || error.status >= 500)) return { erro: "Não foi possível entrar agora. Tente de novo." };
  if (error) return { erro: "E-mail ou senha incorretos." };
  redirect("/painel");
}

export async function sair() {
  const supabase = await supabaseDaSessao();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/entrar");
}
