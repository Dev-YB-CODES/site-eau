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
    <div className="min-h-dvh bg-papel/55">
      <main className="mx-auto flex min-h-dvh max-w-[26rem] flex-col justify-center px-5 py-12">
        <Link href="/" className="mb-8 inline-flex min-h-11 items-center self-start transition-opacity hover:opacity-80">
          <Logo altura={48} />
        </Link>
        <div className="border-2 border-laranja bg-white p-7 sm:p-9">
          <div className="border-b border-linha pb-5">
            <h1 className="text-2xl font-bold tracking-[-0.025em] text-tinta">{titulo}</h1>
            {texto && <p className="mt-1.5 text-sm leading-relaxed text-grafite">{texto}</p>}
          </div>
          <div className="mt-6">{children}</div>
        </div>
      </main>
    </div>
  );
}
