import { redirect } from "next/navigation";
import { z } from "zod";
import { assinarDownload } from "@/lib/arquivos";
import { exigirCliente } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";

export async function GET(_: Request, { params }: RouteContext<"/cliente/arquivos/[id]">) {
  await exigirCliente();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return new Response("Arquivo não encontrado.", { status: 404 });
  // O banco só devolve arquivo liberado de um projeto deste cliente.
  const { data } = await (await supabaseDaSessao()).rpc("arquivo_do_cliente", { p_id: id });
  const a = data?.[0];
  const url = a && (a.url_externa ?? (await assinarDownload(a.caminho!, a.nome)));
  if (!url) return new Response("Arquivo não encontrado.", { status: 404 });
  redirect(url);
}
