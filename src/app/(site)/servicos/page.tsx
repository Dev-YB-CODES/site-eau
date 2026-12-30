import type { Metadata } from "next";
import Link from "next/link";
import { lerServicos } from "@/lib/site";
import { Chamada, Topo } from "../blocos";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Serviços", description: "Projetos de arquitetura e engenharia, desenho técnico e acompanhamento de obras em Barreiras, Bahia." };

export default async function Servicos() {
  const servicos = await lerServicos();
  return (
    <>
      <Topo etiqueta="Atuação técnica" titulo="Serviços" texto="Do projeto ao acompanhamento da obra." />
      <div className="mx-auto max-w-6xl px-5">
        <ul className="divide-y divide-tinta border-2 border-tinta bg-white">
          {servicos.map((s, i) => (
            <li key={s.id} className="transition-colors hover:bg-papel">
              <Link href={`/servicos/${s.slug}`} className="group grid gap-4 p-6 sm:p-8 md:grid-cols-[5rem_1fr_1fr] md:items-baseline md:gap-8">
                <span className="inline-block border-l-4 border-laranja pl-2 text-sm font-bold tabular-nums text-grafite">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h2 className="text-2xl font-bold tracking-tight decoration-laranja decoration-4 underline-offset-4 group-hover:underline sm:text-3xl">{s.titulo}</h2>
                <p className="text-lg text-grafite">{s.resumo}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <Chamada titulo="Não sabe qual serviço pedir? Descreva a obra e nós orientamos." />
    </>
  );
}
