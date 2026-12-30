import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/porta";
import { empresa } from "@/lib/empresa";
import { MenuSite } from "./menu";

/** Cabeçalho e rodapé do site público. */
export function Moldura({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-white focus:p-3">
        Ir para o conteúdo
      </a>
      <header className="border-b border-linha">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 px-5 py-3">
          <Link href="/" aria-label="Página inicial da EAU">
            <Logo altura={64} />
          </Link>
          <MenuSite />
        </div>
      </header>
      <main id="conteudo" className="flex-1">
        {children}
      </main>
      <footer className="mt-20 bg-tinta text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <p className="text-lg font-bold">{empresa.razaoSocial}</p>
            <address className="mt-2 max-w-sm not-italic">{empresa.endereco}</address>
            <p className="mt-2 text-sm">CNPJ {empresa.cnpj}</p>
          </div>
          <ul>
            {empresa.whatsapp.map((w) => (
              <li key={w.url}>
                <a href={w.url} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                  WhatsApp {w.exibicao}
                </a>
              </li>
            ))}
            <li>
              <a href={empresa.instagram.url} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                Instagram {empresa.instagram.usuario}
              </a>
            </li>
          </ul>
          <ul>
            <li>
              <Link href="/privacidade" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">Privacidade</Link>
            </li>
            <li>
              <Link href="/entrar" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">Área restrita</Link>
            </li>
          </ul>
        </div>
      </footer>
    </div>
  );
}
