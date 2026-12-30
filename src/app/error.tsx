"use client";

export default function Falha({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-dvh bg-papel/55 px-5 py-20">
      <main className="mx-auto max-w-prose border border-linha border-t-[3px] border-t-laranja bg-white p-8 sm:p-10">
        <h1 className="text-2xl font-bold tracking-[-0.025em] text-tinta sm:text-3xl">Algo não carregou</h1>
        <p className="mt-3 text-grafite">Tente de novo em alguns instantes.</p>
        <button type="button" onClick={reset} className="mt-6 inline-flex h-12 cursor-pointer items-center justify-center border border-laranja bg-laranja px-6 text-[15px] font-semibold tracking-[-0.01em] text-tinta transition-all duration-150 hover:border-laranja-escuro hover:bg-laranja-escuro active:translate-y-px">
          Tentar de novo
        </button>
      </main>
    </div>
  );
}
