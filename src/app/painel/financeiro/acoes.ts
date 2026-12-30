"use server";

import { z } from "zod";
import { gravar } from "@/lib/banco";
import { ehEscritorio } from "@/lib/permissoes";
import { exigirFuncao } from "@/lib/sessao";
import { dataObrigatoria, dataOpcional, dinheiro, textoObrigatorio, type Estado } from "@/lib/validacao";

export async function criarParcela(_: Estado, dados: FormData): Promise<Estado> {
  await exigirFuncao(ehEscritorio);
  return gravar(
    z.object({ cliente_id: z.uuid("Escolha o cliente."), descricao: textoObrigatorio("Descrição", 200), valor_centavos: dinheiro, vencimento: dataObrigatoria }),
    dados, (db, v) => db.from("parcelas").insert(v).select("id"), "Parcela criada.",
  );
}
export async function salvarParcela(id: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirFuncao(ehEscritorio);
  return gravar(z.object({ vencimento: dataObrigatoria, pago_em: dataOpcional }), dados, (db, v) => db.from("parcelas").update(v).eq("id", id).select("id"), "Parcela salva.");
}
export async function criarDespesa(_: Estado, dados: FormData): Promise<Estado> {
  await exigirFuncao(ehEscritorio);
  return gravar(
    z.object({ descricao: textoObrigatorio("Descrição", 200), valor_centavos: dinheiro, data: dataObrigatoria }),
    dados, (db, v) => db.from("despesas").insert(v).select("id"), "Despesa lançada.",
  );
}
export async function cancelar(tabela: "parcelas" | "despesas", id: string, cancelada: boolean): Promise<Estado> {
  await exigirFuncao(ehEscritorio);
  return gravar(
    z.object({ tabela: z.enum(["parcelas", "despesas"]), cancelada: z.boolean() }), { tabela, cancelada },
    (db, v) => db.from(v.tabela).update({ cancelada: v.cancelada }).eq("id", id).select("id"), cancelada ? "Lançamento cancelado." : "Lançamento de volta.",
  );
}
