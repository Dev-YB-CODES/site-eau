import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { criarBanco } from "./apoio/banco.mjs";

const u = (n: number) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, "0")}`;
const ID = { admin: u(1), tecnico: u(2), projetista: u(3), administrativo: u(4), outroTecnico: u(5), cliente: u(6) };
const CLI = u(20), CLI2 = u(21), P1 = u(30), P2 = u(31), ARQ = u(40);
let db: PGlite;

async function como(quem: keyof typeof ID | "visitante", sql: string, aal = "aal1") {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('teste.uid', $1, true), set_config('teste.aal', $2, true)", [
      quem === "visitante" ? "" : ID[quem], aal]);
    await tx.exec(`set local role ${quem === "visitante" ? "anon" : "authenticated"}`);
    return (await tx.query<Record<string, unknown>>(sql)).rows;
  });
}
const conta = async (quem: Parameters<typeof como>[0], tabela: string) => (await como(quem, `select id from public.${tabela}`)).length;
const NEGADO = /permission denied|row-level security|Somente|Sem permissão/;

beforeAll(async () => { db = await criarBanco(); });
beforeEach(async () => {
  await db.exec(`
    truncate auth.users, auth.mfa_factors, public.clientes, public.historico, public.cursos, public.contatos_site cascade;
    insert into auth.users select unnest(array['${Object.values(ID).join("','")}'])::uuid;
    insert into public.perfis (id, nome, email, funcao) values
      ('${ID.admin}', 'Ana', 'a@exemplo.test', 'administrador'), ('${ID.tecnico}', 'Tito', 't@exemplo.test', 'responsavel_tecnico'),
      ('${ID.projetista}', 'Pia', 'p@exemplo.test', 'projetista'), ('${ID.administrativo}', 'Ada', 'd@exemplo.test', 'administrativo'),
      ('${ID.outroTecnico}', 'Otto', 'o@exemplo.test', 'responsavel_tecnico');
    insert into public.clientes (id, nome) values ('${CLI}', 'Cliente Um'), ('${CLI2}', 'Cliente Dois');
    insert into public.acessos_cliente (id, cliente_id, nome, email) values ('${ID.cliente}', '${CLI}', 'Caio', 'c@exemplo.test');
    insert into public.projetos (id, nome, cliente_id, tipo_id, responsavel_id, observacoes)
      select v.id::uuid, v.nome, v.cli::uuid, (select id from public.tipos_projeto where nome = 'Arquitetura'), v.resp::uuid, 'interno'
      from (values ('${P1}', 'Casa', '${CLI}', '${ID.tecnico}'), ('${P2}', 'Loja', '${CLI2}', '${ID.outroTecnico}')) v(id, nome, cli, resp);
    insert into public.projeto_equipe (projeto_id, perfil_id) values ('${P1}', '${ID.projetista}');
    insert into public.arquivos (id, projeto_id, nome, url_externa, pronto, enviado_por) values
      ('${ARQ}', '${P1}', 'planta.pdf', 'https://exemplo.test/p', true, '${ID.tecnico}');
    insert into public.contatos_site (nome, telefone, mensagem) values ('Vera', '77999999999', 'Quero um projeto');
  `);
});

describe("projetos e clientes", () => {
  it("numera e cria as etapas do tipo", async () => {
    const r = await como("admin", "select codigo from public.projetos order by codigo");
    expect(r.map((x) => String(x.codigo).replace(/\d{4}/, "ANO"))).toEqual(["EAU-ANO-001", "EAU-ANO-002"]);
    expect(await conta("admin", "etapas")).toBe(12);
  });
  it("cada função vê os projetos que pode", async () => {
    expect(await conta("admin", "projetos")).toBe(2);
    expect(await conta("administrativo", "projetos")).toBe(2);
    expect(await conta("tecnico", "projetos")).toBe(1);
    expect(await conta("projetista", "projetos")).toBe(1);
    expect(await conta("cliente", "projetos")).toBe(0);
  });
  it("projetista vê só os clientes dos seus projetos e não vê contatos", async () => {
    expect(await conta("projetista", "clientes")).toBe(1);
    expect(await conta("tecnico", "clientes")).toBe(2);
    expect(await conta("projetista", "contatos_site")).toBe(0);
    await expect(como("projetista", "insert into public.clientes (nome) values ('Novo')")).rejects.toThrow(NEGADO);
  });
  it("técnico cria projeto só em seu nome; administrativo não cria nem altera", async () => {
    const sql = (r: string) => `insert into public.projetos (nome, cliente_id, tipo_id, responsavel_id)
      select 'Novo', '${CLI}', id, '${r}' from public.tipos_projeto limit 1 returning codigo`;
    expect(await como("tecnico", sql(ID.tecnico))).toHaveLength(1);
    await expect(como("tecnico", sql(ID.outroTecnico))).rejects.toThrow(NEGADO);
    await expect(como("administrativo", sql(ID.administrativo))).rejects.toThrow(NEGADO);
    expect(await como("administrativo", `update public.projetos set nome = 'Outro' returning id`)).toHaveLength(0);
    expect(await como("tecnico", `update public.projetos set nome = 'Outro' where id = '${P1}' returning id`)).toHaveLength(1);
  });
  it("projetista mexe só nas próprias tarefas", async () => {
    await como("tecnico", `insert into public.tarefas (projeto_id, titulo, responsavel_id) values
      ('${P1}', 'Dela', '${ID.projetista}'), ('${P1}', 'Dele', '${ID.tecnico}')`);
    expect(await como("projetista", "update public.tarefas set situacao = 'feita' returning titulo")).toEqual([{ titulo: "Dela" }]);
    await expect(como("projetista", `insert into public.tarefas (projeto_id, titulo, responsavel_id) values ('${P2}', 'Alheia', '${ID.projetista}')`)).rejects.toThrow(NEGADO);
    await expect(como("tecnico", `update public.tarefas set projeto_id = '${P2}'`)).rejects.toThrow(/mudar de projeto/);
  });
  it("converte contato em cliente e exclui contato sem deixar cópia", async () => {
    const [c] = await como("administrativo", "select id from public.contatos_site");
    await como("administrativo", `select public.converter_contato('${c.id}')`);
    expect(await conta("admin", "clientes")).toBe(3);
    await expect(como("administrativo", `select public.excluir_contato('${c.id}')`)).rejects.toThrow(NEGADO);
    await como("admin", `select public.excluir_contato('${c.id}')`);
    expect(await como("admin", "select id from public.historico where tabela = 'contatos_site'")).toHaveLength(0);
  });
  it("importa a planilha inteira ou nada, sem criar etapas", async () => {
    const linhas = (cod: string) => JSON.stringify([
      { codigo: "A-1", cliente: "cliente um", tipo: "arquitetura", ano: 1995, local_arquivo: "Caixa 3" },
      { codigo: cod, cliente: "Antigo", tipo: "Topografia", ano: 1990, local_arquivo: "" }]);
    await expect(como("admin", `select public.importar_projetos('${linhas("A-1")}')`)).rejects.toThrow(/duplicate/);
    expect(await conta("admin", "projetos")).toBe(2);
    await como("admin", `select public.importar_projetos('${linhas("A-2")}')`);
    expect(await conta("admin", "projetos")).toBe(4);
    expect(await conta("admin", "clientes")).toBe(3);
    expect(await conta("admin", "etapas")).toBe(12);
    await expect(como("administrativo", `select public.importar_projetos('[]')`)).rejects.toThrow(NEGADO);
  });
});

describe("arquivos e área do cliente", () => {
  const novo = `insert into public.arquivos (projeto_id, nome, url_externa) values ('${P1}', 'planta.pdf', 'https://exemplo.test/2') returning revisao, id`;
  it("mesmo nome vira nova revisão e o conteúdo antigo não muda", async () => {
    expect((await como("projetista", novo))[0].revisao).toBe(1);
    await expect(como("tecnico", `update public.arquivos set url_externa = 'https://exemplo.test/3' where id = '${ARQ}'`)).rejects.toThrow(/nova revisão/);
  });
  it("projetista não libera ao cliente, nem no próprio arquivo", async () => {
    const [a] = await como("projetista", novo);
    await expect(como("projetista", `update public.arquivos set liberado_cliente = true where id = '${a.id}'`)).rejects.toThrow(NEGADO);
  });
  it("o caminho do arquivo não pode apontar para outro projeto", async () => {
    const sql = (pasta: string) => `insert into public.arquivos (projeto_id, nome, caminho) values ('${P1}', 'x.pdf', '${pasta}/${u(50)}.pdf')`;
    await expect(como("projetista", sql(P2))).rejects.toThrow(/arquivos_caminho_do_projeto/);
    await como("projetista", sql(P1));
  });
  it("cliente vê só o próprio projeto, sem dados internos, e só arquivo liberado", async () => {
    const [antes] = await como("cliente", "select public.area_cliente() r");
    expect(antes.r).toMatchObject([{ nome: "Casa", arquivos: [] }]);
    expect(JSON.stringify(antes.r)).not.toContain("interno");
    expect(await como("cliente", `select * from public.arquivo_do_cliente('${ARQ}')`)).toHaveLength(0);
    await como("tecnico", `update public.arquivos set liberado_cliente = true where id = '${ARQ}'`);
    expect(await como("cliente", `select * from public.arquivo_do_cliente('${ARQ}')`)).toHaveLength(1);
    await como("admin", `update public.acessos_cliente set ativo = false`);
    expect((await como("cliente", "select public.area_cliente() r"))[0].r).toEqual([]);
  });
  it("cliente não lê nenhuma tabela interna", async () => {
    for (const t of ["perfis", "clientes", "etapas", "arquivos", "contatos_site", "propostas", "parcelas", "tipos_projeto"])
      expect(await conta("cliente", t), t).toBe(0);
  });
});

describe("propostas e financeiro", () => {
  async function proposta() {
    const [p] = await como("administrativo", `insert into public.propostas (cliente_id, titulo) values ('${CLI}', 'Casa nova') returning id, numero`);
    await como("administrativo", `insert into public.proposta_itens (proposta_id, descricao, valor_centavos) values ('${p.id}', 'Projeto', 100000)`);
    return p.id as string;
  }
  const aceitar = (id: string) => `select public.aceitar_proposta('${id}', (select id from public.tipos_projeto where nome = 'Engenharia'), 3, '2027-01-31') p`;

  it("aceite cria o projeto e parcelas que somam o total, uma vez só", async () => {
    const id = await proposta();
    await expect(como("administrativo", aceitar(id))).rejects.toThrow(/precisa estar enviada/);
    await expect(como("administrativo", `update public.propostas set situacao = 'aceita'`)).rejects.toThrow(/não pode ser alterada/);
    await como("administrativo", `update public.propostas set situacao = 'enviada'`);
    await expect(como("administrativo", `insert into public.proposta_itens (proposta_id, descricao, valor_centavos) values ('${id}', 'Extra', 1)`)).rejects.toThrow(NEGADO);
    await expect(como("administrativo", `update public.propostas set titulo = 'Outro'`)).rejects.toThrow(/não pode ser alterada/);
    await como("administrativo", aceitar(id));
    const p = await como("admin", "select valor_centavos::int v, vencimento::text d from public.parcelas order by vencimento");
    expect(p).toEqual([{ v: 33334, d: "2027-01-31" }, { v: 33333, d: "2027-02-28" }, { v: 33333, d: "2027-03-31" }]);
    await expect(como("administrativo", aceitar(id))).rejects.toThrow(/precisa estar enviada/);
    await expect(como("admin", `update public.propostas set situacao = 'rascunho'`)).rejects.toThrow(/não pode ser alterada/);
    const [f] = await como("administrativo", "select public.resumo_financeiro('2027-02-15') r");
    expect(f.r).toMatchObject({ a_receber: 33333, recebido: 0 });
  });
  it("técnico, projetista e visitante não veem valores", async () => {
    const id = await proposta();
    for (const q of ["tecnico", "projetista", "cliente"] as const) {
      for (const t of ["propostas", "proposta_itens", "parcelas", "despesas"]) expect(await conta(q, t)).toBe(0);
      await expect(como(q, aceitar(id))).rejects.toThrow(NEGADO);
      expect((await como(q, "select public.resumo_financeiro(current_date) r"))[0].r).toMatchObject({ atrasado: 0 });
    }
    await expect(como("visitante", "select id from public.parcelas")).rejects.toThrow(NEGADO);
    await expect(como("visitante", "select public.resumo_financeiro(current_date)")).rejects.toThrow(NEGADO);
  });
});

describe("site", () => {
  it("visitante vê só o que está publicado e não grava nada", async () => {
    await como("admin", `insert into public.portfolio (slug, titulo, tipo, projeto_id, situacao) values
      ('a', 'Casa A', 'Residencial', '${P1}', 'publicado'), ('b', 'Casa B', 'Residencial', null, 'rascunho')`);
    expect(await como("visitante", "select slug from public.portfolio")).toEqual([{ slug: "a" }]);
    await expect(como("visitante", "select projeto_id from public.portfolio")).rejects.toThrow(NEGADO);
    expect(await conta("visitante", "servicos")).toBe(4);
    for (const t of ["contatos_site", "clientes", "projetos", "inscricoes", "acessos_cliente"])
      await expect(conta("visitante", t)).rejects.toThrow(NEGADO);
    await expect(como("visitante", "insert into public.contatos_site (nome, telefone, mensagem) values ('x', '77999999999', 'spam')")).rejects.toThrow(NEGADO);
  });
  it("técnico sugere, mas não publica; projetista não entra", async () => {
    const sql = (s: string) => `insert into public.portfolio (slug, titulo, tipo, situacao) values ('x', 'Obra', 'Comercial', '${s}')`;
    await como("tecnico", sql("rascunho"));
    await expect(como("tecnico", "update public.portfolio set situacao = 'publicado'")).rejects.toThrow(NEGADO);
    await expect(como("projetista", sql("rascunho"))).rejects.toThrow(NEGADO);
    expect(await conta("projetista", "portfolio")).toBe(0);
  });
});

it("com duas etapas ativas, a senha sozinha não dá acesso", async () => {
  await db.exec(`insert into auth.mfa_factors values ('${ID.admin}', 'verified')`);
  expect(await conta("admin", "projetos")).toBe(0);
  expect((await como("admin", "select id from public.projetos", "aal2")).length).toBe(2);
});
