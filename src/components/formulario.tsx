"use client";

import { startTransition, useActionState, useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import type { Estado } from "@/lib/validacao";
import { LinkParaCopiar } from "./link-para-copiar";

const campo =
  "block w-full min-h-11 border border-tinta bg-white px-3.5 text-base text-tinta transition-colors focus:bg-papel/40 file:mr-3 file:border-0 file:bg-papel file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-tinta aria-invalid:border-2 aria-invalid:border-erro [&[type=file]]:py-2";

export function Campo({ rotulo, ajuda, ...props }: { rotulo: string; ajuda?: string } & ComponentProps<"input">) {
  const id = props.id ?? props.name;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-bold text-tinta">
        {rotulo}
      </label>
      <input {...props} id={id} aria-describedby={ajuda ? `${id}-ajuda` : undefined} className={campo} />
      {ajuda && (
        <p id={`${id}-ajuda`} className="text-sm text-grafite">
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
      <label htmlFor={id} className="block text-sm font-bold text-tinta">
        {rotulo}
      </label>
      <select {...props} id={id} className={campo}>
        {Object.entries(opcoes).map(([valor, texto]) => (
          <option key={valor} value={valor}>
            {texto}
          </option>
        ))}
      </select>
    </div>
  );
}

export function AreaTexto({ rotulo, ajuda, ...props }: { rotulo: string; ajuda?: string } & ComponentProps<"textarea">) {
  const id = props.id ?? props.name;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-bold text-tinta">
        {rotulo}
      </label>
      <textarea rows={4} {...props} id={id} aria-describedby={ajuda ? `${id}-ajuda` : undefined} className={`${campo} py-2.5`} />
      {ajuda && (
        <p id={`${id}-ajuda`} className="text-sm text-grafite">
          {ajuda}
        </p>
      )}
    </div>
  );
}

export function Marcar({ rotulo, ...props }: { rotulo: string } & ComponentProps<"input">) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium text-tinta">
      <input {...props} type="checkbox" className="size-5 shrink-0 border border-tinta accent-tinta" />
      {rotulo}
    </label>
  );
}

const estilos = {
  principal: "border border-tinta bg-laranja text-tinta hover:bg-laranja-escuro",
  secundario: "border border-tinta bg-white text-tinta hover:bg-papel",
};

export function Botao({ tipo = "principal", ...props }: { tipo?: keyof typeof estilos } & ComponentProps<"button">) {
  return (
    <button
      {...props}
      className={`inline-flex min-h-11 cursor-pointer items-center justify-center px-5 text-base font-bold transition-colors disabled:cursor-wait disabled:opacity-60 ${estilos[tipo]}`}
    />
  );
}

/** Formulário ligado a uma ação do servidor, com mensagem de erro, sucesso e link gerado. */
export function Formulario({
  acao,
  botao,
  tipoBotao,
  limpar,
  children,
}: {
  acao: (anterior: Estado, dados: FormData) => Promise<Estado>;
  botao: string;
  tipoBotao?: keyof typeof estilos;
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
      <Botao type="submit" tipo={tipoBotao} disabled={enviando}>
        {enviando ? "Aguarde…" : botao}
      </Botao>
      <div aria-live="polite" className="empty:hidden">
        {!enviando && estado.erro && <p className="border border-erro border-l-4 bg-papel px-3.5 py-2.5 font-medium text-erro">{estado.erro}</p>}
        {!enviando && estado.ok && <p className="border border-certo border-l-4 bg-papel px-3.5 py-2.5 font-medium text-certo">{estado.ok}</p>}
        {estado.link && <LinkParaCopiar key={estado.link} link={estado.link} />}
      </div>
    </form>
  );
}
