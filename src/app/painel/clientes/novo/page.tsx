import type { Metadata } from "next";
import { Formulario } from "@/components/formulario";
import { Cabecalho } from "@/components/tela";
import { atendeClientes } from "@/lib/permissoes";
import { exigirFuncao } from "@/lib/sessao";
import { criarCliente } from "../acoes";
import { CamposCliente } from "../campos";

export const metadata: Metadata = { title: "Novo cliente" };

export default async function NovoCliente() {
  await exigirFuncao(atendeClientes);
  return (
    <div className="max-w-3xl">
      <Cabecalho titulo="Novo cliente" volta={["/painel/clientes", "Clientes"]} />
      <div className="border border-tinta bg-white p-5 sm:p-6">
        <Formulario acao={criarCliente} botao="Salvar cliente"><CamposCliente /></Formulario>
      </div>
    </div>
  );
}
