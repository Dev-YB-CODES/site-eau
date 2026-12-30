"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { z } from "zod";
import { apagarImagem, assinarEnvio, conferirEnvio, LIMITE_IMAGEM } from "@/lib/arquivos";
import { atualizarSite, gravar } from "@/lib/banco";
import { atendeClientes, ehEscritorio } from "@/lib/permissoes";
import { exigirFuncao } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import { chaves, PUBLICACAO, slug } from "@/lib/textos";
import { anoOpcional, opcional, textoObrigatorio, textoOpcional, type Estado } from "@/lib/validacao";

const situacao = z.enum(chaves(PUBLICACAO));
const comSite = (e: Estado) => {
  if (e.ok) atualizarSite();
  return e;
};

const servico = z.object({
  titulo: textoObrigatorio("Título", 80),
  resumo: textoObrigatorio("Resumo", 240, 5),
  descricao: textoObrigatorio("Texto", 6000, 5),
  ordem: z.coerce.number().int().min(0).max(999),
  situacao,
});
export async function salvarServico(id: string | null, _: Estado, dados: FormData): Promise<Estado> {
  await exigirFuncao(ehEscritorio);
  // O endereço da página nasce do título e não muda depois, para não quebrar links.
  return comSite(
    await gravar(servico, dados, (db, v) => (id ? db.from("servicos").update(v).eq("id", id).select("id") : db.from("servicos").insert({ ...v, slug: slug(v.titulo) }).select("id")), "Serviço salvo."),
  );
}

const portfolio = z.object({
  titulo: textoObrigatorio("Título", 120),
  tipo: textoObrigatorio("Tipo", 80),
  local: textoOpcional(120),
  area_m2: z.string().trim().transform((v) => (v ? Number(v.replaceAll(".", "").replace(",", ".")) : null)).pipe(z.number("Área inválida.").positive("Área inválida.").max(9999999, "Área inválida.").nullable()),
  ano: anoOpcional,
  descricao: textoOpcional(6000),
  link_3d: opcional(z.url({ protocol: /^https$/, error: "Cole um link que comece com https://" }).max(500)),
  destaque: z.literal("sim").optional().transform(Boolean),
  situacao: situacao.default("rascunho"),
});
export async function criarPortfolio(_: Estado, dados: FormData): Promise<Estado> {
  await exigirFuncao(atendeClientes);
  const { dado, ...estado } = await gravar(
    portfolio.pick({ titulo: true, tipo: true }),
    dados,
    (db, v) => db.from("portfolio").insert({ ...v, slug: slug(v.titulo) }).select("id").single(),
    "Projeto criado.",
  );
  if (estado.erro) return estado;
  redirect(`/painel/site/${(dado as { id: string }).id}`);
}
export async function salvarPortfolio(id: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirFuncao(atendeClientes);
  return comSite(await gravar(portfolio, dados, (db, v) => db.from("portfolio").update(v).eq("id", id).select("id"), "Projeto salvo."));
}

/** A pessoa pode editar este item? O técnico só mexe em rascunho, como na regra do banco. */
async function podeEditar(id: string) {
  const eu = await exigirFuncao(atendeClientes);
  if (!z.uuid().safeParse(id).success) return false;
  const { data } = await (await supabaseDaSessao()).from("portfolio").select("situacao").eq("id", id).maybeSingle();
  return Boolean(data) && (ehEscritorio(eu.funcao) || data!.situacao === "rascunho");
}
export async function prepararImagem(id: string, tamanho: number): Promise<Estado & { caminho?: string; url?: string }> {
  if (!(await podeEditar(id))) return { erro: "Você não tem permissão para isto." };
  if (!(tamanho > 0 && tamanho <= LIMITE_IMAGEM)) return { erro: "A imagem passa de 5 MB." };
  const caminho = `${id}/${randomUUID()}.jpg`;
  const url = await assinarEnvio("portfolio", caminho);
  return url ? { caminho, url } : { erro: "Não foi possível iniciar o envio. Tente de novo." };
}
const imagem = z.object({ descricao: textoObrigatorio("O que a imagem mostra", 200), em_3d: z.literal("sim").optional().transform(Boolean) });
export async function concluirImagem(id: string, caminho: string, dados: FormData): Promise<Estado> {
  if (!(await podeEditar(id))) return { erro: "Você não tem permissão para isto." };
  if (!caminho.startsWith(`${id}/`) || !/^[0-9a-f-]+\/[0-9a-f-]+\.jpg$/.test(caminho) || !(await conferirEnvio("portfolio", caminho)))
    return { erro: "A imagem não chegou completa. Envie de novo." };
  return comSite(
    await gravar(
      imagem,
      dados,
      async (db, v) => {
        const { count } = await db.from("portfolio_imagens").select("id", { count: "exact", head: true }).eq("portfolio_id", id);
        return db.from("portfolio_imagens").insert({ ...v, portfolio_id: id, caminho, ordem: (count ?? 0) + 1 }).select("id");
      },
      "Imagem enviada.",
    ),
  );
}
export async function salvarImagem(id: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirFuncao(atendeClientes);
  return comSite(
    await gravar(imagem.extend({ ordem: z.coerce.number().int().min(0).max(999) }), dados, (db, v) => db.from("portfolio_imagens").update(v).eq("id", id).select("id"), "Imagem salva."),
  );
}
export async function excluirImagem(id: string): Promise<Estado> {
  await exigirFuncao(atendeClientes);
  const { dado, ...estado } = await gravar(z.uuid(), id, (db, v) => db.from("portfolio_imagens").delete().eq("id", v).select("caminho"), "Imagem apagada.");
  if (estado.ok) await apagarImagem((dado as { caminho: string }[])[0].caminho);
  return comSite(estado);
}
