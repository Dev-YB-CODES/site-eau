"use server";

import { z } from "zod";
import { gravar } from "@/lib/banco";
import { caminhoAte, idValido, listar, tentar, verConexao } from "@/lib/drive";
import { exigirAdministrador } from "@/lib/sessao";
import { anoOpcional, textoObrigatorio, type Estado } from "@/lib/validacao";
import { MAXIMO } from "./limite";

const linha = z.object({
  pasta: z.string().refine(idValido),
  codigo: z.string().trim().max(40, "Código com mais de 40 letras."),
  nome: textoObrigatorio("Nome do projeto", 160),
  cliente: textoObrigatorio("Cliente", 160),
  tipo: textoObrigatorio("Tipo", 80),
  ano: anoOpcional,
});
const formulario = z.object({
  situacao: z.enum(["em_andamento", "concluido"]),
  linhas: z.array(linha).min(1, "Marque pelo menos uma pasta.").max(MAXIMO, `Importe até ${MAXIMO} pastas por vez.`),
});

export async function importarPastas(mae: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirAdministrador();
  const raiz = (await verConexao())?.pasta_id;
  if (!raiz) return { erro: "Conecte primeiro o Google Drive em Configurações." };
  const v = (k: string) => String(dados.get(k) ?? "");
  const linhas = dados.getAll("pasta").map(String).map((pasta) => ({
    pasta, codigo: v(`codigo-${pasta}`), nome: v(`nome-${pasta}`), cliente: v(`cliente-${pasta}`), tipo: v(`tipo-${pasta}`), ano: v(`ano-${pasta}`),
  }));
  // As pastas marcadas precisam estar mesmo dentro da pasta aberta.
  const r = await tentar(async () => listar((await caminhoAte(raiz, mae)).at(-1)!, "pastas"));
  if (r.erro !== undefined) return { erro: r.erro };
  const existem = new Set(r.dado.itens.map((i) => i.id));
  if (linhas.some((l) => !existem.has(l.pasta))) return { erro: "Alguma pasta mudou de lugar no Drive. Atualize a página." };

  const { ok, erro, dado } = await gravar(formulario, { situacao: v("situacao"), linhas },
    (db, d) => db.rpc("importar_pastas_drive", { p_linhas: d.linhas, p_situacao: d.situacao }), "Importado.");
  if (!ok) return { erro: erro?.startsWith("Já existe") ? "Nada foi importado: há código repetido na lista ou pasta já ligada a outro projeto." : `Nada foi importado. ${erro}` };
  const { criados, ligados } = dado as { criados: number; ligados: number };
  return { ok: `${criados} projetos criados e ${ligados} ligados a projetos que já existiam.` };
}
