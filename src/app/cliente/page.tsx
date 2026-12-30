import type { Metadata } from "next";
import { sair } from "@/app/entrar/acoes";
import { Logo } from "@/components/porta";
import { Item, Lista, Selo } from "@/components/tela";
import { ler } from "@/lib/banco";
import { empresa } from "@/lib/empresa";
import { exigirCliente } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import type { Enum } from "@/lib/supabase/tipos";
import { data, SITUACAO_ETAPA, SITUACAO_PROJETO } from "@/lib/textos";

export const metadata: Metadata = { title: "Área do cliente", robots: { index: false, follow: false } };

type Projeto = {
  id: string; codigo: string; nome: string; situacao: Enum<"situacao_projeto">; prazo: string | null;
  etapas: { nome: string; situacao: Enum<"situacao_etapa"> }[];
  arquivos: { id: string; nome: string; revisao: number; criado_em: string }[];
};

export default async function AreaCliente() {
  const eu = await exigirCliente();
  const projetos = ler(await (await supabaseDaSessao()).rpc("area_cliente")) as unknown as Projeto[];
  return (
    <div className="min-h-dvh bg-papel/40">
      <header className="border-t-4 border-b-2 border-t-laranja border-b-tinta bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-5 py-4">
          <Logo altura={52} />
          <form action={sair}>
            <button className="inline-flex min-h-11 cursor-pointer items-center border border-tinta bg-white px-4 font-semibold text-tinta transition-colors hover:bg-papel">
              Sair
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-4xl space-y-10 px-5 py-10">
        <div className="border-b-2 border-tinta pb-5">
          <h1 className="text-3xl font-bold tracking-tight">Olá, {eu.nome.split(" ")[0]}</h1>
          <p className="mt-2 text-grafite">Aqui você acompanha os seus projetos e baixa os arquivos que o escritório liberou.</p>
        </div>
        {projetos.length === 0 && (
          <p className="border border-linha border-l-4 border-l-tinta bg-white px-5 py-6 text-grafite">Nenhum projeto para mostrar ainda.</p>
        )}
        {projetos.map((p) => (
          <section key={p.id} aria-labelledby={p.id} className="border-2 border-tinta bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b-2 border-tinta pb-4">
              <div>
                <h2 id={p.id} className="text-2xl font-bold tracking-tight">{p.nome}</h2>
                <p className="mt-1 text-sm text-grafite">{p.codigo}{p.prazo && `, previsão de entrega em ${data(p.prazo)}`}</p>
              </div>
              <Selo forte={p.situacao === "em_andamento"}>{SITUACAO_PROJETO[p.situacao]}</Selo>
            </div>
            {p.etapas.length > 0 && (
              <>
                <h3 className="mt-6 mb-3 flex items-center gap-2 text-lg font-bold tracking-tight">
                  <span aria-hidden="true" className="h-4 w-1.5 bg-laranja" />
                  Andamento
                </h3>
                <ol className="divide-y divide-linha border border-tinta">
                  {p.etapas.map((e, i) => (
                    <li
                      key={i}
                      className={`flex flex-wrap items-center justify-between gap-4 px-4 py-3 ${e.situacao === "em_andamento" ? "border-l-4 border-l-laranja bg-papel font-bold" : "bg-white"}`}
                    >
                      <span>{e.nome}</span>
                      <span className={e.situacao === "concluida" ? "font-semibold text-certo" : "text-sm text-grafite"}>{SITUACAO_ETAPA[e.situacao]}</span>
                    </li>
                  ))}
                </ol>
              </>
            )}
            <h3 className="mt-6 mb-3 flex items-center gap-2 text-lg font-bold tracking-tight">
              <span aria-hidden="true" className="h-4 w-1.5 bg-laranja" />
              Arquivos
            </h3>
            <Lista vazio="Nenhum arquivo liberado ainda.">
              {p.arquivos.map((a) => (
                <Item key={a.id} titulo={a.nome} detalhe={`Revisão ${a.revisao}, ${data(a.criado_em)}`}
                  lado={<a href={`/cliente/arquivos/${a.id}`} className="inline-flex min-h-11 items-center border border-tinta bg-papel px-3.5 font-semibold text-tinta transition-colors hover:bg-laranja">Baixar<span className="sr-only"> {a.nome}</span></a>} />
              ))}
            </Lista>
          </section>
        ))}
        <p className="border-t border-tinta pt-5">Dúvidas? Fale com o escritório pelo <a href={empresa.whatsapp[0].url} className="font-bold underline underline-offset-4">WhatsApp {empresa.whatsapp[0].exibicao}</a>.</p>
      </main>
    </div>
  );
}
