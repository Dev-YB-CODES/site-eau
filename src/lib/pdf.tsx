/* eslint-disable jsx-a11y/alt-text -- imagens de PDF, sem atributo alt no react-pdf */
import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { Document, Image, Page, renderToBuffer, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { ReactElement } from "react";
import { empresa } from "./empresa";
import { data, documento, moeda } from "./textos";

const e = StyleSheet.create({
  pagina: { padding: 48, paddingBottom: 72, fontFamily: "Helvetica", fontSize: 11, lineHeight: 1.45, color: "#111" },
  rodape: { position: "absolute", bottom: 28, left: 48, right: 48, borderTop: "3 solid #e87e3c", paddingTop: 6, fontSize: 8, color: "#5c5c5c" },
  linha: { flexDirection: "row", justifyContent: "space-between", gap: 24, borderBottom: "1 solid #dcdcdc", paddingVertical: 8 },
  negrito: { fontFamily: "Helvetica-Bold" },
  titulo: { fontFamily: "Helvetica-Bold", fontSize: 20, lineHeight: 1.2 },
});

const logo = async () => ({ data: await readFile(path.join(process.cwd(), "public/logo-eau.png")), format: "png" as const });

const Rodape = () => (
  <View style={e.rodape} fixed>
    <Text>{empresa.razaoSocial} CNPJ {empresa.cnpj}</Text>
    <Text>{empresa.endereco}. WhatsApp {empresa.whatsapp[0].exibicao}</Text>
  </View>
);

export async function pdfProposta(p: {
  numero: string; titulo: string; criado_em: string; validade: string | null; condicoes: string | null;
  cliente: { nome: string; documento: string | null; endereco: string | null }; itens: { descricao: string; valor_centavos: number }[];
}) {
  const img = await logo();
  return renderToBuffer(
    <Document title={`Proposta ${p.numero}`} author={empresa.razaoSocial} language="pt-BR">
      <Page size="A4" style={e.pagina}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
          <Image src={img} style={{ width: 130 }} />
          <View style={{ alignItems: "flex-end" }}>
            <Text style={e.negrito}>Proposta {p.numero}</Text>
            <Text>{data(p.criado_em)}</Text>
          </View>
        </View>
        <Text style={e.titulo}>{p.titulo}</Text>
        <View style={{ marginTop: 14, marginBottom: 18 }}>
          <Text style={e.negrito}>{p.cliente.nome}</Text>
          {p.cliente.documento && <Text>{p.cliente.documento.length === 11 ? "CPF" : "CNPJ"} {documento(p.cliente.documento)}</Text>}
          {p.cliente.endereco && <Text>{p.cliente.endereco}</Text>}
        </View>
        <View style={{ borderTop: "2 solid #111" }}>
          {p.itens.map((i, n) => (
            <View key={n} style={e.linha} wrap={false}>
              <Text style={{ flex: 1 }}>{i.descricao}</Text>
              <Text>{moeda(i.valor_centavos)}</Text>
            </View>
          ))}
          <View style={{ ...e.linha, borderBottom: 0 }} wrap={false}>
            <Text style={{ ...e.negrito, fontSize: 13 }}>Total</Text>
            <Text style={{ ...e.negrito, fontSize: 13 }}>{moeda(p.itens.reduce((t, i) => t + i.valor_centavos, 0))}</Text>
          </View>
        </View>
        {p.condicoes && (
          <View style={{ marginTop: 14 }}>
            <Text style={e.negrito}>Condições</Text>
            <Text>{p.condicoes}</Text>
          </View>
        )}
        {p.validade && <Text style={{ marginTop: 14 }}>Proposta válida até {data(p.validade)}.</Text>}
        <View style={{ marginTop: 60, flexDirection: "row", gap: 40 }} wrap={false}>
          {[empresa.razaoSocial, p.cliente.nome].map((n) => <Text key={n} style={{ flex: 1, borderTop: "1 solid #111", paddingTop: 5 }}>{n}</Text>)}
        </View>
        <Rodape />
      </Page>
    </Document>,
  );
}

export async function pdfCertificado(c: { nome: string; curso: string; horas: number; inicio: string; fim: string; local: string | null; instrutor: string | null }) {
  const periodo = c.inicio === c.fim ? `em ${data(c.inicio)}` : `de ${data(c.inicio)} a ${data(c.fim)}`;
  const doc: ReactElement<React.ComponentProps<typeof Document>> = (
    <Document title={`Certificado de ${c.nome}`} author={empresa.razaoSocial} language="pt-BR">
      <Page size="A4" orientation="landscape" style={{ ...e.pagina, padding: 28 }}>
        <View style={{ flex: 1, border: "12 solid #e87e3c", padding: 36, justifyContent: "space-between" }}>
          <Image src={await logo()} style={{ width: 150 }} />
          <View>
            <Text style={{ fontSize: 14 }}>Certificado de participação</Text>
            <Text style={{ ...e.negrito, fontSize: 32, lineHeight: 1.2, marginVertical: 8 }}>{c.nome}</Text>
            <Text style={{ fontSize: 14 }}>
              participou do treinamento {c.curso}, com carga horária de {c.horas} horas, realizado {periodo}{c.local ? `, em ${c.local}` : ""}.
            </Text>
          </View>
          <View style={{ flexDirection: "row", gap: 40 }}>
            {[empresa.razaoSocial, ...(c.instrutor ? [`${c.instrutor}, instrução`] : [])].map((n) => <Text key={n} style={{ width: 260, borderTop: "1 solid #111", paddingTop: 5 }}>{n}</Text>)}
          </View>
          <Text style={{ fontSize: 8, color: "#5c5c5c" }}>CNPJ {empresa.cnpj}. {empresa.endereco}</Text>
        </View>
      </Page>
    </Document>
  );
  return renderToBuffer(doc);
}

export const respostaPdf = (b: Buffer, nome: string) =>
  new Response(new Uint8Array(b), { headers: { "content-type": "application/pdf", "content-disposition": `attachment; filename="${nome}.pdf"`, "cache-control": "private, no-store" } });
