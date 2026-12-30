import type { Browser, Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

// Os testes criam contas e registros: só rodam contra um Supabase local (supabase start).
const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
if (!["127.0.0.1", "localhost"].includes(new URL(url).hostname))
  throw new Error("Os testes e2e só rodam com um Supabase local.");

export const admin = createClient(url, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
export const SENHA = "senha-ficticia-123";
export const marca = Date.now().toString(36);
export const emailDe = (quem: string) => `${quem}-${marca}@exemplo.test`;

export async function contaDaEquipe(quem: string, nome: string, funcao: string) {
  const { data, error } = await admin.auth.admin.createUser({ email: emailDe(quem), password: SENHA, email_confirm: true });
  if (error) throw error;
  const r = await admin.from("perfis").insert({ id: data.user.id, nome, email: emailDe(quem), funcao });
  if (r.error) throw new Error(r.error.message);
}

export async function entrar(page: Page, email: string, senha = SENHA) {
  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill(senha);
  await page.getByRole("button", { name: "Entrar" }).click();
}

export async function criarSenha(browser: Browser, link: string, senha = SENHA) {
  const page = await (await browser.newContext()).newPage();
  await page.goto(link);
  await page.getByLabel("Nova senha").fill(senha);
  await page.getByLabel("Repita a senha").fill(senha);
  await page.getByRole("button", { name: "Salvar senha e entrar" }).click();
  return page;
}
