import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Campo, Formulario } from "@/components/formulario";
import { LigarPasta, PastaDrive } from "@/components/pasta-drive";
import { Abrir, BotaoLink, Cabecalho, Ficha, Item, Lista, parametro, Secao, Selo } from "@/components/tela";
import { ler } from "@/lib/banco";
import { atendeClientes, criaProjetos, ehAdministrador, ehEscritorio } from "@/lib/permissoes";
import { idDaRota } from "@/lib/rota";
import { exigirPerfil } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import { documento, moeda, SITUACAO_PROJETO, SITUACAO_PROPOSTA, TIPO_PESSOA } from "@/lib/textos";
import { formatarTelefone } from "@/lib/validacao";
import { ativarAcessoCliente, ativarCliente, liberarAcesso, novoLinkCliente, salvarCliente } from "../acoes";
import { CamposCliente } from "../campos";

export const metadata: Metadata = { title: "Cliente" };

export default async function Cliente({ params, searchParams }: PageProps<"/painel/clientes/[id]">) {
  const eu = await exigirPerfil();
  const id = await idDaRota(params);
  const db = await supabaseDaSessao();
  const escritorio = ehEscritorio(eu.funcao);
  const [c, projetos, propostas, acessos] = await Promise.all([
    db.from("clientes").select("*").eq("id", id).maybeSingle().then(ler),
    db.from("projetos").select("id, codigo, nome, situacao").eq("cliente_id", id).order("criado_em", { ascending: false }).limit(200).then(ler),
    escritorio ? db.from("propostas").select("id, numero, titulo, situacao, proposta_itens(valor_centavos)").eq("cliente_id", id).order("criado_em", { ascending: false }).then(ler) : null,
    escritorio ? db.from("acessos_cliente").select("*").eq("cliente_id", id).order("nome").then(ler) : null,
  ]);
  if (!c) notFound();
  const edita = atendeClientes(eu.funcao);

  return (
    <div className="space-y-10">
      <Cabecalho titulo={c.nome} volta={["/painel/clientes", "Clientes"]} texto={!c.ativo && <Selo>Arquivado</Selo>}>
        {criaProjetos(eu.funcao) && <BotaoLink href={`/painel/projetos/novo?cliente=${id}`}>Novo projeto</BotaoLink>}
        {escritorio && <BotaoLink tipo="secundario" href={`/painel/propostas?cliente=${id}`}>Nova proposta</BotaoLink>}
      </Cabecalho>
      <section>
        <Ficha itens={[
          ["Tipo", TIPO_PESSOA[c.tipo]], ["CPF ou CNPJ", documento(c.documento)], ["Pessoa de contato", c.contato],
          ["Telefone", c.telefone && <a className="underline" href={`https://wa.me/55${c.telefone}`}>{formatarTelefone(c.telefone)}</a>],
          ["E-mail", c.email], ["Endereço", c.endereco], ["Observações internas", c.observacoes],
        ]} />
        {edita && (
          <Abrir texto="Editar cadastro">
            <Formulario acao={salvarCliente.bind(null, id)} botao="Salvar cliente"><CamposCliente c={c} /></Formulario>
            <div className="mt-6 border-t border-linha pt-5">
              <Formulario acao={ativarCliente.bind(null, id, !c.ativo)} botao={c.ativo ? "Arquivar cliente" : "Reativar cliente"} tipoBotao="secundario" />
            </div>
          </Abrir>
        )}
      </section>
      <Secao titulo="Projetos">
        <Lista vazio="Nenhum projeto deste cliente.">
          {projetos.map((p) => <Item key={p.id} href={`/painel/projetos/${p.id}`} titulo={`${p.codigo} ${p.nome}`} lado={SITUACAO_PROJETO[p.situacao]} />)}
        </Lista>
      </Secao>
      {/* A pasta do cliente pode ter vários projetos: só quem vê todos os projetos abre. */}
      {escritorio && (c.pasta_drive || ehAdministrador(eu.funcao)) && (
        <Secao titulo="Pasta no Google Drive" id="drive">
          {c.pasta_drive
            ? <Suspense fallback={<p className="text-grafite">Abrindo a pasta…</p>}><PastaDrive raiz={c.pasta_drive} atual={parametro((await searchParams).pasta)} base={`/painel/clientes/${id}`} /></Suspense>
            : <p className="text-grafite">Nenhuma pasta do Drive ligada a este cliente.</p>}
          {ehAdministrador(eu.funcao) && <LigarPasta tabela="clientes" id={id} pasta={c.pasta_drive} />}
        </Secao>
      )}
      {propostas && (
        <Secao titulo="Propostas">
          <Lista vazio="Nenhuma proposta para este cliente.">
            {propostas.map((p) => (
              <Item key={p.id} href={`/painel/propostas/${p.id}`} titulo={`${p.numero} ${p.titulo}`} detalhe={moeda(p.proposta_itens.reduce((t, i) => t + i.valor_centavos, 0))} lado={SITUACAO_PROPOSTA[p.situacao]} />
            ))}
          </Lista>
        </Secao>
      )}
      {acessos && (
        <Secao titulo="Área do cliente">
          <p className="mb-4 max-w-prose text-grafite">Quem tem acesso vê o andamento dos projetos deste cliente e baixa os arquivos liberados. Não vê valores nem observações internas.</p>
          <Lista vazio="Ninguém tem acesso ainda.">
            {acessos.map((a) => (
              <Item key={a.id} titulo={a.nome} detalhe={a.email} lado={!a.ativo && <Selo forte>Sem acesso</Selo>}>
                {ehAdministrador(eu.funcao) && (
                  <Abrir texto="Gerenciar acesso">
                    <div className="space-y-5">
                      {a.ativo && <Formulario acao={novoLinkCliente.bind(null, a.id)} botao="Gerar link de senha" tipoBotao="secundario" />}
                      <Formulario acao={ativarAcessoCliente.bind(null, a.id, !a.ativo)} botao={a.ativo ? "Desativar acesso" : "Reativar acesso"} tipoBotao="secundario" />
                    </div>
                  </Abrir>
                )}
              </Item>
            ))}
          </Lista>
          {ehAdministrador(eu.funcao) && (
            <Abrir texto="Dar acesso a uma pessoa">
              <Formulario acao={liberarAcesso.bind(null, id)} botao="Criar acesso">
                <Campo rotulo="Nome" name="nome" id="acesso-nome" required maxLength={120} />
                <Campo rotulo="E-mail" name="email" id="acesso-email" type="email" required />
              </Formulario>
            </Abrir>
          )}
        </Secao>
      )}
    </div>
  );
}
