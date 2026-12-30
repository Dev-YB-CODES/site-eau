import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AreaTexto, Campo, Formulario, Selecao } from "@/components/formulario";
import { BotaoLink, Cabecalho, Caixa, Ficha, Item, Lista, Secao, Selo } from "@/components/tela";
import { ler } from "@/lib/banco";
import { opcoesTipos } from "@/lib/opcoes";
import { ehEscritorio } from "@/lib/permissoes";
import { idDaRota } from "@/lib/rota";
import { exigirFuncao } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import { data, moeda, SITUACAO_PROPOSTA } from "@/lib/textos";
import { aceitarProposta, incluirItem, mudarSituacao, salvarProposta, tirarItem } from "../acoes";

export const metadata: Metadata = { title: "Proposta" };

export default async function Proposta({ params }: PageProps<"/painel/propostas/[id]">) {
  await exigirFuncao(ehEscritorio);
  const id = await idDaRota(params);
  const [p, tipos] = await Promise.all([
    (await supabaseDaSessao()).from("propostas").select("*, clientes(nome), proposta_itens(*)").eq("id", id).order("criado_em", { referencedTable: "proposta_itens" }).maybeSingle().then(ler),
    opcoesTipos(),
  ]);
  if (!p) notFound();
  const rascunho = p.situacao === "rascunho";
  const total = p.proposta_itens.reduce((t, i) => t + i.valor_centavos, 0);
  return (
    <div className="space-y-10">
      <Cabecalho titulo={p.titulo} volta={["/painel/propostas", "Propostas"]} texto={<>{p.numero}, <Link href={`/painel/clientes/${p.cliente_id}`} className="underline underline-offset-4">{p.clientes?.nome}</Link></>}>
        <BotaoLink href={`/painel/propostas/${id}/pdf`} tipo="secundario" externo>Baixar PDF</BotaoLink>
      </Cabecalho>
      <p><Selo forte={p.situacao === "enviada"}>{SITUACAO_PROPOSTA[p.situacao]}</Selo></p>
      <div className="grid gap-10 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-10">
          <Secao titulo="Itens">
            <Lista vazio="Nenhum item. Inclua o que será feito e o valor.">
              {p.proposta_itens.map((i) => (
                <Item key={i.id} titulo={i.descricao} lado={<span className="text-base tabular-nums">{moeda(i.valor_centavos)}</span>}>
                  {rascunho && <div className="mt-2"><Formulario acao={tirarItem.bind(null, i.id)} botao="Retirar" tipoBotao="secundario" /></div>}
                </Item>
              ))}
            </Lista>
            <p className="mt-4 text-right text-xl font-bold tabular-nums">Total {moeda(total)}</p>
          </Secao>
          {rascunho && (
            <Caixa titulo="Incluir item">
              <Formulario acao={incluirItem.bind(null, id)} botao="Incluir item" tipoBotao="secundario" limpar>
                <Campo rotulo="Descrição" name="descricao" required maxLength={500} />
                <Campo rotulo="Valor em reais" name="valor_centavos" inputMode="decimal" required ajuda="Exemplo: 1.500,00" />
              </Formulario>
            </Caixa>
          )}
          {rascunho ? (
            <Secao titulo="Dados da proposta">
              <Formulario acao={salvarProposta.bind(null, id)} botao="Salvar proposta" tipoBotao="secundario">
                <Campo rotulo="Título" name="titulo" required maxLength={160} defaultValue={p.titulo} />
                <Campo rotulo="Válida até" name="validade" type="date" defaultValue={p.validade ?? ""} />
                <AreaTexto rotulo="Condições" name="condicoes" rows={6} maxLength={4000} defaultValue={p.condicoes ?? ""} ajuda="Prazo, forma de pagamento e o que não está incluído. Aparece no PDF." />
              </Formulario>
            </Secao>
          ) : (
            <Ficha itens={[["Válida até", data(p.validade)], ["Condições", p.condicoes]]} />
          )}
        </div>
        <div className="space-y-6">
          {rascunho && (
            <Caixa titulo="Enviar ao cliente">
              <p className="mb-4 text-sm">Baixe o PDF, mande ao cliente e marque aqui. Depois disso os itens não mudam mais.</p>
              <Formulario acao={mudarSituacao.bind(null, id, "enviada")} botao="Marcar como enviada" />
            </Caixa>
          )}
          {p.situacao === "enviada" && (
            <>
              <Caixa titulo="Cliente aceitou">
                <Formulario acao={aceitarProposta.bind(null, id)} botao="Registrar aceite">
                  {p.projeto_id ? <input type="hidden" name="p_tipo" value={Object.keys(tipos)[0]} /> : <Selecao rotulo="Tipo do projeto" name="p_tipo" opcoes={tipos} />}
                  <Campo rotulo="Número de parcelas" name="p_parcelas" type="number" min={1} max={60} defaultValue={1} required />
                  <Campo rotulo="Primeiro vencimento" name="p_vencimento" type="date" required ajuda="As outras vencem uma por mês." />
                </Formulario>
              </Caixa>
              <Caixa titulo="Outras opções">
                <div className="space-y-4">
                  <Formulario acao={mudarSituacao.bind(null, id, "recusada")} botao="Cliente recusou" tipoBotao="secundario" />
                  <Formulario acao={mudarSituacao.bind(null, id, "rascunho")} botao="Voltar a rascunho" tipoBotao="secundario" />
                </div>
              </Caixa>
            </>
          )}
          {p.situacao === "recusada" && <Formulario acao={mudarSituacao.bind(null, id, "rascunho")} botao="Reabrir como rascunho" tipoBotao="secundario" />}
          {p.situacao === "aceita" && p.projeto_id && (
            <Caixa titulo="Aceita">
              <div className="flex flex-wrap gap-3">
                <BotaoLink href={`/painel/projetos/${p.projeto_id}`}>Abrir projeto</BotaoLink>
                <BotaoLink href="/painel/financeiro" tipo="secundario">Ver parcelas</BotaoLink>
              </div>
            </Caixa>
          )}
        </div>
      </div>
    </div>
  );
}
