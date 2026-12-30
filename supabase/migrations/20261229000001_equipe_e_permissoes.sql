-- Fase 1: equipe, funções, permissões e histórico.
-- Regra geral: quem não tem perfil ativo não vê nem altera nada.

create type public.funcao as enum (
  'administrador',
  'responsavel_tecnico',
  'projetista',
  'administrativo'
);

create table public.perfis (
  id uuid primary key references auth.users (id) on delete restrict,
  nome text not null check (char_length(btrim(nome)) between 2 and 120),
  email text not null unique check (email = lower(email)),
  telefone text check (telefone ~ '^[0-9]{10,11}$'),
  funcao public.funcao not null default 'projetista',
  registro_profissional text check (char_length(registro_profissional) <= 40),
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
comment on table public.perfis is 'Funcionários com acesso ao painel. Nunca apagar: desativar.';
comment on column public.perfis.registro_profissional is 'CREA ou CAU de quem assina projetos.';

create table public.historico (
  id bigint generated always as identity primary key,
  tabela text not null,
  registro_id text not null,
  acao text not null check (acao in ('INSERT', 'UPDATE', 'DELETE')),
  autor uuid,
  antes jsonb,
  depois jsonb,
  em timestamptz not null default now()
);
comment on table public.historico is 'Quem mudou o quê e quando. Escrito somente por gatilhos.';
create index historico_registro_idx on public.historico (tabela, registro_id, em desc);

-- Funções de apoio. O esquema "private" não é exposto pela API.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated, service_role;

create function private.funcao_atual()
returns public.funcao
language sql stable security definer set search_path = ''
as $$
  select funcao from public.perfis where id = (select auth.uid()) and ativo
$$;
comment on function private.funcao_atual() is 'Função de quem está logado; nulo se não houver perfil ativo.';

create function private.eh_administrador()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(private.funcao_atual() = 'administrador', false)
$$;

create function private.registrar_historico()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and to_jsonb(old) - 'atualizado_em' = to_jsonb(new) - 'atualizado_em' then
    return null;
  end if;
  insert into public.historico (tabela, registro_id, acao, autor, antes, depois)
  values (
    tg_table_name,
    case when tg_op = 'DELETE' then to_jsonb(old) ->> 'id' else to_jsonb(new) ->> 'id' end,
    tg_op,
    (select auth.uid()),
    case when tg_op <> 'INSERT' then to_jsonb(old) end,
    case when tg_op <> 'DELETE' then to_jsonb(new) end
  );
  return null;
end
$$;

create function private.proteger_perfil()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.id <> old.id or new.email <> old.email or new.criado_em <> old.criado_em then
    raise exception 'Identificação e e-mail do perfil não podem ser alterados.' using errcode = '42501';
  end if;

  -- Sem auth.uid() a chamada vem do servidor (chave secreta) ou do SQL Editor.
  if (select auth.uid()) is not null and not private.eh_administrador() and (
    new.funcao <> old.funcao
    or new.ativo <> old.ativo
    or new.registro_profissional is distinct from old.registro_profissional
  ) then
    raise exception 'Somente o administrador altera função, registro e acesso.' using errcode = '42501';
  end if;

  if old.ativo and old.funcao = 'administrador'
     and not (new.ativo and new.funcao = 'administrador') then
    -- A trava impede que dois administradores se removam ao mesmo tempo.
    perform pg_advisory_xact_lock(hashtext('perfis.ultimo_administrador'));
    if not exists (
      select 1 from public.perfis
      where ativo and funcao = 'administrador' and id <> old.id
    ) then
      raise exception 'O sistema precisa de pelo menos um administrador ativo.' using errcode = '23514';
    end if;
  end if;

  new.atualizado_em := now();
  return new;
end
$$;

revoke all on all functions in schema private from public;
grant execute on function private.funcao_atual(), private.eh_administrador() to authenticated, service_role;

create trigger perfis_proteger before update on public.perfis
  for each row execute function private.proteger_perfil();
create trigger perfis_historico after insert or update or delete on public.perfis
  for each row execute function private.registrar_historico();

-- Acesso: o Supabase pode conceder tudo por padrão, então zeramos antes.
alter table public.perfis enable row level security;
alter table public.historico enable row level security;
revoke all on public.perfis, public.historico from anon, authenticated;
grant select, insert, update on public.perfis to authenticated;
grant select on public.historico to authenticated;
grant select, insert, update on public.perfis to service_role;
grant select on public.historico to service_role;

create policy "equipe ativa vê a equipe; cada um vê o próprio perfil"
  on public.perfis for select to authenticated
  using (id = (select auth.uid()) or (select private.funcao_atual()) is not null);

create policy "administrador cadastra"
  on public.perfis for insert to authenticated
  with check ((select private.eh_administrador()));

create policy "administrador altera todos; cada um altera o próprio contato"
  on public.perfis for update to authenticated
  using (
    (select private.eh_administrador())
    or (id = (select auth.uid()) and (select private.funcao_atual()) is not null)
  )
  with check (
    (select private.eh_administrador())
    or (id = (select auth.uid()) and (select private.funcao_atual()) is not null)
  );

create policy "administrador consulta o histórico"
  on public.historico for select to authenticated
  using ((select private.eh_administrador()));
