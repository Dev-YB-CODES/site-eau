"use client";

export default function Falha({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-dvh bg-papel px-5 py-20">
      <main className="mx-auto max-w-prose border-x-2 border-b-2 border-t-4 border-tinta border-t-laranja bg-white p-8">
        <h1 className="text-3xl font-bold tracking-tight">Algo não carregou</h1>
        <p className="mt-3 text-grafite">Tente de novo em alguns instantes.</p>
        <button type="button" onClick={reset} className="mt-6 inline-flex min-h-11 cursor-pointer items-center justify-center border border-tinta bg-laranja px-5 font-bold text-tinta transition-colors hover:bg-laranja-escuro">
          Tentar de novo
        </button>
      </main>
    </div>
  );
}
