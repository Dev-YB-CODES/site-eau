import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { lerServicos } from "@/lib/site";
import { Chamada, Paragrafos, Topo } from "../../blocos";

export const revalidate = 3600;
export const generateStaticParams = async () => (await lerServicos()).map(({ slug }) => ({ slug }));

const buscar = async (slug: string) => (await lerServicos()).find((s) => s.slug === slug);

export async function generateMetadata({ params }: PageProps<"/servicos/[slug]">): Promise<Metadata> {
  const s = await buscar((await params).slug);
  return { title: s?.titulo, description: s?.resumo };
}

export default async function Servico({ params }: PageProps<"/servicos/[slug]">) {
  const s = await buscar((await params).slug);
  if (!s) notFound();
  return (
    <>
      <Topo titulo={s.titulo} texto={s.resumo} />
      <div className="mx-auto max-w-6xl px-5"><Paragrafos texto={s.descricao} /></div>
      <Chamada titulo="Quer um orçamento? Fale com o escritório." />
    </>
  );
}
