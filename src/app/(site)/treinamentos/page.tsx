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
      <div className="mx-auto max-w-6xl space-y-8 px-5 sm:px-8">
        {cursos.length === 0 && (
          <div className="max-w-2xl space-y-6 border border-linha border-l-[3px] border-l-laranja bg-papel/45 p-8 sm:p-12">
            <p className="text-lg leading-relaxed text-tinta">
              A próxima agenda ainda não foi publicada. Diga qual assunto interessa a você ou à sua empresa e avisamos quando houver turma.
            </p>
            <BotaoLink href="/contato?assunto=treinamento" tipo="secundario">Quero ser avisado</BotaoLink>
          </div>
        )}
        {cursos.map((c) => (
          <article key={c.id} className="grid gap-8 border border-linha border-t-2 border-t-tinta bg-white p-7 sm:p-10 md:grid-cols-2 md:gap-12">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-linha pb-4">
                <h2 className="text-2xl font-semibold tracking-[-0.02em] text-tinta sm:text-3xl">{c.titulo}</h2>
                <span className="border border-linha bg-papel px-3 py-1 text-xs font-semibold whitespace-nowrap text-grafite">{c.carga_horaria} horas</span>
              </div>
              <p className="mt-5 text-lg leading-relaxed text-tinta/90">{c.resumo}</p>
              {c.descricao && <div className="mt-4"><Paragrafos texto={c.descricao} /></div>}
            </div>
            <div className="flex flex-col justify-between">
              <div>
                <h3 className="border-b border-linha pb-3 text-lg font-semibold tracking-[-0.015em] text-tinta">Próximas turmas</h3>
                {c.turmas.length === 0 && <p className="mt-4 text-sm text-grafite">Sem turma marcada.</p>}
                <ul className="mt-4 space-y-3">
                  {c.turmas.map((t) => (
                    <li key={t.id} className="border-l-2 border-l-laranja bg-papel/55 px-4 py-3.5">
                      <p className="font-semibold text-tinta">{t.inicio === t.fim ? data(t.inicio) : `${data(t.inicio)} a ${data(t.fim)}`}</p>
                      <p className="text-sm text-tinta/85">{[t.horario, t.local].filter(Boolean).join(", ")}</p>
                      {t.instrutor && <p className="mt-0.5 text-sm text-grafite">Com {t.instrutor}</p>}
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
