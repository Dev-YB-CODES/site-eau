// Gera src/lib/supabase/tipos.ts a partir das migrações. Uso: npm run tipos:banco
import { writeFileSync } from "node:fs";
import { criarBanco } from "../tests/apoio/banco.mjs";

const db = await criarBanco();
const q = async (sql) => (await db.query(sql)).rows;

const enums = await q(`select t.typname nome, array_agg(e.enumlabel::text order by e.enumsortorder) valores
  from pg_type t join pg_enum e on e.enumtypid = t.oid join pg_namespace n on n.oid = t.typnamespace
  where n.nspname = 'public' group by 1 order by 1`);
const colunas = await q(`select c.relname tabela, a.attname coluna, t.typname tipo, t.typcategory cat, a.attnotnull obrig,
    a.atthasdef or a.attidentity <> '' padrao
  from pg_class c join pg_namespace n on n.oid = c.relnamespace join pg_attribute a on a.attrelid = c.oid
  join pg_type t on t.oid = a.atttypid
  where n.nspname = 'public' and c.relkind = 'r' and a.attnum > 0 and not a.attisdropped order by 1, a.attnum`);
const fks = await q(`select c.conrelid::regclass::text tabela, c.conname nome, r.relname alvo,
    a.attname coluna, b.attname ref,
    exists (select 1 from pg_index i where i.indrelid = c.conrelid and i.indisunique and i.indkey::text = c.conkey[1]::text) um
  from pg_constraint c join pg_class r on r.oid = c.confrelid join pg_namespace n on n.oid = r.relnamespace
  join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
  join pg_attribute b on b.attrelid = c.confrelid and b.attnum = c.confkey[1]
  where c.contype = 'f' and n.nspname = 'public' order by 1, 2`);

const nomesEnum = new Set(enums.map((e) => e.nome));
const ts = (tipo) => {
  if (tipo.startsWith("_")) return `${ts(tipo.slice(1))}[]`;
  if (nomesEnum.has(tipo)) return `Database["public"]["Enums"]["${tipo}"]`;
  if (["int2", "int4", "int8", "float8", "numeric"].includes(tipo)) return "number";
  if (tipo === "bool") return "boolean";
  if (tipo === "jsonb" || tipo === "json") return "Json";
  return "string";
};
const tabelas = [...new Set(colunas.map((c) => c.tabela))].map((t) => {
  const cs = colunas.filter((c) => c.tabela === t);
  const linha = (f) => cs.map((c) => `          ${c.coluna}${f(c)}: ${ts(c.tipo)}${c.obrig ? "" : " | null"};`).join("\n");
  const rel = fks.filter((f) => f.tabela === t).map((f) => `          {
            foreignKeyName: "${f.nome}";
            columns: ["${f.coluna}"];
            isOneToOne: ${f.um};
            referencedRelation: "${f.alvo}";
            referencedColumns: ["${f.ref}"];
          },`).join("\n");
  // codigo e numero são preenchidos por gatilho.
  const opcional = (c) => (!c.obrig || c.padrao || ["codigo", "numero", "revisao"].includes(c.coluna) ? "?" : "");
  return `      ${t}: {
        Row: {\n${linha(() => "")}\n        };
        Insert: {\n${linha(opcional)}\n        };
        Update: {\n${linha(() => "?")}\n        };
        Relationships: [${rel ? `\n${rel}\n        ` : ""}];
      };`;
});

writeFileSync(new URL("../src/lib/supabase/tipos.ts", import.meta.url), `// Gerado por "npm run tipos:banco". Não edite à mão.
export type Json = string | number | boolean | null | { [chave: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
${tabelas.join("\n")}
    };
    Views: Record<string, never>;
    Functions: {
      converter_contato: { Args: { p_id: string }; Returns: string };
      excluir_contato: { Args: { p_id: string }; Returns: undefined };
      importar_projetos: { Args: { p_linhas: Json }; Returns: number };
      importar_pastas_drive: { Args: { p_linhas: Json; p_situacao: Database["public"]["Enums"]["situacao_projeto"] }; Returns: Json };
      aceitar_proposta: {
        Args: { p_id: string; p_tipo: string; p_parcelas: number; p_vencimento: string };
        Returns: string;
      };
      resumo_financeiro: { Args: { p_mes: string }; Returns: Json };
      precisa_codigo: { Args: Record<string, never>; Returns: boolean };
      area_cliente: { Args: Record<string, never>; Returns: Json };
      arquivo_do_cliente: {
        Args: { p_id: string };
        Returns: { nome: string; caminho: string | null; url_externa: string | null }[];
      };
    };
    Enums: {
${enums.map((e) => `      ${e.nome}: ${e.valores.map((v) => `"${v}"`).join(" | ")};`).join("\n")}
    };
    CompositeTypes: Record<string, never>;
  };
};

export type Linha<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
export type Enum<T extends keyof Database["public"]["Enums"]> = Database["public"]["Enums"][T];
export type Perfil = Linha<"perfis">;
`);
console.log(`${tabelas.length} tabelas, ${enums.length} enums`);
process.exit(0);
