import Link from "next/link";
import type { ReactNode } from "react";
import { BotaoLink } from "@/components/tela";
import { empresa } from "@/lib/empresa";
import { urlImagem, type ProjetoPublico } from "@/lib/site";

export function Topo({ titulo, texto, etiqueta }: { titulo: string; texto?: string; etiqueta?: string }) {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-12 pb-8 sm:pt-16">
      <div className="border-b-2 border-tinta pb-8">
        {etiqueta && <p className="mb-4 border-l-4 border-laranja pl-3 text-sm font-bold text-grafite">{etiqueta}</p>}
        <h1 className="max-w-4xl text-4xl font-bold tracking-tight text-balance sm:text-6xl">{titulo}</h1>
        {texto && <p className="mt-5 max-w-prose text-xl text-grafite">{texto}</p>}
      </div>
    </div>
  );
}

export function Paragrafos({ texto }: { texto: string }) {
  return (
    <div className="max-w-prose space-y-4 text-lg leading-relaxed">
      {texto.split(/\n{2,}/).map((p, i) => (
        <p key={i} className="whitespace-pre-line">{p}</p>
      ))}
    </div>
  );
}

/** Convite para conversar, com a moldura laranja do logo (ou traço preto quando a página já tem moldura). */
export function Chamada({ titulo, semMoldura, children }: { titulo: string; semMoldura?: boolean; children?: ReactNode }) {
  const botoes = (
    <div className="mt-7 flex flex-wrap gap-3">
      <BotaoLink href={empresa.whatsapp[0].url} externo>Falar no WhatsApp</BotaoLink>
      <BotaoLink href="/contato" tipo="secundario">Escrever pelo site</BotaoLink>
    </div>
  );
  return (
    <section className="mx-auto mt-20 max-w-6xl px-5">
      {semMoldura ? (
        <div className="border-2 border-tinta border-l-[10px] border-l-laranja bg-papel p-7 sm:p-12">
          <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">{titulo}</h2>
          {children}
          {botoes}
        </div>
      ) : (
        <div className="border-2 border-tinta bg-white p-1.5">
          <div className="border-[8px] border-laranja bg-papel/40 p-6 sm:border-[12px] sm:p-12">
            <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">{titulo}</h2>
            {children}
            {botoes}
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
            <Link href={`/projetos/${p.slug}`} className="group block h-full border border-tinta bg-white transition-colors hover:bg-papel/50">
              {capa ? (
                // eslint-disable-next-line @next/next/no-img-element -- já reduzida no envio
                <img src={urlImagem(capa.caminho)} alt={capa.descricao} loading="lazy" className="aspect-4/3 w-full border-b border-tinta bg-papel object-cover" />
              ) : (
                <div aria-hidden className="flex aspect-4/3 w-full items-center justify-center border-b border-tinta bg-papel">
                  <span className="border border-tinta bg-white px-3 py-1 text-sm font-bold text-tinta">Sem imagem</span>
                </div>
              )}
              <div className="p-5">
                <h3 className="text-xl font-bold tracking-tight decoration-laranja decoration-4 underline-offset-4 group-hover:underline">{p.titulo}</h3>
                <p className="mt-2 border-t border-linha pt-2 text-sm text-grafite">{[p.tipo, p.local, p.ano].filter(Boolean).join(" · ")}</p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
