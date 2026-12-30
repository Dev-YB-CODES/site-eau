import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EnviarArquivo } from "@/components/envio";
import { AreaTexto, Campo, Formulario, Selecao } from "@/components/formulario";
import { IconeDownload } from "@/components/icones";
import { LigarPasta, PastaDrive } from "@/components/pasta-drive";
import { Abrir, Cabecalho, Ficha, Item, Lista, parametro, Secao, Selo } from "@/components/tela";
import { ler } from "@/lib/banco";
import { opcoesTecnicos } from "@/lib/opcoes";
import { editaProjeto, ehAdministrador } from "@/lib/permissoes";
import { idDaRota } from "@/lib/rota";
import { exigirPerfil } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import { CATEGORIA, data, hoje, SITUACAO_ETAPA, SITUACAO_PROJETO, SITUACAO_TAREFA } from "@/lib/textos";
import {
  concluirArquivo, criarEtapa, criarPendencia, criarTarefa, incluirLink, incluirNaEquipe, mudarArquivo, mudarTarefa,
  prepararArquivo, registrarVisita, resolverPendencia, salvarEtapa, salvarProjeto, tirarDaEquipe, tirarEtapa,
} from "../acoes";
import { CamposProjeto } from "../campos";

export const metadata: Metadata = { title: "Projeto" };

export default async function Projeto({ params, searchParams }: PageProps<"/painel/projetos/[id]">) {
  const eu = await exigirPerfil();
  const id = await idDaRota(params);
  const busca = await searchParams;
  const guardados = busca.guardados === "sim";
  const db = await supabaseDaSessao();
  const [p, etapas, tarefas, arquivos, visitas, pendencias, equipe, pessoas] = await Promise.all([
    db.from("projetos").select("*, clientes(id, nome), tipos_projeto(nome), responsavel:perfis!projetos_responsavel_id_fkey(nome)").eq("id", id).maybeSingle().then(ler),
    db.from("etapas").select("*").eq("projeto_id", id).order("ordem").then(ler),
    db.from("tarefas").select("*, perfis(nome), etapas(nome)").eq("projeto_id", id).order("situacao").order("prazo", { nullsFirst: false }).then(ler),
    db.from("arquivos").select("*, perfis(nome)").eq("projeto_id", id).eq("pronto", true).order("criado_em", { ascending: false }).then(ler),
    db.from("visitas").select("*, perfis(nome)").eq("projeto_id", id).order("data", { ascending: false }).then(ler),
    db.from("pendencias").select("*").eq("projeto_id", id).order("resolvida").order("prazo", { nullsFirst: false }).then(ler),
    db.from("projeto_equipe").select("id, perfil_id, perfis(nome)").eq("projeto_id", id).then(ler),
    db.from("perfis").select("id, nome").eq("ativo", true).order("nome").then(ler),
  ]);
  if (!p) notFound();

  const dia = hoje();
  const edita = editaProjeto(eu, p);
  const participa = edita || p.responsavel_id === eu.id || equipe.some((e) => e.perfil_id === eu.id);
  const naEquipe = new Set([p.responsavel_id, ...equipe.map((e) => e.perfil_id)]);
  const doProjeto = pessoas.filter((x) => naEquipe.has(x.id));
  const tecnicos = ehAdministrador(eu.funcao) ? await opcoesTecnicos() : undefined;
  const opEtapas = { "": "Nenhuma", ...Object.fromEntries(etapas.map((e) => [e.id, e.nome])) };
  const lista = arquivos.filter((a) => !a.visita_id && a.arquivado === guardados);

  return (
    <div className="space-y-12">
      <Cabecalho
        titulo={p.nome}
        volta={["/painel/projetos", "Projetos"]}
        texto={<>{p.codigo}, <Link className="underline underline-offset-4" href={`/painel/clientes/${p.cliente_id}`}>{p.clientes?.nome}</Link></>}
      >
        <Selo forte={p.situacao === "em_andamento"}>{SITUACAO_PROJETO[p.situacao]}</Selo>
      </Cabecalho>

      <section>
        <Ficha itens={[
          ["Tipo", p.tipos_projeto?.nome], ["Responsável técnico", p.responsavel?.nome ?? "A definir"], ["Início", data(p.inicio)], ["Prazo", data(p.prazo)],
          ["Endereço da obra", p.endereco_obra], ["ART ou RRT", p.art_rrt], ["Ano", p.ano], ["Arquivo em papel", p.local_arquivo], ["Observações internas", p.observacoes],
        ]} />
        {edita && (
          <Abrir texto="Editar projeto">
            <Formulario acao={salvarProjeto.bind(null, id)} botao="Salvar projeto"><CamposProjeto p={p} tecnicos={tecnicos} /></Formulario>
          </Abrir>
        )}
      </section>

      <Secao titulo="Etapas">
        <Lista vazio="Este projeto não tem etapas.">
          {etapas.map((e) => (
            <Item key={e.id} titulo={e.nome} detalhe={e.prazo && `Até ${data(e.prazo)}`} lado={<Selo forte={e.situacao === "em_andamento"}>{SITUACAO_ETAPA[e.situacao]}</Selo>}>
              {edita && (
                <Abrir texto="Editar etapa">
                  <div className="space-y-5">
                    <Formulario acao={salvarEtapa.bind(null, e.id)} botao="Salvar etapa" tipoBotao="secundario">
                      <div className="grid gap-5 sm:grid-cols-3">
                        <Campo rotulo="Etapa" name="nome" id={`en-${e.id}`} defaultValue={e.nome} required maxLength={80} />
                        <Selecao rotulo="Situação" name="situacao" id={`es-${e.id}`} defaultValue={e.situacao} opcoes={SITUACAO_ETAPA} />
                        <Campo rotulo="Prazo" name="prazo" id={`ep-${e.id}`} type="date" defaultValue={e.prazo ?? ""} />
                      </div>
                    </Formulario>
                    <Formulario acao={tirarEtapa.bind(null, e.id)} botao="Retirar etapa" tipoBotao="secundario" />
                  </div>
                </Abrir>
              )}
            </Item>
          ))}
        </Lista>
        {edita && (
          <Abrir texto="Incluir etapa">
            <Formulario acao={criarEtapa.bind(null, id, (etapas.at(-1)?.ordem ?? 0) + 1)} botao="Incluir etapa" tipoBotao="secundario" limpar>
              <div className="grid gap-5 sm:grid-cols-2">
                <Campo rotulo="Etapa" name="nome" id="nova-etapa" required maxLength={80} />
                <Campo rotulo="Prazo" name="prazo" id="nova-etapa-prazo" type="date" />
              </div>
            </Formulario>
          </Abrir>
        )}
      </Secao>

      <Secao titulo="Tarefas" id="tarefas">
        <Lista vazio="Nenhuma tarefa neste projeto.">
          {tarefas.map((t) => (
            <Item key={t.id} titulo={t.titulo} detalhe={[t.perfis?.nome ?? "Sem responsável", t.etapas?.nome].filter(Boolean).join(" · ")}
              lado={<>{t.prazo && <span className={t.prazo < dia && t.situacao !== "feita" ? "mr-3 text-erro" : "mr-3"}>{data(t.prazo)}</span>}<Selo forte={t.situacao === "fazendo"}>{SITUACAO_TAREFA[t.situacao]}</Selo></>}>
              {(edita || (participa && t.responsavel_id === eu.id)) && (
                <Abrir texto="Mudar situação">
                  <Formulario acao={mudarTarefa.bind(null, t.id)} botao="Salvar" tipoBotao="secundario">
                    <Selecao rotulo="Situação" name="situacao" id={`t-${t.id}`} defaultValue={t.situacao} opcoes={SITUACAO_TAREFA} />
                  </Formulario>
                </Abrir>
              )}
            </Item>
          ))}
        </Lista>
        {participa && (
          <Abrir texto="Nova tarefa">
            <Formulario acao={criarTarefa.bind(null, id)} botao="Criar tarefa" limpar>
              <Campo rotulo="Tarefa" name="titulo" id="nova-tarefa" required maxLength={200} />
              <div className="grid gap-5 sm:grid-cols-3">
                <Selecao rotulo="Quem faz" name="responsavel_id" id="nova-tarefa-quem" defaultValue={eu.id}
                  opcoes={edita ? { "": "A definir", ...Object.fromEntries(doProjeto.map((x) => [x.id, x.nome])) } : { [eu.id]: eu.nome }} />
                <Selecao rotulo="Etapa" name="etapa_id" id="nova-tarefa-etapa" opcoes={opEtapas} />
                <Campo rotulo="Prazo" name="prazo" id="nova-tarefa-prazo" type="date" />
              </div>
            </Formulario>
          </Abrir>
        )}
      </Secao>

      <Secao titulo={guardados ? "Arquivos fora da lista" : "Arquivos"} id="arquivos">
        <Lista vazio={guardados ? "Nenhum arquivo guardado fora da lista." : "Nenhum arquivo enviado."}>
          {lista.map((a) => (
            <Item key={a.id} titulo={a.nome}
              detalhe={[CATEGORIA[a.categoria], `revisão ${a.revisao}`, a.perfis?.nome, data(a.criado_em)].filter(Boolean).join(" · ")}
              lado={<a href={`/painel/arquivos/${a.id}`} className="inline-flex min-h-11 items-center gap-2 border border-linha bg-papel/60 px-3.5 text-sm font-semibold text-tinta transition-colors duration-150 hover:border-laranja hover:bg-laranja"><IconeDownload className="size-4" />{a.url_externa ? "Abrir link" : "Baixar"}<span className="sr-only"> {a.nome}, revisão {a.revisao}</span></a>}>
              {a.liberado_cliente && <p className="text-sm font-medium text-certo">O cliente pode baixar.</p>}
              {(edita || (participa && a.enviado_por === eu.id)) && (
                <Abrir texto="Opções">
                  <div className="flex flex-wrap gap-4">
                    {edita && !a.arquivado && <Formulario acao={mudarArquivo.bind(null, a.id, "liberado_cliente", !a.liberado_cliente)} botao={a.liberado_cliente ? "Parar de mostrar ao cliente" : "Liberar para o cliente"} tipoBotao="secundario" />}
                    <Formulario acao={mudarArquivo.bind(null, a.id, "arquivado", !a.arquivado)} botao={a.arquivado ? "Voltar à lista" : "Tirar da lista"} tipoBotao="secundario" />
                  </div>
                </Abrir>
              )}
            </Item>
          ))}
        </Lista>
        <Link href={guardados ? "?#arquivos" : "?guardados=sim#arquivos"} className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
          {guardados ? "Voltar aos arquivos" : "Ver arquivos fora da lista"}
        </Link>
        {participa && !guardados && (
          <div className="grid gap-x-6 lg:grid-cols-2">
            <Abrir texto="Enviar arquivo"><EnviarArquivo projeto={id} categorias={CATEGORIA} preparar={prepararArquivo} concluir={concluirArquivo} /></Abrir>
            <Abrir texto="Incluir link de arquivo pesado">
              <Formulario acao={incluirLink.bind(null, id)} botao="Incluir link" tipoBotao="secundario" limpar>
                <Campo rotulo="Nome" name="nome" id="link-nome" required maxLength={200} />
                <Campo rotulo="Link" name="url_externa" id="link-url" type="url" required ajuda="Google Drive, OneDrive ou outro. Quem tiver o link precisa ter acesso lá." />
                <Selecao rotulo="Tipo" name="categoria" id="link-tipo" opcoes={CATEGORIA} />
              </Formulario>
            </Abrir>
          </div>
        )}
      </Secao>

      {(p.pasta_drive || ehAdministrador(eu.funcao)) && (
        <Secao titulo="Pasta no Google Drive" id="drive">
          {p.pasta_drive
            ? <Suspense fallback={<p className="text-grafite">Abrindo a pasta…</p>}><PastaDrive raiz={p.pasta_drive} atual={parametro(busca.pasta)} base={`/painel/projetos/${id}`} /></Suspense>
            : <p className="text-grafite">Nenhuma pasta do Drive ligada a este projeto.</p>}
          {ehAdministrador(eu.funcao) && <LigarPasta tabela="projetos" id={id} pasta={p.pasta_drive} />}
        </Secao>
      )}

      <Secao titulo="Visitas de obra" id="visitas">
        <Lista vazio="Nenhuma visita registrada.">
          {visitas.map((v) => {
            const fotos = arquivos.filter((a) => a.visita_id === v.id && !a.arquivado);
            return (
              <Item key={v.id} titulo={`Visita de ${data(v.data)}`} detalhe={v.perfis?.nome}>
                <p className="mt-2 max-w-prose break-words whitespace-pre-line">{v.relato}</p>
                {fotos.length > 0 && (
                  <ul className="mt-2 flex flex-wrap gap-3">
                    {fotos.map((f) => <li key={f.id}><a href={`/painel/arquivos/${f.id}`} className="inline-flex min-h-11 items-center gap-2 border border-linha bg-papel/60 px-3.5 text-sm font-medium text-tinta transition-colors duration-150 hover:border-laranja hover:bg-laranja"><IconeDownload className="size-4" />Foto {f.nome}</a></li>)}
                  </ul>
                )}
                {participa && <Abrir texto="Incluir fotos"><EnviarArquivo projeto={id} visita={v.id} preparar={prepararArquivo} concluir={concluirArquivo} /></Abrir>}
              </Item>
            );
          })}
        </Lista>
        {participa && (
          <Abrir texto="Registrar visita">
            <Formulario acao={registrarVisita.bind(null, id)} botao="Registrar visita" limpar>
              <Campo rotulo="Data" name="data" id="visita-data" type="date" defaultValue={dia} max={dia} required />
              <AreaTexto rotulo="O que foi visto" name="relato" id="visita-relato" rows={5} required maxLength={6000} />
            </Formulario>
          </Abrir>
        )}
      </Secao>

      <Secao titulo="Pendências da obra">
        <Lista vazio="Nenhuma pendência.">
          {pendencias.map((x) => (
            <Item key={x.id} titulo={x.descricao} detalhe={[x.quem_resolve && `Quem resolve: ${x.quem_resolve}`, x.prazo && `até ${data(x.prazo)}`].filter(Boolean).join(", ")} lado={<Selo forte={!x.resolvida}>{x.resolvida ? "Resolvida" : "Aberta"}</Selo>}>
              {participa && <div className="mt-2"><Formulario acao={resolverPendencia.bind(null, x.id, !x.resolvida)} botao={x.resolvida ? "Reabrir" : "Marcar como resolvida"} tipoBotao="secundario" /></div>}
            </Item>
          ))}
        </Lista>
        {participa && (
          <Abrir texto="Nova pendência">
            <Formulario acao={criarPendencia.bind(null, id)} botao="Incluir pendência" limpar>
              <Campo rotulo="O que falta resolver" name="descricao" id="pend" required maxLength={500} />
              <div className="grid gap-5 sm:grid-cols-3">
                <Campo rotulo="Quem resolve" name="quem_resolve" id="pend-quem" maxLength={120} />
                <Campo rotulo="Prazo" name="prazo" id="pend-prazo" type="date" />
                <Selecao rotulo="Visita" name="visita_id" id="pend-visita" opcoes={{ "": "Nenhuma", ...Object.fromEntries(visitas.map((v) => [v.id, data(v.data)])) }} />
              </div>
            </Formulario>
          </Abrir>
        )}
      </Secao>

      <Secao titulo="Quem participa">
        <Lista vazio="Só o responsável técnico participa.">
          {equipe.map((e) => (
            <Item key={e.id} titulo={e.perfis?.nome ?? ""} lado={edita && <Formulario acao={tirarDaEquipe.bind(null, e.id)} botao="Retirar" tipoBotao="secundario" />} />
          ))}
        </Lista>
        {edita && (
          <Abrir texto="Incluir pessoa">
            <Formulario acao={incluirNaEquipe.bind(null, id)} botao="Incluir" tipoBotao="secundario">
              <Selecao rotulo="Pessoa" name="perfil_id" opcoes={{ "": "Escolha", ...Object.fromEntries(pessoas.filter((x) => !naEquipe.has(x.id)).map((x) => [x.id, x.nome])) }} />
            </Formulario>
          </Abrir>
        )}
      </Secao>
    </div>
  );
}
