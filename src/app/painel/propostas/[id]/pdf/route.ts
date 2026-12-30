import { ler } from "@/lib/banco";
import { pdfProposta, respostaPdf } from "@/lib/pdf";
import { ehEscritorio } from "@/lib/permissoes";
import { idDaRota } from "@/lib/rota";
import { exigirFuncao } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";

export async function GET(_: Request, { params }: RouteContext<"/painel/propostas/[id]/pdf">) {
  await exigirFuncao(ehEscritorio);
  const id = await idDaRota(params);
  const p = ler(
    await (await supabaseDaSessao())
      .from("propostas")
      .select("*, clientes(nome, documento, endereco), proposta_itens(descricao, valor_centavos, criado_em)")
      .eq("id", id)
      .order("criado_em", { referencedTable: "proposta_itens" })
      .maybeSingle(),
  );
  if (!p?.clientes) return new Response("Proposta não encontrada.", { status: 404 });
  return respostaPdf(await pdfProposta({ ...p, cliente: p.clientes, itens: p.proposta_itens }), `proposta-${p.numero}`);
}
