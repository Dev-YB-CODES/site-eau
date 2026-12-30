import type { Metadata } from "next";
import { Campo, Formulario, Marcar, Selecao } from "@/components/formulario";
import { AvisoDrive, Caminho } from "@/components/pasta-drive";
import { BotaoLink, Cabecalho, Item, Lista, parametro, Secao } from "@/components/tela";
import { ler } from "@/lib/banco";
import { caminhoAte, listar, tentar, verConexao } from "@/lib/drive";
import { lerNomeDaPasta } from "@/lib/pastas";
import { exigirAdministrador } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import { importarPastas } from "./acoes";
import { MAXIMO } from "./limite";

export const metadata: Metadata = { title: "Importar pastas do Drive" };

const link = (id: string) => `/painel/projetos/drive?pasta=${id}`;

export default async function ImportarPastas({ searchParams }: PageProps<"/painel/projetos/drive">) {
  await exigirAdministrador();
  const aberta = parametro((await searchParams).pasta);
  const raiz = (await verConexao())?.pasta_id;
  const cabecalho = <Cabecalho titulo="Importar pastas do Drive" volta={["/painel/projetos", "Projetos"]} texto="Abra a pasta em que cada subpasta é um projeto, confira os dados e importe." />;
  if (!raiz) return <>{cabecalho}<BotaoLink href="/painel/configuracoes/drive">Conectar o Google Drive</BotaoLink></>;

  const r = await tentar(async () => {
    const caminho = await caminhoAte(raiz, aberta || raiz);
    return { caminho, ...(await listar(caminho[caminho.length - 1], "pastas")) };
  });
  if (r.erro !== undefined) return <>{cabecalho}<AvisoDrive>{r.erro}</AvisoDrive></>;
  const { caminho, itens, cortado } = r.dado;
  const atual = caminho[caminho.length - 1];

  const db = await supabaseDaSessao();
  const lotes = Array.from({ length: Math.ceil(itens.length / 100) }, (_, i) => itens.slice(i * 100, i * 100 + 100).map((x) => x.id));
  const [tipos, ...achados] = await Promise.all([
    db.from("tipos_projeto").select("nome").eq("ativo", true).order("nome").then(ler),
    ...lotes.map((ids) => db.from("projetos").select("pasta_drive").in("pasta_drive", ids).then(ler)),
  ]);
  const ligadas = new Set(achados.flat().map((p) => p.pasta_drive));
  const novas = itens.filter((i) => !ligadas.has(i.id));
  // Pasta de cima com nome de ano ou número organiza por data, não por cliente.
  const cliente = atual.id !== raiz && !/^\d+$/.test(atual.name.trim()) ? atual.name : undefined;
  const opTipos = { "": "Escolha", ...Object.fromEntries(tipos.map((t) => [t.nome, t.nome])) };

  return (
    <>
      {cabecalho}
      <div className="space-y-10">
        <section>
          <Caminho itens={caminho} link={link} />
          <p className="text-grafite">{itens.length}{cortado && " ou mais"} pastas aqui, {itens.length - novas.length} já ligadas a projetos.</p>
        </section>
        <Secao titulo="Abrir uma subpasta">
          <Lista vazio="Não há subpastas aqui.">
            {itens.map((i) => <Item key={i.id} href={link(i.id)} titulo={i.name} lado={ligadas.has(i.id) && "Já ligada"} />)}
          </Lista>
        </Secao>
        {novas.length > 0 && (
          <Secao titulo="Transformar em projetos">
            <p className="mb-4 max-w-prose">Marque as pastas que são projetos. Código, cliente e nome foram lidos no nome da pasta: corrija o que for preciso. Se o código já existir no sistema, o projeto só recebe a pasta. Sem código, o sistema cria um.</p>
            <Formulario key={novas.map((n) => n.id).join()} acao={importarPastas.bind(null, atual.id)} botao="Importar marcadas">
              <Selecao rotulo="Os projetos entram como" name="situacao" opcoes={{ em_andamento: "Em andamento, com as etapas do tipo", concluido: "Concluídos, sem etapas" }} />
              <ul className="border-t-2 border-tinta bg-white">
                {novas.slice(0, MAXIMO).map((i) => {
                  const s = lerNomeDaPasta(i.name, cliente);
                  return (
                    <li key={i.id} className="border-b border-linha p-4">
                      <Marcar rotulo={i.name} name="pasta" value={i.id} />
                      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        <Campo rotulo="Código" name={`codigo-${i.id}`} defaultValue={s.codigo} maxLength={40} />
                        <Campo rotulo="Cliente" name={`cliente-${i.id}`} defaultValue={s.cliente} maxLength={160} />
                        <Campo rotulo="Nome do projeto" name={`nome-${i.id}`} defaultValue={s.nome} maxLength={160} />
                        <Selecao rotulo="Tipo" name={`tipo-${i.id}`} opcoes={opTipos} />
                        <Campo rotulo="Ano" name={`ano-${i.id}`} defaultValue={s.ano ?? ""} inputMode="numeric" maxLength={4} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Formulario>
            {novas.length > MAXIMO && <p className="mt-3 text-sm text-grafite">Mostrando {MAXIMO} de {novas.length}. As próximas aparecem depois de importar estas.</p>}
          </Secao>
        )}
      </div>
    </>
  );
}
