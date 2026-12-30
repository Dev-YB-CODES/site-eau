import Link from "next/link";
import type { ReactNode } from "react";
import { IconeInstagram, IconeWhatsapp } from "@/components/icones";
import { Logo } from "@/components/porta";
import { empresa } from "@/lib/empresa";
import { MenuSite } from "./menu";

/** Cabeçalho e rodapé do site público. */
export function Moldura({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:border focus:border-tinta focus:bg-laranja focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-tinta"
      >
        Ir para o conteúdo
      </a>
      <header className="sticky top-0 z-40 border-b border-linha bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3.5 sm:px-8">
          <Link href="/" aria-label="Página inicial da EAU" className="inline-flex min-h-11 items-center transition-opacity hover:opacity-80">
            <Logo altura={44} />
          </Link>
          <MenuSite whatsappUrl={empresa.whatsapp[0].url} />
        </div>
      </header>
      <main id="conteudo" className="flex-1">
        {children}
      </main>
      <footer className="mt-24 border-t-2 border-laranja bg-tinta text-white sm:mt-32">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="grid gap-12 md:grid-cols-[1.8fr_1fr_1fr]">
            <div>
              <p className="text-xl font-bold tracking-[-0.02em] text-white">{empresa.razaoSocial}</p>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/75">
                Arquitetura, engenharia e treinamentos técnicos em Barreiras e oeste da Bahia.
              </p>
              <address className="mt-4 max-w-sm text-sm leading-relaxed not-italic text-white/75">
                {empresa.endereco}
              </address>
            </div>
            <div>
              <p className="mb-3 text-xs font-semibold tracking-[0.06em] text-white/70">Atendimento</p>
              <ul>
                {empresa.whatsapp.map((w) => (
                  <li key={w.url}>
                    <a
                      href={w.url}
                      className="inline-flex min-h-11 items-center gap-2.5 text-sm text-white/85 transition-colors hover:text-white"
                    >
                      <IconeWhatsapp className="size-4 text-laranja" />
                      <span>WhatsApp {w.exibicao}</span>
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href={empresa.instagram.url}
                    className="inline-flex min-h-11 items-center gap-2.5 text-sm text-white/85 transition-colors hover:text-white"
                  >
                    <IconeInstagram className="size-4 text-laranja" />
                    <span>Instagram {empresa.instagram.usuario}</span>
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <p className="mb-3 text-xs font-semibold tracking-[0.06em] text-white/70">Navegação</p>
              <ul>
                {[
                  ["/servicos", "Serviços"],
                  ["/projetos", "Projetos"],
                  ["/treinamentos", "Treinamentos"],
                  ["/sobre", "Sobre"],
                  ["/contato", "Contato"],
                ].map(([href, texto]) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="inline-flex min-h-11 items-center text-sm text-white/85 transition-colors hover:text-white"
                    >
                      {texto}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 text-sm text-white/75">
            <p>CNPJ {empresa.cnpj} · Desde {empresa.desde}</p>
            <div className="flex flex-wrap items-center gap-x-6">
              <Link href="/privacidade" className="inline-flex min-h-11 items-center transition-colors hover:text-white">
                Privacidade
              </Link>
              <Link href="/entrar" className="inline-flex min-h-11 items-center transition-colors hover:text-white">
                Área restrita
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
