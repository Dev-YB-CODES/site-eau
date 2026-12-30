import type { Metadata } from "next";
import { sair } from "@/app/entrar/acoes";
import { IconeDownload, IconeSair, IconeWhatsapp } from "@/components/icones";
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
    <div className="min-h-dvh bg-papel/45">
      <header className="border-t-[3px] border-b border-t-laranja border-b-linha bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Logo altura={44} />
          <form action={sair}>
            <button className="inline-flex h-11 cursor-pointer items-center gap-2 border border-linha bg-white px-4 text-sm font-medium text-tinta transition-colors duration-150 hover:border-tinta hover:bg-papel">
              <IconeSair className="size-4" />
              Sair
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-4xl space-y-10 px-5 py-10 sm:px-8">
        <div className="border-b border-linha pb-6">
          <h1 className="text-3xl font-bold tracking-[-0.025em] text-tinta">Olá, {eu.nome.split(" ")[0]}</h1>
          <p className="mt-2 text-grafite">Aqui você acompanha os seus projetos e baixa os arquivos que o escritório liberou.</p>
        </div>
        {projetos.length === 0 && (
          <p className="border border-linha border-l-[3px] border-l-laranja bg-white px-5 py-6 text-sm text-grafite">Nenhum projeto para mostrar ainda.</p>
        )}
        {projetos.map((p) => (
          <section key={p.id} aria-labelledby={p.id} className="border border-linha border-t-2 border-t-tinta bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-linha pb-4">
              <div>
                <h2 id={p.id} className="text-2xl font-semibold tracking-[-0.02em] text-tinta">{p.nome}</h2>
                <p className="mt-1 text-sm text-grafite">{p.codigo}{p.prazo && `, previsão de entrega em ${data(p.prazo)}`}</p>
              </div>
              <Selo forte={p.situacao === "em_andamento"}>{SITUACAO_PROJETO[p.situacao]}</Selo>
            </div>
            {p.etapas.length > 0 && (
              <>
                <h3 className="mt-6 mb-3 flex items-center gap-2.5 text-base font-semibold tracking-[-0.01em] text-tinta">
                  <span aria-hidden="true" className="h-3.5 w-1 bg-laranja" />
                  Andamento
                </h3>
                <ol className="divide-y divide-linha border border-linha">
                  {p.etapas.map((e, i) => (
                    <li
                      key={i}
                      className={`flex flex-wrap items-center justify-between gap-4 px-4 py-3 text-sm ${e.situacao === "em_andamento" ? "border-l-[3px] border-l-laranja bg-papel/65 font-semibold text-tinta" : "bg-white text-tinta"}`}
                    >
                      <span>{e.nome}</span>
                      <span className={e.situacao === "concluida" ? "font-semibold text-certo" : "text-grafite"}>{SITUACAO_ETAPA[e.situacao]}</span>
                    </li>
                  ))}
                </ol>
              </>
            )}
            <h3 className="mt-6 mb-3 flex items-center gap-2.5 text-base font-semibold tracking-[-0.01em] text-tinta">
              <span aria-hidden="true" className="h-3.5 w-1 bg-laranja" />
              Arquivos
            </h3>
            <Lista vazio="Nenhum arquivo liberado ainda.">
              {p.arquivos.map((a) => (
                <Item key={a.id} titulo={a.nome} detalhe={`Revisão ${a.revisao}, ${data(a.criado_em)}`}
                  lado={<a href={`/cliente/arquivos/${a.id}`} className="inline-flex min-h-11 items-center gap-2 border border-linha bg-papel/60 px-3.5 text-sm font-semibold text-tinta transition-colors duration-150 hover:border-laranja hover:bg-laranja"><IconeDownload className="size-4" />Baixar<span className="sr-only"> {a.nome}</span></a>} />
              ))}
            </Lista>
          </section>
        ))}
        <p className="flex flex-wrap items-center gap-2 border-t border-linha pt-6 text-sm text-grafite">
          <span>Dúvidas? Fale com o escritório pelo</span>
          <a href={empresa.whatsapp[0].url} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-tinta underline decoration-laranja decoration-2 underline-offset-4">
            <IconeWhatsapp className="size-4" />
            WhatsApp {empresa.whatsapp[0].exibicao}
          </a>.
        </p>
      </main>
    </div>
  );
}
