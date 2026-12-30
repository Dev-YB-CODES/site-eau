"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { gravar } from "@/lib/banco";
import { atendeClientes } from "@/lib/permissoes";
import { exigirAdministrador, exigirFuncao } from "@/lib/sessao";
import { idOpcional, type Estado } from "@/lib/validacao";

const atendimento = z.object({ situacao: z.enum(["novo", "em_atendimento", "arquivado"]), responsavel_id: idOpcional });

export async function atualizarContato(id: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirFuncao(atendeClientes);
  return gravar(atendimento, dados, (db, v) => db.from("contatos_site").update(v).eq("id", id).select("id"), "Atendimento salvo.");
}

export async function converterContato(id: string): Promise<Estado> {
  await exigirFuncao(atendeClientes);
  const { dado, ...estado } = await gravar(z.uuid(), id, (db, v) => db.rpc("converter_contato", { p_id: v }), "Cliente criado.");
  if (estado.erro) return estado;
  redirect(`/painel/clientes/${dado}`);
}

export async function excluirContato(id: string): Promise<Estado> {
  await exigirAdministrador();
  const { erro, ok } = await gravar(z.uuid(), id, (db, v) => db.rpc("excluir_contato", { p_id: v }), "Contato apagado.");
  return { erro, ok };
}
