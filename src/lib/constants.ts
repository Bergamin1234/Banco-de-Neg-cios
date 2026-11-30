import {
  BannerPosition,
  BannerStatus,
  BusinessStatus,
  ContractType,
  ResumeAffiliation,
  WorkModel,
} from "@prisma/client";

export const AFFILIATION_CONFIG: Record<
  ResumeAffiliation,
  {
    label: string;
    shortLabel: string;
    badgeVariant: "macom" | "demolay" | "fdj" | "comunidade";
    hexColor: string;
    description: string;
  }
> = {
  MACOM: {
    label: "Irmão / Maçom",
    shortLabel: "Maçom",
    badgeVariant: "macom",
    hexColor: "#0F2544",
    description: "Membro regular da Maçonaria",
  },
  DEMOLAY: {
    label: "Ordem DeMolay",
    shortLabel: "DeMolay",
    badgeVariant: "demolay",
    hexColor: "#8B1E24",
    description: "DeMolay ativo ou Sênior DeMolay",
  },
  FDJ: {
    label: "Filhas de Jó (FDJ)",
    shortLabel: "Filhas de Jó",
    badgeVariant: "fdj",
    hexColor: "#5B2C6F",
    description: "Membro ou ex-membro das Filhas de Jó",
  },
  COMUNIDADE: {
    label: "Comunidade em Geral",
    shortLabel: "Comunidade",
    badgeVariant: "comunidade",
    hexColor: "#0F766E",
    description: "Profissional da sociedade em geral",
  },
};

export const WORK_MODEL_LABELS: Record<WorkModel, string> = {
  PRESENCIAL: "Presencial",
  HIBRIDO: "Híbrido",
  REMOTO: "100% Remoto",
};

export const CONTRACT_TYPE_LABELS: Record<ContractType, string> = {
  CLT: "CLT",
  PJ: "PJ / Prestador",
  ESTAGIO: "Estágio",
  JOVEM_APRENDIZ: "Jovem Aprendiz",
  FREELANCER: "Freelancer",
};

export const BUSINESS_STATUS_CONFIG: Record<
  BusinessStatus,
  { label: string; variant: "success" | "warning" | "destructive" | "secondary" }
> = {
  ATIVO: { label: "Ativo no Diretório", variant: "success" },
  EM_ANALISE: { label: "Em Análise Administrativa", variant: "warning" },
  PENDENTE_PAGAMENTO: { label: "Aguardando Pagamento", variant: "warning" },
  EXPIRADO: { label: "Assinatura Expirada", variant: "destructive" },
  SUSPENSO: { label: "Suspenso", variant: "destructive" },
};

export const BANNER_POSITION_LABELS: Record<BannerPosition, string> = {
  HERO_CAROUSEL: "Carrossel Principal (Topo da Home)",
  MEIO_PAGINA: "Banner Horizontal Intermediário",
  DESTAQUE_CATEGORIA: "Destaque de Categoria",
};

export const BANNER_STATUS_CONFIG: Record<
  BannerStatus,
  { label: string; variant: "success" | "warning" | "destructive" | "secondary" }
> = {
  ATIVO: { label: "Ativo", variant: "success" },
  EM_ANALISE: { label: "Em Análise", variant: "warning" },
  PENDENTE_PAGAMENTO: { label: "Aguardando Pagamento", variant: "warning" },
  EXPIRADO: { label: "Vigência Expirada", variant: "destructive" },
  PAUSADO: { label: "Pausado", variant: "secondary" },
};

export const BRAZILIAN_STATES = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO",
  "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI",
  "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
] as const;

export const CAREER_AREAS = [
  "Administração & Logística",
  "Tecnologia & Desenvolvimento",
  "Finanças & Contabilidade",
  "Comercial & Vendas",
  "Jurídico",
  "Engenharia & Arquitetura",
  "Saúde & Bem-Estar",
  "Marketing & Comunicação",
  "Recursos Humanos",
  "Operações & Serviços Gerais",
] as const;
