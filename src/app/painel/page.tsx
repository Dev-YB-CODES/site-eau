import Link from "next/link";
import { Cabecalho, Item, Lista, Secao, Selo } from "@/components/tela";
import { ler } from "@/lib/banco";
import { atendeClientes, ehAdministrador, ehEscritorio } from "@/lib/permissoes";
import { exigirPerfil } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import { data, hoje, moeda, SITUACAO_CONTATO } from "@/lib/textos";

export default async function Painel() {
  const eu = await exigirPerfil();
  const db = await supabaseDaSessao();
  const dia = hoje();
  const [tarefas, projetos, contatos, dinheiro, fatores] = await Promise.all([
    db.from("tarefas").select("id, titulo, prazo, projeto_id, projetos(codigo, nome)").eq("responsavel_id", eu.id).neq("situacao", "feita").order("prazo", { nullsFirst: false }).limit(8).then(ler),
    db.from("projetos").select("id, codigo, nome, prazo, clientes(nome)").eq("situacao", "em_andamento").not("prazo", "is", null).order("prazo").limit(8).then(ler),
    atendeClientes(eu.funcao)
      ? db.from("contatos_site").select("id, nome, assunto, situacao, criado_em").in("situacao", ["novo", "em_atendimento"]).order("criado_em", { ascending: false }).limit(6).then(ler)
      : null,
    ehEscritorio(eu.funcao) ? db.rpc("resumo_financeiro", { p_mes: dia }).then(ler) : null,
    ehAdministrador(eu.funcao) ? db.auth.mfa.listFactors() : null,
  ]);
  const $ = dinheiro as Record<"a_receber" | "recebido" | "atrasado" | "despesas", number> | null;

  return (
    <div className="space-y-10">
      <Cabecalho titulo={`Olá, ${eu.nome.split(" ")[0]}`} />
      {fatores?.data?.totp.length === 0 && (
        <p className="border border-linha border-l-[3px] border-l-laranja bg-white p-4 text-sm leading-relaxed text-tinta">
          Você é administrador e entra só com a senha. <Link href="/painel/minha-conta" className="font-semibold underline decoration-laranja decoration-2 underline-offset-4">Ative a verificação em duas etapas</Link> antes de cadastrar dados reais.
        </p>
      )}
      {$ && (
        <Secao titulo="Este mês">
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {([["A receber", $.a_receber], ["Recebido", $.recebido], ["Atrasado, no total", $.atrasado], ["Despesas", $.despesas]] as const).map(([k, v], i) => {
              const alerta = k.startsWith("Atrasado") && v > 0;
              return (
                <div key={k} className={`border border-linha border-t-2 bg-white p-5 ${alerta ? "border-t-erro" : i === 0 ? "border-t-laranja" : "border-t-tinta/30"}`}>
                  <dt className="text-xs font-medium text-grafite">{k}</dt>
                  <dd className={`mt-2 text-2xl font-bold tracking-[-0.02em] tabular-nums ${alerta ? "text-erro" : "text-tinta"}`}>{moeda(v)}</dd>
                </div>
              );
            })}
          </dl>
        </Secao>
      )}
      <div className="grid gap-10 lg:grid-cols-2">
        <Secao titulo="Suas tarefas">
          <Lista vazio="Nenhuma tarefa aberta com você.">
            {tarefas.map((t) => (
              <Item key={t.id} href={`/painel/projetos/${t.projeto_id}#tarefas`} titulo={t.titulo} detalhe={`${t.projetos?.codigo} ${t.projetos?.nome}`} lado={<Prazo v={t.prazo} dia={dia} />} />
            ))}
          </Lista>
        </Secao>
        <Secao titulo="Próximos prazos de projetos">
          <Lista vazio="Nenhum projeto em andamento com prazo.">
            {projetos.map((p) => (
              <Item key={p.id} href={`/painel/projetos/${p.id}`} titulo={`${p.codigo} ${p.nome}`} detalhe={p.clientes?.nome} lado={<Prazo v={p.prazo} dia={dia} />} />
            ))}
          </Lista>
        </Secao>
        {contatos && (
          <Secao titulo="Contatos do site em aberto">
            <Lista vazio="Nenhum contato esperando resposta.">
              {contatos.map((c) => (
                <Item key={c.id} href="/painel/contatos" titulo={c.nome} detalhe={data(c.criado_em)} lado={<Selo forte={c.situacao === "novo"}>{SITUACAO_CONTATO[c.situacao]}</Selo>} />
              ))}
            </Lista>
          </Secao>
        )}
      </div>
    </div>
  );
}

function Prazo({ v, dia }: { v: string | null; dia: string }) {
  if (!v) return <span className="text-grafite">Sem prazo</span>;
  return v < dia ? <span className="text-erro">Atrasado: {data(v)}</span> : <span>{data(v)}</span>;
}
