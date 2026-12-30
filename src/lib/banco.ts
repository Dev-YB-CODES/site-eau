import "server-only";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { supabaseDaSessao } from "./supabase/servidor";
import { primeiroErro, type Estado } from "./validacao";

type Erro = { code?: string; message: string };
type Sucesso<R> = R extends { error: null; data: infer D } ? D : never;

/** Devolve os dados de uma leitura ou interrompe a página com o erro. */
export function ler<R extends { data: unknown; error: Erro | null }>(r: R): Sucesso<R> {
  if (r.error) throw new Error(`Falha ao ler: ${r.error.message}`);
  return r.data as Sucesso<R>;
}

function traduzir(e: Erro): Estado {
  if (e.code === "23505") return { erro: "Já existe um registro com estes dados." };
  if (e.code === "42501" && /row-level|permission/.test(e.message)) return { erro: "Você não tem permissão para isto." };
  // Mensagens escritas nas migrações já estão em português.
  if ((e.code === "23514" || e.code === "42501") && !/violates|constraint/.test(e.message)) return { erro: e.message };
  if (e.code === "23514") return { erro: "Confira os dados: algum valor não é aceito." };
  console.error("banco", e.code, e.message);
  return { erro: "Não foi possível salvar. Tente de novo." };
}

/** Valida o formulário, grava com a sessão da pessoa e atualiza as telas. Chame depois de exigirPerfil/exigirFuncao. */
export async function gravar<S extends z.ZodType>(
  esquema: S,
  dados: FormData | unknown,
  operacao: (db: Awaited<ReturnType<typeof supabaseDaSessao>>, v: z.output<S>) => PromiseLike<{ data: unknown; error: Erro | null }>,
  ok: string,
): Promise<Estado & { dado?: unknown }> {
  const lido = esquema.safeParse(dados instanceof FormData ? Object.fromEntries(dados) : dados);
  if (!lido.success) return { erro: primeiroErro(lido.error) };
  const { data, error } = await operacao(await supabaseDaSessao(), lido.data);
  if (error) return traduzir(error);
  if (Array.isArray(data) && data.length === 0) return { erro: "Registro não encontrado ou sem permissão." };
  revalidatePath("/painel", "layout");
  return { ok, dado: data };
}

/** Atualiza as páginas públicas depois de mudar o conteúdo do site. */
export const atualizarSite = () => revalidatePath("/", "layout");
