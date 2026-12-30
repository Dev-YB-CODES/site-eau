-- Fase 3 e 4: contatos do site, clientes, projetos, tarefas, arquivos e visitas de obra.

-- Quem ativou a verificação em duas etapas só tem função depois de digitar o código.
create or replace function private.funcao_atual()
returns public.funcao
language sql stable security definer set search_path = ''
as $$
  select funcao from public.perfis
  where id = (select auth.uid()) and ativo
    and ((select auth.jwt()) ->> 'aal' = 'aal2' or not exists (
      select 1 from auth.mfa_factors f where f.user_id = (select auth.uid()) and f.status = 'verified'))
$$;

-- Escritório: administrador e administrativo.
create function private.eh_escritorio() returns boolean
language sql stable security definer set search_path = ''
as $$ select coalesce(private.funcao_atual() in ('administrador', 'administrativo'), false) $$;

create function private.atende_clientes() returns boolean
language sql stable security definer set search_path = ''
as $$ select coalesce(private.funcao_atual() <> 'projetista', false) $$;

create function private.marcar_atualizacao() returns trigger
language plpgsql set search_path = ''
as $$ begin new.atualizado_em := now(); return new; end $$;

create type public.situacao_contato as enum ('novo', 'em_atendimento', 'convertido', 'arquivado');
create type public.assunto_contato as enum ('orcamento', 'treinamento', 'outro');
create type public.tipo_pessoa as enum ('fisica', 'juridica');
create type public.situacao_projeto as enum ('em_andamento', 'pausado', 'concluido', 'cancelado');
create type public.situacao_etapa as enum ('pendente', 'em_andamento', 'concluida');
create type public.situacao_tarefa as enum ('a_fazer', 'fazendo', 'feita');
create type public.categoria_arquivo as enum ('planta', 'contrato', 'imagem', 'documento');

create table public.clientes (
  id uuid primary key default gen_random_uuid(),
  tipo public.tipo_pessoa not null default 'fisica',
  nome text not null check (char_length(btrim(nome)) between 2 and 160),
  documento text unique check (documento ~ '^([0-9]{11}|[0-9A-Z]{12}[0-9]{2})$'),
  contato text check (char_length(contato) <= 120),
  email text check (char_length(email) <= 200),
  telefone text check (telefone ~ '^[0-9]{10,11}$'),
  endereco text check (char_length(endereco) <= 300),
  observacoes text check (char_length(observacoes) <= 4000),
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table public.contatos_site (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(nome) between 2 and 120),
  telefone text not null check (telefone ~ '^[0-9]{10,11}$'),
  email text check (char_length(email) <= 200),
  assunto public.assunto_contato not null default 'orcamento',
  mensagem text not null check (char_length(mensagem) between 5 and 3000),
  situacao public.situacao_contato not null default 'novo',
  responsavel_id uuid references public.perfis (id),
  cliente_id uuid references public.clientes (id),
  origem_hash text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
comment on column public.contatos_site.origem_hash is 'Resumo do endereço de rede, só para conter spam.';
create index contatos_site_criado_idx on public.contatos_site (criado_em desc);

create table public.tipos_projeto (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique check (char_length(btrim(nome)) between 2 and 80),
  etapas text[] not null default '{}' check (cardinality(etapas) <= 20),
  ativo boolean not null default true
);
insert into public.tipos_projeto (nome, etapas)
select n, array['Levantamento', 'Estudo preliminar', 'Anteprojeto', 'Projeto legal', 'Projeto executivo', 'Entrega']
from unnest(array['Arquitetura', 'Engenharia', 'Desenho técnico', 'Acompanhamento de obra']) n;

create table public.projetos (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique check (char_length(codigo) between 1 and 40),
  nome text not null check (char_length(btrim(nome)) between 2 and 160),
  cliente_id uuid not null references public.clientes (id),
  tipo_id uuid not null references public.tipos_projeto (id),
  responsavel_id uuid references public.perfis (id),
  situacao public.situacao_projeto not null default 'em_andamento',
  endereco_obra text check (char_length(endereco_obra) <= 300),
  art_rrt text check (char_length(art_rrt) <= 60),
  inicio date,
  prazo date,
  ano integer check (ano between 1900 and 2200),
  local_arquivo text check (char_length(local_arquivo) <= 300),
  legado boolean not null default false,
  observacoes text check (char_length(observacoes) <= 4000),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
comment on column public.projetos.legado is 'Projeto antigo importado de planilha: não recebe etapas.';
create index projetos_cliente_idx on public.projetos (cliente_id);
create index projetos_responsavel_idx on public.projetos (responsavel_id);
create index projetos_tipo_idx on public.projetos (tipo_id);
create index projetos_prazo_idx on public.projetos (situacao, prazo);

create table public.projeto_equipe (
  id uuid primary key default gen_random_uuid(),
  projeto_id uuid not null references public.projetos (id),
  perfil_id uuid not null references public.perfis (id),
  unique (projeto_id, perfil_id)
);
create index projeto_equipe_perfil_idx on public.projeto_equipe (perfil_id);

create table public.etapas (
  id uuid primary key default gen_random_uuid(),
  projeto_id uuid not null references public.projetos (id),
  nome text not null check (char_length(btrim(nome)) between 2 and 80),
  ordem integer not null default 0,
  situacao public.situacao_etapa not null default 'pendente',
  prazo date
);
create index etapas_projeto_idx on public.etapas (projeto_id, ordem);

create table public.tarefas (
  id uuid primary key default gen_random_uuid(),
  projeto_id uuid not null references public.projetos (id),
  etapa_id uuid references public.etapas (id) on delete set null,
  titulo text not null check (char_length(btrim(titulo)) between 2 and 200),
  responsavel_id uuid references public.perfis (id),
  situacao public.situacao_tarefa not null default 'a_fazer',
  prazo date,
  criado_em timestamptz not null default now()
);
create index tarefas_projeto_idx on public.tarefas (projeto_id);
create index tarefas_responsavel_idx on public.tarefas (responsavel_id, situacao, prazo);
create index tarefas_etapa_idx on public.tarefas (etapa_id);

create table public.visitas (
  id uuid primary key default gen_random_uuid(),
  projeto_id uuid not null references public.projetos (id),
  autor_id uuid not null default auth.uid() references public.perfis (id),
  data date not null,
  relato text not null check (char_length(relato) between 5 and 6000),
  criado_em timestamptz not null default now()
);
create index visitas_projeto_idx on public.visitas (projeto_id, data desc);
create index visitas_autor_idx on public.visitas (autor_id);

create table public.pendencias (
  id uuid primary key default gen_random_uuid(),
  projeto_id uuid not null references public.projetos (id),
  visita_id uuid references public.visitas (id),
  descricao text not null check (char_length(btrim(descricao)) between 2 and 500),
  quem_resolve text check (char_length(quem_resolve) <= 120),
  prazo date,
  resolvida boolean not null default false,
  criado_em timestamptz not null default now()
);
create index pendencias_projeto_idx on public.pendencias (projeto_id, resolvida);
create index pendencias_visita_idx on public.pendencias (visita_id);

create table public.arquivos (
  id uuid primary key default gen_random_uuid(),
  projeto_id uuid not null references public.projetos (id),
  visita_id uuid references public.visitas (id),
  nome text not null check (char_length(btrim(nome)) between 1 and 200),
  revisao integer not null default 0,
  categoria public.categoria_arquivo not null default 'documento',
  caminho text unique,
  url_externa text check (url_externa ~ '^https://' and char_length(url_externa) <= 2000),
  tamanho bigint check (tamanho between 1 and 26214400),
  pronto boolean not null default false,
  liberado_cliente boolean not null default false,
  arquivado boolean not null default false,
  enviado_por uuid not null default auth.uid() references public.perfis (id),
  criado_em timestamptz not null default now(),
  check ((caminho is null) <> (url_externa is null)),
  -- O caminho fica preso à pasta do projeto: o servidor assina downloads a partir dele.
  constraint arquivos_caminho_do_projeto check (caminho ~ ('^' || projeto_id::text || '/[0-9a-f-]{36}[.][a-z0-9]{1,8}$')),
  unique (projeto_id, nome, revisao)
);
create index arquivos_visita_idx on public.arquivos (visita_id);
create index arquivos_autor_idx on public.arquivos (enviado_por);

-- Projetos em que a pessoa logada é responsável ou participa.
create function private.meus_projetos() returns setof uuid
language sql stable security definer set search_path = ''
as $$
  select id from public.projetos where responsavel_id = (select auth.uid()) and private.funcao_atual() is not null
  union
  select projeto_id from public.projeto_equipe where perfil_id = (select auth.uid()) and private.funcao_atual() is not null
$$;

create function private.edita_projeto(p uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(private.funcao_atual() = 'administrador'
    or (private.funcao_atual() = 'responsavel_tecnico' and p in (select private.meus_projetos())), false)
$$;

create function private.participa_projeto(p uuid) returns boolean
language sql stable security definer set search_path = ''
as $$ select private.edita_projeto(p) or p in (select private.meus_projetos()) $$;

create function private.proximo_codigo(prefixo text, tabela regclass, coluna text) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  base text := prefixo || to_char(now() at time zone 'America/Sao_Paulo', 'YYYY') || '-';
  n integer;
begin
  perform pg_advisory_xact_lock(hashtext(base));
  execute format('select coalesce(max(substr(%1$I, %2$s)::integer), 0) + 1 from %3$s where %1$I ~ %4$L',
    coluna, char_length(base) + 1, tabela, '^' || base || '[0-9]{1,6}$') into n;
  return base || lpad(n::text, 3, '0');
end $$;

create function private.preparar_projeto() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if coalesce(new.codigo, '') = '' then
    new.codigo := private.proximo_codigo('EAU-', 'public.projetos', 'codigo');
  end if;
  return new;
end $$;
create trigger projetos_preparar before insert on public.projetos
  for each row execute function private.preparar_projeto();

create function private.criar_etapas() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.etapas (projeto_id, nome, ordem)
  select new.id, e.nome, e.ordem
  from public.tipos_projeto t, unnest(t.etapas) with ordinality e(nome, ordem)
  where t.id = new.tipo_id;
  return null;
end $$;
create trigger projetos_criar_etapas after insert on public.projetos
  for each row when (not new.legado) execute function private.criar_etapas();

create function private.proteger_arquivo() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    perform pg_advisory_xact_lock(hashtext(new.projeto_id::text || new.nome));
    select coalesce(max(revisao) + 1, 0) into new.revisao
    from public.arquivos where projeto_id = new.projeto_id and nome = new.nome;
  elsif (new.projeto_id, new.nome, new.revisao, new.enviado_por, new.caminho, new.url_externa)
    is distinct from (old.projeto_id, old.nome, old.revisao, old.enviado_por, old.caminho, old.url_externa) then
    raise exception 'O arquivo não pode ser trocado: envie uma nova revisão.' using errcode = '42501';
  end if;
  if new.liberado_cliente and (tg_op = 'INSERT' or not old.liberado_cliente)
     and (select auth.uid()) is not null and not private.edita_projeto(new.projeto_id) then
    raise exception 'Somente quem edita o projeto libera arquivos ao cliente.' using errcode = '42501';
  end if;
  if new.visita_id is not null and not exists (
    select 1 from public.visitas v where v.id = new.visita_id and v.projeto_id = new.projeto_id) then
    raise exception 'A visita é de outro projeto.' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger arquivos_proteger before insert or update on public.arquivos
  for each row execute function private.proteger_arquivo();

-- Tarefas, pendências, etapas e visitas não mudam de projeto.
create function private.fixar_projeto() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if new.projeto_id <> old.projeto_id then
    raise exception 'O registro não pode mudar de projeto.' using errcode = '42501';
  end if;
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['clientes', 'contatos_site', 'tipos_projeto', 'projetos', 'projeto_equipe', 'etapas',
    'tarefas', 'visitas', 'pendencias', 'arquivos'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update on public.%I to authenticated, service_role', t);
    execute format('create trigger %I after insert or update or delete on public.%I
      for each row execute function private.registrar_historico()', t || '_historico', t);
  end loop;
  foreach t in array array['clientes', 'contatos_site', 'projetos'] loop
    execute format('create trigger %I before update on public.%I
      for each row execute function private.marcar_atualizacao()', t || '_atualizar', t);
  end loop;
  foreach t in array array['etapas', 'tarefas', 'visitas', 'pendencias'] loop
    execute format('create trigger %I before update on public.%I
      for each row execute function private.fixar_projeto()', t || '_fixar', t);
  end loop;
end $$;
revoke insert on public.contatos_site from authenticated;
grant delete on public.projeto_equipe, public.etapas to authenticated;

create policy ver on public.clientes for select to authenticated
  using ((select private.atende_clientes()) or id in (select cliente_id from public.projetos));
create policy criar on public.clientes for insert to authenticated with check ((select private.atende_clientes()));
create policy alterar on public.clientes for update to authenticated
  using ((select private.atende_clientes())) with check ((select private.atende_clientes()));

create policy ver on public.contatos_site for select to authenticated using ((select private.atende_clientes()));
create policy alterar on public.contatos_site for update to authenticated
  using ((select private.atende_clientes())) with check ((select private.atende_clientes()));

create policy ver on public.tipos_projeto for select to authenticated using ((select private.funcao_atual()) is not null);
create policy criar on public.tipos_projeto for insert to authenticated with check ((select private.eh_administrador()));
create policy alterar on public.tipos_projeto for update to authenticated
  using ((select private.eh_administrador())) with check ((select private.eh_administrador()));

create policy ver on public.projetos for select to authenticated using (
  (select private.eh_escritorio())
  or (responsavel_id = (select auth.uid()) and (select private.funcao_atual()) is not null)
  or id in (select private.meus_projetos()));
create policy criar on public.projetos for insert to authenticated with check (
  (select private.eh_administrador())
  or (responsavel_id = (select auth.uid()) and (select private.funcao_atual()) = 'responsavel_tecnico'));
create policy alterar on public.projetos for update to authenticated
  using (private.edita_projeto(id)) with check (private.edita_projeto(id));

create policy ver on public.projeto_equipe for select to authenticated using (projeto_id in (select id from public.projetos));
create policy criar on public.projeto_equipe for insert to authenticated with check (private.edita_projeto(projeto_id));
create policy tirar on public.projeto_equipe for delete to authenticated using (private.edita_projeto(projeto_id));

create policy ver on public.etapas for select to authenticated using (projeto_id in (select id from public.projetos));
create policy criar on public.etapas for insert to authenticated with check (private.edita_projeto(projeto_id));
create policy alterar on public.etapas for update to authenticated
  using (private.edita_projeto(projeto_id)) with check (private.edita_projeto(projeto_id));
create policy tirar on public.etapas for delete to authenticated using (private.edita_projeto(projeto_id));

create policy ver on public.tarefas for select to authenticated using (projeto_id in (select id from public.projetos));
create policy criar on public.tarefas for insert to authenticated with check (private.edita_projeto(projeto_id)
  or (responsavel_id = (select auth.uid()) and private.participa_projeto(projeto_id)));
create policy alterar on public.tarefas for update to authenticated
  using (private.edita_projeto(projeto_id)
    or (responsavel_id = (select auth.uid()) and private.participa_projeto(projeto_id)))
  with check (private.edita_projeto(projeto_id)
    or (responsavel_id = (select auth.uid()) and private.participa_projeto(projeto_id)));

create policy ver on public.visitas for select to authenticated using (projeto_id in (select id from public.projetos));
create policy criar on public.visitas for insert to authenticated
  with check (autor_id = (select auth.uid()) and private.participa_projeto(projeto_id));
create policy alterar on public.visitas for update to authenticated
  using (private.edita_projeto(projeto_id)
    or (autor_id = (select auth.uid()) and private.participa_projeto(projeto_id)))
  with check (private.participa_projeto(projeto_id));

create policy ver on public.pendencias for select to authenticated using (projeto_id in (select id from public.projetos));
create policy criar on public.pendencias for insert to authenticated with check (private.participa_projeto(projeto_id));
create policy alterar on public.pendencias for update to authenticated
  using (private.participa_projeto(projeto_id)) with check (private.participa_projeto(projeto_id));

create policy ver on public.arquivos for select to authenticated using (projeto_id in (select id from public.projetos));
create policy criar on public.arquivos for insert to authenticated
  with check (enviado_por = (select auth.uid()) and private.participa_projeto(projeto_id));
create policy alterar on public.arquivos for update to authenticated
  using (private.edita_projeto(projeto_id)
    or (enviado_por = (select auth.uid()) and private.participa_projeto(projeto_id)))
  with check (private.participa_projeto(projeto_id));

-- Contato do site vira cliente em uma só operação.
create function public.converter_contato(p_id uuid) returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare c public.contatos_site; novo uuid;
begin
  select * into c from public.contatos_site where id = p_id for update;
  if not found then raise exception 'Contato não encontrado.' using errcode = 'P0002'; end if;
  if c.cliente_id is not null then return c.cliente_id; end if;
  insert into public.clientes (nome, telefone, email) values (c.nome, c.telefone, c.email) returning id into novo;
  update public.contatos_site set cliente_id = novo, situacao = 'convertido' where id = p_id;
  return novo;
end $$;

-- LGPD: apaga o contato e as cópias dele no histórico.
create function public.excluir_contato(p_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not private.eh_administrador() then
    raise exception 'Somente o administrador exclui contatos.' using errcode = '42501';
  end if;
  delete from public.contatos_site where id = p_id;
  delete from public.historico where tabela = 'contatos_site' and registro_id = p_id::text;
end $$;

-- Projetos antigos, a partir de planilha. Tudo ou nada.
create function public.importar_projetos(p_linhas jsonb) returns integer
language plpgsql security definer set search_path = ''
as $$
declare l record; c uuid; t uuid; n integer := 0;
begin
  if not private.eh_administrador() then
    raise exception 'Somente o administrador importa projetos.' using errcode = '42501';
  end if;
  for l in select * from jsonb_to_recordset(p_linhas) x(codigo text, cliente text, tipo text, ano integer, local_arquivo text) loop
    select id into c from public.clientes where lower(nome) = lower(btrim(l.cliente)) order by criado_em limit 1;
    if c is null then insert into public.clientes (nome) values (btrim(l.cliente)) returning id into c; end if;
    select id into t from public.tipos_projeto where lower(nome) = lower(btrim(l.tipo));
    if t is null then insert into public.tipos_projeto (nome) values (btrim(l.tipo)) returning id into t; end if;
    insert into public.projetos (codigo, nome, cliente_id, tipo_id, ano, local_arquivo, situacao, legado)
    values (btrim(l.codigo), btrim(l.tipo) || ' ' || btrim(l.codigo), c, t, l.ano, nullif(btrim(l.local_arquivo), ''), 'concluido', true);
    n := n + 1;
  end loop;
  return n;
end $$;

-- Fechado até a próxima migração, que define quem executa cada função.
revoke all on function public.converter_contato(uuid), public.excluir_contato(uuid), public.importar_projetos(jsonb) from public, anon;
