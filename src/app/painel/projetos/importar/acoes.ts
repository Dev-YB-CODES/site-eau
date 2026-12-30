"use server";

import { z } from "zod";
import { gravar } from "@/lib/banco";
import { decodificar, lerAntigos } from "@/lib/planilha";
import { exigirAdministrador } from "@/lib/sessao";
import type { Estado } from "@/lib/validacao";

export async function importar(_: Estado, dados: FormData): Promise<Estado> {
  await exigirAdministrador();
  const arquivo = dados.get("planilha");
  if (!(arquivo instanceof File) || arquivo.size === 0) return { erro: "Escolha a planilha." };
  if (arquivo.size > 900_000) return { erro: "A planilha passa de 900 KB. Divida em partes." };
  const { linhas, erros } = lerAntigos(decodificar(await arquivo.arrayBuffer()));
  if (erros.length) return { erro: `Nada foi importado. ${erros.slice(0, 5).join(" ")}${erros.length > 5 ? ` E mais ${erros.length - 5} erros.` : ""}` };
  const conferidas = `${linhas.length} projetos conferidos, sem erros. Marque "Importar de verdade" e envie de novo.`;
  if (dados.get("confirmar") !== "sim") return { ok: conferidas };
  const r = await gravar(z.any(), linhas, (db, v) => db.rpc("importar_projetos", { p_linhas: v }), `${linhas.length} projetos importados.`);
  return r.erro?.startsWith("Já existe") ? { erro: "Nada foi importado: algum código da planilha já existe no sistema." } : { ok: r.ok, erro: r.erro };
}
