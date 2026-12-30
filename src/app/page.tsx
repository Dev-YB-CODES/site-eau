import Link from "next/link";
import { IconeWhatsapp, SetaDiagonal, SetaDireita } from "@/components/icones";
import { BotaoLink } from "@/components/tela";
import { empresa } from "@/lib/empresa";
import { lerPortfolio, lerServicos } from "@/lib/site";
import { Moldura } from "./(site)/moldura";
import { Chamada, GradeProjetos } from "./(site)/blocos";

export const revalidate = 3600;

const FRENTES = [
  ["01", "Arquitetura e 3D", "Projetos completos e maquete 3D"],
  ["02", "Engenharia", "Projetos técnicos para obras e reformas"],
  ["03", "Desenho técnico e obras", "Pranchas executivas e visitas em obra"],
  ["04", "Treinamentos", "Cursos práticos para profissionais"],
] as const;

export default async function Inicio() {
  const [servicos, portfolio] = await Promise.all([lerServicos(), lerPortfolio()]);
  return (
    <Moldura>
      <section className="mx-auto max-w-6xl px-5 pt-10 pb-14 sm:px-8 sm:pt-16 sm:pb-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">
          <div>
            <div className="mb-6 flex items-center gap-3">
              <span aria-hidden="true" className="h-0.5 w-8 bg-laranja" />
              <span className="text-sm font-semibold text-grafite">Barreiras, Bahia · Desde {empresa.desde}</span>
            </div>
            <h1 className="max-w-3xl text-[2.35rem] leading-[1.07] font-bold tracking-[-0.035em] text-balance text-tinta sm:text-5xl lg:text-[3.65rem]">
              Arquitetura e engenharia em Barreiras desde {empresa.desde}.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-grafite sm:text-xl">
              Projetos, desenho técnico, acompanhamento de obras e treinamentos no mesmo escritório.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <BotaoLink href={empresa.whatsapp[0].url} externo>
                <IconeWhatsapp className="size-4" />
                Falar no WhatsApp
              </BotaoLink>
              <BotaoLink href="/servicos" tipo="secundario">
                Ver serviços
                <SetaDireita className="size-4" />
              </BotaoLink>
            </div>
          </div>

          <div className="border border-linha bg-papel/65 p-5 sm:p-7">
            <div className="border-[3px] border-laranja bg-white p-5 sm:p-7">
              <svg viewBox="0 0 360 260" aria-hidden="true" focusable="false" className="w-full text-tinta">
                {/* Eixos técnicos */}
                <g stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" className="text-linha">
                  <line x1="20" y1="40" x2="340" y2="40" />
                  <line x1="20" y1="110" x2="340" y2="110" />
                  <line x1="20" y1="185" x2="340" y2="185" />
                  <line x1="65" y1="18" x2="65" y2="232" />
                  <line x1="175" y1="18" x2="175" y2="232" />
                  <line x1="295" y1="18" x2="295" y2="232" />
                </g>

                {/* Base e linha de solo */}
                <line x1="24" y1="212" x2="336" y2="212" stroke="currentColor" strokeWidth="1.8" />

                {/* Volume principal em elevação */}
                <rect x="65" y="110" width="170" height="102" fill="none" stroke="currentColor" strokeWidth="1.6" />
                {/* Volume superior escalonado */}
                <rect x="135" y="54" width="160" height="158" fill="none" stroke="currentColor" strokeWidth="1.6" />
                {/* Laje/beiral em destaque laranja */}
                <line x1="52" y1="110" x2="245" y2="110" stroke="currentColor" strokeWidth="3.2" className="text-laranja" />
                <line x1="122" y1="54" x2="308" y2="54" stroke="currentColor" strokeWidth="3.2" className="text-laranja" />

                {/* Vãos e brises */}
                <rect x="86" y="138" width="38" height="74" fill="none" stroke="currentColor" strokeWidth="1.4" />
                <line x1="105" y1="138" x2="105" y2="212" stroke="currentColor" strokeWidth="1" />
                <rect x="155" y="76" width="120" height="44" fill="none" stroke="currentColor" strokeWidth="1.4" />
                <line x1="195" y1="76" x2="195" y2="120" stroke="currentColor" strokeWidth="1" />
                <line x1="235" y1="76" x2="235" y2="120" stroke="currentColor" strokeWidth="1" />
                <rect x="155" y="142" width="120" height="70" fill="none" stroke="currentColor" strokeWidth="1.2" className="text-grafite" />

                {/* Cotas e marcas de precisão */}
                <g stroke="currentColor" strokeWidth="1" className="text-grafite">
                  <line x1="65" y1="226" x2="295" y2="226" />
                  <line x1="65" y1="221" x2="65" y2="231" />
                  <line x1="135" y1="221" x2="135" y2="231" />
                  <line x1="295" y1="221" x2="295" y2="231" />
                  <line x1="36" y1="54" x2="36" y2="212" />
                  <line x1="31" y1="54" x2="41" y2="54" />
                  <line x1="31" y1="212" x2="41" y2="212" />
                </g>

                {/* Cruzes de coordenada */}
                <g stroke="currentColor" strokeWidth="1.2" className="text-laranja">
                  <line x1="60" y1="40" x2="70" y2="40" />
                  <line x1="65" y1="35" x2="65" y2="45" />
                  <line x1="290" y1="40" x2="300" y2="40" />
                  <line x1="295" y1="35" x2="295" y2="45" />
                </g>
              </svg>
              <div className="mt-4 flex items-center justify-between border-t border-linha pt-3 text-xs font-medium text-grafite">
                <span>EAU · Escritório Técnico</span>
                <span className="tabular-nums">Desde {empresa.desde}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Áreas de atuação" className="border-y border-linha bg-papel/45">
        <div className="mx-auto grid max-w-6xl divide-y divide-linha px-5 sm:grid-cols-2 sm:divide-y-0 sm:px-8 lg:grid-cols-4 lg:divide-x">
          {FRENTES.map(([numero, titulo, descricao]) => (
            <div key={numero} className="py-6 sm:px-6 lg:first:pl-0 lg:last:pr-0">
              <div className="flex items-center gap-2 text-xs font-semibold tabular-nums text-grafite">
                <span aria-hidden="true" className="inline-block size-1.5 bg-laranja" />
                {numero}
              </div>
              <p className="mt-2 font-semibold text-tinta">{titulo}</p>
              <p className="mt-1 text-sm text-grafite">{descricao}</p>
            </div>
          ))}
        </div>
      </section>

      {servicos.length > 0 && (
        <section className="mx-auto mt-24 max-w-6xl px-5 sm:mt-28 sm:px-8" aria-labelledby="servicos">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-linha pb-6">
            <div>
              <div className="mb-3 flex items-center gap-3">
                <span aria-hidden="true" className="h-0.5 w-6 bg-laranja" />
                <span className="text-sm font-semibold text-grafite">Atuação técnica</span>
              </div>
              <h2 id="servicos" className="text-3xl font-bold tracking-[-0.025em] text-tinta sm:text-4xl">
                O que fazemos
              </h2>
            </div>
            <Link
              href="/servicos"
              className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-tinta decoration-laranja decoration-2 underline-offset-4 hover:underline"
            >
              Todos os serviços
              <SetaDireita className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
          <ul className="mt-10 grid gap-5 md:grid-cols-2">
            {servicos.map((s, i) => (
              <li key={s.id}>
                <Link
                  href={`/servicos/${s.slug}`}
                  className="group flex h-full flex-col justify-between border border-linha bg-white p-7 transition-colors duration-200 hover:border-tinta hover:bg-papel/30 sm:p-9"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-xs font-semibold tabular-nums text-grafite">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span
                        aria-hidden="true"
                        className="flex size-10 items-center justify-center border border-linha bg-papel/50 text-tinta transition-colors duration-200 group-hover:border-laranja group-hover:bg-laranja"
                      >
                        <SetaDiagonal className="size-4" />
                      </span>
                    </div>
                    <h3 className="mt-6 text-2xl font-semibold tracking-[-0.02em] text-tinta decoration-laranja decoration-2 underline-offset-4 group-hover:underline">
                      {s.titulo}
                    </h3>
                    <p className="mt-2.5 max-w-prose leading-relaxed text-grafite">{s.resumo}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {portfolio.length > 0 && (
        <section className="mx-auto mt-24 max-w-6xl px-5 sm:mt-28 sm:px-8" aria-labelledby="projetos">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-linha pb-6">
            <div>
              <div className="mb-3 flex items-center gap-3">
                <span aria-hidden="true" className="h-0.5 w-6 bg-laranja" />
                <span className="text-sm font-semibold text-grafite">Portfólio</span>
              </div>
              <h2 id="projetos" className="text-3xl font-bold tracking-[-0.025em] text-tinta sm:text-4xl">
                Projetos
              </h2>
            </div>
            <BotaoLink href="/projetos" tipo="secundario" tamanho="compacto">
              Ver todos os projetos
              <SetaDireita className="size-4" />
            </BotaoLink>
          </div>
          <GradeProjetos projetos={portfolio.slice(0, 6)} />
        </section>
      )}

      <Chamada semMoldura titulo="Vai construir ou reformar? Conte o que você precisa." />
    </Moldura>
  );
}
