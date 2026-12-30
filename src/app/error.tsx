"use client";

export default function Falha({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-prose px-5 py-20">
      <h1 className="text-3xl font-bold">Algo não carregou</h1>
      <p className="mt-3">Tente de novo em alguns instantes.</p>
      <button type="button" onClick={reset} className="mt-6 min-h-11 bg-laranja px-5 font-semibold">Tentar de novo</button>
    </main>
  );
}
