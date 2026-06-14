// Database for Vitrine Modas 2021-2025

export interface ReceitaMensal {
  labels: string[];
  [ano: number]: number[];
}

export const receitaMensal: ReceitaMensal = {
  labels: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"],
  2021: [26314, 32088, 29492, 31059, 34650, 27783, 24624, 29663, 28700, 36699, 42447, 44918],
  2022: [34053, 37615, 36705, 37256, 43211, 35008, 35334, 37639, 38566, 39828, 44653, 52037],
  2023: [29582, 36819, 30204, 33359, 36995, 30890, 33596, 32769, 36545, 36773, 43339, 49183],
  2024: [37850, 47636, 41930, 37738, 48994, 41165, 36648, 43540, 38380, 43810, 58213, 58231],
  2025: [43090, 56297, 38907, 45703, 51386, 41578, 41265, 47415, 46555, 57287, 58781, 72598]
};

export interface ResumoAnual {
  anos: number[];
  receitaBruta: number[];
  cmv: number[];
  lucroBruto: number[];
  despesasOp: number[];
  ebitda: number[];
  lucroLiquido: number[];
  margemBruta: number[];
  margemLiquida: number[];
  margemEbitda: number[];
  ticketMedio: number[];
  totalTransacoes: number[];
}

export const resumoAnual: ResumoAnual = {
  anos: [2021, 2022, 2023, 2024, 2025],
  receitaBruta: [388437, 471905, 430054, 534134, 600862],
  cmv: [170912, 207638, 189224, 235019, 264380],
  lucroBruto: [217525, 264267, 240830, 299115, 336483],
  despesasOp: [89535, 104562, 99405, 118158, 120186],
  ebitda: [127990, 159704, 141425, 180957, 216297],
  lucroLiquido: [102392, 127764, 113140, 144766, 173037],
  margemBruta: [56.0, 56.0, 56.0, 56.0, 56.0],
  margemLiquida: [26.4, 27.1, 26.3, 27.1, 28.8],
  margemEbitda: [33.0, 33.8, 32.9, 33.9, 36.0],
  ticketMedio: [114.94, 125.56, 133.81, 121.89, 135.21],
  totalTransacoes: [3492, 3873, 3305, 4433, 4585]
};

export interface ClientesNPS {
  anos: number[];
  clientesCadastrados: number[];
  clientesAtivos: number[];
  novosClientes: number[];
  clientesRecorrentes: number[];
  taxaRetencao: number[];
  taxaChurn: number[];
  freqCompra: number[];
  ltv: number[];
  npsScore: number[];
  promotores: number[];
  neutros: number[];
  detratores: number[];
  inadimplencia: number[];
}

export const clientesNPS: ClientesNPS = {
  anos: [2021, 2022, 2023, 2024, 2025],
  clientesCadastrados: [2200, 3100, 3800, 4600, 5400],
  clientesAtivos: [1900, 2400, 2700, 3300, 4000],
  novosClientes: [880, 1050, 980, 1200, 1380],
  clientesRecorrentes: [1020, 1350, 1720, 2100, 2620],
  taxaRetencao: [53.7, 56.3, 63.7, 63.6, 65.5],
  taxaChurn: [46.3, 43.7, 36.3, 36.4, 34.5],
  freqCompra: [1.9, 2.2, 2.5, 2.8, 3.1],
  ltv: [210, 285, 340, 420, 520],
  npsScore: [55, 63, 70, 66, 76],
  promotores: [44, 50, 57, 52, 61],
  neutros: [24, 22, 20, 23, 19],
  detratores: [32, 28, 23, 25, 20],
  inadimplencia: [3.4, 2.9, 2.2, 3.1, 1.9]
};

export interface EstoqueInfo {
  anos: number[];
  estoqueInicial: number[];
  compras: number[];
  cmv: number[];
  estoqueFinal: number[];
  estoqueObsoleto: number[];
  giroEstoque: number[];
  prazoMedio: number[];
  rupturaEstoque: number[];
}

export const estoque: EstoqueInfo = {
  anos: [2021, 2022, 2023, 2024, 2025],
  estoqueInicial: [32000, 38000, 46000, 52000, 61000],
  compras: [168000, 205000, 195000, 238000, 272000],
  cmv: [170912, 207638, 189224, 235019, 264380],
  estoqueFinal: [44000, 48000, 55000, 63000, 72000],
  estoqueObsoleto: [8.2, 6.5, 7.8, 5.4, 4.2],
  giroEstoque: [4.2, 4.8, 3.9, 4.5, 4.9],
  prazoMedio: [86.2, 75.8, 93.6, 80.0, 74.5],
  rupturaEstoque: [4.5, 3.8, 5.2, 3.1, 2.8]
};

export interface Vendedor {
  nome: string;
  vendas: { [ano: number]: number };
  vendasHistorico: number[]; // 2021 to 2025 in order
  meta2025: number;
  atingimento2025: number;
}

export const vendedores: Vendedor[] = [
  {
    nome: "Geane Ferreira de Brito",
    vendas: { 2021: 79873, 2022: 99373, 2023: 96917, 2024: 97310, 2025: 127472 },
    vendasHistorico: [79873, 99373, 96917, 97310, 127472],
    meta2025: 68000,
    atingimento2025: 1.88
  },
  {
    nome: "Bianca Iannicelli Portinho",
    vendas: { 2021: 90392, 2022: 82546, 2023: 91231, 2024: 111831, 2025: 120336 },
    vendasHistorico: [90392, 82546, 91231, 111831, 120336],
    meta2025: 62000,
    atingimento2025: 1.94
  },
  {
    nome: "Ana Paula Ferreira",
    vendas: { 2021: 78566, 2022: 92314, 2023: 101271, 2024: 112622, 2025: 110621 },
    vendasHistorico: [78566, 92314, 101271, 112622, 110621],
    meta2025: 58000,
    atingimento2025: 1.91
  },
  {
    nome: "Carlos Eduardo Lima",
    vendas: { 2021: 77566, 2022: 77491, 2023: 89712, 2024: 116905, 2025: 116622 },
    vendasHistorico: [77566, 77491, 89712, 116905, 116622],
    meta2025: 64000,
    atingimento2025: 1.82
  },
  {
    nome: "Juliana Souza",
    vendas: { 2021: 90987, 2022: 96480, 2023: 92250, 2024: 90472, 2025: 98831 },
    vendasHistorico: [90987, 96480, 92250, 90472, 98831],
    meta2025: 55000,
    atingimento2025: 1.80
  }
];

export interface MixCategoria {
  nomes: string[];
  percentual: number[];
  cores: string[];
}

export const categorias: MixCategoria = {
  nomes: ["Feminino", "Masculino", "Infantil", "Acessórios", "Calçados"],
  percentual: [44, 21, 13, 13, 9],
  cores: ["#C8C2E8", "#9990CC", "#D4A8C0", "#7DBFA0", "#E0D9B8"]
};

export interface MarcoHistorico {
  ano: number;
  faturamento: string;
  evento: string;
}

export const marcosHistoricos: MarcoHistorico[] = [
  { ano: 2021, faturamento: "R$ 388k", evento: "Consolidação pós-pandemia, expansão do e-commerce" },
  { ano: 2022, faturamento: "R$ 471k", evento: "Abertura de nova linha premium e expansão de calçados" },
  { ano: 2023, faturamento: "R$ 430k", evento: "Reestruturação do estoque e treinamento de consultores" },
  { ano: 2024, faturamento: "R$ 534k", evento: "Lançamento da Coleção 'Vestimos Sonhos', recorde de tráfego" },
  { ano: 2025, faturamento: "R$ 600k", evento: "Parcerias de influência, conquista do prêmio PUC de Gestão" }
];
