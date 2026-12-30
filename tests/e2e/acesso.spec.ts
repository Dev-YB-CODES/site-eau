import { expect, test } from "@playwright/test";
import { contaDaEquipe, criarSenha, emailDe, entrar } from "./apoio";

// Os testes usam as contas criadas pelos anteriores.
test.describe.configure({ mode: "serial" });

test.beforeAll(() => contaDaEquipe("admin", "Ana Teste", "administrador"));

test("visitante não entra no painel", async ({ page }) => {
  for (const rota of ["/painel", "/painel/equipe", "/painel/minha-conta"]) {
    await page.goto(rota);
    await expect(page).toHaveURL(/\/entrar$/);
  }
  await entrar(page, emailDe("admin"), "senha-errada-123");
  await expect(page.getByText("E-mail ou senha incorretos.")).toBeVisible();
});

const FUNCOES = [
  ["responsavel_tecnico", "Responsável técnico", ["Conteúdo do site"], ["Propostas", "Financeiro", "Configurações"]],
  ["projetista", "Projetista", ["Projetos", "Tarefas"], ["Contatos do site", "Propostas", "Financeiro", "Conteúdo do site"]],
  ["administrativo", "Administrativo", ["Propostas", "Financeiro"], ["Configurações"]],
] as const;

for (const [funcao, nome, tem, naoTem] of FUNCOES) {
  test(`convite de ${nome}: cria a senha, entra e vê somente o que pode`, async ({ page, browser }) => {
    await entrar(page, emailDe("admin"));
    await expect(page.getByRole("heading", { name: "Olá, Ana" })).toBeVisible();
    await page.getByRole("link", { name: "Equipe" }).click();
    await page.getByLabel("Nome completo").fill(`Pessoa ${nome}`);
    await page.getByLabel("E-mail", { exact: true }).fill(emailDe(funcao));
    await page.getByLabel("Telefone com DDD").fill("(77) 90000-0000");
    await page.locator("#nova-funcao").selectOption(funcao);
    await page.getByRole("button", { name: "Criar convite" }).click();
    const link = await page.getByLabel("Link de acesso").inputValue();

    // A prévia do WhatsApp abre o link antes da pessoa: isso não pode gastá-lo.
    await page.request.get(link);
    const dela = await criarSenha(browser, link);
    await expect(dela.getByRole("heading", { name: "Olá, Pessoa" })).toBeVisible();
    const menu = dela.getByRole("navigation", { name: "Painel" });
    for (const item of tem) await expect(menu.getByRole("link", { name: item, exact: true })).toBeVisible();
    for (const item of naoTem) await expect(menu.getByRole("link", { name: item, exact: true })).toHaveCount(0);
    await dela.getByRole("link", { name: "Equipe" }).click();
    await expect(dela.getByText("Ana Teste").first()).toBeVisible();
    await expect(dela.getByText("Convidar pessoa")).toHaveCount(0);
    await expect(dela.getByText("Gerenciar")).toHaveCount(0);

    const outraVez = await criarSenha(browser, link);
    await expect(outraVez.getByText("Este link já foi usado ou venceu.")).toBeVisible();
  });
}

test("desativar derruba a sessão aberta; reativar e novo link devolvem o acesso", async ({ page, browser }) => {
  const email = emailDe("projetista");
  const dela = await (await browser.newContext()).newPage();
  await entrar(dela, email);
  await expect(dela.getByRole("heading", { name: "Olá, Pessoa" })).toBeVisible();

  await entrar(page, emailDe("admin"));
  await page.getByRole("link", { name: "Equipe" }).click();
  const linha = page.getByRole("listitem").filter({ hasText: email });
  await linha.getByText("Gerenciar").click();
  await linha.getByRole("button", { name: "Desativar acesso" }).click();
  await expect(linha.getByText("Sem acesso")).toBeVisible();

  await dela.goto("/painel/equipe");
  await expect(dela).toHaveURL(/\/entrar/);
  await entrar(dela, email);
  await expect(dela.getByText("Sua conta está sem acesso ao painel.")).toBeVisible();

  await linha.getByRole("button", { name: "Reativar acesso" }).click();
  await linha.getByRole("button", { name: "Gerar link de senha" }).click();
  const link = await linha.getByLabel("Link de acesso").inputValue();
  const nova = await criarSenha(browser, link, "outra-senha-456");
  await expect(nova.getByRole("heading", { name: "Olá, Pessoa" })).toBeVisible();
  await entrar(dela, email, "outra-senha-456");
  await expect(dela.getByRole("heading", { name: "Olá, Pessoa" })).toBeVisible();
});

test("minha conta: salva o contato, troca a senha e sai", async ({ page }) => {
  await entrar(page, emailDe("administrativo"));
  await page.getByRole("link", { name: "Minha conta" }).click();
  await page.getByLabel("Nome completo").fill("Ada Renomeada");
  await page.getByRole("button", { name: "Salvar contato" }).click();
  await expect(page.getByText("Contato salvo.")).toBeVisible();
  await expect(page.getByRole("banner").getByText("Ada Renomeada")).toBeVisible();
  await page.getByLabel("Nova senha").fill("terceira-senha-789");
  await page.getByLabel("Repita a senha").fill("terceira-senha-789");
  await page.getByRole("button", { name: "Trocar senha" }).click();
  await expect(page.getByText("Senha trocada.")).toBeVisible();
  await page.getByRole("button", { name: "Sair" }).click();
  await expect(page).toHaveURL(/\/entrar$/);
  await page.goto("/painel");
  await expect(page).toHaveURL(/\/entrar$/);
});
