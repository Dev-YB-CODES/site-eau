import type { Metadata } from "next";
import Link from "next/link";
import { Formulario, Selecao } from "@/components/formulario";
import { Abrir, BotaoLink, Cabecalho, Item, Lista, Paginas, paginar, parametro, Selo } from "@/components/tela";
import { ler } from "@/lib/banco";
import { atendeClientes, ehAdministrador } from "@/lib/permissoes";
import { exigirFuncao } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import { ASSUNTO, chaves, data, SITUACAO_CONTATO } from "@/lib/textos";
import { formatarTelefone } from "@/lib/validacao";
import { atualizarContato, converterContato, excluirContato } from "./acoes";

export const metadata: Metadata = { title: "Contatos do site" };

export default async function Contatos({ searchParams }: PageProps<"/painel/contatos">) {
  const eu = await exigirFuncao(atendeClientes);
  const p = await searchParams;
  const { pagina, de, ate } = paginar(p.pagina);
  const situacao = chaves(SITUACAO_CONTATO).find((s) => s === parametro(p.situacao));
  const db = await supabaseDaSessao();
  let busca = db.from("contatos_site").select("*", { count: "exact" });
  busca = situacao ? busca.eq("situacao", situacao) : busca.in("situacao", ["novo", "em_atendimento"]);
  const [r, equipe] = await Promise.all([
    busca.order("criado_em", { ascending: false }).range(de, ate),
    db.from("perfis").select("id, nome").eq("ativo", true).neq("funcao", "projetista").order("nome").then(ler),
  ]);
  const contatos = ler(r);
  const pessoas = { "": "Ninguém ainda", ...Object.fromEntries(equipe.map((e) => [e.id, e.nome])) };

  return (
    <>
      <Cabecalho titulo="Contatos do site" texto="Mensagens enviadas pelo formulário da página de contato." />
      <nav aria-label="Filtrar" className="mb-6 flex flex-wrap gap-1 border-b border-linha">
        {[["", "Em aberto"], ["convertido", "Viraram clientes"], ["arquivado", "Arquivados"]].map(([v, t]) => (
          <Link
            key={v}
            href={v ? `?situacao=${v}` : "/painel/contatos"}
            aria-current={(situacao ?? "") === v ? "page" : undefined}
            className="inline-flex min-h-11 items-center border-b-2 border-transparent px-3.5 text-sm font-medium text-grafite transition-colors duration-150 hover:text-tinta aria-[current=page]:border-b-laranja aria-[current=page]:font-semibold aria-[current=page]:text-tinta"
          >
            {t}
          </Link>
        ))}
      </nav>
      <Lista vazio="Nenhum contato aqui.">
        {contatos.map((c) => (
          <Item key={c.id} titulo={c.nome} detalhe={`${ASSUNTO[c.assunto]}, ${data(c.criado_em)}`} lado={<Selo forte={c.situacao === "novo"}>{SITUACAO_CONTATO[c.situacao]}</Selo>}>
            <p className="mt-2 max-w-prose break-words whitespace-pre-line">{c.mensagem}</p>
            <p className="mt-2 flex flex-wrap gap-x-5 font-semibold">
              <a href={`https://wa.me/55${c.telefone}`} className="inline-flex min-h-11 items-center underline underline-offset-4">WhatsApp {formatarTelefone(c.telefone)}</a>
              {c.email && <a href={`mailto:${c.email}`} className="inline-flex min-h-11 items-center underline underline-offset-4">{c.email}</a>}
            </p>
            {c.cliente_id ? (
              <div className="mt-2"><BotaoLink tipo="secundario" href={`/painel/clientes/${c.cliente_id}`}>Abrir cliente</BotaoLink></div>
            ) : (
              <Abrir texto="Atender">
                <div className="grid gap-6 sm:grid-cols-2">
                  <Formulario acao={atualizarContato.bind(null, c.id)} botao="Salvar" tipoBotao="secundario">
                    <Selecao rotulo="Situação" name="situacao" id={`s-${c.id}`} defaultValue={c.situacao} opcoes={{ novo: "Novo", em_atendimento: "Em atendimento", arquivado: "Arquivado" }} />
                    <Selecao rotulo="Quem atende" name="responsavel_id" id={`r-${c.id}`} defaultValue={c.responsavel_id ?? ""} opcoes={pessoas} />
                  </Formulario>
                  <div className="space-y-6">
                    <Formulario acao={converterContato.bind(null, c.id)} botao="Transformar em cliente" />
                    {ehAdministrador(eu.funcao) && (
                      <Formulario acao={excluirContato.bind(null, c.id)} botao="Apagar de vez" tipoBotao="secundario">
                        <p className="text-sm">Use quando a pessoa pedir para apagar os dados. Não dá para desfazer.</p>
                      </Formulario>
                    )}
                  </div>
                </div>
              </Abrir>
            )}
          </Item>
        ))}
      </Lista>
      <Paginas pagina={pagina} total={r.count ?? 0} filtros={situacao ? { situacao } : {}} />
    </>
  );
}
