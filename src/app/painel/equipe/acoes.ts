"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { criarConta, linkDeAcesso } from "@/lib/contas";
import { exigirAdministrador } from "@/lib/sessao";
import { supabaseAdmin, supabaseDaSessao } from "@/lib/supabase/servidor";
import { convite, dadosAcesso, primeiroErro, type Estado } from "@/lib/validacao";

const FALHA: Estado = { erro: "Não foi possível concluir. Tente de novo." };
const idValido = (id: unknown) => z.uuid().safeParse(id).success;

export async function convidar(_: Estado, dados: FormData): Promise<Estado> {
  await exigirAdministrador();
  const lido = convite.safeParse(Object.fromEntries(dados));
  if (!lido.success) return { erro: primeiroErro(lido.error) };

  const supabase = await supabaseDaSessao();
  const { data: existente, error: erroBusca } = await supabase.from("perfis").select("id").eq("email", lido.data.email).maybeSingle();
  if (erroBusca) return FALHA;
  if (existente) return { erro: "Este e-mail já está na equipe." };

  // Pela sessão do administrador, para o histórico registrar quem convidou.
  return criarConta(lido.data.email, `Convite de ${lido.data.nome} criado.`, (id) => supabase.from("perfis").insert({ id, ...lido.data }));
}

export async function gerarLink(id: string): Promise<Estado> {
  await exigirAdministrador();
  if (!idValido(id)) return FALHA;
  const supabase = await supabaseDaSessao();
  const { data: p } = await supabase.from("perfis").select("email, ativo").eq("id", id).maybeSingle();
  if (!p?.ativo) return { erro: "Reative o acesso antes de gerar o link." };

  return linkDeAcesso(p.email);
}

/** Para quem trocou ou perdeu o celular do código. */
export async function removerDuasEtapas(id: string): Promise<Estado> {
  await exigirAdministrador();
  if (!idValido(id)) return FALHA;
  const admin = supabaseAdmin().auth.admin;
  const { data, error } = await admin.mfa.listFactors({ userId: id });
  if (error) return FALHA;
  if (data.factors.length === 0) return { ok: "Esta pessoa não usa duas etapas." };
  for (const f of data.factors) {
    const { error: erro } = await admin.mfa.deleteFactor({ userId: id, id: f.id });
    if (erro) return FALHA;
  }
  return { ok: "Duas etapas removidas. A pessoa entra só com a senha até ativar de novo." };
}

export async function salvarFuncao(id: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirAdministrador();
  const lido = dadosAcesso.safeParse(Object.fromEntries(dados));
  if (!lido.success) return { erro: primeiroErro(lido.error) };
  return atualizar(id, lido.data, "Função salva.");
}

export async function alterarAcesso(id: string, ativo: boolean): Promise<Estado> {
  await exigirAdministrador();
  const r = await atualizar(id, { ativo: ativo === true }, ativo ? "Acesso reativado." : "Acesso desativado.");
  if (r.erro) return r;

  // O perfil inativo já perde tudo pelas regras do banco; o bloqueio também impede novo login.
  const { error } = await supabaseAdmin().auth.admin.updateUserById(id, { ban_duration: ativo ? "none" : "876000h" });
  if (error) {
    console.error("alterarAcesso", error.code, error.message);
    return ativo
      ? { erro: "O perfil foi reativado, mas o login continua bloqueado. Desative e reative de novo." }
      : r;
  }
  return r;
}

async function atualizar(id: string, mudanca: { ativo: boolean } | z.infer<typeof dadosAcesso>, ok: string): Promise<Estado> {
  if (!idValido(id)) return FALHA;
  const supabase = await supabaseDaSessao();
  const { data, error } = await supabase.from("perfis").update(mudanca).eq("id", id).select("id");
  if (error?.code === "23514") return { erro: "O sistema precisa de pelo menos um administrador ativo." };
  if (error || data.length === 0) {
    if (error) console.error("equipe", error.code, error.message);
    return FALHA;
  }
  revalidatePath("/painel", "layout");
  return { ok };
}
