import type { Metadata } from "next";
import { BotaoLink } from "@/components/tela";
import { lerCursos } from "@/lib/site";
import { data } from "@/lib/textos";
import { Chamada, Paragrafos, Topo } from "../blocos";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Treinamentos", description: "Treinamentos da EAU em Barreiras, Bahia." };

export default async function Treinamentos() {
  const cursos = await lerCursos();
  return (
    <>
      <Topo etiqueta="Capacitação técnica" titulo="Treinamentos" texto={cursos.length ? "Os cursos do escritório e as próximas turmas." : undefined} />
      <div className="mx-auto max-w-6xl space-y-8 px-5">
        {cursos.length === 0 && (
          <div className="max-w-2xl space-y-5 border-2 border-tinta border-l-8 border-l-laranja bg-papel p-6 text-lg sm:p-10">
            <p>A próxima agenda ainda não foi publicada. Diga qual assunto interessa a você ou à sua empresa e avisamos quando houver turma.</p>
            <BotaoLink href="/contato?assunto=treinamento" tipo="secundario">Quero ser avisado</BotaoLink>
          </div>
        )}
        {cursos.map((c) => (
          <article key={c.id} className="grid gap-8 border-2 border-tinta bg-white p-6 sm:p-8 md:grid-cols-2 md:gap-10">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b-2 border-tinta pb-3">
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{c.titulo}</h2>
                <span className="border border-tinta bg-papel px-3 py-1 text-sm font-bold whitespace-nowrap">{c.carga_horaria} horas</span>
              </div>
              <p className="mt-4 text-lg">{c.resumo}</p>
              {c.descricao && <div className="mt-4"><Paragrafos texto={c.descricao} /></div>}
            </div>
            <div className="flex flex-col justify-between">
              <div>
                <h3 className="border-b border-tinta pb-2 text-xl font-bold tracking-tight">Próximas turmas</h3>
                {c.turmas.length === 0 && <p className="mt-3 text-grafite">Sem turma marcada.</p>}
                <ul className="mt-4 space-y-3">
                  {c.turmas.map((t) => (
                    <li key={t.id} className="border border-linha border-l-4 border-l-laranja bg-papel p-4">
                      <p className="font-bold">{t.inicio === t.fim ? data(t.inicio) : `${data(t.inicio)} a ${data(t.fim)}`}</p>
                      <p>{[t.horario, t.local].filter(Boolean).join(", ")}</p>
                      {t.instrutor && <p className="text-sm text-grafite">Com {t.instrutor}</p>}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-6"><BotaoLink href={`/contato?assunto=treinamento&curso=${encodeURIComponent(c.titulo)}`}>Quero me inscrever</BotaoLink></div>
            </div>
          </article>
        ))}
      </div>
      <Chamada titulo="Precisa treinar a sua equipe? Fale com o escritório." />
    </>
  );
}
