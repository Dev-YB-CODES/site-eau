import type { Metadata } from "next";
import { AreaTexto, Campo, Formulario, Selecao } from "@/components/formulario";
import { Abrir, BotaoLink, Cabecalho, Item, Lista, Secao, Selo } from "@/components/tela";
import { ler } from "@/lib/banco";
import { atendeClientes, ehEscritorio } from "@/lib/permissoes";
import { exigirFuncao } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import type { Linha } from "@/lib/supabase/tipos";
import { PUBLICACAO } from "@/lib/textos";
import { criarPortfolio, salvarServico } from "./acoes";

export const metadata: Metadata = { title: "Conteúdo do site" };

export default async function Site() {
  const eu = await exigirFuncao(atendeClientes);
  const escritorio = ehEscritorio(eu.funcao);
  const db = await supabaseDaSessao();
  const [servicos, portfolio] = await Promise.all([
    db.from("servicos").select("*").order("ordem").order("titulo").then(ler),
    db.from("portfolio").select("id, titulo, tipo, local, situacao, portfolio_imagens(id)").order("criado_em", { ascending: false }).limit(500).then(ler),
  ]);
  return (
    <div className="space-y-12">
      <Cabecalho titulo="Conteúdo do site" texto={escritorio ? "O que está publicado aparece para qualquer pessoa." : "Você monta rascunhos. Quem publica é o administrador ou o administrativo."}>
        <BotaoLink href="/" tipo="secundario">Ver o site</BotaoLink>
      </Cabecalho>
      <Secao titulo="Projetos do portfólio">
        <Lista vazio="Nenhum projeto ainda. Quando as fotos e as imagens em 3D chegarem, crie aqui um rascunho para cada projeto e publique quando estiver pronto.">
          {portfolio.map((p) => (
            <Item key={p.id} href={`/painel/site/${p.id}`} titulo={p.titulo} detalhe={[p.tipo, p.local, p.portfolio_imagens.length === 1 ? "1 imagem" : `${p.portfolio_imagens.length} imagens`].filter(Boolean).join(" · ")} lado={<Selo forte={p.situacao === "publicado"}>{PUBLICACAO[p.situacao]}</Selo>} />
          ))}
        </Lista>
        <Abrir texto="Novo projeto do portfólio">
          <Formulario acao={criarPortfolio} botao="Criar rascunho">
            <Campo rotulo="Título" name="titulo" id="p-titulo" required maxLength={120} ajuda="Não use o nome do cliente sem autorização dele." />
            <Campo rotulo="Tipo" name="tipo" id="p-tipo" required maxLength={80} ajuda="Exemplo: residência, comércio, obra pública." />
          </Formulario>
        </Abrir>
      </Secao>
      <Secao titulo="Serviços">
        <Lista vazio="Nenhum serviço cadastrado.">
          {servicos.map((s) => (
            <Item key={s.id} titulo={s.titulo} detalhe={s.resumo} lado={<Selo forte={s.situacao === "publicado"}>{PUBLICACAO[s.situacao]}</Selo>}>
              {escritorio && <Abrir texto="Editar"><Formulario acao={salvarServico.bind(null, s.id)} botao="Salvar serviço"><CamposServico s={s} /></Formulario></Abrir>}
            </Item>
          ))}
        </Lista>
        {escritorio && <Abrir texto="Novo serviço"><Formulario acao={salvarServico.bind(null, null)} botao="Criar serviço" limpar><CamposServico ordem={servicos.length + 1} /></Formulario></Abrir>}
      </Secao>
    </div>
  );
}

function CamposServico({ s, ordem }: { s?: Linha<"servicos">; ordem?: number }) {
  const id = s?.id ?? "novo";
  return (
    <>
      <Campo rotulo="Título" name="titulo" id={`st-${id}`} required maxLength={80} defaultValue={s?.titulo} />
      <Campo rotulo="Resumo" name="resumo" id={`sr-${id}`} required maxLength={240} defaultValue={s?.resumo} />
      <AreaTexto rotulo="Texto" name="descricao" id={`sd-${id}`} rows={7} required maxLength={6000} defaultValue={s?.descricao} ajuda="Deixe uma linha em branco entre os parágrafos." />
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo rotulo="Ordem na lista" name="ordem" id={`so-${id}`} type="number" min={0} max={999} required defaultValue={s?.ordem ?? ordem} />
        <Selecao rotulo="Situação" name="situacao" id={`ss-${id}`} opcoes={PUBLICACAO} defaultValue={s?.situacao ?? "rascunho"} />
      </div>
    </>
  );
}
