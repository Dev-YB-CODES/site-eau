import Link from "next/link";
import type { ReactNode } from "react";
import { BotaoLink } from "@/components/tela";
import { empresa } from "@/lib/empresa";
import { urlImagem, type ProjetoPublico } from "@/lib/site";

export function Topo({ titulo, texto }: { titulo: string; texto?: string }) {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-14 pb-10 sm:pt-20">
      <h1 className="max-w-4xl text-4xl font-bold text-balance sm:text-6xl">{titulo}</h1>
      {texto && <p className="mt-5 max-w-prose text-xl text-grafite">{texto}</p>}
    </div>
  );
}

export function Paragrafos({ texto }: { texto: string }) {
  return (
    <div className="max-w-prose space-y-4 text-lg">
      {texto.split(/\n{2,}/).map((p, i) => (
        <p key={i} className="whitespace-pre-line">{p}</p>
      ))}
    </div>
  );
}

/** Convite para conversar, na moldura laranja do logo. */
export function Chamada({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <section className="mx-auto mt-20 max-w-6xl px-5">
      <div className="border-[10px] border-laranja p-7 sm:p-12">
        <h2 className="max-w-2xl text-3xl font-bold text-balance sm:text-4xl">{titulo}</h2>
        {children}
        <div className="mt-7 flex flex-wrap gap-3">
          <BotaoLink href={empresa.whatsapp[0].url} externo>Falar no WhatsApp</BotaoLink>
          <BotaoLink href="/contato" tipo="secundario">Escrever pelo site</BotaoLink>
        </div>
      </div>
    </section>
  );
}

export function GradeProjetos({ projetos }: { projetos: ProjetoPublico[] }) {
  return (
    <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {projetos.map((p) => {
        const capa = p.portfolio_imagens[0];
        return (
          <li key={p.id}>
            <Link href={`/projetos/${p.slug}`} className="group block">
              {capa ? (
                // eslint-disable-next-line @next/next/no-img-element -- já reduzida no envio
                <img src={urlImagem(capa.caminho)} alt={capa.descricao} loading="lazy" className="aspect-4/3 w-full bg-papel object-cover" />
              ) : (
                <div aria-hidden className="aspect-4/3 w-full border-[10px] border-laranja bg-white" />
              )}
              <h3 className="mt-3 text-xl font-bold decoration-laranja decoration-4 underline-offset-4 group-hover:underline">{p.titulo}</h3>
              <p className="text-grafite">{[p.tipo, p.local, p.ano].filter(Boolean).join(", ")}</p>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
