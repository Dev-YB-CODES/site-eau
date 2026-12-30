import "server-only";
import { notFound } from "next/navigation";
import { z } from "zod";

/** Código do registro na URL; responde "não encontrada" se não for válido. */
export async function idDaRota(params: Promise<{ id: string }>) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  return id;
}
