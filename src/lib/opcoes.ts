import "server-only";
import { ler } from "./banco";
import { supabaseDaSessao } from "./supabase/servidor";

const mapa = (l: { id: string; nome: string }[]) => Object.fromEntries(l.map((x) => [x.id, x.nome]));

/** Clientes ativos para listas de escolha. O Supabase devolve no máximo 1000 por consulta. */
export async function opcoesClientes() {
  const db = await supabaseDaSessao();
  const todos: { id: string; nome: string }[] = [];
  for (let de = 0; ; de += 1000) {
    const parte = ler(await db.from("clientes").select("id, nome").eq("ativo", true).order("nome").order("id").range(de, de + 999));
    todos.push(...parte);
    if (parte.length < 1000) return [["", "Escolha"], ...todos.map((c) => [c.id, c.nome])] as [string, string][];
  }
}
export async function opcoesTipos() {
  const db = await supabaseDaSessao();
  return mapa(ler(await db.from("tipos_projeto").select("id, nome").eq("ativo", true).order("nome")));
}
export async function opcoesTecnicos() {
  const db = await supabaseDaSessao();
  return { "": "A definir", ...mapa(ler(await db.from("perfis").select("id, nome").eq("ativo", true).in("funcao", ["administrador", "responsavel_tecnico"]).order("nome"))) };
}
