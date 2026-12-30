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
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 py-10">
      <Link href="/" className="mb-8 self-start">
        <Logo altura={72} />
      </Link>
      <div className="border-[6px] border-laranja p-6 sm:p-8">
        <h1 className="text-2xl font-bold">{titulo}</h1>
        {texto && <p className="mt-2 text-grafite">{texto}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}
