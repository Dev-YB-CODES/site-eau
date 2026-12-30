import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { admin, contaDaEquipe, criarSenha, emailDe, entrar, marca } from "./apoio";

test.describe.configure({ mode: "serial" });

const CLIENTE = `Vera ${marca}`;
const PROJETO = `Casa ${marca}`;
let urlCliente = "";
let urlProjeto = "";

const logar = async (page: Page, quem: string) => {
  await entrar(page, emailDe(`g-${quem}`));
  await expect(page.getByRole("heading", { name: /^Olá/ })).toBeVisible();
};
const abrir = (page: Page, texto: string) => page.locator("summary", { hasText: texto }).first().click();
const item = (page: Page, texto: string) => page.getByRole("listitem").filter({ hasText: texto }).last();
async function baixar(page: Page, clicar: () => Promise<void>) {
  const [d] = await Promise.all([page.waitForEvent("download"), clicar()]);
  return readFileSync(await d.path());
}

test.beforeAll(async () => {
  await contaDaEquipe("g-admin", "Ana Gestora", "administrador");
  await contaDaEquipe("g-tecnico", `Tito ${marca}`, "responsavel_tecnico");
  await contaDaEquipe("g-projetista", `Pia ${marca}`, "projetista");
  await contaDaEquipe("g-administrativo", `Ada ${marca}`, "administrativo");
  // Zera o limite de mensagens por hora de execuções anteriores.
  await admin.from("contatos_site").update({ origem_hash: null, criado_em: "2020-01-01" }).neq("nome", "");
});

test("site: páginas abrem, portfólio vazio explica e contato chega ao painel", async ({ page }) => {
  for (const [rota, titulo] of [["/", "Arquitetura e engenharia"], ["/servicos", "Serviços"], ["/servicos/engenharia", "Engenharia"], ["/projetos", "Projetos"], ["/treinamentos", "Treinamentos"], ["/sobre", "Um escritório"], ["/privacidade", "Política"]]) {
    expect((await page.goto(rota))?.status(), rota).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(titulo);
  }
  await page.goto("/projetos");
  await expect(page.getByText("Estamos preparando esta página")).toBeVisible();
  expect((await page.goto("/projetos/nao-existe"))?.status()).toBe(404);

  await page.goto("/contato?assunto=treinamento");
  await expect(page.getByLabel("Assunto")).toHaveValue("treinamento");
  await page.getByLabel("Nome").fill(CLIENTE);
  await page.getByLabel("Telefone com DDD").fill("123");
  await page.getByLabel("Mensagem").fill("Quero construir uma casa.");
  await page.getByRole("button", { name: "Enviar mensagem" }).click();
  await expect(page.getByText("Informe o telefone com DDD.")).toBeVisible();
  await expect(page.getByLabel("Nome")).toHaveValue(CLIENTE);
  await page.getByLabel("Telefone com DDD").fill("(77) 90000-1111");
  await page.getByRole("button", { name: "Enviar mensagem" }).click();
  await expect(page.getByText("Mensagem enviada.")).toBeVisible();

  // Passando de 5 mensagens na hora, a mesma origem é barrada.
  const { data } = await admin.from("contatos_site").select("origem_hash").eq("nome", CLIENTE).single();
  const copia = { nome: "Repetida", telefone: "77900000000", mensagem: "Mensagem repetida", ...data };
  await admin.from("contatos_site").insert([copia, copia, copia, copia]);
  await page.getByLabel("Nome").fill("Sexta");
  await page.getByLabel("Telefone com DDD").fill("(77) 90000-1111");
  await page.getByLabel("Mensagem").fill("Mais uma mensagem.");
  await page.getByRole("button", { name: "Enviar mensagem" }).click();
  await expect(page.getByText("Recebemos muitas mensagens em pouco tempo.")).toBeVisible();
  await admin.from("contatos_site").delete().eq("nome", "Repetida");
});

test("contato vira cliente", async ({ page }) => {
  await logar(page, "administrativo");
  await page.getByRole("link", { name: "Contatos do site" }).click();
  const c = item(page, CLIENTE);
  await expect(c.getByText("Quero construir uma casa.")).toBeVisible();
  await c.locator("summary").click();
  await c.getByRole("button", { name: "Transformar em cliente" }).click();
  await expect(page).toHaveURL(/\/clientes\/[0-9a-f-]{36}/);
  urlCliente = page.url();
  await abrir(page, "Editar cadastro");
  await page.getByLabel("CPF ou CNPJ").fill("111.111.111-11");
  await page.getByRole("button", { name: "Salvar cliente" }).click();
  await expect(page.getByText("CPF ou CNPJ inválido.")).toBeVisible();
  await page.getByLabel("CPF ou CNPJ").fill("");
  await page.getByRole("button", { name: "Salvar cliente" }).click();
  await expect(page.getByText("Cliente salvo.")).toBeVisible();
});

test("técnico cria projeto com etapas, equipe, tarefa e arquivo, e libera ao cliente", async ({ page }) => {
  await logar(page, "tecnico");
  await page.goto(urlCliente);
  await page.getByRole("link", { name: "Novo projeto" }).click();
  await page.getByLabel("Nome do projeto").fill(PROJETO);
  await expect(page.getByLabel("Responsável técnico")).toHaveCount(0);
  await page.getByLabel("Tipo").selectOption({ label: "Arquitetura" });
  await page.getByRole("button", { name: "Criar projeto" }).click();
  await expect(page.getByRole("heading", { name: PROJETO })).toBeVisible();
  urlProjeto = page.url();
  await expect(page.getByText("Projeto executivo", { exact: true }).first()).toBeVisible();

  const levantamento = item(page, "Levantamento");
  await levantamento.locator("summary").click();
  await levantamento.getByLabel("Situação").selectOption("concluida");
  await levantamento.getByRole("button", { name: "Salvar etapa" }).click();
  await expect(levantamento.getByText("Etapa salva.")).toBeVisible();

  await abrir(page, "Incluir pessoa");
  await page.getByLabel("Pessoa").selectOption({ label: `Pia ${marca}` });
  await page.getByRole("button", { name: "Incluir", exact: true }).click();
  await expect(item(page, `Pia ${marca}`).getByRole("button", { name: "Retirar" })).toBeVisible();

  await abrir(page, "Nova tarefa");
  await page.getByLabel("Tarefa").fill("Desenhar a planta baixa");
  await page.getByLabel("Quem faz").selectOption({ label: `Pia ${marca}` });
  await page.getByRole("button", { name: "Criar tarefa" }).click();
  await expect(page.getByText("Tarefa criada.")).toBeVisible();

  await abrir(page, "Enviar arquivo");
  const enviar = async (texto: string) => {
    await page.getByLabel("Arquivos").setInputFiles({ name: "planta térreo.pdf", mimeType: "application/pdf", buffer: Buffer.from(texto) });
    await page.getByRole("button", { name: "Enviar", exact: true }).click();
    await expect(page.getByText("Arquivo enviado.", { exact: true })).toBeVisible();
  };
  await enviar("primeira");
  await enviar("segunda");
  const nova = item(page, "revisão 1");
  expect((await baixar(page, () => nova.getByRole("link").click())).toString()).toBe("segunda");
  await nova.locator("summary").click();
  await nova.getByRole("button", { name: "Liberar para o cliente" }).click();
  await expect(nova.getByText("O cliente pode baixar.")).toBeVisible();
});

test("projetista só vê o próprio projeto e registra visita com foto", async ({ page }) => {
  await logar(page, "projetista");
  await expect(page.getByText("Desenhar a planta baixa")).toBeVisible();
  for (const rota of ["contatos", "propostas", "financeiro", "treinamentos", "site", "configuracoes", "projetos/importar", "projetos/novo"]) {
    await page.goto(`/painel/${rota}`);
    await expect(page, rota).toHaveURL(/\/painel$/);
  }
  await page.goto("/painel/projetos");
  await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(1);
  await page.goto(urlProjeto);
  await expect(page.getByText("Editar projeto")).toHaveCount(0);
  await expect(page.getByText("Liberar para o cliente")).toHaveCount(0);

  await abrir(page, "Mudar situação");
  await page.getByLabel("Situação").first().selectOption("feita");
  await page.getByRole("button", { name: "Salvar", exact: true }).click();
  await expect(page.getByText("Tarefa salva.")).toBeVisible();

  await abrir(page, "Registrar visita");
  await page.getByLabel("O que foi visto").fill("Fundação concluída.");
  await page.getByRole("button", { name: "Registrar visita" }).click();
  await expect(page.getByText("Fundação concluída.").first()).toBeVisible();
  await abrir(page, "Incluir fotos");
  await page.getByLabel("Fotos da visita").setInputFiles("public/logo-eau.png");
  await page.getByRole("button", { name: "Enviar fotos" }).click();
  const foto = await baixar(page, () => page.getByRole("link", { name: "Foto logo-eau.jpg" }).click());
  expect(foto.subarray(0, 2).toString("hex")).toBe("ffd8");
  await abrir(page, "Nova pendência");
  await page.getByLabel("O que falta resolver").fill("Corrigir prumo");
  await page.getByRole("button", { name: "Incluir pendência" }).click();
  await page.getByRole("button", { name: "Marcar como resolvida" }).click();
  await expect(page.getByRole("button", { name: "Reabrir" })).toBeVisible();
});

test("cliente vê o andamento e baixa só o arquivo liberado", async ({ page, browser }) => {
  await logar(page, "admin");
  await page.goto(urlCliente);
  await abrir(page, "Dar acesso a uma pessoa");
  await page.locator("#acesso-nome").fill("Vera Cliente");
  await page.locator("#acesso-email").fill(emailDe("cliente"));
  await page.getByRole("button", { name: "Criar acesso" }).click();
  const dela = await criarSenha(browser, await page.getByLabel("Link de acesso").inputValue());
  await expect(dela).toHaveURL(/\/cliente$/);
  await expect(dela.getByRole("heading", { name: PROJETO })).toBeVisible();
  await expect(dela.getByRole("link", { name: /^Baixar/ })).toHaveCount(1);
  expect((await baixar(dela, () => dela.getByRole("link", { name: /^Baixar/ }).click())).toString()).toBe("segunda");
  for (const rota of ["/painel", urlProjeto, "/painel/financeiro"]) {
    await dela.goto(rota);
    await expect(dela).toHaveURL(/\/cliente$/);
  }
  const { data } = await admin.from("arquivos").select("id").eq("revisao", 0).eq("nome", "planta térreo.pdf").order("criado_em", { ascending: false }).limit(1);
  expect((await dela.request.get(`/cliente/arquivos/${data![0].id}`)).status()).toBe(404);
});

test("proposta: itens, PDF, aceite, projeto e recebimento", async ({ page }) => {
  await logar(page, "administrativo");
  await page.goto(urlCliente);
  await page.getByRole("link", { name: "Nova proposta" }).click();
  await page.getByLabel("Título").fill(`Loja ${marca}`);
  await page.getByRole("button", { name: "Criar proposta" }).click();
  await expect(page.getByRole("heading", { name: `Loja ${marca}` })).toBeVisible();
  for (const [d, v] of [["Projeto arquitetônico", "3.000,10"], ["Projeto elétrico", "1000"]]) {
    await page.getByLabel("Descrição").fill(d);
    await page.getByLabel("Valor em reais").fill(v);
    await page.getByRole("button", { name: "Incluir item" }).click();
    await expect(item(page, d)).toBeVisible();
  }
  await expect(page.getByText(/Total R\$\s4\.000,10/)).toBeVisible();
  const pdf = await baixar(page, () => page.getByRole("link", { name: "Baixar PDF" }).click());
  expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
  await page.getByRole("button", { name: "Marcar como enviada" }).click();
  await page.getByLabel("Número de parcelas").fill("2");
  await page.getByLabel("Primeiro vencimento").fill("2020-01-31");
  await page.getByRole("button", { name: "Registrar aceite" }).click();
  await expect(page.getByRole("link", { name: "Abrir projeto" })).toBeVisible();

  await page.goto("/painel/financeiro?mes=2020-02");
  const parcela = page.getByRole("listitem").filter({ hasText: "parcela 2 de 2" }).filter({ hasText: CLIENTE }).first();
  await expect(parcela).toContainText("29/02/2020");
  await parcela.locator("summary").click();
  await parcela.getByLabel("Paga em").fill("2020-02-28");
  await parcela.getByRole("button", { name: "Salvar parcela" }).click();
  await expect(page.locator("dl")).toContainText(/Recebido no mêsR\$\s2\.000,05/);
  await abrir(page, "Nova despesa");
  await page.locator("#nd-desc").fill("Taxa");
  await page.locator("#nd-valor").fill("abc");
  await page.locator("#nd-data").fill("2020-02-10");
  await page.getByRole("button", { name: "Lançar despesa" }).click();
  await expect(page.getByText("Valor inválido.")).toBeVisible();
  await page.locator("#nd-valor").fill("100,05");
  await page.getByRole("button", { name: "Lançar despesa" }).click();
  await expect(page.getByText("Despesa lançada.")).toBeVisible();
});

test("treinamento: curso no site, turma, presença e certificado", async ({ page }) => {
  await logar(page, "administrativo");
  await page.goto("/painel/treinamentos");
  const curso = `Curso ${marca}`;
  await page.locator("#ct-novo").fill(curso);
  await page.locator("#cr-novo").fill("Aprenda na prática.");
  await page.locator("#cc-novo").fill("16");
  await page.locator("#cs-novo").selectOption("publicado");
  await page.getByRole("button", { name: "Criar curso" }).click();
  const c = page.getByRole("listitem").filter({ hasText: curso });
  await c.getByText("Nova turma").click();
  await c.getByLabel("Início").fill("2099-03-01");
  await c.getByLabel("Fim").fill("2099-03-02");
  await c.getByRole("button", { name: "Criar turma" }).click();
  await expect(c.getByRole("link", { name: "Turma de 01/03/2099" })).toBeVisible();
  await page.goto("/treinamentos");
  await expect(page.getByText("01/03/2099 a 02/03/2099").first()).toBeVisible();

  await page.goto("/painel/treinamentos");
  await c.getByRole("link", { name: "Turma de 01/03/2099" }).click();
  await page.getByLabel("Nome completo").fill("João Aluno");
  await page.getByRole("button", { name: "Inscrever" }).click();
  const aluno = item(page, "João Aluno");
  await aluno.locator("summary").click();
  await aluno.getByLabel("Presença, em %").fill("80");
  await aluno.getByRole("button", { name: "Salvar" }).click();
  await expect(aluno.getByText("Inscrição salva.")).toBeVisible();
  await expect(aluno.getByRole("link", { name: /Certificado/ })).toHaveCount(0);
  await abrir(page, "Editar turma");
  await page.getByLabel("Situação").first().selectOption("concluida");
  await page.getByRole("button", { name: "Salvar turma" }).click();
  const pdf = await baixar(page, () => aluno.getByRole("link", { name: /Certificado/ }).click());
  expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
});

test("portfólio: técnico monta o rascunho, administrativo publica e o site mostra", async ({ page, browser }) => {
  const titulo = `Obra ${marca}`;
  await logar(page, "tecnico");
  await page.goto("/painel/site");
  await abrir(page, "Novo projeto do portfólio");
  await page.locator("#p-titulo").fill(titulo);
  await page.locator("#p-tipo").fill("Residência");
  await page.getByRole("button", { name: "Criar rascunho" }).click();
  await expect(page.getByRole("heading", { name: titulo })).toBeVisible();
  await page.getByLabel("Imagem", { exact: true }).setInputFiles("public/logo-eau.png");
  await page.locator("#imagem-descricao").fill("Fachada de teste");
  await page.getByText("É uma imagem em 3D, não uma foto").click();
  await page.getByRole("button", { name: "Enviar imagem" }).click();
  await expect(page.getByAltText("Fachada de teste")).toBeVisible();
  await expect(page.getByLabel("Situação")).toHaveCount(0);
  const url = page.url();
  expect((await page.goto(`/projetos/obra-${marca}`))?.status()).toBe(404);

  const ela = await (await browser.newContext()).newPage();
  await logar(ela, "administrativo");
  await ela.goto(url);
  await ela.getByLabel("Situação").selectOption("publicado");
  await ela.getByRole("button", { name: "Salvar projeto" }).click();
  await expect(ela.getByText("Projeto salvo.")).toBeVisible();
  await page.goto("/projetos");
  await page.getByRole("link", { name: titulo }).click();
  await expect(page.getByText("Fachada de teste (imagem em 3D)")).toBeVisible();
  await page.goto(url);
  await expect(page.getByText("Este projeto já foi publicado.")).toBeVisible();

  // Devolve o portfólio vazio, como o teste do site espera.
  await ela.getByRole("button", { name: "Apagar imagem" }).click();
  await expect(ela.getByAltText("Fachada de teste")).toHaveCount(0);
  await ela.getByLabel("Situação").selectOption("rascunho");
  await ela.getByRole("button", { name: "Salvar projeto" }).click();
  await expect(ela.getByText("Projeto salvo.")).toBeVisible();
  await page.goto("/projetos");
  await expect(page.getByText("Estamos preparando esta página")).toBeVisible();
});

test("importação confere antes e rejeita código repetido", async ({ page }) => {
  await logar(page, "admin");
  await page.goto("/painel/projetos/importar");
  const mandar = async (csv: string, valer: boolean) => {
    await page.getByLabel("Planilha CSV").setInputFiles({ name: "a.csv", mimeType: "text/csv", buffer: Buffer.from(csv, "latin1") });
    await page.getByLabel(/Importar de verdade/).setChecked(valer);
    await page.getByRole("button", { name: "Enviar planilha" }).click();
  };
  const csv = `código;cliente;tipo;ano;local\nA-${marca};José Antigo;Topografia;1995;Caixa 3`;
  await mandar(csv.replace("1995", "95"), true);
  await expect(page.getByText('Linha 2: ano "95" inválido.')).toBeVisible();
  await mandar(csv, false);
  await expect(page.getByText("1 projetos conferidos, sem erros.")).toBeVisible();
  await mandar(csv, true);
  await expect(page.getByText("1 projetos importados.")).toBeVisible();
  await mandar(csv, true);
  await expect(page.getByText("algum código da planilha já existe")).toBeVisible();
  await page.goto(`/painel/projetos?q=A-${marca}`);
  await expect(page.getByText("José Antigo")).toBeVisible();
});

function totp(chave: string) {
  const bits = [...chave].map((c) => "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c).toString(2).padStart(5, "0")).join("");
  const segredo = Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)));
  const passo = Buffer.alloc(8);
  passo.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000)));
  const h = createHmac("sha1", segredo).update(passo).digest();
  return String((h.readUInt32BE(h[19] & 15) & 0x7fffffff) % 1e6).padStart(6, "0");
}

test("duas etapas: depois de ativar, a senha sozinha não abre o painel", async ({ page, browser }) => {
  await logar(page, "admin");
  await page.goto("/painel/minha-conta");
  await page.getByRole("button", { name: "Ativar" }).click();
  const chave = await page.locator("strong", { hasText: /^[A-Z2-7]{16,}$/ }).innerText();
  await page.getByLabel("Código", { exact: true }).fill(totp(chave));
  await page.getByRole("button", { name: "Confirmar código" }).click();
  await expect(page.getByText("Ativa. O painel pede o código")).toBeVisible();

  const outro = await (await browser.newContext()).newPage();
  await entrar(outro, emailDe("g-admin"));
  await expect(outro).toHaveURL(/\/entrar\/codigo$/);
  await outro.goto("/painel/clientes");
  await expect(outro).toHaveURL(/\/entrar\/codigo$/);
  await outro.getByLabel("Código").fill("000000");
  await outro.getByRole("button", { name: "Entrar" }).click();
  await expect(outro.getByText("Código incorreto")).toBeVisible();
  await outro.getByLabel("Código").fill(totp(chave));
  await outro.getByRole("button", { name: "Entrar" }).click();
  await expect(outro.getByRole("heading", { name: /^Olá/ })).toBeVisible();
});
