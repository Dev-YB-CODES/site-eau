"use client";

import { startTransition, useActionState, useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import type { Estado } from "@/lib/validacao";
import { IconeChevron } from "./icones";
import { LinkParaCopiar } from "./link-para-copiar";

const campoBase =
  "block w-full border border-cinza/60 bg-papel/25 px-4 text-[15px] text-tinta transition-colors duration-150 placeholder:text-grafite/70 hover:border-tinta/70 focus:border-tinta focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-tinta file:mr-3 file:border-0 file:bg-papel file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-tinta aria-invalid:border-erro [&[type=file]]:py-2";

const campo = `${campoBase} h-12`;

export function Campo({ rotulo, ajuda, ...props }: { rotulo: string; ajuda?: string } & ComponentProps<"input">) {
  const id = props.id ?? props.name;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-[13px] font-semibold tracking-[0.01em] text-tinta">
        {rotulo}
      </label>
      <input {...props} id={id} aria-describedby={ajuda ? `${id}-ajuda` : undefined} className={campo} />
      {ajuda && (
        <p id={`${id}-ajuda`} className="text-xs leading-relaxed text-grafite">
          {ajuda}
        </p>
      )}
    </div>
  );
}

export function Selecao({ rotulo, opcoes, ...props }: { rotulo: string; opcoes: Record<string, string> } & ComponentProps<"select">) {
  const id = props.id ?? props.name;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-[13px] font-semibold tracking-[0.01em] text-tinta">
        {rotulo}
      </label>
      <div className="relative">
        <select {...props} id={id} className={`${campo} cursor-pointer appearance-none pr-10`}>
          {Object.entries(opcoes).map(([valor, texto]) => (
            <option key={valor} value={valor}>
              {texto}
            </option>
          ))}
        </select>
        <IconeChevron className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-grafite" />
      </div>
    </div>
  );
}

export function AreaTexto({ rotulo, ajuda, ...props }: { rotulo: string; ajuda?: string } & ComponentProps<"textarea">) {
  const id = props.id ?? props.name;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-[13px] font-semibold tracking-[0.01em] text-tinta">
        {rotulo}
      </label>
      <textarea rows={4} {...props} id={id} aria-describedby={ajuda ? `${id}-ajuda` : undefined} className={`${campoBase} min-h-28 py-3 leading-relaxed`} />
      {ajuda && (
        <p id={`${id}-ajuda`} className="text-xs leading-relaxed text-grafite">
          {ajuda}
        </p>
      )}
    </div>
  );
}

export function Marcar({ rotulo, ...props }: { rotulo: string } & ComponentProps<"input">) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px] font-medium text-tinta select-none">
      <input {...props} type="checkbox" className="size-5 shrink-0 accent-tinta" />
      {rotulo}
    </label>
  );
}

const estilos = {
  principal: "border border-laranja bg-laranja text-tinta hover:border-laranja-escuro hover:bg-laranja-escuro",
  secundario: "border border-cinza bg-white text-tinta hover:border-tinta hover:bg-tinta hover:text-white",
};

const tamanhos = {
  padrao: "h-12 px-6 text-[15px]",
  compacto: "h-11 px-4 text-sm",
};

export function Botao({
  tipo = "principal",
  tamanho = "padrao",
  larguraTotal,
  className = "",
  ...props
}: {
  tipo?: keyof typeof estilos;
  tamanho?: keyof typeof tamanhos;
  larguraTotal?: boolean;
} & ComponentProps<"button">) {
  return (
    <button
      {...props}
      className={`inline-flex cursor-pointer items-center justify-center gap-2.5 font-semibold tracking-[-0.01em] transition-all duration-150 select-none active:translate-y-px disabled:pointer-events-none disabled:opacity-55 ${tamanhos[tamanho]} ${estilos[tipo]} ${larguraTotal ? "w-full" : ""} ${className}`}
    />
  );
}

/** Formulário ligado a uma ação do servidor, com mensagem de erro, sucesso e link gerado. */
export function Formulario({
  acao,
  botao,
  tipoBotao,
  larguraTotal,
  limpar,
  children,
}: {
  acao: (anterior: Estado, dados: FormData) => Promise<Estado>;
  botao: string;
  tipoBotao?: keyof typeof estilos;
  larguraTotal?: boolean;
  /** Esvazia os campos depois de salvar: use nos cadastros. */
  limpar?: boolean;
  children?: ReactNode;
}) {
  const [estado, enviar, enviando] = useActionState(acao, {});
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (limpar && estado.ok) form.current?.reset();
  }, [limpar, estado]);
  return (
    <form
      ref={form}
      // onSubmit em vez de action: o React limparia os campos quando houvesse erro.
      onSubmit={(e) => {
        e.preventDefault();
        const dados = new FormData(e.currentTarget);
        startTransition(() => enviar(dados));
      }}
      className="space-y-5"
    >
      {children}
      <Botao type="submit" tipo={tipoBotao} larguraTotal={larguraTotal} disabled={enviando}>
        {enviando ? "Aguarde…" : botao}
      </Botao>
      <div aria-live="polite" className="empty:hidden">
        {!enviando && estado.erro && <p className="border border-linha border-l-[3px] border-l-erro bg-papel/60 px-4 py-3 text-sm font-medium text-erro">{estado.erro}</p>}
        {!enviando && estado.ok && <p className="border border-linha border-l-[3px] border-l-certo bg-papel/60 px-4 py-3 text-sm font-medium text-certo">{estado.ok}</p>}
        {estado.link && <LinkParaCopiar key={estado.link} link={estado.link} />}
      </div>
    </form>
  );
}
