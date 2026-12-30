import Link from "next/link";
import { BotaoLink } from "@/components/tela";
import { empresa } from "@/lib/empresa";
import { lerPortfolio, lerServicos } from "@/lib/site";
import { Moldura } from "./(site)/moldura";
import { Chamada, GradeProjetos } from "./(site)/blocos";

export const revalidate = 3600;

export default async function Inicio() {
  const [servicos, portfolio] = await Promise.all([lerServicos(), lerPortfolio()]);
  return (
    <Moldura>
      <section className="mx-auto max-w-6xl px-5 pt-10 sm:pt-16">
        <div className="border-[10px] border-laranja px-6 py-14 sm:border-[16px] sm:px-14 sm:py-24">
          <h1 className="max-w-4xl text-4xl font-bold text-balance sm:text-6xl lg:text-7xl">
            Arquitetura e engenharia em Barreiras desde {empresa.desde}.
          </h1>
          <p className="mt-6 max-w-prose text-xl">
            Projetos, desenho técnico, acompanhamento de obras e treinamentos no mesmo escritório.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <BotaoLink href={empresa.whatsapp[0].url} externo>Falar no WhatsApp</BotaoLink>
            <BotaoLink href="/servicos" tipo="secundario">Ver serviços</BotaoLink>
          </div>
        </div>
      </section>

      {servicos.length > 0 && (
        <section className="mx-auto mt-20 max-w-6xl px-5" aria-labelledby="servicos">
          <h2 id="servicos" className="text-3xl font-bold sm:text-4xl">O que fazemos</h2>
          <ul className="mt-8 grid border-t border-tinta md:grid-cols-2 md:gap-x-10">
            {servicos.map((s) => (
              <li key={s.id} className="border-b border-linha">
                <Link href={`/servicos/${s.slug}`} className="group block py-6">
                  <h3 className="text-2xl font-bold decoration-laranja decoration-4 underline-offset-4 group-hover:underline">{s.titulo}</h3>
                  <p className="mt-2 max-w-prose text-grafite">{s.resumo}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {portfolio.length > 0 && (
        <section className="mx-auto mt-20 max-w-6xl px-5" aria-labelledby="projetos">
          <h2 id="projetos" className="mb-8 text-3xl font-bold sm:text-4xl">Projetos</h2>
          <GradeProjetos projetos={portfolio.slice(0, 6)} />
          <div className="mt-8"><BotaoLink href="/projetos" tipo="secundario">Ver todos os projetos</BotaoLink></div>
        </section>
      )}

      <Chamada titulo="Vai construir ou reformar? Conte o que você precisa." />
    </Moldura>
  );
}
