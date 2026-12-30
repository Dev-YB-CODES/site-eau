import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Campo, Formulario, Marcar, Selecao } from "@/components/formulario";
import { IconeDownload } from "@/components/icones";
import { Abrir, Cabecalho, Caixa, Ficha, Item, Lista, Selo } from "@/components/tela";
import { ler } from "@/lib/banco";
import { atendeClientes, ehEscritorio } from "@/lib/permissoes";
import { idDaRota } from "@/lib/rota";
import { exigirFuncao } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import { data, SITUACAO_TURMA } from "@/lib/textos";
import { formatarTelefone } from "@/lib/validacao";
import { inscrever, salvarInscricao, salvarTurma } from "../../acoes";

export const metadata: Metadata = { title: "Turma" };

export default async function Turma({ params }: PageProps<"/painel/treinamentos/turmas/[id]">) {
  const eu = await exigirFuncao(atendeClientes);
  const id = await idDaRota(params);
  const t = ler(await (await supabaseDaSessao()).from("turmas").select("*, cursos(titulo), inscricoes(*)").eq("id", id).order("nome", { referencedTable: "inscricoes" }).maybeSingle());
  if (!t) notFound();
  const edita = ehEscritorio(eu.funcao);
  const ativas = t.inscricoes.filter((i) => !i.cancelada).length;
  return (
    <div className="space-y-10">
      <Cabecalho titulo={t.cursos?.titulo ?? "Turma"} volta={["/painel/treinamentos", "Treinamentos"]} texto={`Turma de ${data(t.inicio)}`}>
        <Selo forte={t.situacao === "aberta"}>{SITUACAO_TURMA[t.situacao]}</Selo>
      </Cabecalho>
      <section>
        <Ficha itens={[["Período", `${data(t.inicio)} a ${data(t.fim)}`], ["Horário", t.horario], ["Local", t.local], ["Quem ensina", t.instrutor], ["Inscrições", t.vagas ? `${ativas} de ${t.vagas} vagas` : String(ativas)]]} />
        {edita && (
          <Abrir texto="Editar turma">
            <Formulario acao={salvarTurma.bind(null, id, t.curso_id)} botao="Salvar turma" tipoBotao="secundario">
              <div className="grid gap-5 sm:grid-cols-2">
                <Campo rotulo="Início" name="inicio" type="date" required defaultValue={t.inicio} />
                <Campo rotulo="Fim" name="fim" type="date" required defaultValue={t.fim} />
                <Campo rotulo="Horário" name="horario" maxLength={120} defaultValue={t.horario ?? ""} />
                <Campo rotulo="Vagas" name="vagas" inputMode="numeric" defaultValue={t.vagas ?? ""} />
                <Campo rotulo="Local" name="local" maxLength={200} defaultValue={t.local ?? ""} />
                <Campo rotulo="Quem ensina" name="instrutor" maxLength={120} defaultValue={t.instrutor ?? ""} />
                <Selecao rotulo="Situação" name="situacao" opcoes={SITUACAO_TURMA} defaultValue={t.situacao} />
              </div>
            </Formulario>
          </Abrir>
        )}
      </section>
      <div className="grid gap-10 xl:grid-cols-[1fr_22rem]">
        <section>
          <h2 className="mb-1 text-xl font-bold">Participantes</h2>
          <p className="mb-4 text-grafite">O certificado sai para quem teve 75% de presença ou mais, depois que a turma for marcada como concluída.</p>
          <Lista vazio="Ninguém inscrito ainda.">
            {t.inscricoes.map((i) => {
              const certificado = !i.cancelada && t.situacao === "concluida" && (i.presenca ?? 0) >= 75;
              return (
                <Item key={i.id} titulo={i.nome} detalhe={[formatarTelefone(i.telefone), i.email, i.presenca !== null && `presença de ${i.presenca}%`].filter(Boolean).join(" · ")}
                  lado={i.cancelada ? <Selo>Cancelada</Selo> : certificado && <a href={`/painel/treinamentos/certificado/${i.id}`} className="inline-flex min-h-11 items-center gap-2 border border-linha bg-papel/60 px-3.5 text-sm font-semibold text-tinta transition-colors duration-150 hover:border-laranja hover:bg-laranja"><IconeDownload className="size-4" />Certificado<span className="sr-only"> de {i.nome}</span></a>}>
                  {edita && (
                    <Abrir texto="Editar">
                      <Formulario acao={salvarInscricao.bind(null, i.id)} botao="Salvar" tipoBotao="secundario">
                        <Campo rotulo="Nome no certificado" name="nome" id={`n-${i.id}`} required maxLength={120} defaultValue={i.nome} />
                        <Campo rotulo="Presença, em %" name="presenca" id={`p-${i.id}`} inputMode="numeric" defaultValue={i.presenca ?? ""} />
                        <Marcar rotulo="Inscrição cancelada" name="cancelada" value="sim" defaultChecked={i.cancelada} />
                      </Formulario>
                    </Abrir>
                  )}
                </Item>
              );
            })}
          </Lista>
        </section>
        {edita && t.situacao === "aberta" && (
          <Caixa titulo="Nova inscrição">
            <Formulario acao={inscrever.bind(null, id)} botao="Inscrever" limpar>
              {t.vagas !== null && ativas >= t.vagas && <p className="border-l-4 border-erro pl-3 font-medium text-erro">As vagas acabaram.</p>}
              <Campo rotulo="Nome completo" name="nome" id="insc-nome" required maxLength={120} />
              <Campo rotulo="Telefone com DDD" name="telefone" id="insc-tel" type="tel" />
              <Campo rotulo="E-mail" name="email" id="insc-email" type="email" />
            </Formulario>
          </Caixa>
        )}
      </div>
    </div>
  );
}
