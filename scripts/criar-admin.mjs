// Cria o primeiro administrador e mostra o link para ele definir a senha.
// Uso: npm run criar-admin -- "Nome Completo" email@exemplo.com
import { createClient } from "@supabase/supabase-js";

const [nome, email] = process.argv.slice(2).map((v) => v.trim());
const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SECRET_KEY: chave, SITE_URL: site } = process.env;
if (!nome || !email?.includes("@")) sair('Uso: npm run criar-admin -- "Nome Completo" email@exemplo.com');
if (!url || !chave || !site) sair("Preencha o arquivo .env.local antes (veja o README).");

const supabase = createClient(url, chave, { auth: { persistSession: false } });

const { count, error: erroLeitura } = await supabase
  .from("perfis")
  .select("id", { count: "exact", head: true })
  .eq("funcao", "administrador")
  .eq("ativo", true);
if (erroLeitura) sair(`Não consegui ler a tabela perfis. A migração já foi aplicada? ${erroLeitura.message}`);
if (count) sair("Já existe um administrador ativo. Use a tela Equipe para convidar outras pessoas.");

const { data, error } = await supabase.auth.admin.generateLink({ type: "invite", email: email.toLowerCase() });
if (error) sair(`Não foi possível criar a conta: ${error.message}`);
const { error: erroPerfil } = await supabase
  .from("perfis")
  .insert({ id: data.user.id, nome, email: email.toLowerCase(), funcao: "administrador" });
if (erroPerfil) sair(`Conta criada, mas o perfil falhou: ${erroPerfil.message}`);

const link = new URL("/convite", site);
link.search = new URLSearchParams({ codigo: data.properties.hashed_token, tipo: "invite" }).toString();
console.log(`Administrador criado. Abra este link para definir a senha:\n\n${link}\n`);

function sair(mensagem) {
  console.error(mensagem);
  process.exit(1);
}
