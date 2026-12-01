export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          acao: string
          created_at: string | null
          dados_anteriores: Json | null
          dados_novos: Json | null
          id: string
          ip_address: string | null
          requisicao_id: string | null
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          created_at?: string | null
          dados_anteriores?: Json | null
          dados_novos?: Json | null
          id?: string
          ip_address?: string | null
          requisicao_id?: string | null
          usuario_id?: string | null
        }
        Update: {
          acao?: string
          created_at?: string | null
          dados_anteriores?: Json | null
          dados_novos?: Json | null
          id?: string
          ip_address?: string | null
          requisicao_id?: string | null
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_requisicao_id_fkey"
            columns: ["requisicao_id"]
            isOneToOne: false
            referencedRelation: "requisicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_logs_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      comentarios: {
        Row: {
          conteudo: string
          created_at: string | null
          id: string
          requisicao_id: string
          usuario_id: string | null
          usuario_nome: string | null
        }
        ComputedFields: never
        Insert: {
          conteudo: string
          created_at?: string | null
          id?: string
          requisicao_id: string
          usuario_id?: string | null
          usuario_nome?: string | null
        }
        Update: {
          conteudo?: string
          created_at?: string | null
          id?: string
          requisicao_id?: string
          usuario_id?: string | null
          usuario_nome?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comentarios_requisicao_id_fkey"
            columns: ["requisicao_id"]
            isOneToOne: false
            referencedRelation: "requisicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comentarios_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      orcamento_analises: {
        Row: {
          created_at: string
          criado_por: string | null
          fornecedores: NonNullable<Json>
          id: string
          requisicao_id: string | null
          resumo: Json | null
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          criado_por?: string | null
          fornecedores?: NonNullable<Json>
          id?: string
          requisicao_id?: string | null
          resumo?: Json | null
          titulo?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          criado_por?: string | null
          fornecedores?: NonNullable<Json>
          id?: string
          requisicao_id?: string | null
          resumo?: Json | null
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orcamento_analises_requisicao_id_fkey"
            columns: ["requisicao_id"]
            isOneToOne: false
            referencedRelation: "requisicoes"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          ativo: boolean | null
          auth_uid: string
          created_at: string | null
          email: string
          empresa: string | null
          gestor_id: string | null
          id: string
          nome: string
          setor: string | null
          telefone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          auth_uid: string
          created_at?: string | null
          email: string
          empresa?: string | null
          gestor_id?: string | null
          id?: string
          nome: string
          setor?: string | null
          telefone?: string | null
          updated_at?: string | null
        }
        Update: {
          ativo?: boolean | null
          auth_uid?: string
          created_at?: string | null
          email?: string
          empresa?: string | null
          gestor_id?: string | null
          id?: string
          nome?: string
          setor?: string | null
          telefone?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_gestor_id_fkey"
            columns: ["gestor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      requisicoes: {
        Row: {
          aprovado_em: string | null
          aprovado_por: string | null
          arquivo_nome: string | null
          arquivo_url: string | null
          centro_custo: string | null
          checklist: NonNullable<Json>
          comprado_em: string | null
          comprador_id: string | null
          comprador_nome: string | null
          created_at: string | null
          entregue_em: string | null
          especificacoes: string | null
          forma_pagamento: string | null
          fornecedor_nome: string | null
          id: string
          item_nome: string
          justificativa: string
          kanban_stage: string | null
          motivo_compra: string | null
          motivo_rejeicao: string | null
          observacao_comprador: string | null
          orcamento_nome: string | null
          orcamento_url: string | null
          previsao_entrega: string | null
          prioridade: Database["public"]["Enums"]["requisicao_prioridade"]
          protocolo: string | null
          quantidade: number
          recebido_em: string | null
          solicitante_email: string
          solicitante_empresa: string | null
          solicitante_nome: string
          solicitante_setor: string
          solicitante_telefone: string | null
          status: Database["public"]["Enums"]["requisicao_status"]
          unidade: string
          updated_at: string | null
          valor: number | null
          valor_orcado: number | null
        }
        ComputedFields: never
        Insert: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          arquivo_nome?: string | null
          arquivo_url?: string | null
          centro_custo?: string | null
          checklist?: NonNullable<Json>
          comprado_em?: string | null
          comprador_id?: string | null
          comprador_nome?: string | null
          created_at?: string | null
          entregue_em?: string | null
          especificacoes?: string | null
          forma_pagamento?: string | null
          fornecedor_nome?: string | null
          id?: string
          item_nome: string
          justificativa: string
          kanban_stage?: string | null
          motivo_compra?: string | null
          motivo_rejeicao?: string | null
          observacao_comprador?: string | null
          orcamento_nome?: string | null
          orcamento_url?: string | null
          previsao_entrega?: string | null
          prioridade?: Database["public"]["Enums"]["requisicao_prioridade"]
          protocolo?: string | null
          quantidade?: number
          recebido_em?: string | null
          solicitante_email: string
          solicitante_empresa?: string | null
          solicitante_nome: string
          solicitante_setor: string
          solicitante_telefone?: string | null
          status?: Database["public"]["Enums"]["requisicao_status"]
          unidade?: string
          updated_at?: string | null
          valor?: number | null
          valor_orcado?: number | null
        }
        Update: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          arquivo_nome?: string | null
          arquivo_url?: string | null
          centro_custo?: string | null
          checklist?: NonNullable<Json>
          comprado_em?: string | null
          comprador_id?: string | null
          comprador_nome?: string | null
          created_at?: string | null
          entregue_em?: string | null
          especificacoes?: string | null
          forma_pagamento?: string | null
          fornecedor_nome?: string | null
          id?: string
          item_nome?: string
          justificativa?: string
          kanban_stage?: string | null
          motivo_compra?: string | null
          motivo_rejeicao?: string | null
          observacao_comprador?: string | null
          orcamento_nome?: string | null
          orcamento_url?: string | null
          previsao_entrega?: string | null
          prioridade?: Database["public"]["Enums"]["requisicao_prioridade"]
          protocolo?: string | null
          quantidade?: number
          recebido_em?: string | null
          solicitante_email?: string
          solicitante_empresa?: string | null
          solicitante_nome?: string
          solicitante_setor?: string
          solicitante_telefone?: string | null
          status?: Database["public"]["Enums"]["requisicao_status"]
          unidade?: string
          updated_at?: string | null
          valor?: number | null
          valor_orcado?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "requisicoes_aprovado_por_fkey"
            columns: ["aprovado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requisicoes_comprador_id_fkey"
            columns: ["comprador_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      valor_historico: {
        Row: {
          alterado_por: string | null
          created_at: string
          id: string
          requisicao_id: string
          valor_anterior: number | null
          valor_novo: number
        }
        ComputedFields: never
        Insert: {
          alterado_por?: string | null
          created_at?: string
          id?: string
          requisicao_id: string
          valor_anterior?: number | null
          valor_novo: number
        }
        Update: {
          alterado_por?: string | null
          created_at?: string
          id?: string
          requisicao_id?: string
          valor_anterior?: number | null
          valor_novo?: number
        }
        Relationships: [
          {
            foreignKeyName: "valor_historico_requisicao_id_fkey"
            columns: ["requisicao_id"]
            isOneToOne: false
            referencedRelation: "requisicoes"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_edit_own_requisicao: {
        Args: { _solicitante_email: string; _status: string }
        Returns: boolean
      }
      can_view_requisicao: { Args: { req_email: string }; Returns: boolean }
      confirmar_recebimento: { Args: { req_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "comprador" | "gerente" | "solicitante"
      requisicao_prioridade: "ALTA" | "MEDIA" | "BAIXA"
      requisicao_status:
        | "pendente"
        | "em_analise"
        | "aprovado"
        | "cotando"
        | "comprado"
        | "em_entrega"
        | "recebido"
        | "rejeitado"
        | "cancelado"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "comprador", "gerente", "solicitante"],
      requisicao_prioridade: ["ALTA", "MEDIA", "BAIXA"],
      requisicao_status: [
        "pendente",
        "em_analise",
        "aprovado",
        "cotando",
        "comprado",
        "em_entrega",
        "recebido",
        "rejeitado",
        "cancelado",
      ],
    },
  },
} as const
