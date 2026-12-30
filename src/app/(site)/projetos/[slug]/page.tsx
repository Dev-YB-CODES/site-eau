import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BotaoLink } from "@/components/tela";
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
      <Topo titulo={p.titulo} texto={[p.tipo, p.local, area, p.ano].filter(Boolean).join(", ")} />
      <div className="mx-auto max-w-6xl space-y-10 px-5">
        {p.descricao && <Paragrafos texto={p.descricao} />}
        {p.link_3d && <BotaoLink href={p.link_3d} externo>Ver o modelo em 3D</BotaoLink>}
        <div className="grid gap-6 md:grid-cols-2">
          {p.portfolio_imagens.map((i) => (
            <figure key={i.id} className="md:first:col-span-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- já reduzida no envio */}
              <img src={urlImagem(i.caminho)} alt={i.descricao} loading="lazy" className="w-full bg-papel" />
              <figcaption className="mt-2 text-grafite">{i.descricao}{i.em_3d && " (imagem em 3D)"}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      <Chamada titulo="Pensando em algo parecido? Conte sua ideia." />
    </>
  );
}
