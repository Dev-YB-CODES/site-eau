import Link from "next/link";
import type { ReactNode } from "react";
import { IconeMais, SetaEsquerda } from "./icones";

export function Cabecalho({ titulo, texto, volta, children }: { titulo: string; texto?: ReactNode; volta?: [string, string]; children?: ReactNode }) {
  return (
    <header className="mb-8 border-b border-linha pb-6">
      {volta && (
        <Link href={volta[0]} className="group mb-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-grafite transition-colors hover:text-tinta">
          <SetaEsquerda className="size-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
          {volta[1]}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-[-0.025em] break-words text-tinta sm:text-3xl">{titulo}</h1>
          {texto && <div className="mt-1.5 text-sm text-grafite sm:text-[15px]">{texto}</div>}
        </div>
        <div className="flex flex-wrap gap-3">{children}</div>
      </div>
    </header>
  );
}

const estilos = {
  principal: "border border-laranja bg-laranja text-tinta hover:border-laranja-escuro hover:bg-laranja-escuro",
  secundario: "border border-cinza bg-white text-tinta hover:border-tinta hover:bg-tinta hover:text-white",
  inverso: "border border-white/35 bg-transparent text-white hover:border-white hover:bg-white hover:text-tinta",
};

const tamanhos = {
  padrao: "h-12 px-6 text-[15px]",
  compacto: "h-11 px-4 text-sm",
};

export function BotaoLink({
  href,
  tipo = "principal",
  tamanho = "padrao",
  externo,
  children,
}: {
  href: string;
  tipo?: keyof typeof estilos;
  tamanho?: keyof typeof tamanhos;
  externo?: boolean;
  children: ReactNode;
}) {
  const classe = `inline-flex items-center justify-center gap-2.5 font-semibold tracking-[-0.01em] transition-all duration-150 select-none active:translate-y-px ${tamanhos[tamanho]} ${estilos[tipo]}`;
  if (externo) return <a href={href} className={classe}>{children}</a>;
  return <Link href={href} className={classe}>{children}</Link>;
}

export function Secao({ titulo, id, children }: { titulo: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6">
      <div className="mb-4 flex items-center gap-2.5 border-b border-linha pb-3">
        <span aria-hidden="true" className="h-3.5 w-1 shrink-0 bg-laranja" />
        <h2 className="text-lg font-semibold tracking-[-0.015em] text-tinta sm:text-xl">{titulo}</h2>
      </div>
      {children}
    </section>
  );
}

/** Bloco de formulário de cadastro. */
export function Caixa({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="self-start border border-linha border-t-[3px] border-t-laranja bg-white p-5 sm:p-6">
      <h2 className="mb-5 border-b border-linha pb-3 text-lg font-semibold tracking-[-0.015em] text-tinta">{titulo}</h2>
      {children}
    </section>
  );
}

export function Lista({ vazio, children }: { vazio: string; children: ReactNode[] }) {
  if (children.length === 0) return <p className="border border-linha bg-papel/45 px-5 py-8 text-sm text-grafite">{vazio}</p>;
  return <ul className="divide-y divide-linha border border-linha bg-white">{children}</ul>;
}

export function Item({ href, titulo, detalhe, lado, children }: { href?: string; titulo: string; detalhe?: ReactNode; lado?: ReactNode; children?: ReactNode }) {
  return (
    <li className="px-4 py-4 transition-colors duration-150 hover:bg-papel/40 sm:px-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1.5">
        <div className="min-w-0">
          <p className="font-semibold break-words text-tinta">
            {href ? (
              <Link href={href} className="group inline-flex min-h-11 items-center gap-1.5 font-semibold text-tinta decoration-laranja decoration-2 underline-offset-4 hover:underline">
                {titulo}
              </Link>
            ) : (
              titulo
            )}
          </p>
          {detalhe && <div className="text-sm break-words text-grafite">{detalhe}</div>}
        </div>
        {lado && <div className="text-sm font-medium">{lado}</div>}
      </div>
      {children}
    </li>
  );
}

export function Selo({ children, forte }: { children: ReactNode; forte?: boolean }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${forte ? "bg-tinta text-white" : "border border-linha bg-papel text-grafite"}`}>
      {children}
    </span>
  );
}

export function Abrir({ texto, children }: { texto: string; children: ReactNode }) {
  return (
    <details className="group mt-2.5">
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 border border-linha bg-white px-3.5 py-2 text-sm font-medium text-tinta transition-colors duration-150 select-none hover:border-tinta hover:bg-papel/50 group-open:border-tinta group-open:bg-tinta group-open:text-white">
        <IconeMais className="size-3.5 shrink-0 text-laranja transition-transform duration-200 group-open:rotate-45" />
        {texto}
      </summary>
      <div className="mt-2.5 border border-linha bg-papel/50 p-5 sm:p-6">{children}</div>
    </details>
  );
}

export function Ficha({ itens }: { itens: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-4 border border-linha bg-white p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
      {itens.filter(([, v]) => v).map(([k, v]) => (
        <div key={k} className="min-w-0 border-l-2 border-linha pl-3.5">
          <dt className="text-xs font-medium text-grafite">{k}</dt>
          <dd className="mt-1 text-[15px] font-semibold break-words whitespace-pre-line text-tinta">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export const POR_PAGINA = 50;
/** Lê ?pagina= e devolve o intervalo para .range(). */
export function paginar(v: string | string[] | undefined) {
  const pagina = Math.max(1, Math.min(10000, Math.trunc(Number(v)) || 1));
  return { pagina, de: (pagina - 1) * POR_PAGINA, ate: pagina * POR_PAGINA - 1 };
}
export function Paginas({ pagina, total, filtros }: { pagina: number; total: number; filtros: Record<string, string> }) {
  const ultima = Math.max(1, Math.ceil(total / POR_PAGINA));
  if (ultima === 1) return null;
  const link = (p: number) => `?${new URLSearchParams({ ...filtros, pagina: String(p) })}`;
  return (
    <nav aria-label="Páginas" className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-linha pt-5">
      <div className="flex flex-wrap items-center gap-3">
        {pagina > 1 && <BotaoLink tipo="secundario" tamanho="compacto" href={link(pagina - 1)}>Anterior</BotaoLink>}
        <span className="text-sm font-medium text-grafite">Página {pagina} de {ultima}</span>
        {pagina < ultima && <BotaoLink tipo="secundario" tamanho="compacto" href={link(pagina + 1)}>Próxima</BotaoLink>}
      </div>
    </nav>
  );
}

/** Texto vindo da URL. */
export const parametro = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim().slice(0, 100) : "");
/** Tira da busca os caracteres com significado especial nos filtros do Supabase. */
export const termoBusca = (v: string) => v.replace(/[%_*,()"\\]/g, " ").trim();
