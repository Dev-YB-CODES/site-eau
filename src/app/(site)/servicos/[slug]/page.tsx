import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BotaoLink } from "@/components/tela";
import { empresa } from "@/lib/empresa";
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
      <div className="mx-auto max-w-6xl px-5 pt-8">
        <Link href="/servicos" className="inline-flex min-h-11 items-center gap-2 border border-tinta bg-papel px-3.5 text-sm font-semibold text-tinta transition-colors hover:bg-white">
          <span aria-hidden="true">&larr;</span> Todos os serviços
        </Link>
      </div>
      <Topo etiqueta="Serviço" titulo={s.titulo} texto={s.resumo} />
      <div className="mx-auto grid max-w-6xl gap-10 px-5 lg:grid-cols-[1fr_20rem]">
        <Paragrafos texto={s.descricao} />
        <aside className="self-start border-x-2 border-b-2 border-t-4 border-tinta border-t-laranja bg-papel p-6">
          <h2 className="border-b border-tinta pb-2.5 text-lg font-bold tracking-tight">Orçamento rápido</h2>
          <p className="mt-3 text-sm text-grafite">Converse direto com o escritório sobre prazo, escopo e acompanhamento.</p>
          <div className="mt-5 flex flex-col gap-3">
            <BotaoLink href={empresa.whatsapp[0].url} externo>Falar no WhatsApp</BotaoLink>
            <BotaoLink href="/contato" tipo="secundario">Enviar mensagem</BotaoLink>
          </div>
        </aside>
      </div>
      <Chamada titulo="Quer um orçamento? Fale com o escritório." />
    </>
  );
}
