"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { z } from "zod";
import { gravar } from "@/lib/banco";
import { assinarEnvio, conferirEnvio, LIMITE_ARQUIVO } from "@/lib/arquivos";
import { criaProjetos } from "@/lib/permissoes";
import { exigirFuncao, exigirPerfil } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import { CATEGORIA, chaves, SITUACAO_ETAPA, SITUACAO_PROJETO, SITUACAO_TAREFA } from "@/lib/textos";
import { anoOpcional, dataObrigatoria, dataOpcional, idOpcional, textoObrigatorio, textoOpcional, type Estado } from "@/lib/validacao";

// As permissões por projeto (responsável ou equipe) são conferidas pelas regras do banco.

const projeto = z.object({
  nome: textoObrigatorio("Nome do projeto", 160),
  cliente_id: z.uuid("Escolha o cliente."),
  tipo_id: z.uuid("Escolha o tipo."),
  responsavel_id: idOpcional,
  endereco_obra: textoOpcional(300),
  art_rrt: textoOpcional(60),
  inicio: dataOpcional,
  prazo: dataOpcional,
  ano: anoOpcional,
  local_arquivo: textoOpcional(300),
  observacoes: textoOpcional(4000),
});

export async function criarProjeto(_: Estado, dados: FormData): Promise<Estado> {
  const eu = await exigirFuncao(criaProjetos);
  const { dado, ...estado } = await gravar(
    projeto,
    dados,
    (db, v) =>
      db.from("projetos").insert({ ...v, responsavel_id: eu.funcao === "responsavel_tecnico" ? eu.id : v.responsavel_id }).select("id").single(),
    "Projeto criado.",
  );
  if (estado.erro) return estado;
  redirect(`/painel/projetos/${(dado as { id: string }).id}`);
}

export async function salvarProjeto(id: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirPerfil();
  return gravar(
    projeto.omit({ cliente_id: true, tipo_id: true }).extend({ situacao: z.enum(chaves(SITUACAO_PROJETO)) }),
    dados,
    (db, v) => db.from("projetos").update(v).eq("id", id).select("id"),
    "Projeto salvo.",
  );
}

export async function incluirNaEquipe(projeto_id: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirPerfil();
  return gravar(z.object({ perfil_id: z.uuid("Escolha a pessoa.") }), dados, (db, v) => db.from("projeto_equipe").insert({ projeto_id, ...v }).select("id"), "Pessoa incluída.");
}
export async function tirarDaEquipe(id: string): Promise<Estado> {
  await exigirPerfil();
  return gravar(z.uuid(), id, (db, v) => db.from("projeto_equipe").delete().eq("id", v).select("id"), "Pessoa retirada.");
}

const etapa = z.object({ nome: textoObrigatorio("Etapa", 80), situacao: z.enum(chaves(SITUACAO_ETAPA)), prazo: dataOpcional });
export async function salvarEtapa(id: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirPerfil();
  return gravar(etapa, dados, (db, v) => db.from("etapas").update(v).eq("id", id).select("id"), "Etapa salva.");
}
export async function criarEtapa(projeto_id: string, ordem: number, _: Estado, dados: FormData): Promise<Estado> {
  await exigirPerfil();
  return gravar(etapa.pick({ nome: true, prazo: true }), dados, (db, v) => db.from("etapas").insert({ projeto_id, ordem, ...v }).select("id"), "Etapa incluída.");
}
export async function tirarEtapa(id: string): Promise<Estado> {
  await exigirPerfil();
  return gravar(z.uuid(), id, (db, v) => db.from("etapas").delete().eq("id", v).select("id"), "Etapa retirada.");
}

const tarefa = z.object({ titulo: textoObrigatorio("Tarefa", 200), responsavel_id: idOpcional, etapa_id: idOpcional, prazo: dataOpcional });
export async function criarTarefa(projeto_id: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirPerfil();
  return gravar(tarefa, dados, (db, v) => db.from("tarefas").insert({ projeto_id, ...v }).select("id"), "Tarefa criada.");
}
export async function mudarTarefa(id: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirPerfil();
  return gravar(z.object({ situacao: z.enum(chaves(SITUACAO_TAREFA)) }), dados, (db, v) => db.from("tarefas").update(v).eq("id", id).select("id"), "Tarefa salva.");
}

const visita = z.object({ data: dataObrigatoria, relato: textoObrigatorio("Relato", 6000, 5) });
export async function registrarVisita(projeto_id: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirPerfil();
  return gravar(visita, dados, (db, v) => db.from("visitas").insert({ projeto_id, ...v }).select("id"), "Visita registrada. Agora inclua as fotos nela.");
}
const pendencia = z.object({ descricao: textoObrigatorio("Pendência", 500), quem_resolve: textoOpcional(120), prazo: dataOpcional, visita_id: idOpcional });
export async function criarPendencia(projeto_id: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirPerfil();
  return gravar(pendencia, dados, (db, v) => db.from("pendencias").insert({ projeto_id, ...v }).select("id"), "Pendência incluída.");
}
export async function resolverPendencia(id: string, resolvida: boolean): Promise<Estado> {
  await exigirPerfil();
  return gravar(z.boolean(), resolvida, (db, v) => db.from("pendencias").update({ resolvida: v }).eq("id", id).select("id"), resolvida ? "Pendência resolvida." : "Pendência reaberta.");
}

// ---------- Arquivos: a linha nasce pela sessão (o banco confere a permissão) e só então o envio é assinado.
const envio = z.object({
  projeto_id: z.uuid(),
  visita_id: z.uuid().nullable(),
  nome: textoObrigatorio("Nome do arquivo", 200, 1),
  categoria: z.enum(chaves(CATEGORIA)),
  tamanho: z.number().int().min(1, "O arquivo está vazio.").max(LIMITE_ARQUIVO, "O limite é de 25 MB. Para arquivos maiores, use um link."),
});
export async function prepararArquivo(dados: z.input<typeof envio>): Promise<Estado & { id?: string; url?: string }> {
  await exigirPerfil();
  const extensao = /\.([a-z0-9]{1,8})$/i.exec(dados.nome)?.[1].toLowerCase() ?? "bin";
  const { dado, erro } = await gravar(
    envio,
    dados,
    (db, v) => db.from("arquivos").insert({ ...v, caminho: `${v.projeto_id}/${randomUUID()}.${extensao}` }).select("id, caminho").single(),
    "",
  );
  if (erro) return { erro };
  const { id, caminho } = dado as { id: string; caminho: string };
  const url = await assinarEnvio("arquivos", caminho);
  return url ? { id, url } : { erro: "Não foi possível iniciar o envio. Tente de novo." };
}
export async function concluirArquivo(id: string): Promise<Estado> {
  await exigirPerfil();
  const db = await supabaseDaSessao();
  const { data } = await db.from("arquivos").select("caminho").eq("id", id).maybeSingle();
  if (!data?.caminho || !(await conferirEnvio("arquivos", data.caminho))) return { erro: "O arquivo não chegou completo. Envie de novo." };
  return gravar(z.uuid(), id, (d, v) => d.from("arquivos").update({ pronto: true }).eq("id", v).select("id"), "Arquivo enviado.");
}

const link = z.object({
  nome: textoObrigatorio("Nome", 200),
  categoria: z.enum(chaves(CATEGORIA)),
  url_externa: z.url({ protocol: /^https$/, error: "Cole um link que comece com https://" }).max(2000),
});
export async function incluirLink(projeto_id: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirPerfil();
  return gravar(link, dados, (db, v) => db.from("arquivos").insert({ projeto_id, pronto: true, ...v }).select("id"), "Link incluído.");
}
export async function mudarArquivo(id: string, campo: "liberado_cliente" | "arquivado", valor: boolean): Promise<Estado> {
  await exigirPerfil();
  const ok = campo === "arquivado" ? (valor ? "Arquivo guardado fora da lista." : "Arquivo de volta à lista.") : valor ? "O cliente já pode baixar." : "O cliente não vê mais.";
  return gravar(
    z.object({ campo: z.enum(["liberado_cliente", "arquivado"]), valor: z.boolean() }),
    { campo, valor },
    (db, v) => db.from("arquivos").update(v.campo === "arquivado" ? { arquivado: v.valor } : { liberado_cliente: v.valor }).eq("id", id).select("id"),
    ok,
  );
}
