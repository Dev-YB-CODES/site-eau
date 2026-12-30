import Link from "next/link";
import type { ReactNode } from "react";
import { ligarPasta } from "@/app/painel/configuracoes/drive/acoes";
import { caminhoAte, ehPasta, linkDoItem, listar, tentar, verConexao, type ItemDrive } from "@/lib/drive";
import { data } from "@/lib/textos";
import { Campo, Formulario } from "./formulario";
import { Abrir, BotaoLink, Item, Lista } from "./tela";

export const AvisoDrive = ({ children }: { children: ReactNode }) => (
  <p role="status" className="border border-erro border-l-4 bg-papel px-4 py-3 font-medium text-erro">{children}</p>
);

/** Da pasta principal até a atual, com link para voltar. */
export function Caminho({ itens, link }: { itens: ItemDrive[]; link: (id: string) => string }) {
  return (
    <nav aria-label="Caminho no Drive" className="mb-3 flex flex-wrap items-center gap-x-2">
      {itens.map((p, i) => (
        <span key={p.id} className="inline-flex min-h-11 min-w-0 items-center gap-2">
          {i > 0 && <span aria-hidden="true">/</span>}
          {i < itens.length - 1
            ? <Link href={link(p.id)} className="inline-flex min-h-11 items-center font-semibold break-words underline underline-offset-4">{p.name}</Link>
            : <span aria-current="page" className="font-bold break-words">{p.name}</span>}
        </span>
      ))}
    </nav>
  );
}

function AbrirNoDrive({ item }: { item: ItemDrive }) {
  const href = linkDoItem(item);
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center border border-tinta bg-papel px-3 font-semibold text-tinta transition-colors hover:bg-laranja">
      Abrir no Drive<span className="sr-only"> {item.name}, em outra aba</span>
    </a>
  );
}

/**
 * Conteúdo da pasta ligada a um projeto ou cliente. Mostre só a quem pode ver o registro.
 * `atual` vem da URL: caminhoAte() garante que ela está dentro da pasta ligada.
 */
export async function PastaDrive({ raiz, atual, base }: { raiz: string; atual: string; base: string }) {
  const r = await tentar(async () => {
    const caminho = await caminhoAte(raiz, atual || raiz);
    return { caminho, ...(await listar(caminho[caminho.length - 1])) };
  });
  if (r.erro !== undefined) return <AvisoDrive>{r.erro}</AvisoDrive>;
  const { caminho, itens, cortado } = r.dado;
  const link = (id: string) => `${base}?pasta=${id}#drive`;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Caminho itens={caminho} link={link} />
        <div className="mb-3"><AbrirNoDrive item={caminho[caminho.length - 1]} /></div>
      </div>
      <Lista vazio="Esta pasta está vazia.">
        {itens.map((i) => ehPasta(i)
          ? <Item key={i.id} href={link(i.id)} titulo={i.name} detalhe="Pasta" />
          : <Item key={i.id} titulo={i.name} detalhe={i.modifiedTime && `Alterado em ${data(i.modifiedTime)}`} lado={<AbrirNoDrive item={i} />} />)}
      </Lista>
      {cortado && <p className="mt-2 text-sm text-grafite">A pasta tem mais itens. Abra no Drive para ver todos.</p>}
      <p className="mt-2 text-sm text-grafite">Para abrir um arquivo, sua conta Google precisa ter acesso a ele no Drive.</p>
    </>
  );
}

/** Formulário do administrador para ligar, trocar ou desligar a pasta. */
export async function LigarPasta({ tabela, id, pasta }: { tabela: "projetos" | "clientes"; id: string; pasta: string | null }) {
  const conexao = await verConexao();
  if (!conexao?.pasta_id)
    return pasta ? null : <div className="mt-3"><BotaoLink tipo="secundario" href="/painel/configuracoes/drive">Conectar o Google Drive</BotaoLink></div>;
  return (
    <Abrir texto={pasta ? "Trocar ou desligar a pasta" : "Ligar pasta"}>
      <Formulario acao={ligarPasta.bind(null, tabela, id)} botao="Salvar pasta" tipoBotao="secundario">
        <Campo rotulo="Link da pasta no Drive" name="pasta" id={`drive-${id}`} maxLength={500} placeholder="https://drive.google.com/drive/folders/…"
          ajuda={`Abra a pasta no Drive e copie o endereço. Ela precisa estar dentro de "${conexao.pasta_nome}".${pasta ? " Deixe vazio para desligar." : ""}`} />
      </Formulario>
    </Abrir>
  );
}
