import { Porta } from "@/components/porta";
import { BotaoLink } from "@/components/tela";

export default function NaoEncontrada() {
  return (
    <Porta titulo="Página não encontrada" texto="O endereço pode ter mudado ou você não tem acesso a este registro.">
      <BotaoLink href="/">Ir para o início</BotaoLink>
    </Porta>
  );
}
