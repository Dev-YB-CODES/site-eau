import Link from "next/link";
import type { ReactNode } from "react";

export function Cabecalho({ titulo, texto, volta, children }: { titulo: string; texto?: ReactNode; volta?: [string, string]; children?: ReactNode }) {
  return (
    <header className="mb-8 border-b-2 border-tinta pb-6">
      {volta && (
        <Link href={volta[0]} className="mb-3 inline-flex min-h-11 items-center gap-2 border border-tinta bg-papel px-3.5 text-sm font-semibold text-tinta transition-colors hover:bg-white">
          <span aria-hidden="true">&larr;</span>
          {volta[1]}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight break-words sm:text-4xl">{titulo}</h1>
          {texto && <div className="mt-1.5 text-grafite">{texto}</div>}
        </div>
        <div className="flex flex-wrap gap-3">{children}</div>
      </div>
    </header>
  );
}

const estilos = {
  principal: "border border-tinta bg-laranja hover:bg-laranja-escuro",
  secundario: "border border-tinta bg-white hover:bg-papel",
};
export function BotaoLink({ href, tipo = "principal", externo, children }: { href: string; tipo?: keyof typeof estilos; externo?: boolean; children: ReactNode }) {
  const classe = `inline-flex min-h-11 items-center justify-center px-5 font-bold text-tinta transition-colors ${estilos[tipo]}`;
  if (externo) return <a href={href} className={classe}>{children}</a>;
  return <Link href={href} className={classe}>{children}</Link>;
}

export function Secao({ titulo, id, children }: { titulo: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6">
      <div className="mb-4 flex items-center gap-3 border-b-2 border-tinta pb-2.5">
        <span aria-hidden="true" className="h-4 w-1.5 shrink-0 bg-laranja" />
        <h2 className="text-xl font-bold tracking-tight">{titulo}</h2>
      </div>
      {children}
    </section>
  );
}

/** Bloco de formulário de cadastro. */
export function Caixa({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="self-start border-x border-b border-t-4 border-tinta border-t-laranja bg-papel p-5 sm:p-6">
      <h2 className="mb-5 border-b border-linha pb-3 text-xl font-bold tracking-tight">{titulo}</h2>
      {children}
    </section>
  );
}

export function Lista({ vazio, children }: { vazio: string; children: ReactNode[] }) {
  if (children.length === 0) return <p className="border border-linha border-l-4 border-l-tinta bg-papel px-4 py-6 text-grafite">{vazio}</p>;
  return <ul className="border-t-2 border-tinta bg-white">{children}</ul>;
}

export function Item({ href, titulo, detalhe, lado, children }: { href?: string; titulo: string; detalhe?: ReactNode; lado?: ReactNode; children?: ReactNode }) {
  return (
    <li className="border-b border-linha px-3 py-3.5 transition-colors hover:bg-papel/50 sm:px-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <div className="min-w-0">
          <p className="font-semibold break-words">
            {href ? <Link href={href} className="inline-flex min-h-11 items-center font-bold decoration-laranja decoration-2 underline-offset-4 hover:underline">{titulo}</Link> : titulo}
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
  return <span className={`inline-block border border-tinta px-2.5 py-0.5 text-sm font-semibold whitespace-nowrap ${forte ? "bg-tinta text-white" : "bg-papel text-tinta"}`}>{children}</span>;
}

export function Abrir({ texto, children }: { texto: string; children: ReactNode }) {
  return (
    <details className="group mt-2">
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 border border-tinta bg-white px-3.5 py-2 text-sm font-semibold text-tinta transition-colors hover:bg-papel group-open:bg-tinta group-open:text-white">
        <span aria-hidden="true" className="inline-block size-2 shrink-0 bg-laranja" />
        {texto}
      </summary>
      <div className="mt-2 border border-tinta bg-papel p-4 sm:p-5">{children}</div>
    </details>
  );
}

export function Ficha({ itens }: { itens: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-px border border-tinta bg-linha sm:grid-cols-2">
      {itens.filter(([, v]) => v).map(([k, v]) => (
        <div key={k} className="min-w-0 bg-white p-3.5 sm:p-4 sm:last:odd:col-span-2">
          <dt className="text-sm text-grafite">{k}</dt>
          <dd className="mt-0.5 font-semibold break-words whitespace-pre-line text-tinta">{v}</dd>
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
    <nav aria-label="Páginas" className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-tinta pt-4">
      <div className="flex flex-wrap items-center gap-3">
        {pagina > 1 && <BotaoLink tipo="secundario" href={link(pagina - 1)}>Anterior</BotaoLink>}
        <span className="text-sm font-medium text-grafite">Página {pagina} de {ultima}</span>
        {pagina < ultima && <BotaoLink tipo="secundario" href={link(pagina + 1)}>Próxima</BotaoLink>}
      </div>
    </nav>
  );
}

/** Texto vindo da URL. */
export const parametro = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim().slice(0, 100) : "");
/** Tira da busca os caracteres com significado especial nos filtros do Supabase. */
export const termoBusca = (v: string) => v.replace(/[%_*,()"\\]/g, " ").trim();
