import type { Metadata } from "next";
import { AreaTexto, Campo, Formulario, Selecao } from "@/components/formulario";
import { Abrir, Cabecalho, Caixa, Item, Lista, Selo } from "@/components/tela";
import { ler } from "@/lib/banco";
import { atendeClientes, ehEscritorio } from "@/lib/permissoes";
import { exigirFuncao } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import type { Linha } from "@/lib/supabase/tipos";
import { data, PUBLICACAO, SITUACAO_TURMA } from "@/lib/textos";
import { salvarCurso, salvarTurma } from "./acoes";

export const metadata: Metadata = { title: "Treinamentos" };

export default async function Treinamentos() {
  const eu = await exigirFuncao(atendeClientes);
  const edita = ehEscritorio(eu.funcao);
  const cursos = ler(
    await (await supabaseDaSessao()).from("cursos").select("*, turmas(*, inscricoes(id, cancelada))").order("titulo").order("inicio", { referencedTable: "turmas", ascending: false }),
  );
  return (
    <>
      <Cabecalho titulo="Treinamentos" texto="Cursos publicados aparecem no site, com as turmas abertas." />
      <div className="grid gap-10 xl:grid-cols-[1fr_22rem]">
        <Lista vazio="Nenhum curso cadastrado.">
          {cursos.map((c) => (
            <Item key={c.id} titulo={c.titulo} detalhe={`${c.carga_horaria} horas. ${c.resumo}`} lado={<Selo forte={c.situacao === "publicado"}>{PUBLICACAO[c.situacao]}</Selo>}>
              <ul className="mt-2 ml-1 border-l-4 border-linha pl-4">
                {c.turmas.map((t) => {
                  const n = t.inscricoes.filter((i) => !i.cancelada).length;
                  return <Item key={t.id} href={`/painel/treinamentos/turmas/${t.id}`} titulo={`Turma de ${data(t.inicio)}`} detalhe={`${n}${t.vagas ? ` de ${t.vagas}` : ""} ${n === 1 && !t.vagas ? "inscrição" : "inscrições"}`} lado={SITUACAO_TURMA[t.situacao]} />;
                })}
              </ul>
              {edita && (
                <div className="grid gap-x-6 lg:grid-cols-2">
                  <Abrir texto="Editar curso"><Formulario acao={salvarCurso.bind(null, c.id)} botao="Salvar curso" tipoBotao="secundario"><CamposCurso c={c} /></Formulario></Abrir>
                  <Abrir texto="Nova turma"><Formulario acao={salvarTurma.bind(null, null, c.id)} botao="Criar turma" limpar><CamposTurma id={`nova-${c.id}`} /></Formulario></Abrir>
                </div>
              )}
            </Item>
          ))}
        </Lista>
        {edita && <Caixa titulo="Novo curso"><Formulario acao={salvarCurso.bind(null, null)} botao="Criar curso" limpar><CamposCurso /></Formulario></Caixa>}
      </div>
    </>
  );
}

function CamposCurso({ c }: { c?: Linha<"cursos"> }) {
  const id = c?.id ?? "novo";
  return (
    <>
      <Campo rotulo="Título" name="titulo" id={`ct-${id}`} required maxLength={120} defaultValue={c?.titulo} />
      <Campo rotulo="Resumo" name="resumo" id={`cr-${id}`} required maxLength={240} defaultValue={c?.resumo} />
      <Campo rotulo="Carga horária" name="carga_horaria" id={`cc-${id}`} type="number" min={1} max={1000} required defaultValue={c?.carga_horaria} />
      <AreaTexto rotulo="Conteúdo do curso" name="descricao" id={`cd-${id}`} maxLength={6000} defaultValue={c?.descricao ?? ""} />
      <Selecao rotulo="Situação" name="situacao" id={`cs-${id}`} opcoes={PUBLICACAO} defaultValue={c?.situacao ?? "rascunho"} />
    </>
  );
}

function CamposTurma({ id }: { id: string }) {
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo rotulo="Início" name="inicio" id={`i-${id}`} type="date" required />
        <Campo rotulo="Fim" name="fim" id={`f-${id}`} type="date" required />
        <Campo rotulo="Horário" name="horario" id={`h-${id}`} maxLength={120} />
        <Campo rotulo="Vagas" name="vagas" id={`v-${id}`} inputMode="numeric" />
      </div>
      <Campo rotulo="Local" name="local" id={`l-${id}`} maxLength={200} />
      <Campo rotulo="Quem ensina" name="instrutor" id={`p-${id}`} maxLength={120} />
      <input type="hidden" name="situacao" value="aberta" />
    </>
  );
}
