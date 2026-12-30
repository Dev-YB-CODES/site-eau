"use server";

import { revalidatePath } from "next/cache";
import { exigirPerfil } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import { contato, novaSenha, primeiroErro, type Estado } from "@/lib/validacao";

export async function salvarContato(_: Estado, dados: FormData): Promise<Estado> {
  const eu = await exigirPerfil();
  const lido = contato.safeParse(Object.fromEntries(dados));
  if (!lido.success) return { erro: primeiroErro(lido.error) };
  const supabase = await supabaseDaSessao();
  const { data, error } = await supabase.from("perfis").update(lido.data).eq("id", eu.id).select("id");
  if (error || data.length === 0) return { erro: "Não foi possível salvar. Tente de novo." };
  revalidatePath("/painel", "layout");
  return { ok: "Contato salvo." };
}

export async function trocarSenha(_: Estado, dados: FormData): Promise<Estado> {
  await exigirPerfil();
  const lido = novaSenha.safeParse(Object.fromEntries(dados));
  if (!lido.success) return { erro: primeiroErro(lido.error) };
  const supabase = await supabaseDaSessao();
  const { error } = await supabase.auth.updateUser({ password: lido.data.senha });
  if (error?.code === "same_password") return { erro: "Escolha uma senha diferente da atual." };
  if (error) return { erro: "A senha não foi aceita. Tente outra." };
  await supabase.auth.signOut({ scope: "others" });
  return { ok: "Senha trocada." };
}

export async function iniciarDuasEtapas(): Promise<Estado & { id?: string; qr?: string; chave?: string }> {
  await exigirPerfil();
  const { mfa } = (await supabaseDaSessao()).auth;
  // Apaga tentativas que não foram confirmadas; os fatores confirmados ficam.
  const { data: atuais } = await mfa.listFactors();
  if (atuais?.totp.length) return { erro: "As duas etapas já estão ativas." };
  for (const f of atuais?.all ?? []) await mfa.unenroll({ factorId: f.id });
  const { data, error } = await mfa.enroll({ factorType: "totp", issuer: "EAU" });
  if (error) {
    console.error("iniciarDuasEtapas", error.code, error.message);
    return { erro: "Não foi possível começar. Tente de novo." };
  }
  return { id: data.id, qr: data.totp.qr_code, chave: data.totp.secret };
}

export async function confirmarDuasEtapas(factorId: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirPerfil();
  const code = String(dados.get("codigo") ?? "").replace(/\D/g, "");
  if (code.length !== 6) return { erro: "Digite os 6 números." };
  const { error } = await (await supabaseDaSessao()).auth.mfa.challengeAndVerify({ factorId, code });
  if (error) return { erro: "Código incorreto ou vencido. Tente o próximo que aparecer." };
  revalidatePath("/painel", "layout");
  return { ok: "Duas etapas ativadas." };
}
