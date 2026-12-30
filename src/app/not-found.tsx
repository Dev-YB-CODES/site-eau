import Link from "next/link";
import { Porta } from "@/components/porta";

export default function NaoEncontrada() {
  return (
    <Porta titulo="Página não encontrada" texto="O endereço pode ter mudado ou você não tem acesso a este registro.">
      <Link href="/" className="font-semibold underline underline-offset-4">Ir para o início</Link>
    </Porta>
  );
}
