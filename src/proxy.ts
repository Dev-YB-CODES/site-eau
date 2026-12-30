import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { chavePublica, urlSupabase } from "./lib/supabase/config";

/** Renova a sessão e barra visitantes. A checagem que vale é a de exigirPerfil() e exigirCliente(). */
export async function proxy(request: NextRequest) {
  let resposta = NextResponse.next({ request });
  const supabase = createServerClient(urlSupabase(), chavePublica(), {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (novos, cabecalhos) => {
        for (const { name, value } of novos) request.cookies.set(name, value);
        resposta = NextResponse.next({ request });
        for (const { name, value, options } of novos) resposta.cookies.set(name, value, options);
        for (const [nome, valor] of Object.entries(cabecalhos)) resposta.headers.set(nome, valor);
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  if (!data) return NextResponse.redirect(new URL("/entrar", request.url));
  return resposta;
}

export const config = { matcher: ["/painel", "/painel/:path*", "/cliente", "/cliente/:path*"] };
