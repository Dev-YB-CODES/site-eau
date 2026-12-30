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

export function MenuSite() {
  const atual = usePathname();
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <button type="button" aria-expanded={aberto} aria-controls="menu-site" onClick={() => setAberto(!aberto)} className="min-h-11 border border-tinta px-4 font-semibold md:hidden">
        {aberto ? "Fechar" : "Menu"}
      </button>
      <nav id="menu-site" aria-label="Site" className={`${aberto ? "flex" : "hidden"} w-full flex-col py-3 md:flex md:w-auto md:flex-row md:gap-2 md:py-0`}>
        {ITENS.map(([href, texto]) => (
          <Link
            key={href}
            href={href}
            onClick={() => setAberto(false)}
            aria-current={atual.startsWith(href) ? "page" : undefined}
            className="flex min-h-11 items-center px-3 text-lg font-semibold decoration-laranja decoration-4 underline-offset-8 hover:underline aria-[current=page]:underline md:text-base"
          >
            {texto}
          </Link>
        ))}
      </nav>
    </>
  );
}
