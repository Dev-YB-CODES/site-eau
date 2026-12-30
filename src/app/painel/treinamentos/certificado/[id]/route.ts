import { ler } from "@/lib/banco";
import { pdfCertificado, respostaPdf } from "@/lib/pdf";
import { atendeClientes } from "@/lib/permissoes";
import { idDaRota } from "@/lib/rota";
import { exigirFuncao } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import { slug } from "@/lib/textos";

export async function GET(_: Request, { params }: RouteContext<"/painel/treinamentos/certificado/[id]">) {
  await exigirFuncao(atendeClientes);
  const id = await idDaRota(params);
  const i = ler(await (await supabaseDaSessao()).from("inscricoes").select("nome, presenca, cancelada, turmas(inicio, fim, local, instrutor, situacao, cursos(titulo, carga_horaria))").eq("id", id).maybeSingle());
  const t = i?.turmas;
  if (!i || !t?.cursos || i.cancelada || t.situacao !== "concluida" || (i.presenca ?? 0) < 75) return new Response("Certificado não disponível.", { status: 404 });
  return respostaPdf(await pdfCertificado({ nome: i.nome, curso: t.cursos.titulo, horas: t.cursos.carga_horaria, ...t }), `certificado-${slug(i.nome)}`);
}
