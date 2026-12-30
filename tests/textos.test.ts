import { describe, expect, it } from "vitest";
import { decodificar, lerAntigos } from "@/lib/planilha";
import { data, documento, moeda, slug } from "@/lib/textos";
import { dinheiro, documentoOpcional, documentoValido } from "@/lib/validacao";

it("lê valores em reais sem perder centavos", () => {
  const casos: [string, number][] = [["1.500,00", 150000], ["1500", 150000], ["R$ 0,1", 10], ["1234,56", 123456], ["0,29", 29], ["1.234.567,89", 123456789]];
  for (const [t, v] of casos) expect(dinheiro.parse(t), t).toBe(v);
  for (const t of ["0", "-5", "1.50", "1,234.50", "abc", ""]) expect(dinheiro.safeParse(t).success, t).toBe(false);
});

it("confere CPF e CNPJ", () => {
  expect(documentoValido("52998224725")).toBe(true);
  expect(documentoValido("52998224724")).toBe(false);
  expect(documentoValido("11111111111")).toBe(false);
  expect(documentoValido("19279839000139")).toBe(true);
  expect(documentoValido("12ABC34501DE35")).toBe(true); // exemplo oficial do CNPJ com letras
  expect(documentoOpcional.parse("")).toBeNull();
  expect(documentoOpcional.parse("529.982.247-25")).toBe("52998224725");
});

it("mostra datas, valores e documentos", () => {
  expect(data("2027-01-31")).toBe("31/01/2027");
  expect(data("2027-01-01T01:00:00Z")).toBe("31/12/2026");
  expect(moeda(123456).replace(/\s/g, " ")).toBe("R$ 1.234,56");
  expect(documento("19279839000139")).toBe("19.279.839/0001-39");
  expect(slug("Construção & Reforma, 2ª fase")).toBe("construcao-reforma-2-fase");
});

describe("planilha de projetos antigos", () => {
  it("aceita aspas, ponto e vírgula e acentos do Excel", () => {
    const csv = 'Código;Cliente;Tipo;Ano;Local\r\n1995-1;"Silva; Irmãos";Arquitetura;1995;"Caixa ""3"""\r\n\r\n';
    const bytes = Uint8Array.from(csv, (c) => c.charCodeAt(0)); // igual ao Windows-1252 nestas letras
    const { linhas, erros } = lerAntigos(decodificar(bytes.buffer));
    expect(erros).toEqual([]);
    expect(linhas).toEqual([{ codigo: "1995-1", cliente: "Silva; Irmãos", tipo: "Arquitetura", ano: 1995, local_arquivo: 'Caixa "3"' }]);
  });
  it("aponta a linha com erro", () => {
    expect(lerAntigos("codigo,cliente,tipo,ano\nA,Ana,Casa,95\nA,,Casa,").erros).toEqual([
      'Linha 2: ano "95" inválido.', "Linha 3: código A repetido.", "Linha 3: cliente vazio ou muito longo.",
    ]);
    expect(lerAntigos("cliente,tipo\nAna,Casa").erros[0]).toContain("codigo");
  });
});
