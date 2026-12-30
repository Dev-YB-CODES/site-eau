function exigir(nome: string, valor: string | undefined) {
  if (!valor) throw new Error(`Falta ${nome} no .env.local (veja o README).`);
  return valor;
}

export const urlSupabase = () => exigir("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL);
export const chavePublica = () =>
  exigir("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
