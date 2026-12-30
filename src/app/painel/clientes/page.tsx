import type { Metadata } from "next";
import { Busca } from "@/components/busca";
import { BotaoLink, Cabecalho, Item, Lista, Paginas, paginar, parametro, Selo, termoBusca } from "@/components/tela";
import { ler } from "@/lib/banco";
import { atendeClientes } from "@/lib/permissoes";
import { exigirPerfil } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import { documento } from "@/lib/textos";
import { formatarTelefone } from "@/lib/validacao";

export const metadata: Metadata = { title: "Clientes" };

export default async function Clientes({ searchParams }: PageProps<"/painel/clientes">) {
  const eu = await exigirPerfil();
  const p = await searchParams;
  const { pagina, de, ate } = paginar(p.pagina);
  const q = parametro(p.q);
  const arquivados = parametro(p.arquivados) === "sim";
  let busca = (await supabaseDaSessao()).from("clientes").select("id, nome, documento, telefone, email, ativo", { count: "exact" }).eq("ativo", !arquivados);
  const termo = termoBusca(q);
  const numeros = termo.replace(/\D/g, "");
  if (termo) busca = busca.or([`nome.ilike.%${termo}%`, `email.ilike.%${termo}%`, ...(numeros.length >= 3 ? [`documento.ilike.%${numeros}%`, `telefone.ilike.%${numeros}%`] : [])].join(","));
  const r = await busca.order("nome").range(de, ate);
  return (
    <>
      <Cabecalho titulo="Clientes">{atendeClientes(eu.funcao) && <BotaoLink href="/painel/clientes/novo">Novo cliente</BotaoLink>}</Cabecalho>
      <Busca q={q} rotulo="Nome, documento, telefone ou e-mail" filtros={[{ nome: "arquivados", rotulo: "Mostrar", valor: arquivados ? "sim" : "", opcoes: { "": "Ativos", sim: "Arquivados" } }]} />
      <Lista vazio={q ? "Nenhum cliente encontrado com esta busca." : "Nenhum cliente cadastrado."}>
        {ler(r).map((c) => (
          <Item key={c.id} href={`/painel/clientes/${c.id}`} titulo={c.nome} detalhe={[documento(c.documento), formatarTelefone(c.telefone), c.email].filter(Boolean).join(" · ")} lado={!c.ativo && <Selo>Arquivado</Selo>} />
        ))}
      </Lista>
      <Paginas pagina={pagina} total={r.count ?? 0} filtros={{ ...(q && { q }), ...(arquivados && { arquivados: "sim" }) }} />
    </>
  );
}
