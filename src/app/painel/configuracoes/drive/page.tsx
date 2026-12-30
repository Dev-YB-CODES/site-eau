import type { Metadata } from "next";
import { Campo, Formulario } from "@/components/formulario";
import { Abrir, BotaoLink, Cabecalho, Secao, Selo } from "@/components/tela";
import { verConexao } from "@/lib/drive";
import { exigirAdministrador } from "@/lib/sessao";
import { desligarDrive, enviarChave, escolherPasta, testarConexao } from "./acoes";

export const metadata: Metadata = { title: "Google Drive" };

const Externo = ({ href, children }: { href: string; children: string }) => (
  <a href={href} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-4">{children}</a>
);

export default async function Drive() {
  await exigirAdministrador();
  const c = await verConexao();
  const situacao = !c ? "Não conectado" : c.pasta_id ? "Conectado" : "Falta escolher a pasta";
  return (
    <div className="max-w-3xl space-y-12">
      <Cabecalho titulo="Google Drive" volta={["/painel/configuracoes", "Configurações"]} texto="O sistema mostra as pastas do Drive nos projetos e importa os que já existem. Ele só lê: nada é alterado no Drive.">
        <Selo forte={Boolean(c?.pasta_id)}>{situacao}</Selo>
      </Cabecalho>

      <Secao titulo="1. Conta de acesso">
        {c && <p className="mb-3">Conta conectada: <strong className="break-all">{c.conta_email}</strong></p>}
        <Abrir texto={c ? "Trocar a conta ou a chave" : "Como criar a conta"}>
          <ol className="mb-6 list-decimal space-y-2 pl-5">
            <li>Entre no <Externo href="https://console.cloud.google.com/projectcreate">Google Cloud</Externo> com uma conta da empresa e crie um projeto. Não é preciso cadastrar cartão.</li>
            <li>Ative a <Externo href="https://console.cloud.google.com/apis/library/drive.googleapis.com">Google Drive API</Externo> nesse projeto.</li>
            <li>Em <Externo href="https://console.cloud.google.com/iam-admin/serviceaccounts">Contas de serviço</Externo>, crie uma conta, por exemplo &quot;sistema-eau&quot;. Não dê nenhum papel a ela.</li>
            <li>Abra a conta, vá em Chaves, Adicionar chave, Criar nova chave, e escolha JSON. O navegador baixa um arquivo.</li>
            <li>Envie esse arquivo abaixo e depois apague-o do computador. Ele dá acesso às pastas compartilhadas.</li>
          </ol>
          <p className="mb-6 text-sm text-grafite">Se o Google não deixar criar a chave, a regra é do Google Workspace da empresa. Peça ao administrador do Workspace para liberar a criação de chaves de contas de serviço nesse projeto.</p>
          <Formulario acao={enviarChave} botao="Conectar conta" limpar>
            <Campo rotulo="Arquivo da chave (.json)" name="chave" type="file" accept=".json,application/json" required ajuda="A chave é testada no Google e guardada cifrada. Ela não aparece mais em nenhuma tela." />
          </Formulario>
        </Abrir>
      </Secao>

      {c && (
        <Secao titulo="2. Pasta principal">
          <p className="mb-3">No Drive, abra a pasta que reúne os projetos, clique em Compartilhar e inclua <strong className="break-all">{c.conta_email}</strong> como <strong>Leitor</strong>. Compartilhe só essa pasta: o sistema não enxerga o resto.</p>
          {c.pasta_id && <p className="mb-3">Pasta atual: <strong>{c.pasta_nome}</strong></p>}
          <Formulario acao={escolherPasta} botao={c.pasta_id ? "Trocar pasta" : "Salvar pasta"} tipoBotao={c.pasta_id ? "secundario" : "principal"} limpar>
            <Campo rotulo="Link da pasta" name="pasta" required maxLength={500} placeholder="https://drive.google.com/drive/folders/…" ajuda="Copie o endereço que aparece no navegador com a pasta aberta." />
          </Formulario>
          <p className="mt-4 text-sm text-grafite">Se o Drive não deixar compartilhar com esse e-mail, o administrador do Google Workspace precisa permitir o compartilhamento para fora da empresa.</p>
        </Secao>
      )}

      {c?.pasta_id && (
        <Secao titulo="3. Trazer o que já existe">
          <div className="mb-6 flex flex-wrap gap-3">
            <BotaoLink href="/painel/projetos/drive">Importar pastas de projetos</BotaoLink>
            <BotaoLink tipo="secundario" href="/painel/projetos/importar/drive">Importar de uma planilha</BotaoLink>
          </div>
          <Formulario acao={testarConexao} botao="Testar conexão" tipoBotao="secundario" />
        </Secao>
      )}

      {c && (
        <Secao titulo="Desconectar">
          <p className="mb-3">Apaga a chave guardada. As ligações entre pastas e projetos continuam salvas. Para cortar o acesso de vez, retire também o compartilhamento no Drive.</p>
          <Formulario acao={desligarDrive} botao="Desconectar o Google Drive" tipoBotao="secundario" />
        </Secao>
      )}
    </div>
  );
}
