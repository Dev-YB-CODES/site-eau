"use client";

import { useState, useTransition, type FormEvent } from "react";
import type { Estado } from "@/lib/validacao";
import { Botao, Campo, Selecao } from "./formulario";

/** Reduz a foto para no máximo 2000 px. Também tira dela a localização e os dados do aparelho. */
async function reduzir(arquivo: File): Promise<File> {
  const imagem = await createImageBitmap(arquivo);
  const escala = Math.min(1, 2000 / Math.max(imagem.width, imagem.height));
  const tela = document.createElement("canvas");
  tela.width = Math.round(imagem.width * escala);
  tela.height = Math.round(imagem.height * escala);
  const c = tela.getContext("2d")!;
  c.fillStyle = "#fff";
  c.fillRect(0, 0, tela.width, tela.height);
  c.drawImage(imagem, 0, 0, tela.width, tela.height);
  const blob = await new Promise<Blob | null>((ok) => tela.toBlob(ok, "image/jpeg", 0.85));
  if (!blob) throw new Error("imagem");
  return new File([blob], arquivo.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
}

type Preparo = Estado & { id?: string; url?: string };

function useEnvio() {
  const [estado, setEstado] = useState<Estado>({});
  const [enviando, iniciar] = useTransition();
  const enviar = (form: HTMLFormElement, tarefa: (dados: FormData) => Promise<Estado>) => {
    setEstado({});
    iniciar(async () => {
      try {
        const r = await tarefa(new FormData(form));
        setEstado(r);
        if (r.ok) form.reset();
      } catch {
        setEstado({ erro: "O envio falhou. Confira a internet e o arquivo e tente de novo." });
      }
    });
  };
  return { estado, enviando, enviar };
}

async function mandar(url: string, arquivo: File) {
  const r = await fetch(url, { method: "PUT", body: arquivo, headers: { "content-type": arquivo.type || "application/octet-stream" } });
  if (!r.ok) throw new Error(`envio ${r.status}`);
}

function Aviso({ estado }: { estado: Estado }) {
  return (
    <div aria-live="polite" className="empty:hidden">
      {estado.erro && <p className="border border-linha border-l-[3px] border-l-erro bg-papel/60 px-4 py-3 text-sm font-medium text-erro">{estado.erro}</p>}
      {estado.ok && <p className="border border-linha border-l-[3px] border-l-certo bg-papel/60 px-4 py-3 text-sm font-medium text-certo">{estado.ok}</p>}
    </div>
  );
}

const arquivos = (dados: FormData) => dados.getAll("arquivo").filter((a): a is File => a instanceof File && a.size > 0);

/** Envia arquivos do projeto (ou fotos de uma visita) direto ao armazenamento. */
export function EnviarArquivo({
  projeto,
  visita = null,
  categorias,
  preparar,
  concluir,
}: {
  projeto: string;
  visita?: string | null;
  categorias?: Record<string, string>;
  preparar: (d: { projeto_id: string; visita_id: string | null; nome: string; categoria: never; tamanho: number }) => Promise<Preparo>;
  concluir: (id: string) => Promise<Estado>;
}) {
  const { estado, enviando, enviar } = useEnvio();
  const id = visita ?? projeto;
  return (
    <form
      className="space-y-4"
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        enviar(e.currentTarget, async (dados) => {
          const lista = arquivos(dados);
          for (const original of lista) {
            const arquivo = visita ? await reduzir(original) : original;
            const p = await preparar({ projeto_id: projeto, visita_id: visita, nome: arquivo.name, categoria: (dados.get("categoria") ?? "imagem") as never, tamanho: arquivo.size });
            if (!p.url || !p.id) return { erro: `${arquivo.name}: ${p.erro}` };
            await mandar(p.url, arquivo);
            const c = await concluir(p.id);
            if (c.erro) return { erro: `${arquivo.name}: ${c.erro}` };
          }
          return { ok: lista.length === 1 ? "Arquivo enviado." : `${lista.length} arquivos enviados.` };
        });
      }}
    >
      <Campo rotulo={visita ? "Fotos da visita" : "Arquivos"} name="arquivo" id={`arquivo-${id}`} type="file" multiple required accept={visita ? "image/*" : undefined}
        ajuda={visita ? "As fotos são reduzidas antes do envio." : "Até 25 MB cada. Mandar de novo com o mesmo nome cria uma revisão."} />
      {categorias && <Selecao rotulo="Tipo" name="categoria" id={`categoria-${id}`} opcoes={categorias} />}
      <Botao type="submit" tipo="secundario" disabled={enviando}>{enviando ? "Enviando…" : visita ? "Enviar fotos" : "Enviar"}</Botao>
      <Aviso estado={estado} />
    </form>
  );
}

/** Envia uma imagem do portfólio, já reduzida. */
export function EnviarImagem({
  preparar,
  concluir,
}: {
  preparar: (tamanho: number) => Promise<Estado & { caminho?: string; url?: string }>;
  concluir: (caminho: string, dados: FormData) => Promise<Estado>;
}) {
  const { estado, enviando, enviar } = useEnvio();
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        enviar(e.currentTarget, async (dados) => {
          const imagem = await reduzir(arquivos(dados)[0]);
          const p = await preparar(imagem.size);
          if (!p.url || !p.caminho) return p;
          await mandar(p.url, imagem);
          dados.delete("arquivo");
          return concluir(p.caminho, dados);
        });
      }}
    >
      <Campo rotulo="Imagem" name="arquivo" id="imagem-arquivo" type="file" accept="image/*" required ajuda="A primeira imagem da lista vira a capa." />
      <Campo rotulo="O que a imagem mostra" name="descricao" id="imagem-descricao" required maxLength={200} ajuda="Aparece como legenda e é lida por quem não enxerga." />
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px] font-medium text-tinta select-none">
        <input type="checkbox" name="em_3d" value="sim" className="size-5 shrink-0 accent-tinta" /> É uma imagem em 3D, não uma foto
      </label>
      <Botao type="submit" disabled={enviando}>{enviando ? "Enviando…" : "Enviar imagem"}</Botao>
      <Aviso estado={estado} />
    </form>
  );
}
