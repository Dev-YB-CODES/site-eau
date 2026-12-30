import type { Metadata } from "next";
import { Campo, Formulario, Marcar } from "@/components/formulario";
import { BotaoLink, Cabecalho } from "@/components/tela";
import { exigirAdministrador } from "@/lib/sessao";
import { importar } from "./acoes";

export const metadata: Metadata = { title: "Importar projetos antigos" };

export default async function Importar() {
  await exigirAdministrador();
  return (
    <div className="max-w-2xl">
      <Cabecalho titulo="Importar projetos antigos" volta={["/painel/projetos", "Projetos"]}>
        <BotaoLink tipo="secundario" href="/painel/projetos/drive">Pastas do Drive</BotaoLink>
        <BotaoLink tipo="secundario" href="/painel/projetos/importar/drive">Planilha do Drive</BotaoLink>
      </Cabecalho>
      <div className="mb-8 space-y-3">
        <p>No Excel, monte uma planilha com estas colunas na primeira linha e salve como CSV:</p>
        <p className="overflow-x-auto bg-papel p-4 font-mono text-sm whitespace-pre">codigo;cliente;tipo;ano;local{"\n"}1995-014;Maria Exemplo;Arquitetura;1995;Caixa 3</p>
        <p>Ano e local podem ficar vazios. Clientes e tipos que ainda não existem são criados. Os projetos entram como concluídos e sem etapas. Se houver qualquer erro, nada é importado.</p>
      </div>
      <div className="border border-tinta bg-white p-5 sm:p-6">
        <Formulario acao={importar} botao="Enviar planilha">
          <Campo rotulo="Planilha CSV" name="planilha" type="file" accept=".csv,text/csv" required ajuda="Até 5.000 linhas por vez." />
          <Marcar rotulo="Importar de verdade (sem marcar, só confere)" name="confirmar" value="sim" />
        </Formulario>
      </div>
    </div>
  );
}
