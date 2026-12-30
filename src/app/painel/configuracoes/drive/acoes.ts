"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { gravar } from "@/lib/banco";
import { caminhoAte, desconectar, ehPasta, guardarChave, guardarPasta, listar, tentar, verConexao, verItem } from "@/lib/drive";
import { idDoLink } from "@/lib/pastas";
import { exigirAdministrador } from "@/lib/sessao";
import type { Estado } from "@/lib/validacao";

const LINK_RUIM = "Cole o link da pasta, copiado do Google Drive.";

export async function enviarChave(_: Estado, dados: FormData): Promise<Estado> {
  const eu = await exigirAdministrador();
  const arquivo = dados.get("chave");
  if (!(arquivo instanceof File) || arquivo.size === 0) return { erro: "Escolha o arquivo da chave." };
  if (arquivo.size > 20_000) return { erro: "Este arquivo é grande demais para ser a chave. Ela tem cerca de 2 KB." };
  const texto = await arquivo.text();
  const r = await tentar(() => guardarChave(texto, eu.id));
  if (r.erro !== undefined) return { erro: r.erro };
  revalidatePath("/painel", "layout");
  return { ok: "Conta conectada. Agora compartilhe a pasta com ela." };
}

export async function escolherPasta(_: Estado, dados: FormData): Promise<Estado> {
  const eu = await exigirAdministrador();
  const id = idDoLink(String(dados.get("pasta") ?? ""));
  if (!id) return { erro: LINK_RUIM };
  const r = await tentar(() => guardarPasta(id, eu.id));
  if (r.erro !== undefined) return { erro: r.erro };
  revalidatePath("/painel", "layout");
  return { ok: `Pasta principal: ${r.dado}.` };
}

export async function testarConexao(): Promise<Estado> {
  await exigirAdministrador();
  const conexao = await verConexao();
  if (!conexao?.pasta_id) return { erro: "Escolha primeiro a pasta principal." };
  const id = conexao.pasta_id;
  const r = await tentar(async () => listar(await verItem(id)));
  if (r.erro !== undefined) return { erro: r.erro };
  return { ok: `Funcionando. A pasta "${conexao.pasta_nome}" tem ${r.dado.itens.length}${r.dado.cortado ? " ou mais" : ""} itens.` };
}

export async function desligarDrive(): Promise<Estado> {
  const eu = await exigirAdministrador();
  const r = await tentar(() => desconectar(eu.id));
  if (r.erro !== undefined) return { erro: r.erro };
  revalidatePath("/painel", "layout");
  return { ok: "Google Drive desconectado." };
}

/** Liga uma pasta a um projeto ou cliente. O banco também confere que é o administrador. */
export async function ligarPasta(tabela: "projetos" | "clientes", id: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirAdministrador();
  const alvo = z.object({ tabela: z.enum(["projetos", "clientes"]), id: z.uuid() }).safeParse({ tabela, id });
  if (!alvo.success) return { erro: "Registro não encontrado." };
  const texto = String(dados.get("pasta") ?? "").trim();
  const pasta = texto ? idDoLink(texto) : null;
  if (texto && !pasta) return { erro: LINK_RUIM };
  if (pasta) {
    const raiz = (await verConexao())?.pasta_id;
    if (!raiz) return { erro: "Conecte primeiro o Google Drive em Configurações." };
    const r = await tentar(() => caminhoAte(raiz, pasta));
    if (r.erro !== undefined) return { erro: r.erro };
    if (!ehPasta(r.dado[r.dado.length - 1])) return { erro: "Este link é de um arquivo. Cole o link da pasta." };
  }
  const r = await gravar(z.string().nullable(), pasta, (db, v) => db.from(alvo.data.tabela).update({ pasta_drive: v }).eq("id", alvo.data.id).select("id"), pasta ? "Pasta ligada." : "Pasta desligada.");
  return { ok: r.ok, erro: r.erro?.startsWith("Já existe") ? "Esta pasta já está ligada a outro registro." : r.erro };
}
