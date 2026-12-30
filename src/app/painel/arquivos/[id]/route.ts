import { redirect } from "next/navigation";
import { z } from "zod";
import { assinarDownload } from "@/lib/arquivos";
import { exigirPerfil } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";

export async function GET(_: Request, { params }: RouteContext<"/painel/arquivos/[id]">) {
  await exigirPerfil();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return new Response("Arquivo não encontrado.", { status: 404 });
  const db = await supabaseDaSessao();
  const { data } = await db.from("arquivos").select("nome, caminho, url_externa").eq("id", id).eq("pronto", true).maybeSingle();
  const url = data && (data.url_externa ?? (await assinarDownload(data.caminho!, data.nome)));
  if (!url) return new Response("Arquivo não encontrado.", { status: 404 });
  redirect(url);
}
