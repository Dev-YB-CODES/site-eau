import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "./tipos";
import { chavePublica, urlSupabase } from "./config";

/** Cliente com a sessão de quem está logado: obedece às regras do banco. */
export async function supabaseDaSessao() {
  const loja = await cookies();
  return createServerClient<Database>(urlSupabase(), chavePublica(), {
    cookies: {
      getAll: () => loja.getAll(),
      setAll: (novos) => {
        try {
          for (const { name, value, options } of novos) loja.set(name, value, options);
        } catch {
          // Componentes de servidor não gravam cookies; o proxy.ts renova a sessão.
        }
      },
    },
  });
}

/**
 * Cliente com a chave secreta: IGNORA as regras do banco.
 * Só para: contas (depois de exigirAdministrador), assinar envio e download de arquivos
 * (depois de ler a linha do arquivo pela sessão), gravar o formulário de contato do site
 * e a conexão com o Google Drive (src/lib/drive.ts).
 */
export function supabaseAdmin() {
  const chave = process.env.SUPABASE_SECRET_KEY;
  if (!chave) throw new Error("Falta SUPABASE_SECRET_KEY no .env.local");
  return createClient<Database>(urlSupabase(), chave, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Cliente do visitante, sem sessão: lê só o que está publicado. Serve para páginas guardadas em cache. */
export function supabasePublico() {
  return createClient<Database>(urlSupabase(), chavePublica(), { auth: { persistSession: false, autoRefreshToken: false } });
}
