import type { Metadata } from "next";
import Link from "next/link";
import { SetaDiagonal } from "@/components/icones";
import { lerServicos } from "@/lib/site";
import { Chamada, Topo } from "../blocos";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Serviços", description: "Projetos de arquitetura e engenharia, desenho técnico e acompanhamento de obras em Barreiras, Bahia." };

export default async function Servicos() {
  const servicos = await lerServicos();
  return (
    <>
      <Topo etiqueta="Atuação técnica" titulo="Serviços" texto="Do projeto ao acompanhamento da obra." />
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <ul className="divide-y divide-linha border-y border-linha">
          {servicos.map((s, i) => (
            <li key={s.id}>
              <Link
                href={`/servicos/${s.slug}`}
                className="group grid gap-4 py-8 transition-colors duration-200 hover:bg-papel/40 sm:px-4 md:grid-cols-[4rem_1fr_1fr_3rem] md:items-center md:gap-8"
              >
                <span className="text-xs font-semibold tabular-nums text-grafite">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h2 className="text-2xl font-semibold tracking-[-0.02em] text-tinta decoration-laranja decoration-2 underline-offset-4 group-hover:underline sm:text-[1.75rem]">
                  {s.titulo}
                </h2>
                <p className="leading-relaxed text-grafite">{s.resumo}</p>
                <span
                  aria-hidden="true"
                  className="hidden size-11 items-center justify-center border border-linha bg-white text-tinta transition-colors duration-200 group-hover:border-laranja group-hover:bg-laranja md:flex"
                >
                  <SetaDiagonal className="size-4" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <Chamada titulo="Não sabe qual serviço pedir? Descreva a obra e nós orientamos." />
    </>
  );
}
