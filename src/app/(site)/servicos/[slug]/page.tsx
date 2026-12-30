import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { IconeWhatsapp, SetaEsquerda } from "@/components/icones";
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
      <div className="mx-auto max-w-6xl px-5 pt-8 sm:px-8">
        <Link href="/servicos" className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-grafite transition-colors hover:text-tinta">
          <SetaEsquerda className="size-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
          Todos os serviços
        </Link>
      </div>
      <Topo etiqueta="Serviço" titulo={s.titulo} texto={s.resumo} />
      <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_21rem]">
        <Paragrafos texto={s.descricao} />
        <aside className="self-start border border-linha border-t-[3px] border-t-laranja bg-papel/45 p-7">
          <h2 className="border-b border-linha pb-3 text-lg font-semibold tracking-[-0.015em] text-tinta">Orçamento rápido</h2>
          <p className="mt-3 text-sm leading-relaxed text-grafite">Converse direto com o escritório sobre prazo, escopo e acompanhamento.</p>
          <div className="mt-6 flex flex-col gap-3">
            <BotaoLink href={empresa.whatsapp[0].url} externo>
              <IconeWhatsapp className="size-4" />
              Falar no WhatsApp
            </BotaoLink>
            <BotaoLink href="/contato" tipo="secundario">Enviar mensagem</BotaoLink>
          </div>
        </aside>
      </div>
      <Chamada titulo="Quer um orçamento? Fale com o escritório." />
    </>
  );
}
