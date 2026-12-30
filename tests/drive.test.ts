import { generateKeyPairSync } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { criarBanco } from "./apoio/banco.mjs";

vi.mock("server-only", () => ({}));
vi.mock("react", async (original) => ({ ...(await original<object>()), cache: (f: unknown) => f }));

// Banco e Google de mentira: nada sai daqui.
const linha: { atual: Record<string, unknown> | null } = { atual: null };
vi.mock("@/lib/supabase/servidor", () => ({
  supabaseAdmin: () => ({
    from: () => ({
      select: () => ({ maybeSingle: async () => ({ data: linha.atual, error: null }) }),
      upsert: async (v: Record<string, unknown>) => { linha.atual = v; return { error: null }; },
    }),
  }),
}));
process.env.SUPABASE_SECRET_KEY = "segredo-ficticio-de-teste";
const drive = await import("@/lib/drive");
const { idDoLink, lerNomeDaPasta } = await import("@/lib/pastas");
const { lerAntigos, lerTitulos } = await import("@/lib/planilha");

const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048, privateKeyEncoding: { type: "pkcs8", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" } });
const CHAVE = { type: "service_account", client_email: "sistema@teste.iam.gserviceaccount.com", private_key: privateKey, private_key_id: "k1", token_uri: "https://malicioso.exemplo.test/token" };
const PASTA = "application/vnd.google-apps.folder";
const id = (n: string) => n.padEnd(12, "0");
const ARVORE: Record<string, { name: string; mimeType: string; parents?: string[] }> = {
  [id("raiz")]: { name: "Projetos", mimeType: PASTA, parents: [id("acima")] },
  [id("casa")]: { name: "Casa", mimeType: PASTA, parents: [id("raiz")] },
  [id("plantas")]: { name: "Plantas", mimeType: PASTA, parents: [id("casa")] },
  [id("pessoal")]: { name: "Pessoal", mimeType: PASTA, parents: [id("acima")] },
};
let pedidos: { url: string; init?: RequestInit }[] = [];
let resposta: ((url: URL) => Response | null) | null = null;

beforeEach(() => {
  pedidos = [];
  resposta = null;
  linha.atual = null;
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal("fetch", async (alvo: string, init?: RequestInit) => {
    pedidos.push({ url: alvo, init });
    const url = new URL(alvo);
    const feita = resposta?.(url);
    if (feita) return feita;
    if (url.pathname === "/token") return Response.json({ access_token: "tk", expires_in: 3600 });
    const alvoId = url.pathname.split("/")[4];
    if (!alvoId) return Response.json({ files: [] });
    const f = ARVORE[alvoId];
    return f ? Response.json({ id: alvoId, ...f }) : new Response("{}", { status: 404 });
  });
});
const conectar = () => drive.guardarChave(JSON.stringify(CHAVE), "autor");

describe("chave do Google", () => {
  it("cifra, abre de novo e percebe alteração", () => {
    const c = drive.cifrar("segredo");
    expect(c).not.toContain("segredo");
    expect(drive.cifrar("segredo")).not.toBe(c);
    expect(drive.decifrar(c)).toBe("segredo");
    const b = Buffer.from(c, "base64");
    b[b.length - 1] ^= 1;
    expect(() => drive.decifrar(b.toString("base64"))).toThrow(/não pode mais ser lida/);
    expect(() => drive.decifrar("")).toThrow(drive.ErroDrive);
  });
  it.each([["texto solto", "abc"], ["outro tipo", JSON.stringify({ ...CHAVE, type: "authorized_user" })],
    ["e-mail de fora", JSON.stringify({ ...CHAVE, client_email: "a@exemplo.test" })], ["chave quebrada", JSON.stringify({ ...CHAVE, private_key: "x" })]])(
    "recusa %s", (_, texto) => { expect(() => drive.lerChave(texto)).toThrow(/não é o arquivo de chave/); });
  it("guarda cifrada e só fala com endereços do Google", async () => {
    expect(await conectar()).toBe(CHAVE.client_email);
    expect(JSON.stringify(linha.atual)).not.toContain("PRIVATE KEY");
    expect(new Set(pedidos.map((p) => new URL(p.url).host))).toEqual(new Set(["oauth2.googleapis.com", "www.googleapis.com"]));
  });
  it("não guarda se o Google recusar", async () => {
    resposta = (u) => (u.pathname === "/token" ? new Response("{}", { status: 400 }) : null);
    await expect(conectar()).rejects.toThrow(/recusou a chave/);
    expect(linha.atual).toBeNull();
  });
  it("explica quando a API não está ativa", async () => {
    resposta = (u) => (u.pathname === "/token" ? null : new Response('{"reason": "accessNotConfigured"}', { status: 403 }));
    await expect(conectar()).rejects.toThrow(/Falta ativar a Google Drive API/);
  });
});

describe("limite da pasta ligada", () => {
  beforeEach(conectar);
  it("mostra o caminho de uma subpasta", async () => {
    expect((await drive.caminhoAte(id("raiz"), id("plantas"))).map((p) => p.name)).toEqual(["Projetos", "Casa", "Plantas"]);
  });
  it("recusa pasta de cima, vizinha, inexistente e código inválido", async () => {
    await expect(drive.caminhoAte(id("casa"), id("raiz"))).rejects.toThrow(drive.ErroDrive);
    await expect(drive.caminhoAte(id("raiz"), id("pessoal"))).rejects.toThrow(drive.ErroDrive);
    await expect(drive.caminhoAte(id("raiz"), id("nada"))).rejects.toThrow(/não encontrado/);
    await expect(drive.caminhoAte(id("raiz"), "x' or name contains 'a")).rejects.toThrow(/não encontrado/);
  });
  it("junta as páginas da lista", async () => {
    resposta = (u) => {
      if (u.pathname !== "/drive/v3/files") return null;
      const n = Number(u.searchParams.get("pageToken") ?? 0);
      return Response.json({ files: [{ id: id(`f${n}`), name: `f${n}`, mimeType: PASTA }], ...(n < 2 && { nextPageToken: String(n + 1) }) });
    };
    const r = await drive.listar({ id: id("raiz"), name: "Projetos", mimeType: PASTA });
    expect(r.itens).toHaveLength(3);
    expect(r.cortado).toBe(false);
  });
  it("só aceita link do próprio Google", () => {
    const i = { id: id("a"), name: "a", mimeType: "x" };
    expect(drive.linkDoItem({ ...i, webViewLink: "https://docs.google.com/d/1" })).toBeTruthy();
    expect(drive.linkDoItem({ ...i, webViewLink: "https://docs.google.com.exemplo.test/d/1" })).toBeNull();
  });
});

describe("nomes e links", () => {
  it.each([
    ["2024-015 - Maria Exemplo - Casa de praia", undefined, { codigo: "2024-015", cliente: "Maria Exemplo", nome: "Casa de praia", ano: 2024 }],
    ["015_João Exemplo_Reforma", undefined, { codigo: "015", cliente: "João Exemplo", nome: "Reforma", ano: null }],
    ["Galpão 2019", "Empresa Exemplo", { codigo: "", cliente: "Empresa Exemplo", nome: "Galpão 2019", ano: 2019 }],
    ["Maria Exemplo", undefined, { codigo: "", cliente: "Maria Exemplo", nome: "Maria Exemplo", ano: null }],
    ["EAU-2023-004 Ponte", "Prefeitura Exemplo", { codigo: "EAU-2023-004", cliente: "Prefeitura Exemplo", nome: "Ponte", ano: 2023 }],
  ])("lê %s", (pasta, cliente, esperado) => { expect(lerNomeDaPasta(pasta, cliente)).toEqual(esperado); });
  it("tira o código do link", () => {
    const x = "1AbC_dEf-GhIjKlMn";
    for (const l of [x, `https://drive.google.com/drive/folders/${x}?usp=sharing`, `https://drive.google.com/drive/u/0/folders/${x}`, `https://drive.google.com/open?id=${x}`, `https://docs.google.com/spreadsheets/d/${x}/edit#gid=0`])
      expect(idDoLink(l), l).toBe(x);
    for (const l of ["", "abc", `https://exemplo.test/drive/folders/${x}`, `http://drive.google.com/drive/folders/${x}`]) expect(idDoLink(l), l).toBeNull();
  });
  it("planilha com títulos próprios usa as colunas escolhidas", () => {
    const csv = "Nº;Contratante;Serviço\n12;Maria Exemplo;Arquitetura";
    expect(lerTitulos(csv)).toEqual({ titulos: ["Nº", "Contratante", "Serviço"], palpite: { codigo: -1, cliente: -1, tipo: -1, ano: -1, local_arquivo: -1 } });
    expect(lerAntigos(csv).erros[0]).toMatch(/Faltam as colunas/);
    expect(lerAntigos(csv, { codigo: 0, cliente: 1, tipo: 2, ano: -1, local_arquivo: -1 })).toEqual({ erros: [], linhas: [{ codigo: "12", cliente: "Maria Exemplo", tipo: "Arquitetura", ano: null, local_arquivo: "" }] });
  });
});

describe("regras no banco", () => {
  const u = (n: number) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, "0")}`;
  const ID = { admin: u(1), tecnico: u(2), projetista: u(3), administrativo: u(4), inativo: u(5), cliente: u(6) };
  const [CLI, P1] = [u(20), u(30)];
  let db: PGlite;
  const como = (quem: keyof typeof ID | "visitante" | "servidor", sql: string) => db.transaction(async (tx) => {
    await tx.query("select set_config('teste.uid', $1, true)", [quem in ID ? ID[quem as keyof typeof ID] : ""]);
    await tx.exec(`set local role ${quem === "visitante" ? "anon" : quem === "servidor" ? "service_role" : "authenticated"}`);
    return (await tx.query<Record<string, unknown>>(sql)).rows;
  });
  const importar = (quem: Parameters<typeof como>[0], linhas: object[], situacao = "em_andamento") =>
    como(quem, `select public.importar_pastas_drive('${JSON.stringify(linhas)}'::jsonb, '${situacao}') r`);
  const nova = { pasta: id("nova"), codigo: "77", nome: "Casa", cliente: "Cliente Novo", tipo: "Arquitetura", ano: 2024 };

  beforeAll(async () => { db = await criarBanco(); });
  beforeEach(async () => {
    await db.exec(`truncate auth.users, public.clientes, public.historico, public.drive_conexao cascade;
      insert into auth.users select unnest(array['${Object.values(ID).join("','")}'])::uuid;
      insert into public.perfis (id, nome, email, funcao, ativo) values ('${ID.admin}', 'Ana', 'a@exemplo.test', 'administrador', true),
        ('${ID.tecnico}', 'Tito', 't@exemplo.test', 'responsavel_tecnico', true), ('${ID.projetista}', 'Pia', 'p@exemplo.test', 'projetista', true),
        ('${ID.administrativo}', 'Ada', 'd@exemplo.test', 'administrativo', true), ('${ID.inativo}', 'Ivo', 'i@exemplo.test', 'administrador', false);
      insert into public.clientes (id, nome) values ('${CLI}', 'Cliente Um');
      insert into public.acessos_cliente (id, cliente_id, nome, email) values ('${ID.cliente}', '${CLI}', 'Caio', 'c@exemplo.test');
      insert into public.projetos (id, codigo, nome, cliente_id, tipo_id, responsavel_id)
        values ('${P1}', '10', 'Casa', '${CLI}', (select id from public.tipos_projeto where nome = 'Arquitetura'), '${ID.tecnico}');`);
  });

  it("ninguém lê a conexão pela API, nem o administrador", async () => {
    for (const quem of ["admin", "tecnico", "projetista", "administrativo", "inativo", "cliente", "visitante"] as const)
      await expect(como(quem, "select * from public.drive_conexao"), quem).rejects.toThrow(/permission denied/);
  });
  it("o histórico guarda quem conectou, sem a chave", async () => {
    await como("servidor", `insert into public.drive_conexao (conta_email, chave_cifrada, alterado_por) values ('s@x.gserviceaccount.com', 'CIFRA', '${ID.admin}')`);
    await como("servidor", "delete from public.drive_conexao where id = 1");
    const h = await como("admin", "select acao, autor, antes, depois from public.historico where tabela = 'drive_conexao' order by id");
    expect(h.map((x) => [x.acao, x.autor])).toEqual([["INSERT", ID.admin], ["DELETE", ID.admin]]);
    expect(JSON.stringify(h)).not.toContain("CIFRA");
  });
  it("só o administrador liga pastas", async () => {
    for (const tabela of ["projetos", "clientes"]) {
      const sql = `update public.${tabela} set pasta_drive = '${id("pasta")}' returning id`;
      await expect(como("tecnico", sql), tabela).rejects.toThrow(/Somente o administrador/);
      expect(await como("admin", sql)).toHaveLength(1);
    }
    // O técnico continua editando o resto do projeto.
    expect(await como("tecnico", "update public.projetos set nome = 'Casa nova' returning id")).toHaveLength(1);
  });
  it("importar pastas cria, liga o que já existe e respeita a função", async () => {
    for (const quem of ["tecnico", "projetista", "administrativo", "inativo", "cliente", "visitante"] as const)
      await expect(importar(quem, [nova]), quem).rejects.toThrow(/Somente o administrador|permission denied/);
    expect(await importar("admin", [nova, { ...nova, pasta: id("velha"), codigo: "10", cliente: "cliente um" }, { ...nova, pasta: id("sem"), codigo: "" }])).toEqual([{ r: { criados: 2, ligados: 1 } }]);
    const p = await como("admin", "select codigo, pasta_drive, legado, (select count(*)::int from public.etapas e where e.projeto_id = p.id) etapas from public.projetos p order by codigo");
    expect(p).toHaveLength(3);
    expect(p[0]).toMatchObject({ codigo: "10", pasta_drive: id("velha") });
    expect(p[1]).toMatchObject({ codigo: "77", pasta_drive: id("nova"), legado: false, etapas: 6 });
    expect(p[2].codigo).toMatch(/^EAU-\d{4}-001$/);
  });
  it("tudo ou nada: cliente diferente, tipo inexistente ou pasta repetida cancelam", async () => {
    await expect(importar("admin", [nova, { ...nova, pasta: id("b"), codigo: "10" }])).rejects.toThrow(/é de outro cliente/);
    await expect(importar("admin", [nova, { ...nova, pasta: id("b"), codigo: "78", tipo: "Inexistente" }])).rejects.toThrow(/tipo de projeto/);
    await expect(importar("admin", [nova, { ...nova, codigo: "78" }])).rejects.toThrow(/duplicate key/);
    expect(await como("admin", "select id from public.projetos")).toHaveLength(1);
    expect(await como("admin", "select id from public.clientes")).toHaveLength(1);
  });
});
