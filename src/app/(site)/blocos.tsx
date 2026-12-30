import Link from "next/link";
import type { ReactNode } from "react";
import { IconeWhatsapp, SetaDiagonal } from "@/components/icones";
import { BotaoLink } from "@/components/tela";
import { empresa } from "@/lib/empresa";
import { urlImagem, type ProjetoPublico } from "@/lib/site";

export function Topo({ titulo, texto, etiqueta }: { titulo: string; texto?: string; etiqueta?: string }) {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-12 pb-10 sm:px-8 sm:pt-16 sm:pb-12">
      <div className="border-b border-linha pb-10">
        {etiqueta && (
          <div className="mb-4 flex items-center gap-3">
            <span aria-hidden="true" className="h-0.5 w-6 bg-laranja" />
            <span className="text-sm font-semibold text-grafite">{etiqueta}</span>
          </div>
        )}
        <h1 className="max-w-4xl text-4xl leading-[1.08] font-bold tracking-[-0.03em] text-balance text-tinta sm:text-5xl lg:text-[3.5rem]">
          {titulo}
        </h1>
        {texto && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-grafite sm:text-xl">{texto}</p>}
      </div>
    </div>
  );
}

export function Paragrafos({ texto }: { texto: string }) {
  return (
    <div className="max-w-prose space-y-5 text-[17px] leading-[1.7] text-tinta/90">
      {texto.split(/\n{2,}/).map((p, i) => (
        <p key={i} className="whitespace-pre-line">{p}</p>
      ))}
    </div>
  );
}

/** Convite para conversar, com a moldura laranja fina nas páginas internas (ou traço superior na Home). */
export function Chamada({ titulo, semMoldura, children }: { titulo: string; semMoldura?: boolean; children?: ReactNode }) {
  const conteudo = (
    <>
      <div>
        <p className="mb-3 text-sm font-medium text-white/75">Orçamento e atendimento técnico</p>
        <h2 className="max-w-xl text-2xl leading-[1.15] font-bold tracking-[-0.025em] text-balance text-white sm:text-4xl">
          {titulo}
        </h2>
        {children}
      </div>
      <div className="mt-8 flex shrink-0 flex-col gap-3 sm:flex-row lg:mt-0">
        <BotaoLink href={empresa.whatsapp[0].url} externo>
          <IconeWhatsapp className="size-4" />
          Falar no WhatsApp
        </BotaoLink>
        <BotaoLink href="/contato" tipo="inverso">Escrever pelo site</BotaoLink>
      </div>
    </>
  );

  return (
    <section className="mx-auto mt-24 max-w-6xl px-5 sm:mt-32 sm:px-8">
      {semMoldura ? (
        <div className="border-t-[3px] border-laranja bg-tinta px-7 py-12 text-white sm:px-12 sm:py-16 lg:flex lg:items-center lg:justify-between lg:gap-12">
          {conteudo}
        </div>
      ) : (
        <div className="bg-tinta p-3 text-white sm:p-4">
          <div className="border-2 border-laranja px-6 py-10 sm:px-12 sm:py-14 lg:flex lg:items-center lg:justify-between lg:gap-12">
            {conteudo}
          </div>
        </div>
      )}
    </section>
  );
}

export function GradeProjetos({ projetos }: { projetos: ProjetoPublico[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {projetos.map((p) => {
        const capa = p.portfolio_imagens[0];
        return (
          <li key={p.id}>
            <Link href={`/projetos/${p.slug}`} className="group block h-full border border-linha bg-white transition-colors duration-200 hover:border-tinta">
              <div className="overflow-hidden border-b border-linha bg-papel">
                {capa ? (
                  // eslint-disable-next-line @next/next/no-img-element -- já reduzida no envio
                  <img
                    src={urlImagem(capa.caminho)}
                    alt={capa.descricao}
                    loading="lazy"
                    className="aspect-4/3 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div aria-hidden="true" className="flex aspect-4/3 w-full items-center justify-center bg-papel">
                    <span className="border border-linha bg-white px-3 py-1 text-xs font-semibold text-grafite">Sem imagem</span>
                  </div>
                )}
              </div>
              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-xl font-semibold tracking-[-0.02em] text-tinta decoration-laranja decoration-2 underline-offset-4 group-hover:underline">
                    {p.titulo}
                  </h3>
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center border border-linha bg-papel/50 text-tinta transition-colors duration-200 group-hover:border-laranja group-hover:bg-laranja"
                  >
                    <SetaDiagonal className="size-4" />
                  </span>
                </div>
                <p className="mt-3 border-t border-linha pt-3 text-sm text-grafite">
                  {[p.tipo, p.local, p.ano].filter(Boolean).join(" · ")}
                </p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
