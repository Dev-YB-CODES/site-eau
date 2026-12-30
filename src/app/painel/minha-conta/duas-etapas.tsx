"use client";

import { useState, useTransition } from "react";
import { Botao, Campo, Formulario } from "@/components/formulario";
import { confirmarDuasEtapas, iniciarDuasEtapas } from "./acoes";

export function AtivarDuasEtapas() {
  const [fator, setFator] = useState<Awaited<ReturnType<typeof iniciarDuasEtapas>>>();
  const [esperando, iniciar] = useTransition();
  if (!fator?.id)
    return (
      <div className="space-y-4">
        <p>Além da senha, o painel passa a pedir um código do celular. Instale antes um aplicativo autenticador, como o Google Authenticator.</p>
        <Botao type="button" disabled={esperando} onClick={() => iniciar(async () => setFator(await iniciarDuasEtapas()))}>{esperando ? "Aguarde…" : "Ativar"}</Botao>
        {fator?.erro && <p className="border-l-4 border-erro pl-3 font-medium text-erro">{fator.erro}</p>}
      </div>
    );
  return (
    <div className="space-y-5">
      <p>No aplicativo, leia este desenho com a câmera e digite abaixo o código que aparecer.</p>
      {/* eslint-disable-next-line @next/next/no-img-element -- imagem gerada na hora */}
      <img src={fator.qr} alt="Código QR para o aplicativo autenticador" width={200} height={200} className="bg-white" />
      <p className="text-sm break-all">Se a câmera não ler, digite esta chave no aplicativo: <strong>{fator.chave}</strong></p>
      <Formulario acao={confirmarDuasEtapas.bind(null, fator.id)} botao="Confirmar código">
        <Campo rotulo="Código" name="codigo" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required />
      </Formulario>
    </div>
  );
}
