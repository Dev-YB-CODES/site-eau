import type { Metadata } from "next";
import { Formulario, Marcar, Selecao } from "@/components/formulario";
import { AvisoDrive, Caminho } from "@/components/pasta-drive";
import { BotaoLink, Cabecalho, Item, Lista, parametro } from "@/components/tela";
import { baixarPlanilha, caminhoAte, ehPasta, ehPlanilha, listar, tentar, verConexao } from "@/lib/drive";
import { COLUNAS, decodificar, lerTitulos } from "@/lib/planilha";
import { exigirAdministrador } from "@/lib/sessao";
import { importarDoDrive } from "../acoes";

export const metadata: Metadata = { title: "Importar planilha do Drive" };

const link = (id: string) => `/painel/projetos/importar/drive?abrir=${id}`;
const ROTULOS: Record<keyof typeof COLUNAS, string> = {
  codigo: "Código do projeto", cliente: "Cliente", tipo: "Tipo de projeto", ano: "Ano (opcional)", local_arquivo: "Local do arquivo em papel (opcional)",
};

export default async function PlanilhaDoDrive({ searchParams }: PageProps<"/painel/projetos/importar/drive">) {
  await exigirAdministrador();
  const abrir = parametro((await searchParams).abrir);
  const raiz = (await verConexao())?.pasta_id;
  const cabecalho = <Cabecalho titulo="Importar planilha do Drive" volta={["/painel/projetos/importar", "Importar projetos antigos"]} texto="Escolha uma Planilha Google ou um arquivo CSV com a lista de projetos." />;
  if (!raiz) return <>{cabecalho}<BotaoLink href="/painel/configuracoes/drive">Conectar o Google Drive</BotaoLink></>;

  const r = await tentar(async () => {
    const caminho = await caminhoAte(raiz, abrir || raiz);
    const atual = caminho[caminho.length - 1];
    return ehPasta(atual)
      ? { caminho, pasta: await listar(atual) }
      : { caminho, titulos: lerTitulos(decodificar(await baixarPlanilha(atual))) };
  });
  if (r.erro !== undefined) return <>{cabecalho}<AvisoDrive>{r.erro}</AvisoDrive></>;
  const { caminho, pasta, titulos } = r.dado;

  if (pasta) {
    const itens = pasta.itens.filter((i) => ehPasta(i) || ehPlanilha(i));
    return (
      <>
        {cabecalho}
        <Caminho itens={caminho} link={link} />
        <Lista vazio="Nenhuma subpasta ou planilha aqui. Arquivo do Excel: abra no Google e salve como Planilha Google.">
          {itens.map((i) => <Item key={i.id} href={link(i.id)} titulo={i.name} detalhe={ehPasta(i) ? "Pasta" : "Planilha"} />)}
        </Lista>
      </>
    );
  }
  const opcoes = { "-1": "Não tem", ...Object.fromEntries(titulos.titulos.map((t, i) => [i, t || `Coluna ${i + 1}, sem título`])) };
  return (
    <div className="max-w-2xl">
      {cabecalho}
      <Caminho itens={caminho} link={link} />
      <p className="mb-5">Diga qual coluna da primeira aba é qual. A primeira linha precisa ter os títulos. Os projetos entram como concluídos e sem etapas. Se houver qualquer erro, nada é importado.</p>
      <Formulario key={caminho.at(-1)?.id} acao={importarDoDrive.bind(null, caminho[caminho.length - 1].id)} botao="Conferir planilha">
        {(Object.keys(ROTULOS) as (keyof typeof ROTULOS)[]).map((k) => (
          <Selecao key={k} rotulo={ROTULOS[k]} name={k} opcoes={opcoes} defaultValue={titulos.palpite[k]} />
        ))}
        <Marcar rotulo="Importar de verdade (sem marcar, só confere)" name="confirmar" value="sim" />
      </Formulario>
    </div>
  );
}
