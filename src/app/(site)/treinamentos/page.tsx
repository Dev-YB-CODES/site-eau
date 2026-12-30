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
      <Topo titulo="Treinamentos" texto={cursos.length ? "Os cursos do escritório e as próximas turmas." : undefined} />
      <div className="mx-auto max-w-6xl px-5">
        {cursos.length === 0 && (
          <div className="max-w-prose space-y-5 text-lg">
            <p>A próxima agenda ainda não foi publicada. Diga qual assunto interessa a você ou à sua empresa e avisamos quando houver turma.</p>
            <BotaoLink href="/contato?assunto=treinamento" tipo="secundario">Quero ser avisado</BotaoLink>
          </div>
        )}
        {cursos.map((c) => (
          <article key={c.id} className="grid gap-6 border-t border-linha py-10 md:grid-cols-2 md:gap-10">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">{c.titulo}</h2>
              <p className="mt-1 text-grafite">{c.carga_horaria} horas</p>
              <p className="mt-4 text-lg">{c.resumo}</p>
              {c.descricao && <div className="mt-4"><Paragrafos texto={c.descricao} /></div>}
            </div>
            <div>
              <h3 className="text-xl font-bold">Próximas turmas</h3>
              {c.turmas.length === 0 && <p className="mt-3 text-grafite">Sem turma marcada.</p>}
              <ul className="mt-3 space-y-4">
                {c.turmas.map((t) => (
                  <li key={t.id} className="border-l-4 border-laranja pl-4">
                    <p className="font-bold">{t.inicio === t.fim ? data(t.inicio) : `${data(t.inicio)} a ${data(t.fim)}`}</p>
                    <p>{[t.horario, t.local].filter(Boolean).join(", ")}</p>
                    {t.instrutor && <p className="text-grafite">Com {t.instrutor}</p>}
                  </li>
                ))}
              </ul>
              <div className="mt-5"><BotaoLink href={`/contato?assunto=treinamento&curso=${encodeURIComponent(c.titulo)}`}>Quero me inscrever</BotaoLink></div>
            </div>
          </article>
        ))}
      </div>
      <Chamada titulo="Precisa treinar a sua equipe? Fale com o escritório." />
    </>
  );
}
