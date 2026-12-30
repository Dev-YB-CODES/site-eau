import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { criarBanco } from "./apoio/banco.mjs";

// Aplica as migrações reais em um PostgreSQL em memória e testa as regras de acesso.
const ID = {
  admin: "00000000-0000-0000-0000-000000000001",
  tecnico: "00000000-0000-0000-0000-000000000002",
  projetista: "00000000-0000-0000-0000-000000000003",
  administrativo: "00000000-0000-0000-0000-000000000004",
  inativo: "00000000-0000-0000-0000-000000000005",
  semPerfil: "00000000-0000-0000-0000-000000000006",
} as const;

let db: PGlite;

async function como<T = Record<string, unknown>>(papel: "anon" | "authenticated", id: string | null, sql: string) {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('teste.uid', $1, true)", [id ?? ""]);
    await tx.exec(`set local role ${papel}`);
    return tx.query<T>(sql);
  });
}
const logado = <T = Record<string, unknown>>(id: string, sql: string) => como<T>("authenticated", id, sql);

beforeAll(async () => {
  db = await criarBanco();
});

beforeEach(async () => {
  await db.exec(`
    truncate public.perfis, public.historico, auth.users cascade;
    insert into auth.users select unnest(array['${Object.values(ID).join("','")}'])::uuid;
    insert into public.perfis (id, nome, email, funcao, ativo) values
      ('${ID.admin}', 'Ana Teste', 'ana@exemplo.test', 'administrador', true),
      ('${ID.tecnico}', 'Tito Teste', 'tito@exemplo.test', 'responsavel_tecnico', true),
      ('${ID.projetista}', 'Pia Teste', 'pia@exemplo.test', 'projetista', true),
      ('${ID.administrativo}', 'Ada Teste', 'ada@exemplo.test', 'administrativo', true),
      ('${ID.inativo}', 'Ivo Teste', 'ivo@exemplo.test', 'administrador', false);
  `);
});

describe("quem vê a equipe", () => {
  it("visitante sem login é recusado", async () => {
    await expect(como("anon", null, "select * from public.perfis")).rejects.toThrow(/permission denied/);
    await expect(como("anon", null, "select * from public.historico")).rejects.toThrow(/permission denied/);
  });

  it.each(["admin", "tecnico", "projetista", "administrativo"] as const)("%s ativo vê todos", async (quem) => {
    expect((await logado(ID[quem], "select id from public.perfis")).rows).toHaveLength(5);
  });

  it("pessoa desativada vê só o próprio perfil", async () => {
    expect((await logado(ID.inativo, "select id from public.perfis")).rows).toEqual([{ id: ID.inativo }]);
  });

  it("conta sem perfil não vê ninguém", async () => {
    expect((await logado(ID.semPerfil, "select id from public.perfis")).rows).toEqual([]);
  });
});

describe("quem altera a equipe", () => {
  const novo = `insert into public.perfis (id, nome, email) values ('${ID.semPerfil}', 'Novo Teste', 'novo@exemplo.test')`;

  it("administrador cadastra e muda função", async () => {
    await logado(ID.admin, novo);
    const r = await logado(ID.admin, `update public.perfis set funcao = 'administrativo' where id = '${ID.projetista}' returning funcao`);
    expect(r.rows).toEqual([{ funcao: "administrativo" }]);
  });

  it.each(["tecnico", "projetista", "administrativo", "inativo", "semPerfil"] as const)("%s não cadastra", async (quem) => {
    await expect(logado(ID[quem], novo)).rejects.toThrow(/row-level security/);
  });

  it.each(["funcao = 'administrador'", "ativo = false", "registro_profissional = 'CREA 1'"])(
    "ninguém altera o próprio acesso: %s",
    async (mudanca) => {
      await expect(
        logado(ID.projetista, `update public.perfis set ${mudanca} where id = '${ID.projetista}'`),
      ).rejects.toThrow(/Somente o administrador/);
    },
  );

  it("cada um altera o próprio telefone, mas não o dos outros", async () => {
    const sql = (id: string) => `update public.perfis set telefone = '77999999999' where id = '${id}' returning id`;
    expect((await logado(ID.projetista, sql(ID.projetista))).rows).toHaveLength(1);
    expect((await logado(ID.projetista, sql(ID.tecnico))).rows).toHaveLength(0);
  });

  it("administrador desativado perde o poder na hora", async () => {
    const r = await logado(ID.inativo, `update public.perfis set ativo = true where id = '${ID.inativo}' returning id`);
    expect(r.rows).toHaveLength(0);
  });

  it("o último administrador não pode ser removido", async () => {
    for (const m of ["ativo = false", "funcao = 'projetista'"])
      await expect(logado(ID.admin, `update public.perfis set ${m} where id = '${ID.admin}'`)).rejects.toThrow(/pelo menos um administrador/);
  });

  it("ninguém apaga perfis nem troca o e-mail", async () => {
    await expect(logado(ID.admin, "delete from public.perfis")).rejects.toThrow(/permission denied/);
    await expect(logado(ID.admin, `update public.perfis set email = 'x@exemplo.test' where id = '${ID.tecnico}'`)).rejects.toThrow(/não podem ser alterados/);
  });
});

describe("histórico", () => {
  it("guarda autor e valores; só o administrador lê e ninguém escreve", async () => {
    await logado(ID.admin, `update public.perfis set ativo = false where id = '${ID.projetista}'`);
    const sql = `select autor, antes->>'ativo' as antes, depois->>'ativo' as depois from public.historico where acao = 'UPDATE'`;
    expect((await logado(ID.admin, sql)).rows).toEqual([{ autor: ID.admin, antes: "true", depois: "false" }]);
    expect((await logado(ID.tecnico, sql)).rows).toEqual([]);
    await expect(logado(ID.admin, "delete from public.historico")).rejects.toThrow(/permission denied/);
    await expect(
      logado(ID.admin, "insert into public.historico (tabela, registro_id, acao) values ('perfis', '1', 'INSERT')"),
    ).rejects.toThrow(/permission denied/);
  });
});
