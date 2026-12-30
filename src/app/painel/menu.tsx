"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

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
        className="ml-auto min-h-11 cursor-pointer border border-tinta bg-white px-4 font-bold text-tinta transition-colors hover:bg-papel lg:hidden"
      >
        {aberto ? "Fechar" : "Menu"}
      </button>
      <nav
        id="menu-painel"
        aria-label="Painel"
        className={`${aberto ? "flex" : "hidden"} order-2 w-full flex-col border-t border-tinta pt-2 lg:order-none lg:flex lg:border-t-0 lg:pt-0`}
      >
        {itens.map(([href, texto]) => {
          const aqui = href === "/painel" ? atual === href : atual === href || atual.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setAberto(false)}
              aria-current={aqui ? "page" : undefined}
              className="flex min-h-11 items-center border-l-4 border-transparent px-3 text-sm font-semibold text-tinta transition-colors hover:border-l-tinta hover:bg-papel aria-[current=page]:border-l-tinta aria-[current=page]:bg-laranja aria-[current=page]:font-bold"
            >
              {texto}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
