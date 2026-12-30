import type { Metadata } from "next";
import { Busca } from "@/components/busca";
import { Cabecalho, Item, Lista, Paginas, paginar, parametro, Selo } from "@/components/tela";
import { ler } from "@/lib/banco";
import { exigirPerfil } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import { chaves, data, hoje, SITUACAO_TAREFA } from "@/lib/textos";

export const metadata: Metadata = { title: "Tarefas" };

export default async function Tarefas({ searchParams }: PageProps<"/painel/tarefas">) {
  const eu = await exigirPerfil();
  const p = await searchParams;
  const { pagina, de, ate } = paginar(p.pagina);
  const quem = parametro(p.quem) === "todas" ? "todas" : "";
  const situacao = chaves(SITUACAO_TAREFA).find((s) => s === parametro(p.situacao));
  let busca = (await supabaseDaSessao()).from("tarefas").select("*, perfis(nome), projetos(codigo, nome)", { count: "exact" });
  if (!quem) busca = busca.eq("responsavel_id", eu.id);
  busca = situacao ? busca.eq("situacao", situacao) : busca.neq("situacao", "feita");
  const r = await busca.order("prazo", { nullsFirst: false }).order("criado_em").range(de, ate);
  const dia = hoje();
  return (
    <>
      <Cabecalho titulo="Tarefas" texto="Para criar uma tarefa, abra o projeto." />
      <Busca filtros={[
        { nome: "quem", rotulo: "De quem", valor: quem, opcoes: { "": "Minhas", todas: "Todas dos projetos que vejo" } },
        { nome: "situacao", rotulo: "Situação", valor: situacao ?? "", opcoes: { "": "Em aberto", ...SITUACAO_TAREFA } },
      ]} />
      <Lista vazio="Nenhuma tarefa com estes filtros.">
        {ler(r).map((t) => (
          <Item key={t.id} href={`/painel/projetos/${t.projeto_id}#tarefas`} titulo={t.titulo} detalhe={[`${t.projetos?.codigo} ${t.projetos?.nome}`, t.perfis?.nome].filter(Boolean).join(" · ")}
            lado={<>{t.prazo && <span className={t.prazo < dia && t.situacao !== "feita" ? "mr-3 text-erro" : "mr-3"}>{data(t.prazo)}</span>}<Selo forte={t.situacao === "fazendo"}>{SITUACAO_TAREFA[t.situacao]}</Selo></>} />
        ))}
      </Lista>
      <Paginas pagina={pagina} total={r.count ?? 0} filtros={{ ...(quem && { quem }), ...(situacao && { situacao }) }} />
    </>
  );
}
