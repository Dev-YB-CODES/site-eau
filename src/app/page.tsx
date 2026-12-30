import Link from "next/link";
import { BotaoLink } from "@/components/tela";
import { empresa } from "@/lib/empresa";
import { lerPortfolio, lerServicos } from "@/lib/site";
import { Moldura } from "./(site)/moldura";
import { Chamada, GradeProjetos } from "./(site)/blocos";

export const revalidate = 3600;

const FRENTES = [
  ["01", "Arquitetura e 3D"],
  ["02", "Engenharia"],
  ["03", "Desenho técnico e obras"],
  ["04", "Treinamentos"],
] as const;

export default async function Inicio() {
  const [servicos, portfolio] = await Promise.all([lerServicos(), lerPortfolio()]);
  return (
    <Moldura>
      <section className="mx-auto max-w-6xl px-5 pt-10 sm:pt-14">
        <div className="border-2 border-tinta bg-white p-1.5 sm:p-2">
          <div className="border-[8px] border-laranja px-6 py-12 sm:border-[14px] sm:px-12 sm:py-20">
            <p className="mb-5 inline-flex items-center gap-2 border border-tinta bg-papel px-3 py-1 text-sm font-bold text-tinta">
              <span aria-hidden="true" className="inline-block size-2 bg-laranja" />
              Barreiras, Bahia · Desde {empresa.desde}
            </p>
            <h1 className="max-w-4xl text-4xl font-bold tracking-tight text-balance sm:text-6xl lg:text-7xl">
              Arquitetura e engenharia em Barreiras desde {empresa.desde}.
            </h1>
            <p className="mt-6 max-w-prose text-xl text-grafite">
              Projetos, desenho técnico, acompanhamento de obras e treinamentos no mesmo escritório.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <BotaoLink href={empresa.whatsapp[0].url} externo>Falar no WhatsApp</BotaoLink>
              <BotaoLink href="/servicos" tipo="secundario">Ver serviços</BotaoLink>
            </div>
          </div>
        </div>
        <div className="grid gap-px border-x-2 border-b-2 border-tinta bg-tinta sm:grid-cols-2 lg:grid-cols-4">
          {FRENTES.map(([numero, titulo]) => (
            <div key={numero} className="bg-papel p-4 sm:p-5">
              <span className="inline-block border-l-4 border-laranja pl-2 text-sm font-bold tabular-nums text-grafite">{numero}</span>
              <p className="mt-1 font-bold text-tinta">{titulo}</p>
            </div>
          ))}
        </div>
      </section>

      {servicos.length > 0 && (
        <section className="mx-auto mt-20 max-w-6xl px-5" aria-labelledby="servicos">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b-2 border-tinta pb-4">
            <h2 id="servicos" className="text-3xl font-bold tracking-tight sm:text-4xl">O que fazemos</h2>
            <Link href="/servicos" className="inline-flex min-h-11 items-center font-bold decoration-laranja decoration-2 underline-offset-4 hover:underline">
              Todos os serviços <span aria-hidden="true" className="ml-1.5">&rarr;</span>
            </Link>
          </div>
          <ul className="grid gap-px border-2 border-tinta bg-tinta md:grid-cols-2">
            {servicos.map((s, i) => (
              <li key={s.id} className="bg-white transition-colors hover:bg-papel md:last:odd:col-span-2">
                <Link href={`/servicos/${s.slug}`} className="group flex h-full flex-col justify-between p-6 sm:p-8">
                  <div>
                    <span className="inline-block border-l-4 border-laranja pl-2 text-sm font-bold tabular-nums text-grafite">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-3 text-2xl font-bold tracking-tight decoration-laranja decoration-4 underline-offset-4 group-hover:underline">
                      {s.titulo}
                    </h3>
                    <p className="mt-2 max-w-prose text-grafite">{s.resumo}</p>
                  </div>
                  <p className="mt-6 text-sm font-bold text-tinta underline-offset-4 group-hover:underline">
                    Ver serviço <span aria-hidden="true">&rarr;</span>
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {portfolio.length > 0 && (
        <section className="mx-auto mt-20 max-w-6xl px-5" aria-labelledby="projetos">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-tinta pb-4">
            <h2 id="projetos" className="text-3xl font-bold tracking-tight sm:text-4xl">Projetos</h2>
            <BotaoLink href="/projetos" tipo="secundario">Ver todos os projetos</BotaoLink>
          </div>
          <GradeProjetos projetos={portfolio.slice(0, 6)} />
        </section>
      )}

      <Chamada semMoldura titulo="Vai construir ou reformar? Conte o que você precisa." />
    </Moldura>
  );
}
