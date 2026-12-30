import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SetaEsquerda } from "@/components/icones";
import { BotaoLink, Ficha } from "@/components/tela";
import { lerPortfolio, urlImagem } from "@/lib/site";
import { Chamada, Paragrafos, Topo } from "../../blocos";

export const revalidate = 3600;
export const generateStaticParams = async () => (await lerPortfolio()).map(({ slug }) => ({ slug }));

const buscar = async (slug: string) => (await lerPortfolio()).find((p) => p.slug === slug);

export async function generateMetadata({ params }: PageProps<"/projetos/[slug]">): Promise<Metadata> {
  const p = await buscar((await params).slug);
  if (!p) return {};
  const capa = p.portfolio_imagens[0];
  return {
    title: p.titulo,
    description: [p.tipo, p.local].filter(Boolean).join(" em "),
    openGraph: capa ? { images: [urlImagem(capa.caminho)] } : undefined,
  };
}

export default async function Projeto({ params }: PageProps<"/projetos/[slug]">) {
  const p = await buscar((await params).slug);
  if (!p) notFound();
  const area = p.area_m2 && `${p.area_m2.toLocaleString("pt-BR")} m²`;
  return (
    <>
      <div className="mx-auto max-w-6xl px-5 pt-8 sm:px-8">
        <Link href="/projetos" className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-grafite transition-colors hover:text-tinta">
          <SetaEsquerda className="size-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
          Projetos
        </Link>
      </div>
      <Topo etiqueta="Projeto" titulo={p.titulo} />
      <div className="mx-auto max-w-6xl space-y-10 px-5 sm:px-8">
        <Ficha itens={[["Tipo", p.tipo], ["Local", p.local], ["Área", area], ["Ano", p.ano]]} />
        {p.descricao && <Paragrafos texto={p.descricao} />}
        {p.link_3d && <BotaoLink href={p.link_3d} externo>Ver o modelo em 3D</BotaoLink>}
        <div className="grid gap-6 md:grid-cols-2">
          {p.portfolio_imagens.map((i) => (
            <figure key={i.id} className="border border-linha bg-papel/30 p-3 md:first:col-span-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- já reduzida no envio */}
              <img src={urlImagem(i.caminho)} alt={i.descricao} loading="lazy" className="w-full bg-papel" />
              <figcaption className="px-1 pt-3 text-sm text-grafite">{i.descricao}{i.em_3d && " (imagem em 3D)"}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      <Chamada titulo="Pensando em algo parecido? Conte sua ideia." />
    </>
  );
}
