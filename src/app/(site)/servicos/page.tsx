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
      <Topo titulo="Serviços" texto="Do projeto ao acompanhamento da obra." />
      <ul className="mx-auto max-w-6xl px-5">
        {servicos.map((s) => (
          <li key={s.id} className="border-t border-linha last:border-b">
            <Link href={`/servicos/${s.slug}`} className="group grid gap-2 py-8 md:grid-cols-2 md:gap-10">
              <h2 className="text-2xl font-bold decoration-laranja decoration-4 underline-offset-4 group-hover:underline sm:text-3xl">{s.titulo}</h2>
              <p className="text-lg text-grafite">{s.resumo}</p>
            </Link>
          </li>
        ))}
      </ul>
      <Chamada titulo="Não sabe qual serviço pedir? Descreva a obra e nós orientamos." />
    </>
  );
}
