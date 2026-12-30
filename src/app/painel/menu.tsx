"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { IconeFechar, IconeMenu } from "@/components/icones";

export function Menu({ itens }: { itens: [string, string][] }) {
  const atual = usePathname();
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-expanded={aberto}
        aria-controls="menu-painel"
        onClick={() => setAberto(!aberto)}
        className="ml-auto inline-flex h-11 cursor-pointer items-center gap-2 border border-linha bg-white px-3.5 text-sm font-semibold text-tinta transition-colors hover:border-tinta lg:hidden"
      >
        {aberto ? <IconeFechar className="size-4" /> : <IconeMenu className="size-4" />}
        {aberto ? "Fechar" : "Menu"}
      </button>
      <nav
        id="menu-painel"
        aria-label="Painel"
        className={`${aberto ? "flex" : "hidden"} order-2 w-full flex-col gap-0.5 border-t border-linha pt-3 lg:order-none lg:my-4 lg:flex lg:border-t-0 lg:pt-0`}
      >
        {itens.map(([href, texto]) => {
          const aqui = href === "/painel" ? atual === href : atual === href || atual.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setAberto(false)}
              aria-current={aqui ? "page" : undefined}
              className="flex h-11 items-center border-l-[3px] border-transparent px-3.5 text-sm font-medium text-grafite transition-colors duration-150 hover:bg-papel/65 hover:text-tinta aria-[current=page]:border-l-laranja aria-[current=page]:bg-papel aria-[current=page]:font-semibold aria-[current=page]:text-tinta"
            >
              {texto}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
