import Link from "next/link";
import type { ReactNode } from "react";

export function Cabecalho({ titulo, texto, volta, children }: { titulo: string; texto?: ReactNode; volta?: [string, string]; children?: ReactNode }) {
  return (
    <header className="mb-8">
      {volta && (
        <Link href={volta[0]} className="mb-2 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
          {volta[1]}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold break-words">{titulo}</h1>
          {texto && <div className="mt-1 text-grafite">{texto}</div>}
        </div>
        <div className="flex flex-wrap gap-3">{children}</div>
      </div>
    </header>
  );
}

const estilos = {
  principal: "bg-laranja hover:bg-laranja-escuro",
  secundario: "border border-tinta bg-white hover:bg-papel",
};
export function BotaoLink({ href, tipo = "principal", externo, children }: { href: string; tipo?: keyof typeof estilos; externo?: boolean; children: ReactNode }) {
  const classe = `inline-flex min-h-11 items-center px-5 font-semibold text-tinta ${estilos[tipo]}`;
  if (externo) return <a href={href} className={classe}>{children}</a>;
  return <Link href={href} className={classe}>{children}</Link>;
}

export function Secao({ titulo, id, children }: { titulo: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6">
      <h2 className="mb-4 text-xl font-bold">{titulo}</h2>
      {children}
    </section>
  );
}

/** Bloco de formulário de cadastro. */
export function Caixa({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="self-start border-t-4 border-laranja bg-papel p-5 sm:p-6">
      <h2 className="mb-5 text-xl font-bold">{titulo}</h2>
      {children}
    </section>
  );
}

export function Lista({ vazio, children }: { vazio: string; children: ReactNode[] }) {
  if (children.length === 0) return <p className="border-y border-linha py-6 text-grafite">{vazio}</p>;
  return <ul className="border-t border-linha">{children}</ul>;
}

export function Item({ href, titulo, detalhe, lado, children }: { href?: string; titulo: string; detalhe?: ReactNode; lado?: ReactNode; children?: ReactNode }) {
  return (
    <li className="border-b border-linha py-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <div className="min-w-0">
          <p className="font-semibold break-words">
            {href ? <Link href={href} className="inline-block py-1 underline-offset-4 hover:underline">{titulo}</Link> : titulo}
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
  return <span className={`inline-block px-2 py-0.5 text-sm font-medium whitespace-nowrap ${forte ? "bg-tinta text-white" : "bg-papel text-tinta"}`}>{children}</span>;
}

export function Abrir({ texto, children }: { texto: string; children: ReactNode }) {
  return (
    <details className="mt-1">
      <summary className="inline-block cursor-pointer py-2 text-sm font-semibold underline underline-offset-4">{texto}</summary>
      <div className="mt-2 bg-papel p-4 sm:p-5">{children}</div>
    </details>
  );
}

export function Ficha({ itens }: { itens: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
      {itens.filter(([, v]) => v).map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="text-sm text-grafite">{k}</dt>
          <dd className="font-medium break-words whitespace-pre-line">{v}</dd>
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
    <nav aria-label="Páginas" className="mt-6 flex items-center gap-4">
      {pagina > 1 && <BotaoLink tipo="secundario" href={link(pagina - 1)}>Anterior</BotaoLink>}
      <span>Página {pagina} de {ultima}</span>
      {pagina < ultima && <BotaoLink tipo="secundario" href={link(pagina + 1)}>Próxima</BotaoLink>}
    </nav>
  );
}

/** Texto vindo da URL. */
export const parametro = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim().slice(0, 100) : "");
/** Tira da busca os caracteres com significado especial nos filtros do Supabase. */
export const termoBusca = (v: string) => v.replace(/[%_*,()"\\]/g, " ").trim();
