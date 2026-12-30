"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import { novaSenha, primeiroErro, type Estado } from "@/lib/validacao";

const link = z.object({ codigo: z.string().min(1).max(500), tipo: z.enum(["invite", "recovery"]) });

export async function definirSenha(_: Estado, dados: FormData): Promise<Estado> {
  const campos = Object.fromEntries(dados);
  const l = link.safeParse(campos);
  if (!l.success) return { erro: "Link inválido. Peça outro ao administrador da EAU." };
  const s = novaSenha.safeParse(campos);
  if (!s.success) return { erro: primeiroErro(s.error) };

  const supabase = await supabaseDaSessao();
  const { error: erroLink } = await supabase.auth.verifyOtp({ token_hash: l.data.codigo, type: l.data.tipo });
  if (erroLink) return { erro: "Este link já foi usado ou venceu. Peça outro ao administrador da EAU." };

  // Daqui em diante o link já foi gasto, mas a pessoa está logada e pode tentar em Minha conta.
  const { error } = await supabase.auth.updateUser({ password: s.data.senha });
  // same_password: repetir a senha atual ao recuperar o acesso não é problema.
  if (error && error.code !== "same_password") redirect("/painel/minha-conta?senha=recusada");
  redirect("/painel");
}
