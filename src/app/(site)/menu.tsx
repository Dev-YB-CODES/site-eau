"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { IconeFechar, IconeMenu, IconeWhatsapp } from "@/components/icones";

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
        className="inline-flex h-11 cursor-pointer items-center gap-2 border border-linha bg-white px-3.5 text-sm font-semibold text-tinta transition-colors hover:border-tinta md:hidden"
      >
        {aberto ? <IconeFechar className="size-4" /> : <IconeMenu className="size-4" />}
        {aberto ? "Fechar" : "Menu"}
      </button>
      <nav
        id="menu-site"
        aria-label="Site"
        className={`${aberto ? "flex" : "hidden"} w-full flex-col border-t border-linha pt-2 pb-3 md:flex md:w-auto md:flex-row md:items-center md:gap-0.5 md:border-t-0 md:py-0`}
      >
        {ITENS.map(([href, texto]) => (
          <Link
            key={href}
            href={href}
            onClick={() => setAberto(false)}
            aria-current={atual.startsWith(href) ? "page" : undefined}
            className="relative flex min-h-11 items-center border-b border-linha/60 px-3.5 text-base font-medium text-grafite transition-colors duration-150 hover:text-tinta aria-[current=page]:border-l-2 aria-[current=page]:border-l-laranja aria-[current=page]:pl-4 aria-[current=page]:font-semibold aria-[current=page]:text-tinta md:border-b-0 md:text-[15px] md:after:absolute md:after:inset-x-3.5 md:after:bottom-1.5 md:after:h-0.5 md:after:origin-left md:after:scale-x-0 md:after:bg-laranja md:after:transition-transform md:after:duration-200 md:hover:after:scale-x-100 md:aria-[current=page]:border-l-0 md:aria-[current=page]:pl-3.5 md:aria-[current=page]:after:scale-x-100"
          >
            {texto}
          </Link>
        ))}
        <a
          href={whatsappUrl}
          className="mt-3 inline-flex h-11 items-center justify-center gap-2 border border-laranja bg-laranja px-4 text-sm font-semibold text-tinta transition-colors duration-150 hover:border-laranja-escuro hover:bg-laranja-escuro md:mt-0 md:ml-3"
        >
          <IconeWhatsapp className="size-4" />
          WhatsApp
        </a>
      </nav>
    </>
  );
}
