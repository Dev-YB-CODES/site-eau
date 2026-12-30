/** Dados públicos da EAU, confirmados em 29/12/2026. */
export const empresa = {
  razaoSocial: "EAU Escritório Ltda.",
  cnpj: "19.279.839/0001-39",
  desde: 1989,
  endereco: "Rua Nossa Senhora da Conceição, 576, Térreo, Santa Luzia, Barreiras - BA, CEP 47800-792",
  instagram: { usuario: "@eauescritorio", url: "https://www.instagram.com/eauescritorio/" },
  /** O primeiro é o do botão principal. */
  whatsapp: [
    { exibicao: "(77) 99987-0808", url: "https://wa.me/5577999870808" },
    { exibicao: "(77) 99848-2575", url: "https://wa.me/5577998482575" },
  ],
} as const;
