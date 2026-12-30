import type { Metadata } from "next";
import { Formulario } from "@/components/formulario";
import { BotaoLink, Cabecalho, parametro } from "@/components/tela";
import { criaProjetos, ehAdministrador } from "@/lib/permissoes";
import { opcoesClientes, opcoesTecnicos, opcoesTipos } from "@/lib/opcoes";
import { exigirFuncao } from "@/lib/sessao";
import { criarProjeto } from "../acoes";
import { CamposProjeto } from "../campos";

export const metadata: Metadata = { title: "Novo projeto" };

export default async function NovoProjeto({ searchParams }: PageProps<"/painel/projetos/novo">) {
  const eu = await exigirFuncao(criaProjetos);
  const cliente = parametro((await searchParams).cliente);
  const [clientes, tipos, tecnicos] = await Promise.all([opcoesClientes(), opcoesTipos(), ehAdministrador(eu.funcao) ? opcoesTecnicos() : undefined]);
  return (
    <div className="max-w-3xl">
      <Cabecalho titulo="Novo projeto" texto="O código e as etapas são criados sozinhos, conforme o tipo." volta={["/painel/projetos", "Projetos"]} />
      {clientes.length === 1 ? (
        <div className="space-y-4">
          <p>Cadastre primeiro o cliente do projeto.</p>
          <BotaoLink href="/painel/clientes/novo">Novo cliente</BotaoLink>
        </div>
      ) : (
        <div className="border border-tinta bg-white p-5 sm:p-6">
          <Formulario acao={criarProjeto} botao="Criar projeto">
            <CamposProjeto clientes={Object.fromEntries(clientes)} tipos={tipos} tecnicos={tecnicos} cliente={cliente} />
          </Formulario>
        </div>
      )}
    </div>
  );
}
