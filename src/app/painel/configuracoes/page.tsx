import type { Metadata } from "next";
import { AreaTexto, Campo, Formulario, Selecao } from "@/components/formulario";
import { Abrir, BotaoLink, Cabecalho, Caixa, Item, Lista, Selo } from "@/components/tela";
import { ler } from "@/lib/banco";
import { exigirAdministrador } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import type { Linha } from "@/lib/supabase/tipos";
import { salvarTipo } from "./acoes";

export const metadata: Metadata = { title: "Configurações" };

export default async function Configuracoes() {
  await exigirAdministrador();
  const tipos = ler(await (await supabaseDaSessao()).from("tipos_projeto").select("*").order("nome"));
  return (
    <>
      <Cabecalho titulo="Tipos de projeto" texto="Cada projeto novo nasce com as etapas do seu tipo. Mudar aqui não altera projetos já criados.">
        <BotaoLink tipo="secundario" href="/painel/configuracoes/drive">Google Drive</BotaoLink>
      </Cabecalho>
      <div className="grid gap-10 xl:grid-cols-[1fr_22rem]">
        <Lista vazio="Nenhum tipo cadastrado.">
          {tipos.map((t) => (
            <Item key={t.id} titulo={t.nome} detalhe={t.etapas.join(", ") || "Sem etapas"} lado={!t.ativo && <Selo>Fora de uso</Selo>}>
              <Abrir texto="Editar"><Formulario acao={salvarTipo.bind(null, t.id)} botao="Salvar tipo" tipoBotao="secundario"><Campos t={t} /></Formulario></Abrir>
            </Item>
          ))}
        </Lista>
        <Caixa titulo="Novo tipo"><Formulario acao={salvarTipo.bind(null, null)} botao="Criar tipo" limpar><Campos /></Formulario></Caixa>
      </div>
    </>
  );
}

function Campos({ t }: { t?: Linha<"tipos_projeto"> }) {
  const id = t?.id ?? "novo";
  return (
    <>
      <Campo rotulo="Nome" name="nome" id={`nome-${id}`} required maxLength={80} defaultValue={t?.nome} />
      <AreaTexto rotulo="Etapas, uma por linha" name="etapas" id={`etapas-${id}`} rows={7} defaultValue={t?.etapas.join("\n")} />
      <Selecao rotulo="Uso" name="ativo" id={`ativo-${id}`} opcoes={{ sim: "Em uso", nao: "Fora de uso" }} defaultValue={t && !t.ativo ? "nao" : "sim"} />
    </>
  );
}
