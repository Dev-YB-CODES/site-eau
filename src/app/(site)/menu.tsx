"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const ITENS = [
  ["/servicos", "Serviços"],
  ["/projetos", "Projetos"],
  ["/treinamentos", "Treinamentos"],
  ["/sobre", "Sobre"],
  ["/contato", "Contato"],
] as const;

export function MenuSite({ whatsappUrl }: { whatsappUrl: string }) {
  const atual = usePathname();
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-expanded={aberto}
        aria-controls="menu-site"
        onClick={() => setAberto(!aberto)}
        className="min-h-11 cursor-pointer border border-tinta bg-white px-4 font-bold text-tinta transition-colors hover:bg-papel md:hidden"
      >
        {aberto ? "Fechar" : "Menu"}
      </button>
      <nav
        id="menu-site"
        aria-label="Site"
        className={`${aberto ? "flex" : "hidden"} w-full flex-col border-t border-tinta py-3 md:flex md:w-auto md:flex-row md:items-center md:gap-1 md:border-t-0 md:py-0`}
      >
        {ITENS.map(([href, texto]) => (
          <Link
            key={href}
            href={href}
            onClick={() => setAberto(false)}
            aria-current={atual.startsWith(href) ? "page" : undefined}
            className="flex min-h-11 items-center px-3 text-lg font-semibold text-tinta decoration-laranja decoration-4 underline-offset-8 hover:bg-papel hover:underline aria-[current=page]:underline md:text-base md:hover:bg-transparent"
          >
            {texto}
          </Link>
        ))}
        <a
          href={whatsappUrl}
          className="mt-2 inline-flex min-h-11 items-center justify-center border border-tinta bg-laranja px-4 text-sm font-bold text-tinta transition-colors hover:bg-laranja-escuro md:mt-0 md:ml-3"
        >
          WhatsApp
        </a>
      </nav>
    </>
  );
}
