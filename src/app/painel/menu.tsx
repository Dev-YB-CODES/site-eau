"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export function Menu({ itens }: { itens: [string, string][] }) {
  const atual = usePathname();
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <button type="button" aria-expanded={aberto} aria-controls="menu-painel" onClick={() => setAberto(!aberto)} className="ml-auto min-h-11 border border-tinta px-4 font-semibold lg:hidden">
        {aberto ? "Fechar" : "Menu"}
      </button>
      <nav id="menu-painel" aria-label="Painel" className={`${aberto ? "flex" : "hidden"} order-2 w-full flex-col lg:order-none lg:flex`}>
        {itens.map(([href, texto]) => {
          const aqui = href === "/painel" ? atual === href : atual === href || atual.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setAberto(false)}
              aria-current={aqui ? "page" : undefined}
              className="flex min-h-11 items-center px-3 font-semibold hover:bg-papel aria-[current=page]:bg-laranja"
            >
              {texto}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
