"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { gravar } from "@/lib/banco";
import { criarConta, linkDeAcesso } from "@/lib/contas";
import { atendeClientes } from "@/lib/permissoes";
import { exigirAdministrador, exigirFuncao } from "@/lib/sessao";
import { supabaseAdmin, supabaseDaSessao } from "@/lib/supabase/servidor";
import { chaves, TIPO_PESSOA } from "@/lib/textos";
import { documentoOpcional, emailOpcional, nome, primeiroErro, telefone, textoObrigatorio, textoOpcional, type Estado } from "@/lib/validacao";

const cliente = z.object({
  nome: textoObrigatorio("Nome", 160),
  tipo: z.enum(chaves(TIPO_PESSOA)),
  documento: documentoOpcional,
  contato: textoOpcional(120),
  telefone,
  email: emailOpcional,
  endereco: textoOpcional(300),
  observacoes: textoOpcional(4000),
});

export async function criarCliente(_: Estado, dados: FormData): Promise<Estado> {
  await exigirFuncao(atendeClientes);
  const { dado, ...estado } = await gravar(cliente, dados, (db, v) => db.from("clientes").insert(v).select("id").single(), "Cliente salvo.");
  if (estado.erro) return estado;
  redirect(`/painel/clientes/${(dado as { id: string }).id}`);
}

export async function salvarCliente(id: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirFuncao(atendeClientes);
  const { erro, ok } = await gravar(cliente, dados, (db, v) => db.from("clientes").update(v).eq("id", id).select("id"), "Cliente salvo.");
  return { erro, ok };
}

export async function ativarCliente(id: string, ativo: boolean): Promise<Estado> {
  await exigirFuncao(atendeClientes);
  const { erro, ok } = await gravar(z.boolean(), ativo, (db, v) => db.from("clientes").update({ ativo: v }).eq("id", id).select("id"), ativo ? "Cliente reativado." : "Cliente arquivado.");
  return { erro, ok };
}

const acesso = z.object({ nome, email: z.string().trim().toLowerCase().pipe(z.email("E-mail inválido.")) });

export async function liberarAcesso(clienteId: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirAdministrador();
  const lido = acesso.safeParse(Object.fromEntries(dados));
  if (!lido.success) return { erro: primeiroErro(lido.error) };
  return criarConta(lido.data.email, `Acesso de ${lido.data.nome} criado.`, async (id) => {
    const db = await supabaseDaSessao();
    return db.from("acessos_cliente").insert({ id, cliente_id: clienteId, ...lido.data });
  });
}

export async function novoLinkCliente(id: string): Promise<Estado> {
  await exigirAdministrador();
  const db = await supabaseDaSessao();
  const { data } = await db.from("acessos_cliente").select("email, ativo").eq("id", id).maybeSingle();
  if (!data?.ativo) return { erro: "Reative o acesso antes de gerar o link." };
  return linkDeAcesso(data.email);
}

export async function ativarAcessoCliente(id: string, ativo: boolean): Promise<Estado> {
  await exigirAdministrador();
  const { erro, ok } = await gravar(z.boolean(), ativo, (db, v) => db.from("acessos_cliente").update({ ativo: v }).eq("id", id).select("id"), ativo ? "Acesso reativado." : "Acesso desativado.");
  if (erro) return { erro };
  const { error } = await supabaseAdmin().auth.admin.updateUserById(id, { ban_duration: ativo ? "none" : "876000h" });
  if (error && ativo) return { erro: "O login continua bloqueado. Desative e reative de novo." };
  return { ok };
}
