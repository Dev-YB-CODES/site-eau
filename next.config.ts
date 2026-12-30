import type { NextConfig } from "next";

const publicado = process.env.SITE_PUBLICADO === "sim";

const nextConfig: NextConfig = {
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        // O link de convite leva um código no endereço: não repassar a outros sites.
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        // Vale também para PDF e imagem, que não têm a marca "noindex" do layout.
        ...(publicado ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
      ],
    },
  ],
  // Desligado de propósito: com ele, o Next mantém no navegador as telas anteriores,
  // e a senha digitada no login ou dados do painel continuariam na página.
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
