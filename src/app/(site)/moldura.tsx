import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/porta";
import { empresa } from "@/lib/empresa";
import { MenuSite } from "./menu";

/** Cabeçalho e rodapé do site público. */
export function Moldura({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:border-2 focus:border-tinta focus:bg-laranja focus:px-4 focus:py-3 focus:font-bold focus:text-tinta">
        Ir para o conteúdo
      </a>
      <div className="border-b border-linha bg-papel text-sm text-grafite">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-1.5">
          <span>Barreiras, Bahia · Desde {empresa.desde}</span>
          <span className="hidden sm:inline">Arquitetura · Engenharia · Treinamentos</span>
        </div>
      </div>
      <header className="border-b-2 border-tinta bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3">
          <Link href="/" aria-label="Página inicial da EAU" className="inline-flex min-h-11 items-center">
            <Logo altura={54} />
          </Link>
          <MenuSite whatsappUrl={empresa.whatsapp[0].url} />
        </div>
      </header>
      <main id="conteudo" className="flex-1">
        {children}
      </main>
      <footer className="mt-20 border-t-4 border-laranja bg-tinta text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <p className="text-lg font-bold tracking-tight">{empresa.razaoSocial}</p>
            <address className="mt-3 max-w-sm leading-relaxed not-italic text-white/90">{empresa.endereco}</address>
            <p className="mt-3 border-t border-white/20 pt-3 text-sm text-white/80">CNPJ {empresa.cnpj} · Desde {empresa.desde}</p>
          </div>
          <div>
            <p className="mb-2 border-b border-white/20 pb-2 text-sm font-bold">Canais</p>
            <ul>
              {empresa.whatsapp.map((w) => (
                <li key={w.url}>
                  <a href={w.url} className="inline-flex min-h-11 items-center decoration-laranja decoration-2 underline-offset-4 hover:underline">
                    WhatsApp {w.exibicao}
                  </a>
                </li>
              ))}
              <li>
                <a href={empresa.instagram.url} className="inline-flex min-h-11 items-center decoration-laranja decoration-2 underline-offset-4 hover:underline">
                  Instagram {empresa.instagram.usuario}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="mb-2 border-b border-white/20 pb-2 text-sm font-bold">Escritório</p>
            <ul>
              <li>
                <Link href="/servicos" className="inline-flex min-h-11 items-center decoration-laranja decoration-2 underline-offset-4 hover:underline">Serviços</Link>
              </li>
              <li>
                <Link href="/projetos" className="inline-flex min-h-11 items-center decoration-laranja decoration-2 underline-offset-4 hover:underline">Projetos</Link>
              </li>
              <li>
                <Link href="/privacidade" className="inline-flex min-h-11 items-center decoration-laranja decoration-2 underline-offset-4 hover:underline">Privacidade</Link>
              </li>
              <li>
                <Link href="/entrar" className="inline-flex min-h-11 items-center text-white/80 decoration-laranja decoration-2 underline-offset-4 hover:text-white hover:underline">Área restrita</Link>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
