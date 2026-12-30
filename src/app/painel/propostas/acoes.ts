"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { gravar } from "@/lib/banco";
import { ehEscritorio } from "@/lib/permissoes";
import { exigirFuncao } from "@/lib/sessao";
import { dataObrigatoria, dataOpcional, dinheiro, inteiro, textoObrigatorio, textoOpcional, type Estado } from "@/lib/validacao";

const proposta = z.object({
  cliente_id: z.uuid("Escolha o cliente."),
  titulo: textoObrigatorio("Título", 160),
  validade: dataOpcional,
  condicoes: textoOpcional(4000),
});

export async function criarProposta(_: Estado, dados: FormData): Promise<Estado> {
  await exigirFuncao(ehEscritorio);
  const { dado, ...estado } = await gravar(proposta.pick({ cliente_id: true, titulo: true }), dados, (db, v) => db.from("propostas").insert(v).select("id").single(), "Proposta criada.");
  if (estado.erro) return estado;
  redirect(`/painel/propostas/${(dado as { id: string }).id}`);
}
export async function salvarProposta(id: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirFuncao(ehEscritorio);
  return gravar(proposta.omit({ cliente_id: true }), dados, (db, v) => db.from("propostas").update(v).eq("id", id).select("id"), "Proposta salva.");
}
export async function mudarSituacao(id: string, situacao: "rascunho" | "enviada" | "recusada"): Promise<Estado> {
  await exigirFuncao(ehEscritorio);
  return gravar(z.enum(["rascunho", "enviada", "recusada"]), situacao, (db, v) => db.from("propostas").update({ situacao: v }).eq("id", id).select("id"), "Situação salva.");
}
const item = z.object({ descricao: textoObrigatorio("Descrição", 500), valor_centavos: dinheiro });
export async function incluirItem(proposta_id: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirFuncao(ehEscritorio);
  return gravar(item, dados, (db, v) => db.from("proposta_itens").insert({ proposta_id, ...v }).select("id"), "Item incluído.");
}
export async function tirarItem(id: string): Promise<Estado> {
  await exigirFuncao(ehEscritorio);
  return gravar(z.uuid(), id, (db, v) => db.from("proposta_itens").delete().eq("id", v).select("id"), "Item retirado.");
}
const aceite = z.object({ p_tipo: z.uuid("Escolha o tipo do projeto."), p_parcelas: inteiro("Parcelas", 1, 60), p_vencimento: dataObrigatoria });
export async function aceitarProposta(p_id: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirFuncao(ehEscritorio);
  return gravar(aceite, dados, (db, v) => db.rpc("aceitar_proposta", { p_id, ...v }), "Proposta aceita. O projeto e as parcelas foram criados.");
}
