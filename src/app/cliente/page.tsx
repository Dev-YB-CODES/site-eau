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
    <div className="mx-auto max-w-4xl px-5">
      <header className="flex items-center justify-between border-b-4 border-laranja py-4">
        <Logo altura={56} />
        <form action={sair}><button className="min-h-11 font-semibold underline underline-offset-4">Sair</button></form>
      </header>
      <main className="space-y-12 py-10">
        <div>
          <h1 className="text-3xl font-bold">Olá, {eu.nome.split(" ")[0]}</h1>
          <p className="mt-2 text-grafite">Aqui você acompanha os seus projetos e baixa os arquivos que o escritório liberou.</p>
        </div>
        {projetos.length === 0 && <p>Nenhum projeto para mostrar ainda.</p>}
        {projetos.map((p) => (
          <section key={p.id} aria-labelledby={p.id} className="border-t-4 border-tinta pt-5">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 id={p.id} className="text-2xl font-bold">{p.nome}</h2>
              <Selo forte={p.situacao === "em_andamento"}>{SITUACAO_PROJETO[p.situacao]}</Selo>
            </div>
            <p className="mt-1 text-grafite">{p.codigo}{p.prazo && `, previsão de entrega em ${data(p.prazo)}`}</p>
            {p.etapas.length > 0 && (
              <>
                <h3 className="mt-6 mb-2 text-lg font-bold">Andamento</h3>
                <ol className="border-t border-linha">
                  {p.etapas.map((e, i) => (
                    <li key={i} className="flex justify-between gap-4 border-b border-linha py-2.5">
                      <span className={e.situacao === "em_andamento" ? "font-bold" : ""}>{e.nome}</span>
                      <span className={e.situacao === "concluida" ? "font-medium text-certo" : "text-grafite"}>{SITUACAO_ETAPA[e.situacao]}</span>
                    </li>
                  ))}
                </ol>
              </>
            )}
            <h3 className="mt-6 mb-2 text-lg font-bold">Arquivos</h3>
            <Lista vazio="Nenhum arquivo liberado ainda.">
              {p.arquivos.map((a) => (
                <Item key={a.id} titulo={a.nome} detalhe={`Revisão ${a.revisao}, ${data(a.criado_em)}`}
                  lado={<a href={`/cliente/arquivos/${a.id}`} className="inline-block py-2 font-semibold underline underline-offset-4">Baixar<span className="sr-only"> {a.nome}</span></a>} />
              ))}
            </Lista>
          </section>
        ))}
        <p>Dúvidas? Fale com o escritório pelo <a href={empresa.whatsapp[0].url} className="font-semibold underline underline-offset-4">WhatsApp {empresa.whatsapp[0].exibicao}</a>.</p>
      </main>
    </div>
  );
}
