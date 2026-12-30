"use server";

import { z } from "zod";
import { gravar } from "@/lib/banco";
import { baixarPlanilha, caminhoAte, tentar, verConexao } from "@/lib/drive";
import { COLUNAS, decodificar, lerAntigos, type Posicoes } from "@/lib/planilha";
import { exigirAdministrador } from "@/lib/sessao";
import type { Estado } from "@/lib/validacao";

async function concluir({ linhas, erros }: ReturnType<typeof lerAntigos>, confirmar: boolean): Promise<Estado> {
  if (erros.length) return { erro: `Nada foi importado. ${erros.slice(0, 5).join(" ")}${erros.length > 5 ? ` E mais ${erros.length - 5} erros.` : ""}` };
  const conferidas = `${linhas.length} projetos conferidos, sem erros. Marque "Importar de verdade" e envie de novo.`;
  if (!confirmar) return { ok: conferidas };
  const r = await gravar(z.any(), linhas, (db, v) => db.rpc("importar_projetos", { p_linhas: v }), `${linhas.length} projetos importados.`);
  return r.erro?.startsWith("Já existe") ? { erro: "Nada foi importado: algum código da planilha já existe no sistema." } : { ok: r.ok, erro: r.erro };
}

export async function importar(_: Estado, dados: FormData): Promise<Estado> {
  await exigirAdministrador();
  const arquivo = dados.get("planilha");
  if (!(arquivo instanceof File) || arquivo.size === 0) return { erro: "Escolha a planilha." };
  if (arquivo.size > 900_000) return { erro: "A planilha passa de 900 KB. Divida em partes." };
  return concluir(lerAntigos(decodificar(await arquivo.arrayBuffer())), dados.get("confirmar") === "sim");
}

export async function importarDoDrive(planilha: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirAdministrador();
  const raiz = (await verConexao())?.pasta_id;
  if (!raiz) return { erro: "Conecte primeiro o Google Drive em Configurações." };
  const posicoes = z.record(z.enum(Object.keys(COLUNAS) as [keyof Posicoes]), z.coerce.number().int().min(-1).max(500))
    .safeParse(Object.fromEntries(Object.keys(COLUNAS).map((k) => [k, dados.get(k)])));
  if (!posicoes.success) return { erro: "Escolha as colunas de novo." };
  const r = await tentar(async () => baixarPlanilha((await caminhoAte(raiz, planilha)).at(-1)!));
  if (r.erro !== undefined) return { erro: r.erro };
  return concluir(lerAntigos(decodificar(r.dado), posicoes.data as Posicoes), dados.get("confirmar") === "sim");
}
