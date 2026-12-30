import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { AvisoDemonstracao } from "@/components/aviso-demonstracao";
import { enderecoSite, sitePublicado } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "EAU Arquitetura, Engenharia e Treinamentos", template: "%s | EAU" },
  description: "Escritório de arquitetura, engenharia e treinamentos em Barreiras, Bahia. Desde 1989.",
  metadataBase: new URL(enderecoSite()),
  openGraph: { siteName: "EAU", locale: "pt_BR", type: "website", images: ["/logo-eau.png"] },
  robots: sitePublicado() ? undefined : { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} antialiased`}>
      <body className="min-h-dvh">
        <AvisoDemonstracao />
        {children}
      </body>
    </html>
  );
}
