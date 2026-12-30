import type { Metadata } from "next";
import { Busca } from "@/components/busca";
import { Campo, Formulario, Selecao } from "@/components/formulario";
import { Cabecalho, Caixa, Item, Lista, Paginas, paginar, parametro, Selo } from "@/components/tela";
import { ler } from "@/lib/banco";
import { opcoesClientes } from "@/lib/opcoes";
import { ehEscritorio } from "@/lib/permissoes";
import { exigirFuncao } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import { chaves, data, moeda, SITUACAO_PROPOSTA } from "@/lib/textos";
import { criarProposta } from "./acoes";

export const metadata: Metadata = { title: "Propostas" };

export default async function Propostas({ searchParams }: PageProps<"/painel/propostas">) {
  await exigirFuncao(ehEscritorio);
  const p = await searchParams;
  const { pagina, de, ate } = paginar(p.pagina);
  const situacao = chaves(SITUACAO_PROPOSTA).find((s) => s === parametro(p.situacao));
  let busca = (await supabaseDaSessao()).from("propostas").select("*, clientes(nome), proposta_itens(valor_centavos)", { count: "exact" });
  if (situacao) busca = busca.eq("situacao", situacao);
  const [r, clientes] = await Promise.all([busca.order("criado_em", { ascending: false }).range(de, ate), opcoesClientes()]);
  return (
    <>
      <Cabecalho titulo="Propostas" />
      <div className="grid gap-10 xl:grid-cols-[1fr_22rem]">
        <div>
          <Busca filtros={[{ nome: "situacao", rotulo: "Situação", valor: situacao ?? "", opcoes: { "": "Todas", ...SITUACAO_PROPOSTA } }]} />
          <Lista vazio="Nenhuma proposta aqui.">
            {ler(r).map((x) => (
              <Item key={x.id} href={`/painel/propostas/${x.id}`} titulo={`${x.numero} ${x.titulo}`} detalhe={`${x.clientes?.nome}, ${data(x.criado_em)}`}
                lado={<><span className="mr-3 tabular-nums">{moeda(x.proposta_itens.reduce((t, i) => t + i.valor_centavos, 0))}</span><Selo forte={x.situacao === "enviada"}>{SITUACAO_PROPOSTA[x.situacao]}</Selo></>} />
            ))}
          </Lista>
          <Paginas pagina={pagina} total={r.count ?? 0} filtros={situacao ? { situacao } : {}} />
        </div>
        <Caixa titulo="Nova proposta">
          <Formulario acao={criarProposta} botao="Criar proposta">
            <Selecao rotulo="Cliente" name="cliente_id" required opcoes={Object.fromEntries(clientes)} defaultValue={parametro(p.cliente)} />
            <Campo rotulo="Título" name="titulo" required maxLength={160} ajuda="Vira o nome do projeto quando o cliente aceitar." />
          </Formulario>
        </Caixa>
      </div>
    </>
  );
}
