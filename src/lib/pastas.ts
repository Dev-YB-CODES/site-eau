export type Sugestao = { codigo: string; nome: string; cliente: string; ano: number | null };

const ANO = /(?:^|\D)((?:19|20)\d{2})(?!\d)/;

/**
 * Lê código, cliente e nome em nomes de pasta como "2024-015 - Maria Silva - Casa".
 * É só um palpite: o administrador confere antes de importar.
 * `clienteDaPasta` é o nome da pasta de cima, quando as pastas são organizadas por cliente.
 */
export function lerNomeDaPasta(pasta: string, clienteDaPasta?: string): Sugestao {
  const texto = pasta.trim().replace(/\s+/g, " ");
  const achado = /^([A-Za-z]{0,6}[-_. ]?\d{1,4}[-_./]\d{1,4}|[A-Za-z]{1,6}[-_.]?\d{1,6}|\d{1,6})(?=$|\s|_|-)/.exec(texto);
  const codigo = achado?.[1] ?? "";
  const resto = texto.slice(codigo.length).replace(/^[\s_–-]+/, "");
  const partes = resto.split(/\s+[-–|]\s+|_+/).map((p) => p.trim()).filter(Boolean);
  const cliente = clienteDaPasta?.trim() || partes[0] || "";
  const nome = (clienteDaPasta ? partes : partes.length > 1 ? partes.slice(1) : partes).join(" - ") || texto;
  const ano = Number(ANO.exec(codigo)?.[1] ?? ANO.exec(texto)?.[1]) || null;
  return { codigo: codigo.slice(0, 40), nome: nome.slice(0, 160), cliente: cliente.slice(0, 160), ano };
}

/** Aceita o link da pasta copiado do navegador ou só o código dela. */
export function idDoLink(v: string) {
  const t = v.trim();
  const id = /^https:\/\/(?:drive|docs)\.google\.com\/.*?(?:\/folders\/|\/d\/|[?&]id=)([A-Za-z0-9_-]{10,100})(?=$|[/?&#])/.exec(t)?.[1];
  return id ?? (/^[A-Za-z0-9_-]{10,100}$/.test(t) ? t : null);
}
