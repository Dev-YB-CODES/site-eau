import { generateKeyPairSync } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { admin, contaDaEquipe, emailDe, entrar } from "./apoio";

test.describe.configure({ mode: "serial" });

const pasta = (n: string) => `https://drive.google.com/drive/folders/${`teste-${n}`.padEnd(16, "0")}`;
const abrir = (page: Page, texto: string) => page.locator("summary", { hasText: texto }).first().click();
const logar = async (page: Page, quem: string) => {
  await entrar(page, emailDe(`d-${quem}`));
  await expect(page.getByRole("heading", { name: /^Olá/ })).toBeVisible();
};
let projeto = "";

test.beforeAll(async () => {
  await contaDaEquipe("d-admin", "Dora Gestora", "administrador");
  await contaDaEquipe("d-projetista", "Davi Projetista", "projetista");
  await admin.from("drive_conexao").delete().eq("id", 1);
  await admin.from("projetos").update({ pasta_drive: null }).not("pasta_drive", "is", null);
});

test("o administrador conecta o Drive sozinho", async ({ page }) => {
  await logar(page, "admin");
  await page.goto("/painel/configuracoes");
  await page.getByRole("link", { name: "Google Drive" }).click();
  await expect(page.getByText("Não conectado")).toBeVisible();
  await abrir(page, "Como criar a conta");
  const enviar = async (texto: string) => {
    await page.getByLabel("Arquivo da chave").setInputFiles({ name: "chave.json", mimeType: "application/json", buffer: Buffer.from(texto) });
    await page.getByRole("button", { name: "Conectar conta" }).click();
  };
  await enviar("{}");
  await expect(page.getByText("Este não é o arquivo de chave")).toBeVisible();
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048, privateKeyEncoding: { type: "pkcs8", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" } });
  await enviar(JSON.stringify({ type: "service_account", client_email: "sistema@teste.iam.gserviceaccount.com", private_key: privateKey, private_key_id: "k" }));
  await expect(page.getByText("Falta escolher a pasta")).toBeVisible();

  await page.getByLabel("Link da pasta").fill("https://exemplo.test/pasta");
  await page.getByRole("button", { name: "Salvar pasta" }).click();
  await expect(page.getByText("Cole o link da pasta, copiado do Google Drive.")).toBeVisible();
  await page.getByLabel("Link da pasta").fill(pasta("raiz"));
  await page.getByRole("button", { name: "Salvar pasta" }).click();
  await expect(page.getByText("Conectado", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Testar conexão" }).click();
  await expect(page.getByText('Funcionando. A pasta "Projetos EAU" tem 3 itens.')).toBeVisible();

  const { data } = await admin.from("drive_conexao").select("chave_cifrada").single();
  expect(data!.chave_cifrada).not.toContain("PRIVATE KEY");
  expect(await page.content()).not.toContain("PRIVATE KEY");
});

test("pastas viram projetos e a pasta aparece no projeto", async ({ page }) => {
  await admin.from("projetos").update({ codigo: `antigo-${Date.now()}` }).eq("codigo", "2024-015");
  await logar(page, "admin");
  await page.goto("/painel/projetos/drive");
  await expect(page.getByText("2 pastas aqui, 0 já ligadas a projetos.")).toBeVisible();
  const linha = page.getByRole("listitem").filter({ has: page.getByRole("checkbox", { name: /Maria Exemplo/ }) });
  await expect(linha.getByLabel("Código")).toHaveValue("2024-015");
  await expect(linha.getByLabel("Cliente")).toHaveValue("Maria Exemplo");
  await linha.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Importar marcadas" }).click();
  await expect(page.getByText("Nada foi importado. Preencha: Tipo.")).toBeVisible();
  await expect(linha.getByRole("checkbox")).toBeChecked();
  await linha.getByLabel("Tipo").selectOption("Arquitetura");
  await page.getByRole("button", { name: "Importar marcadas" }).click();
  await expect(page.getByText("2 pastas aqui, 1 já ligadas a projetos.")).toBeVisible();

  await page.goto("/painel/projetos?q=2024-015");
  await page.getByRole("link", { name: /Casa de praia/ }).first().click();
  await expect(page.getByRole("heading", { name: "Pasta no Google Drive" })).toBeVisible();
  projeto = new URL(page.url()).pathname;
  await page.getByRole("link", { name: "Plantas" }).click();
  await expect(page.getByText("planta-baixa.pdf").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Abrir no Drive planta-baixa.pdf" })).toHaveAttribute("href", /^https:\/\/drive\.google\.com\//);
});

test("trocar o endereço não abre outra pasta", async ({ page }) => {
  await logar(page, "admin");
  for (const n of ["raiz", "galpao", "pessoal"]) {
    await page.goto(`${projeto}?pasta=${pasta(n).split("/").at(-1)}`);
    await expect(page.getByText("Esta pasta fica fora da pasta ligada ao sistema.")).toBeVisible();
  }
});

test("planilha do Drive usa as colunas escolhidas", async ({ page }) => {
  await logar(page, "admin");
  await page.goto("/painel/projetos/importar");
  await page.getByRole("link", { name: "Planilha do Drive" }).click();
  await page.getByRole("link", { name: "Lista de projetos" }).click();
  await page.getByLabel("Código do projeto").selectOption({ label: "Nº" });
  await page.getByLabel("Cliente").selectOption({ label: "Contratante" });
  await page.getByLabel("Tipo de projeto").selectOption({ label: "Serviço" });
  await page.getByRole("button", { name: "Conferir planilha" }).click();
  await expect(page.getByText("1 projetos conferidos, sem erros.")).toBeVisible();
});

test("projetista não chega às telas do Drive nem ao projeto de outros", async ({ page }) => {
  await logar(page, "projetista");
  for (const rota of ["configuracoes/drive", "projetos/drive", "projetos/importar/drive"]) {
    await page.goto(`/painel/${rota}`);
    await expect(page, rota).toHaveURL(/\/painel$/);
  }
  await page.goto(projeto);
  await expect(page.getByRole("heading", { name: /não encontrada/i })).toBeVisible();
  await expect(page.getByText("Casa de praia")).toHaveCount(0);
});

test("desconectar apaga a chave e o projeto continua abrindo", async ({ page }) => {
  await logar(page, "admin");
  await page.goto("/painel/configuracoes/drive");
  await page.getByRole("button", { name: "Desconectar o Google Drive" }).click();
  await expect(page.getByText("Não conectado")).toBeVisible();
  expect((await admin.from("drive_conexao").select("id")).data).toEqual([]);
  await page.goto(projeto);
  await expect(page.getByText("O Google Drive ainda não foi conectado.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Tarefas" })).toBeVisible();
});
