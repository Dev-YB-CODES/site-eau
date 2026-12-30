import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export function Logo({ altura = 48 }: { altura?: number }) {
  return (
    <Image src="/logo-eau.png" alt="EAU Arquitetura, Engenharia, Treinamentos" width={(altura * 751) / 400} height={altura} loading="eager" />
  );
}

/** Tela de entrada e de convite: a moldura laranja do logo em volta do formulário. */
export function Porta({ titulo, texto, children }: { titulo: string; texto?: string; children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-papel">
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 py-10">
        <Link href="/" className="mb-6 self-start border border-tinta bg-white px-3 py-2 transition-colors hover:bg-papel/50">
          <Logo altura={60} />
        </Link>
        <div className="border-2 border-tinta bg-white p-1.5">
          <div className="border-[6px] border-laranja p-6 sm:p-8">
            <div className="border-b-2 border-tinta pb-4">
              <h1 className="text-2xl font-bold tracking-tight">{titulo}</h1>
              {texto && <p className="mt-1.5 text-grafite">{texto}</p>}
            </div>
            <div className="mt-6">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
