import type { Metadata } from "next";
import { Botao, Campo, Formulario, Selecao } from "@/components/formulario";
import { Abrir, Cabecalho, Item, Lista, Secao, Selo, parametro } from "@/components/tela";
import { ler } from "@/lib/banco";
import { opcoesClientes } from "@/lib/opcoes";
import { ehEscritorio } from "@/lib/permissoes";
import { exigirFuncao } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import type { Linha } from "@/lib/supabase/tipos";
import { data, hoje, moeda } from "@/lib/textos";
import { cancelar, criarDespesa, criarParcela, salvarParcela } from "./acoes";

export const metadata: Metadata = { title: "Financeiro" };

type Parcela = Linha<"parcelas"> & { clientes: { nome: string } | null };

export default async function Financeiro({ searchParams }: PageProps<"/painel/financeiro">) {
  await exigirFuncao(ehEscritorio);
  const dia = hoje();
  const pedido = parametro((await searchParams).mes);
  const mes = /^\d{4}-(0[1-9]|1[0-2])$/.test(pedido) ? pedido : dia.slice(0, 7);
  const [a, m] = mes.split("-").map(Number);
  const de = `${mes}-01`;
  const ate = m === 12 ? `${a + 1}-01-01` : `${a}-${String(m + 1).padStart(2, "0")}-01`;
  const db = await supabaseDaSessao();
  const CAMPOS = "*, clientes(nome)";
  const [resumo, parcelas, atrasadas, recebidas, despesas, clientes] = await Promise.all([
    db.rpc("resumo_financeiro", { p_mes: de }).then(ler),
    db.from("parcelas").select(CAMPOS).gte("vencimento", de).lt("vencimento", ate).order("vencimento").then(ler),
    db.from("parcelas").select(CAMPOS).lt("vencimento", dia).is("pago_em", null).eq("cancelada", false).order("vencimento").limit(200).then(ler),
    db.from("parcelas").select(CAMPOS).gte("pago_em", de).lt("pago_em", ate).eq("cancelada", false).order("pago_em").then(ler),
    db.from("despesas").select("*, projetos(codigo)").gte("data", de).lt("data", ate).order("data").then(ler),
    opcoesClientes(),
  ]);
  const $ = resumo as Record<"a_receber" | "recebido" | "atrasado" | "despesas", number>;
  return (
    <div className="space-y-12">
      <Cabecalho titulo="Financeiro" texto="Controle interno. Não substitui a contabilidade nem emite nota fiscal.">
        <form className="flex items-end gap-3">
          <Campo rotulo="Mês" name="mes" type="month" defaultValue={mes} />
          <Botao tipo="secundario" type="submit">Ver</Botao>
        </form>
      </Cabecalho>
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {([["Vence no mês, em aberto", $.a_receber], ["Recebido no mês", $.recebido], ["Despesas do mês", $.despesas], ["Recebido menos despesas", $.recebido - $.despesas], ["Atrasado, no total", $.atrasado]] as const).map(([k, v], i) => {
          const alerta = v < 0 || (k.startsWith("Atrasado") && v > 0);
          return (
            <div key={k} className={`border border-linha border-t-2 bg-white p-5 max-lg:last:sm:col-span-2 ${alerta ? "border-t-erro" : i === 0 ? "border-t-laranja" : "border-t-tinta/30"}`}>
              <dt className="text-xs font-medium text-grafite">{k}</dt>
              <dd className={`mt-2 text-xl font-bold tracking-[-0.02em] tabular-nums ${alerta ? "text-erro" : "text-tinta"}`}>{moeda(v)}</dd>
            </div>
          );
        })}
      </dl>
      {atrasadas.length > 0 && <Secao titulo="Parcelas atrasadas"><Parcelas l={atrasadas} dia={dia} prefixo="a" /></Secao>}
      <Secao titulo="Parcelas que vencem no mês">
        <Parcelas l={parcelas} dia={dia} prefixo="m" />
        <Abrir texto="Nova parcela">
          <Formulario acao={criarParcela} botao="Criar parcela" limpar>
            <Selecao rotulo="Cliente" name="cliente_id" id="np-cliente" opcoes={Object.fromEntries(clientes)} required />
            <Campo rotulo="Descrição" name="descricao" id="np-desc" required maxLength={200} />
            <div className="grid gap-5 sm:grid-cols-2">
              <Campo rotulo="Valor em reais" name="valor_centavos" id="np-valor" inputMode="decimal" required ajuda="Exemplo: 1.500,00" />
              <Campo rotulo="Vencimento" name="vencimento" id="np-venc" type="date" required />
            </div>
          </Formulario>
        </Abrir>
      </Secao>
      <Secao titulo="Recebido no mês"><Parcelas l={recebidas} dia={dia} prefixo="r" /></Secao>
      <Secao titulo="Despesas do mês">
        <Lista vazio="Nenhuma despesa neste mês.">
          {despesas.map((d) => (
            <Item key={d.id} titulo={d.descricao} detalhe={[data(d.data), d.projetos?.codigo].filter(Boolean).join(" · ")} lado={<>{d.cancelada && <Selo>Cancelada</Selo>}<span className={`ml-3 tabular-nums ${d.cancelada ? "line-through" : ""}`}>{moeda(d.valor_centavos)}</span></>}>
              <Abrir texto="Opções"><Formulario acao={cancelar.bind(null, "despesas", d.id, !d.cancelada)} botao={d.cancelada ? "Desfazer cancelamento" : "Cancelar despesa"} tipoBotao="secundario" /></Abrir>
            </Item>
          ))}
        </Lista>
        <Abrir texto="Nova despesa">
          <Formulario acao={criarDespesa} botao="Lançar despesa" limpar>
            <Campo rotulo="Descrição" name="descricao" id="nd-desc" required maxLength={200} />
            <div className="grid gap-5 sm:grid-cols-2">
              <Campo rotulo="Valor em reais" name="valor_centavos" id="nd-valor" inputMode="decimal" required />
              <Campo rotulo="Data" name="data" id="nd-data" type="date" required defaultValue={dia} />
            </div>
          </Formulario>
        </Abrir>
      </Secao>
    </div>
  );
}

function Parcelas({ l, dia, prefixo }: { l: Parcela[]; dia: string; prefixo: string }) {
  return (
    <Lista vazio="Nenhuma parcela aqui.">
      {l.map((p) => {
        const atrasada = !p.pago_em && !p.cancelada && p.vencimento < dia;
        return (
          <Item key={p.id} titulo={p.descricao} detalhe={`${p.clientes?.nome}, vence em ${data(p.vencimento)}`}
            lado={<>{p.cancelada ? <Selo>Cancelada</Selo> : p.pago_em ? <Selo>Paga em {data(p.pago_em)}</Selo> : atrasada && <span className="text-erro">Atrasada</span>}<span className={`ml-3 text-base tabular-nums ${p.cancelada ? "line-through" : ""}`}>{moeda(p.valor_centavos)}</span></>}>
            <Abrir texto="Registrar pagamento ou mudar">
              <div className="space-y-5">
                <Formulario acao={salvarParcela.bind(null, p.id)} botao="Salvar parcela" tipoBotao="secundario">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Campo rotulo="Vencimento" name="vencimento" id={`${prefixo}v-${p.id}`} type="date" required defaultValue={p.vencimento} />
                    <Campo rotulo="Paga em" name="pago_em" id={`${prefixo}p-${p.id}`} type="date" max={dia} defaultValue={p.pago_em ?? ""} ajuda="Deixe vazio se ainda não foi paga." />
                  </div>
                </Formulario>
                <Formulario acao={cancelar.bind(null, "parcelas", p.id, !p.cancelada)} botao={p.cancelada ? "Desfazer cancelamento" : "Cancelar parcela"} tipoBotao="secundario" />
              </div>
            </Abrir>
          </Item>
        );
      })}
    </Lista>
  );
}
