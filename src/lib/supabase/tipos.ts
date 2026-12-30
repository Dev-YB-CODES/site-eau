// Gerado por "npm run tipos:banco". Não edite à mão.
export type Json = string | number | boolean | null | { [chave: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      acessos_cliente: {
        Row: {
          id: string;
          cliente_id: string;
          nome: string;
          email: string;
          ativo: boolean;
          criado_em: string;
        };
        Insert: {
          id: string;
          cliente_id: string;
          nome: string;
          email: string;
          ativo?: boolean;
          criado_em?: string;
        };
        Update: {
          id?: string;
          cliente_id?: string;
          nome?: string;
          email?: string;
          ativo?: boolean;
          criado_em?: string;
        };
        Relationships: [
          {
            foreignKeyName: "acessos_cliente_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
        ];
      };
      arquivos: {
        Row: {
          id: string;
          projeto_id: string;
          visita_id: string | null;
          nome: string;
          revisao: number;
          categoria: Database["public"]["Enums"]["categoria_arquivo"];
          caminho: string | null;
          url_externa: string | null;
          tamanho: number | null;
          pronto: boolean;
          liberado_cliente: boolean;
          arquivado: boolean;
          enviado_por: string;
          criado_em: string;
        };
        Insert: {
          id?: string;
          projeto_id: string;
          visita_id?: string | null;
          nome: string;
          revisao?: number;
          categoria?: Database["public"]["Enums"]["categoria_arquivo"];
          caminho?: string | null;
          url_externa?: string | null;
          tamanho?: number | null;
          pronto?: boolean;
          liberado_cliente?: boolean;
          arquivado?: boolean;
          enviado_por?: string;
          criado_em?: string;
        };
        Update: {
          id?: string;
          projeto_id?: string;
          visita_id?: string | null;
          nome?: string;
          revisao?: number;
          categoria?: Database["public"]["Enums"]["categoria_arquivo"];
          caminho?: string | null;
          url_externa?: string | null;
          tamanho?: number | null;
          pronto?: boolean;
          liberado_cliente?: boolean;
          arquivado?: boolean;
          enviado_por?: string;
          criado_em?: string;
        };
        Relationships: [
          {
            foreignKeyName: "arquivos_enviado_por_fkey";
            columns: ["enviado_por"];
            isOneToOne: false;
            referencedRelation: "perfis";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "arquivos_projeto_id_fkey";
            columns: ["projeto_id"];
            isOneToOne: false;
            referencedRelation: "projetos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "arquivos_visita_id_fkey";
            columns: ["visita_id"];
            isOneToOne: false;
            referencedRelation: "visitas";
            referencedColumns: ["id"];
          },
        ];
      };
      clientes: {
        Row: {
          id: string;
          tipo: Database["public"]["Enums"]["tipo_pessoa"];
          nome: string;
          documento: string | null;
          contato: string | null;
          email: string | null;
          telefone: string | null;
          endereco: string | null;
          observacoes: string | null;
          ativo: boolean;
          criado_em: string;
          atualizado_em: string;
          pasta_drive: string | null;
        };
        Insert: {
          id?: string;
          tipo?: Database["public"]["Enums"]["tipo_pessoa"];
          nome: string;
          documento?: string | null;
          contato?: string | null;
          email?: string | null;
          telefone?: string | null;
          endereco?: string | null;
          observacoes?: string | null;
          ativo?: boolean;
          criado_em?: string;
          atualizado_em?: string;
          pasta_drive?: string | null;
        };
        Update: {
          id?: string;
          tipo?: Database["public"]["Enums"]["tipo_pessoa"];
          nome?: string;
          documento?: string | null;
          contato?: string | null;
          email?: string | null;
          telefone?: string | null;
          endereco?: string | null;
          observacoes?: string | null;
          ativo?: boolean;
          criado_em?: string;
          atualizado_em?: string;
          pasta_drive?: string | null;
        };
        Relationships: [];
      };
      contatos_site: {
        Row: {
          id: string;
          nome: string;
          telefone: string;
          email: string | null;
          assunto: Database["public"]["Enums"]["assunto_contato"];
          mensagem: string;
          situacao: Database["public"]["Enums"]["situacao_contato"];
          responsavel_id: string | null;
          cliente_id: string | null;
          origem_hash: string | null;
          criado_em: string;
          atualizado_em: string;
        };
        Insert: {
          id?: string;
          nome: string;
          telefone: string;
          email?: string | null;
          assunto?: Database["public"]["Enums"]["assunto_contato"];
          mensagem: string;
          situacao?: Database["public"]["Enums"]["situacao_contato"];
          responsavel_id?: string | null;
          cliente_id?: string | null;
          origem_hash?: string | null;
          criado_em?: string;
          atualizado_em?: string;
        };
        Update: {
          id?: string;
          nome?: string;
          telefone?: string;
          email?: string | null;
          assunto?: Database["public"]["Enums"]["assunto_contato"];
          mensagem?: string;
          situacao?: Database["public"]["Enums"]["situacao_contato"];
          responsavel_id?: string | null;
          cliente_id?: string | null;
          origem_hash?: string | null;
          criado_em?: string;
          atualizado_em?: string;
        };
        Relationships: [
          {
            foreignKeyName: "contatos_site_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contatos_site_responsavel_id_fkey";
            columns: ["responsavel_id"];
            isOneToOne: false;
            referencedRelation: "perfis";
            referencedColumns: ["id"];
          },
        ];
      };
      cursos: {
        Row: {
          id: string;
          slug: string;
          titulo: string;
          resumo: string;
          descricao: string | null;
          carga_horaria: number;
          situacao: Database["public"]["Enums"]["situacao_publicacao"];
        };
        Insert: {
          id?: string;
          slug: string;
          titulo: string;
          resumo: string;
          descricao?: string | null;
          carga_horaria: number;
          situacao?: Database["public"]["Enums"]["situacao_publicacao"];
        };
        Update: {
          id?: string;
          slug?: string;
          titulo?: string;
          resumo?: string;
          descricao?: string | null;
          carga_horaria?: number;
          situacao?: Database["public"]["Enums"]["situacao_publicacao"];
        };
        Relationships: [];
      };
      despesas: {
        Row: {
          id: string;
          projeto_id: string | null;
          descricao: string;
          valor_centavos: number;
          data: string;
          cancelada: boolean;
          criado_em: string;
        };
        Insert: {
          id?: string;
          projeto_id?: string | null;
          descricao: string;
          valor_centavos: number;
          data: string;
          cancelada?: boolean;
          criado_em?: string;
        };
        Update: {
          id?: string;
          projeto_id?: string | null;
          descricao?: string;
          valor_centavos?: number;
          data?: string;
          cancelada?: boolean;
          criado_em?: string;
        };
        Relationships: [
          {
            foreignKeyName: "despesas_projeto_id_fkey";
            columns: ["projeto_id"];
            isOneToOne: false;
            referencedRelation: "projetos";
            referencedColumns: ["id"];
          },
        ];
      };
      drive_conexao: {
        Row: {
          id: number;
          conta_email: string;
          chave_cifrada: string;
          pasta_id: string | null;
          pasta_nome: string | null;
          alterado_por: string;
          atualizado_em: string;
        };
        Insert: {
          id?: number;
          conta_email: string;
          chave_cifrada: string;
          pasta_id?: string | null;
          pasta_nome?: string | null;
          alterado_por: string;
          atualizado_em?: string;
        };
        Update: {
          id?: number;
          conta_email?: string;
          chave_cifrada?: string;
          pasta_id?: string | null;
          pasta_nome?: string | null;
          alterado_por?: string;
          atualizado_em?: string;
        };
        Relationships: [
          {
            foreignKeyName: "drive_conexao_alterado_por_fkey";
            columns: ["alterado_por"];
            isOneToOne: false;
            referencedRelation: "perfis";
            referencedColumns: ["id"];
          },
        ];
      };
      etapas: {
        Row: {
          id: string;
          projeto_id: string;
          nome: string;
          ordem: number;
          situacao: Database["public"]["Enums"]["situacao_etapa"];
          prazo: string | null;
        };
        Insert: {
          id?: string;
          projeto_id: string;
          nome: string;
          ordem?: number;
          situacao?: Database["public"]["Enums"]["situacao_etapa"];
          prazo?: string | null;
        };
        Update: {
          id?: string;
          projeto_id?: string;
          nome?: string;
          ordem?: number;
          situacao?: Database["public"]["Enums"]["situacao_etapa"];
          prazo?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "etapas_projeto_id_fkey";
            columns: ["projeto_id"];
            isOneToOne: false;
            referencedRelation: "projetos";
            referencedColumns: ["id"];
          },
        ];
      };
      historico: {
        Row: {
          id: number;
          tabela: string;
          registro_id: string;
          acao: string;
          autor: string | null;
          antes: Json | null;
          depois: Json | null;
          em: string;
        };
        Insert: {
          id?: number;
          tabela: string;
          registro_id: string;
          acao: string;
          autor?: string | null;
          antes?: Json | null;
          depois?: Json | null;
          em?: string;
        };
        Update: {
          id?: number;
          tabela?: string;
          registro_id?: string;
          acao?: string;
          autor?: string | null;
          antes?: Json | null;
          depois?: Json | null;
          em?: string;
        };
        Relationships: [];
      };
      inscricoes: {
        Row: {
          id: string;
          turma_id: string;
          nome: string;
          email: string | null;
          telefone: string | null;
          presenca: number | null;
          cancelada: boolean;
          criado_em: string;
        };
        Insert: {
          id?: string;
          turma_id: string;
          nome: string;
          email?: string | null;
          telefone?: string | null;
          presenca?: number | null;
          cancelada?: boolean;
          criado_em?: string;
        };
        Update: {
          id?: string;
          turma_id?: string;
          nome?: string;
          email?: string | null;
          telefone?: string | null;
          presenca?: number | null;
          cancelada?: boolean;
          criado_em?: string;
        };
        Relationships: [
          {
            foreignKeyName: "inscricoes_turma_id_fkey";
            columns: ["turma_id"];
            isOneToOne: false;
            referencedRelation: "turmas";
            referencedColumns: ["id"];
          },
        ];
      };
      parcelas: {
        Row: {
          id: string;
          cliente_id: string;
          projeto_id: string | null;
          proposta_id: string | null;
          descricao: string;
          valor_centavos: number;
          vencimento: string;
          pago_em: string | null;
          cancelada: boolean;
          criado_em: string;
        };
        Insert: {
          id?: string;
          cliente_id: string;
          projeto_id?: string | null;
          proposta_id?: string | null;
          descricao: string;
          valor_centavos: number;
          vencimento: string;
          pago_em?: string | null;
          cancelada?: boolean;
          criado_em?: string;
        };
        Update: {
          id?: string;
          cliente_id?: string;
          projeto_id?: string | null;
          proposta_id?: string | null;
          descricao?: string;
          valor_centavos?: number;
          vencimento?: string;
          pago_em?: string | null;
          cancelada?: boolean;
          criado_em?: string;
        };
        Relationships: [
          {
            foreignKeyName: "parcelas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "parcelas_projeto_id_fkey";
            columns: ["projeto_id"];
            isOneToOne: false;
            referencedRelation: "projetos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "parcelas_proposta_id_fkey";
            columns: ["proposta_id"];
            isOneToOne: false;
            referencedRelation: "propostas";
            referencedColumns: ["id"];
          },
        ];
      };
      pendencias: {
        Row: {
          id: string;
          projeto_id: string;
          visita_id: string | null;
          descricao: string;
          quem_resolve: string | null;
          prazo: string | null;
          resolvida: boolean;
          criado_em: string;
        };
        Insert: {
          id?: string;
          projeto_id: string;
          visita_id?: string | null;
          descricao: string;
          quem_resolve?: string | null;
          prazo?: string | null;
          resolvida?: boolean;
          criado_em?: string;
        };
        Update: {
          id?: string;
          projeto_id?: string;
          visita_id?: string | null;
          descricao?: string;
          quem_resolve?: string | null;
          prazo?: string | null;
          resolvida?: boolean;
          criado_em?: string;
        };
        Relationships: [
          {
            foreignKeyName: "pendencias_projeto_id_fkey";
            columns: ["projeto_id"];
            isOneToOne: false;
            referencedRelation: "projetos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "pendencias_visita_id_fkey";
            columns: ["visita_id"];
            isOneToOne: false;
            referencedRelation: "visitas";
            referencedColumns: ["id"];
          },
        ];
      };
      perfis: {
        Row: {
          id: string;
          nome: string;
          email: string;
          telefone: string | null;
          funcao: Database["public"]["Enums"]["funcao"];
          registro_profissional: string | null;
          ativo: boolean;
          criado_em: string;
          atualizado_em: string;
        };
        Insert: {
          id: string;
          nome: string;
          email: string;
          telefone?: string | null;
          funcao?: Database["public"]["Enums"]["funcao"];
          registro_profissional?: string | null;
          ativo?: boolean;
          criado_em?: string;
          atualizado_em?: string;
        };
        Update: {
          id?: string;
          nome?: string;
          email?: string;
          telefone?: string | null;
          funcao?: Database["public"]["Enums"]["funcao"];
          registro_profissional?: string | null;
          ativo?: boolean;
          criado_em?: string;
          atualizado_em?: string;
        };
        Relationships: [];
      };
      portfolio: {
        Row: {
          id: string;
          projeto_id: string | null;
          slug: string;
          titulo: string;
          tipo: string;
          local: string | null;
          area_m2: number | null;
          ano: number | null;
          descricao: string | null;
          link_3d: string | null;
          destaque: boolean;
          situacao: Database["public"]["Enums"]["situacao_publicacao"];
          criado_em: string;
          atualizado_em: string;
        };
        Insert: {
          id?: string;
          projeto_id?: string | null;
          slug: string;
          titulo: string;
          tipo: string;
          local?: string | null;
          area_m2?: number | null;
          ano?: number | null;
          descricao?: string | null;
          link_3d?: string | null;
          destaque?: boolean;
          situacao?: Database["public"]["Enums"]["situacao_publicacao"];
          criado_em?: string;
          atualizado_em?: string;
        };
        Update: {
          id?: string;
          projeto_id?: string | null;
          slug?: string;
          titulo?: string;
          tipo?: string;
          local?: string | null;
          area_m2?: number | null;
          ano?: number | null;
          descricao?: string | null;
          link_3d?: string | null;
          destaque?: boolean;
          situacao?: Database["public"]["Enums"]["situacao_publicacao"];
          criado_em?: string;
          atualizado_em?: string;
        };
        Relationships: [
          {
            foreignKeyName: "portfolio_projeto_id_fkey";
            columns: ["projeto_id"];
            isOneToOne: false;
            referencedRelation: "projetos";
            referencedColumns: ["id"];
          },
        ];
      };
      portfolio_imagens: {
        Row: {
          id: string;
          portfolio_id: string;
          caminho: string;
          descricao: string;
          em_3d: boolean;
          ordem: number;
        };
        Insert: {
          id?: string;
          portfolio_id: string;
          caminho: string;
          descricao: string;
          em_3d?: boolean;
          ordem?: number;
        };
        Update: {
          id?: string;
          portfolio_id?: string;
          caminho?: string;
          descricao?: string;
          em_3d?: boolean;
          ordem?: number;
        };
        Relationships: [
          {
            foreignKeyName: "portfolio_imagens_portfolio_id_fkey";
            columns: ["portfolio_id"];
            isOneToOne: false;
            referencedRelation: "portfolio";
            referencedColumns: ["id"];
          },
        ];
      };
      projeto_equipe: {
        Row: {
          id: string;
          projeto_id: string;
          perfil_id: string;
        };
        Insert: {
          id?: string;
          projeto_id: string;
          perfil_id: string;
        };
        Update: {
          id?: string;
          projeto_id?: string;
          perfil_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "projeto_equipe_perfil_id_fkey";
            columns: ["perfil_id"];
            isOneToOne: false;
            referencedRelation: "perfis";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "projeto_equipe_projeto_id_fkey";
            columns: ["projeto_id"];
            isOneToOne: false;
            referencedRelation: "projetos";
            referencedColumns: ["id"];
          },
        ];
      };
      projetos: {
        Row: {
          id: string;
          codigo: string;
          nome: string;
          cliente_id: string;
          tipo_id: string;
          responsavel_id: string | null;
          situacao: Database["public"]["Enums"]["situacao_projeto"];
          endereco_obra: string | null;
          art_rrt: string | null;
          inicio: string | null;
          prazo: string | null;
          ano: number | null;
          local_arquivo: string | null;
          legado: boolean;
          observacoes: string | null;
          criado_em: string;
          atualizado_em: string;
          pasta_drive: string | null;
        };
        Insert: {
          id?: string;
          codigo?: string;
          nome: string;
          cliente_id: string;
          tipo_id: string;
          responsavel_id?: string | null;
          situacao?: Database["public"]["Enums"]["situacao_projeto"];
          endereco_obra?: string | null;
          art_rrt?: string | null;
          inicio?: string | null;
          prazo?: string | null;
          ano?: number | null;
          local_arquivo?: string | null;
          legado?: boolean;
          observacoes?: string | null;
          criado_em?: string;
          atualizado_em?: string;
          pasta_drive?: string | null;
        };
        Update: {
          id?: string;
          codigo?: string;
          nome?: string;
          cliente_id?: string;
          tipo_id?: string;
          responsavel_id?: string | null;
          situacao?: Database["public"]["Enums"]["situacao_projeto"];
          endereco_obra?: string | null;
          art_rrt?: string | null;
          inicio?: string | null;
          prazo?: string | null;
          ano?: number | null;
          local_arquivo?: string | null;
          legado?: boolean;
          observacoes?: string | null;
          criado_em?: string;
          atualizado_em?: string;
          pasta_drive?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "projetos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "projetos_responsavel_id_fkey";
            columns: ["responsavel_id"];
            isOneToOne: false;
            referencedRelation: "perfis";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "projetos_tipo_id_fkey";
            columns: ["tipo_id"];
            isOneToOne: false;
            referencedRelation: "tipos_projeto";
            referencedColumns: ["id"];
          },
        ];
      };
      proposta_itens: {
        Row: {
          id: string;
          proposta_id: string;
          descricao: string;
          valor_centavos: number;
          criado_em: string;
        };
        Insert: {
          id?: string;
          proposta_id: string;
          descricao: string;
          valor_centavos: number;
          criado_em?: string;
        };
        Update: {
          id?: string;
          proposta_id?: string;
          descricao?: string;
          valor_centavos?: number;
          criado_em?: string;
        };
        Relationships: [
          {
            foreignKeyName: "proposta_itens_proposta_id_fkey";
            columns: ["proposta_id"];
            isOneToOne: false;
            referencedRelation: "propostas";
            referencedColumns: ["id"];
          },
        ];
      };
      propostas: {
        Row: {
          id: string;
          numero: string;
          cliente_id: string;
          projeto_id: string | null;
          titulo: string;
          condicoes: string | null;
          validade: string | null;
          situacao: Database["public"]["Enums"]["situacao_proposta"];
          criado_em: string;
          atualizado_em: string;
        };
        Insert: {
          id?: string;
          numero?: string;
          cliente_id: string;
          projeto_id?: string | null;
          titulo: string;
          condicoes?: string | null;
          validade?: string | null;
          situacao?: Database["public"]["Enums"]["situacao_proposta"];
          criado_em?: string;
          atualizado_em?: string;
        };
        Update: {
          id?: string;
          numero?: string;
          cliente_id?: string;
          projeto_id?: string | null;
          titulo?: string;
          condicoes?: string | null;
          validade?: string | null;
          situacao?: Database["public"]["Enums"]["situacao_proposta"];
          criado_em?: string;
          atualizado_em?: string;
        };
        Relationships: [
          {
            foreignKeyName: "propostas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "propostas_projeto_id_fkey";
            columns: ["projeto_id"];
            isOneToOne: false;
            referencedRelation: "projetos";
            referencedColumns: ["id"];
          },
        ];
      };
      servicos: {
        Row: {
          id: string;
          slug: string;
          titulo: string;
          resumo: string;
          descricao: string;
          ordem: number;
          situacao: Database["public"]["Enums"]["situacao_publicacao"];
        };
        Insert: {
          id?: string;
          slug: string;
          titulo: string;
          resumo: string;
          descricao: string;
          ordem?: number;
          situacao?: Database["public"]["Enums"]["situacao_publicacao"];
        };
        Update: {
          id?: string;
          slug?: string;
          titulo?: string;
          resumo?: string;
          descricao?: string;
          ordem?: number;
          situacao?: Database["public"]["Enums"]["situacao_publicacao"];
        };
        Relationships: [];
      };
      tarefas: {
        Row: {
          id: string;
          projeto_id: string;
          etapa_id: string | null;
          titulo: string;
          responsavel_id: string | null;
          situacao: Database["public"]["Enums"]["situacao_tarefa"];
          prazo: string | null;
          criado_em: string;
        };
        Insert: {
          id?: string;
          projeto_id: string;
          etapa_id?: string | null;
          titulo: string;
          responsavel_id?: string | null;
          situacao?: Database["public"]["Enums"]["situacao_tarefa"];
          prazo?: string | null;
          criado_em?: string;
        };
        Update: {
          id?: string;
          projeto_id?: string;
          etapa_id?: string | null;
          titulo?: string;
          responsavel_id?: string | null;
          situacao?: Database["public"]["Enums"]["situacao_tarefa"];
          prazo?: string | null;
          criado_em?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tarefas_etapa_id_fkey";
            columns: ["etapa_id"];
            isOneToOne: false;
            referencedRelation: "etapas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tarefas_projeto_id_fkey";
            columns: ["projeto_id"];
            isOneToOne: false;
            referencedRelation: "projetos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tarefas_responsavel_id_fkey";
            columns: ["responsavel_id"];
            isOneToOne: false;
            referencedRelation: "perfis";
            referencedColumns: ["id"];
          },
        ];
      };
      tipos_projeto: {
        Row: {
          id: string;
          nome: string;
          etapas: string[];
          ativo: boolean;
        };
        Insert: {
          id?: string;
          nome: string;
          etapas?: string[];
          ativo?: boolean;
        };
        Update: {
          id?: string;
          nome?: string;
          etapas?: string[];
          ativo?: boolean;
        };
        Relationships: [];
      };
      turmas: {
        Row: {
          id: string;
          curso_id: string;
          inicio: string;
          fim: string;
          horario: string | null;
          local: string | null;
          instrutor: string | null;
          vagas: number | null;
          situacao: Database["public"]["Enums"]["situacao_turma"];
        };
        Insert: {
          id?: string;
          curso_id: string;
          inicio: string;
          fim: string;
          horario?: string | null;
          local?: string | null;
          instrutor?: string | null;
          vagas?: number | null;
          situacao?: Database["public"]["Enums"]["situacao_turma"];
        };
        Update: {
          id?: string;
          curso_id?: string;
          inicio?: string;
          fim?: string;
          horario?: string | null;
          local?: string | null;
          instrutor?: string | null;
          vagas?: number | null;
          situacao?: Database["public"]["Enums"]["situacao_turma"];
        };
        Relationships: [
          {
            foreignKeyName: "turmas_curso_id_fkey";
            columns: ["curso_id"];
            isOneToOne: false;
            referencedRelation: "cursos";
            referencedColumns: ["id"];
          },
        ];
      };
      visitas: {
        Row: {
          id: string;
          projeto_id: string;
          autor_id: string;
          data: string;
          relato: string;
          criado_em: string;
        };
        Insert: {
          id?: string;
          projeto_id: string;
          autor_id?: string;
          data: string;
          relato: string;
          criado_em?: string;
        };
        Update: {
          id?: string;
          projeto_id?: string;
          autor_id?: string;
          data?: string;
          relato?: string;
          criado_em?: string;
        };
        Relationships: [
          {
            foreignKeyName: "visitas_autor_id_fkey";
            columns: ["autor_id"];
            isOneToOne: false;
            referencedRelation: "perfis";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "visitas_projeto_id_fkey";
            columns: ["projeto_id"];
            isOneToOne: false;
            referencedRelation: "projetos";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      converter_contato: { Args: { p_id: string }; Returns: string };
      excluir_contato: { Args: { p_id: string }; Returns: undefined };
      importar_projetos: { Args: { p_linhas: Json }; Returns: number };
      importar_pastas_drive: { Args: { p_linhas: Json; p_situacao: Database["public"]["Enums"]["situacao_projeto"] }; Returns: Json };
      aceitar_proposta: {
        Args: { p_id: string; p_tipo: string; p_parcelas: number; p_vencimento: string };
        Returns: string;
      };
      resumo_financeiro: { Args: { p_mes: string }; Returns: Json };
      precisa_codigo: { Args: Record<string, never>; Returns: boolean };
      area_cliente: { Args: Record<string, never>; Returns: Json };
      arquivo_do_cliente: {
        Args: { p_id: string };
        Returns: { nome: string; caminho: string | null; url_externa: string | null }[];
      };
    };
    Enums: {
      assunto_contato: "orcamento" | "treinamento" | "outro";
      categoria_arquivo: "planta" | "contrato" | "imagem" | "documento";
      funcao: "administrador" | "responsavel_tecnico" | "projetista" | "administrativo";
      situacao_contato: "novo" | "em_atendimento" | "convertido" | "arquivado";
      situacao_etapa: "pendente" | "em_andamento" | "concluida";
      situacao_projeto: "em_andamento" | "pausado" | "concluido" | "cancelado";
      situacao_proposta: "rascunho" | "enviada" | "aceita" | "recusada";
      situacao_publicacao: "rascunho" | "publicado";
      situacao_tarefa: "a_fazer" | "fazendo" | "feita";
      situacao_turma: "aberta" | "concluida" | "cancelada";
      tipo_pessoa: "fisica" | "juridica";
    };
    CompositeTypes: Record<string, never>;
  };
};

export type Linha<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
export type Enum<T extends keyof Database["public"]["Enums"]> = Database["public"]["Enums"][T];
export type Perfil = Linha<"perfis">;
