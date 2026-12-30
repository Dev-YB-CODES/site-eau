import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EnviarImagem } from "@/components/envio";
import { AreaTexto, Campo, Formulario, Marcar, Selecao } from "@/components/formulario";
import { BotaoLink, Cabecalho, Caixa, Secao, Selo } from "@/components/tela";
import { ler } from "@/lib/banco";
import { atendeClientes, ehEscritorio } from "@/lib/permissoes";
import { idDaRota } from "@/lib/rota";
import { exigirFuncao } from "@/lib/sessao";
import { urlImagem } from "@/lib/site";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import { PUBLICACAO } from "@/lib/textos";
import { concluirImagem, excluirImagem, prepararImagem, salvarImagem, salvarPortfolio } from "../acoes";

export const metadata: Metadata = { title: "Projeto do portfólio" };

export default async function ItemPortfolio({ params }: PageProps<"/painel/site/[id]">) {
  const eu = await exigirFuncao(atendeClientes);
  const id = await idDaRota(params);
  const p = ler(
    await (await supabaseDaSessao()).from("portfolio").select("*, portfolio_imagens(*)").eq("id", id).order("ordem", { referencedTable: "portfolio_imagens" }).maybeSingle(),
  );
  if (!p) notFound();
  const escritorio = ehEscritorio(eu.funcao);
  const edita = escritorio || p.situacao === "rascunho";
  return (
    <div className="space-y-12">
      <Cabecalho titulo={p.titulo} volta={["/painel/site", "Conteúdo do site"]} texto={<Selo forte={p.situacao === "publicado"}>{PUBLICACAO[p.situacao]}</Selo>}>
        {p.situacao === "publicado" && <BotaoLink href={`/projetos/${p.slug}`} tipo="secundario">Ver no site</BotaoLink>}
      </Cabecalho>
      {!edita && <p className="border-y border-r border-l-4 border-tinta border-l-laranja bg-papel p-4">Este projeto já foi publicado. Para mudar, fale com o administrador ou o administrativo.</p>}
      {edita && (
        <div className="max-w-3xl border border-tinta bg-white p-5 sm:p-6">
          <Formulario acao={salvarPortfolio.bind(null, id)} botao="Salvar projeto">
            <div className="grid gap-5 sm:grid-cols-2">
              <Campo rotulo="Título" name="titulo" required maxLength={120} defaultValue={p.titulo} />
              <Campo rotulo="Tipo" name="tipo" required maxLength={80} defaultValue={p.tipo} />
              <Campo rotulo="Cidade ou bairro" name="local" maxLength={120} defaultValue={p.local ?? ""} />
              <Campo rotulo="Ano" name="ano" inputMode="numeric" maxLength={4} defaultValue={p.ano ?? ""} />
              <Campo rotulo="Área em m²" name="area_m2" inputMode="decimal" defaultValue={p.area_m2?.toLocaleString("pt-BR") ?? ""} />
              <Campo rotulo="Link do modelo em 3D" name="link_3d" type="url" maxLength={500} defaultValue={p.link_3d ?? ""} ajuda="Se houver um modelo navegável publicado em outro site." />
              <div className="sm:col-span-2"><AreaTexto rotulo="Texto" name="descricao" rows={6} maxLength={6000} defaultValue={p.descricao ?? ""} /></div>
              <Marcar rotulo="Mostrar primeiro na página inicial" name="destaque" value="sim" defaultChecked={p.destaque} />
              {escritorio && <Selecao rotulo="Situação" name="situacao" opcoes={PUBLICACAO} defaultValue={p.situacao} />}
            </div>
          </Formulario>
        </div>
      )}
      <Secao titulo="Imagens">
        <div className="grid gap-10 xl:grid-cols-[1fr_22rem]">
          {p.portfolio_imagens.length === 0 && <p className="border border-linha border-l-4 border-l-tinta bg-papel px-4 py-6 text-grafite">Nenhuma imagem ainda.</p>}
          <ul className="grid gap-6 sm:grid-cols-2">
            {p.portfolio_imagens.map((i) => (
              <li key={i.id} className="space-y-4 border border-tinta bg-white p-4">
                {/* eslint-disable-next-line @next/next/no-img-element -- já reduzida no envio */}
                <img src={urlImagem(i.caminho)} alt={i.descricao} loading="lazy" className="aspect-4/3 w-full border border-linha bg-papel object-cover" />
                {edita && (
                  <>
                    <Formulario acao={salvarImagem.bind(null, i.id)} botao="Salvar imagem" tipoBotao="secundario">
                      <Campo rotulo="O que a imagem mostra" name="descricao" id={`d-${i.id}`} required maxLength={200} defaultValue={i.descricao} />
                      <Campo rotulo="Ordem" name="ordem" id={`o-${i.id}`} type="number" min={0} max={999} required defaultValue={i.ordem} />
                      <Marcar rotulo="Imagem em 3D" name="em_3d" value="sim" defaultChecked={i.em_3d} />
                    </Formulario>
                    <Formulario acao={excluirImagem.bind(null, i.id)} botao="Apagar imagem" tipoBotao="secundario" />
                  </>
                )}
              </li>
            ))}
          </ul>
          {edita && <Caixa titulo="Enviar imagem"><EnviarImagem preparar={prepararImagem.bind(null, id)} concluir={concluirImagem.bind(null, id)} /></Caixa>}
        </div>
      </Secao>
    </div>
  );
}
