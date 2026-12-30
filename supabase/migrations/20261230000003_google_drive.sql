-- Google Drive: conexão configurada pelo administrador e pastas ligadas a clientes e projetos.

-- Uma linha só. Guarda a chave cifrada pelo servidor: ninguém lê esta tabela pela API com login comum.
create table public.drive_conexao (
  id integer primary key default 1 check (id = 1),
  conta_email text not null check (char_length(conta_email) <= 200),
  chave_cifrada text not null check (char_length(chave_cifrada) <= 12000),
  pasta_id text check (pasta_id ~ '^[A-Za-z0-9_-]{10,100}$'),
  pasta_nome text check (char_length(pasta_nome) <= 300),
  alterado_por uuid not null references public.perfis (id),
  atualizado_em timestamptz not null default now(),
  check ((pasta_id is null) = (pasta_nome is null))
);
comment on table public.drive_conexao is 'Conexão com o Google Drive. Só o servidor lê e grava, depois de conferir a pessoa.';
create index drive_conexao_autor_idx on public.drive_conexao (alterado_por);

-- O histórico registra quem mudou, nunca a chave.
create function private.registrar_drive() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.historico (tabela, registro_id, acao, autor, antes, depois)
  values ('drive_conexao', '1', tg_op,
    case when tg_op = 'DELETE' then old.alterado_por else new.alterado_por end,
    case when tg_op <> 'INSERT' then to_jsonb(old) - 'chave_cifrada' end,
    case when tg_op <> 'DELETE' then to_jsonb(new) - 'chave_cifrada' end);
  return null;
end $$;
create trigger drive_conexao_historico after insert or update or delete on public.drive_conexao
  for each row execute function private.registrar_drive();

alter table public.drive_conexao enable row level security;
revoke all on public.drive_conexao from anon, authenticated;
grant select, insert, update, delete on public.drive_conexao to service_role;

alter table public.projetos add column pasta_drive text unique check (pasta_drive ~ '^[A-Za-z0-9_-]{10,100}$');
alter table public.clientes add column pasta_drive text unique check (pasta_drive ~ '^[A-Za-z0-9_-]{10,100}$');

-- Quem escolhe a pasta decide o que os outros veem: só o administrador.
create function private.proteger_pasta_drive() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and not private.eh_administrador()
     and new.pasta_drive is distinct from (case when tg_op = 'UPDATE' then old.pasta_drive end) then
    raise exception 'Somente o administrador liga pastas do Drive.' using errcode = '42501';
  end if;
  return new;
end $$;
create trigger projetos_pasta_drive before insert or update on public.projetos
  for each row execute function private.proteger_pasta_drive();
create trigger clientes_pasta_drive before insert or update on public.clientes
  for each row execute function private.proteger_pasta_drive();

-- Pastas do Drive viram projetos. Código que já existe só recebe a pasta. Tudo ou nada.
create function public.importar_pastas_drive(p_linhas jsonb, p_situacao public.situacao_projeto) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare l record; c uuid; t uuid; p record; criados integer := 0; ligados integer := 0;
begin
  if not private.eh_administrador() then
    raise exception 'Somente o administrador importa projetos.' using errcode = '42501';
  end if;
  for l in select * from jsonb_to_recordset(p_linhas) x(pasta text, codigo text, nome text, cliente text, tipo text, ano integer) loop
    if btrim(coalesce(l.codigo, '')) <> '' then
      select j.id, j.pasta_drive, k.nome as cliente into p from public.projetos j join public.clientes k on k.id = j.cliente_id
      where j.codigo = btrim(l.codigo);
      if found then
        if p.pasta_drive is not null then
          raise exception 'O projeto % já tem uma pasta ligada.', btrim(l.codigo) using errcode = '23514';
        end if;
        if lower(btrim(p.cliente)) <> lower(btrim(l.cliente)) then
          raise exception 'O projeto % já existe e é de outro cliente: %.', btrim(l.codigo), p.cliente using errcode = '23514';
        end if;
        update public.projetos set pasta_drive = l.pasta where id = p.id;
        ligados := ligados + 1;
        continue;
      end if;
    end if;
    select id into c from public.clientes where lower(nome) = lower(btrim(l.cliente)) order by criado_em limit 1;
    if c is null then insert into public.clientes (nome) values (btrim(l.cliente)) returning id into c; end if;
    select id into t from public.tipos_projeto where lower(nome) = lower(btrim(l.tipo));
    if t is null then raise exception 'Escolha um tipo de projeto que exista.' using errcode = '23514'; end if;
    insert into public.projetos (codigo, nome, cliente_id, tipo_id, ano, situacao, legado, pasta_drive)
    values (btrim(coalesce(l.codigo, '')), btrim(l.nome), c, t, l.ano, p_situacao, p_situacao = 'concluido', l.pasta);
    criados := criados + 1;
  end loop;
  return jsonb_build_object('criados', criados, 'ligados', ligados);
end $$;

revoke all on function private.registrar_drive(), private.proteger_pasta_drive() from public;
revoke all on function public.importar_pastas_drive(jsonb, public.situacao_projeto) from public, anon;
grant execute on function public.importar_pastas_drive(jsonb, public.situacao_projeto) to authenticated;
