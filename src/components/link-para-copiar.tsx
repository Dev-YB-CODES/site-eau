"use client";

import { useState } from "react";

export function LinkParaCopiar({ link }: { link: string }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <div className="mt-4 space-y-3 border border-tinta border-l-4 border-l-laranja bg-papel p-4">
      <p className="text-sm text-tinta">
        Envie este link somente para a pessoa, por WhatsApp ou e-mail. Ele funciona uma vez e tem prazo de validade.
      </p>
      <div className="flex flex-wrap gap-2">
        <input
          readOnly
          value={link}
          aria-label="Link de acesso"
          onFocus={(e) => e.currentTarget.select()}
          className="min-h-11 min-w-0 flex-1 basis-56 border border-tinta bg-white px-3 text-sm text-tinta"
        />
        <button
          type="button"
          className="min-h-11 cursor-pointer border border-tinta bg-laranja px-4 font-bold text-tinta transition-colors hover:bg-laranja-escuro"
          onClick={() => navigator.clipboard.writeText(link).then(() => setCopiado(true), () => setCopiado(false))}
        >
          {copiado ? "Copiado" : "Copiar"}
        </button>
      </div>
    </div>
  );
}
