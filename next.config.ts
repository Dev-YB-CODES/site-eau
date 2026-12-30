import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
