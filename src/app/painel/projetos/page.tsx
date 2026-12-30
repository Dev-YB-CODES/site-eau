import type { Metadata } from "next";
import { Busca } from "@/components/busca";
import { BotaoLink, Cabecalho, Item, Lista, Paginas, paginar, parametro, termoBusca } from "@/components/tela";
import { ler } from "@/lib/banco";
import { criaProjetos, ehAdministrador } from "@/lib/permissoes";
import { exigirPerfil } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import { chaves, data, SITUACAO_PROJETO } from "@/lib/textos";

export const metadata: Metadata = { title: "Projetos" };

export default async function Projetos({ searchParams }: PageProps<"/painel/projetos">) {
  const eu = await exigirPerfil();
  const p = await searchParams;
  const { pagina, de, ate } = paginar(p.pagina);
  const q = parametro(p.q);
  const situacao = chaves(SITUACAO_PROJETO).find((s) => s === parametro(p.situacao));
  const db = await supabaseDaSessao();
  let busca = db.from("projetos").select("id, codigo, nome, situacao, prazo, ano, clientes(nome), tipos_projeto(nome)", { count: "exact" });
  if (situacao) busca = busca.eq("situacao", situacao);
  const termo = termoBusca(q);
  if (termo) {
    const achados = ler(await db.from("clientes").select("id").ilike("nome", `%${termo}%`).limit(100));
    const partes = ["nome", "codigo", "endereco_obra", "local_arquivo"].map((c) => `${c}.ilike.%${termo}%`);
    if (achados.length) partes.push(`cliente_id.in.(${achados.map((c) => c.id).join(",")})`);
    busca = busca.or(partes.join(","));
  }
  const r = await busca.order("criado_em", { ascending: false }).order("codigo", { ascending: false }).range(de, ate);
  return (
    <>
      <Cabecalho titulo="Projetos">
        {criaProjetos(eu.funcao) && <BotaoLink href="/painel/projetos/novo">Novo projeto</BotaoLink>}
        {ehAdministrador(eu.funcao) && <BotaoLink tipo="secundario" href="/painel/projetos/importar">Importar antigos</BotaoLink>}
      </Cabecalho>
      <Busca q={q} rotulo="Nome, código, cliente, endereço ou caixa" filtros={[{ nome: "situacao", rotulo: "Situação", valor: situacao ?? "", opcoes: { "": "Todas", ...SITUACAO_PROJETO } }]} />
      <Lista vazio={q || situacao ? "Nenhum projeto encontrado com esta busca." : "Nenhum projeto por aqui."}>
        {ler(r).map((x) => (
          <Item key={x.id} href={`/painel/projetos/${x.id}`} titulo={`${x.codigo} ${x.nome}`} detalhe={[x.clientes?.nome, x.tipos_projeto?.nome, x.ano].filter(Boolean).join(" · ")}
            lado={<>{SITUACAO_PROJETO[x.situacao]}{x.prazo && x.situacao === "em_andamento" && `, até ${data(x.prazo)}`}</>} />
        ))}
      </Lista>
      <Paginas pagina={pagina} total={r.count ?? 0} filtros={{ ...(q && { q }), ...(situacao && { situacao }) }} />
    </>
  );
}
