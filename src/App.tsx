import React, { useState, useEffect, useRef } from "react";
import Chart from "chart.js/auto";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Package,
  Award,
  Calendar,
  ChevronRight,
  Percent,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  ShoppingBag,
  Star,
  RefreshCw,
  Heart,
  Briefcase,
  LogOut,
  Lock,
  User,
  Info,
  Lightbulb,
  CheckSquare,
  LayoutDashboard,
  BarChart2,
  Target,
  LineChart as LineChartIcon
} from "lucide-react";
import { 
  receitaMensal, 
  resumoAnual, 
  clientesNPS, 
  estoque, 
  vendedores, 
  categorias, 
  marcosHistoricos 
} from "./data";

// Helper BRL currency formatter
const formatBRL = (value: number) => {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
};

// Helper percentage formatter
const formatPct = (value: number) => {
  return `${value.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
};

// Int helper for simple numbers
const formatInt = (value: number) => {
  return value.toLocaleString("pt-BR");
};

// Custom Chart.js Plugin to render data labels directly on the canvas elements
const datalabelsPlugin = {
  id: "customDatalabels",
  afterDatasetsDraw(chart: any) {
    const { ctx } = chart;
    ctx.save();

    chart.data.datasets.forEach((dataset: any, datasetIndex: number) => {
      const meta = chart.getDatasetMeta(datasetIndex);
      if (meta.hidden) return;

      const labelType = dataset.datalabelType;
      // If we don't want labels on this dataset, skip it
      if (!labelType) return;

      meta.data.forEach((element: any, index: number) => {
        const value = dataset.data[index];
        if (value === undefined || value === null) return;

        // Custom label formatter
        let text = "";
        if (labelType === "currency") {
          if (value >= 1_000_000) {
            text = `R$ ${(value / 1_000_000).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}M`;
          } else if (value >= 1_000) {
            text = `R$ ${(value / 1_000).toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 1 })}k`;
          } else {
            text = `R$ ${value.toLocaleString("pt-BR")}`;
          }
        } else if (labelType === "percent_int") {
          text = `${Math.round(value)}%`;
        } else if (labelType === "percent") {
          text = `${value.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
        } else if (labelType === "nps") {
          text = `${value} pts`;
        } else if (labelType === "turnover") {
          text = `${value.toFixed(1)}x`;
        } else {
          text = value.toLocaleString("pt-BR");
        }

        // Font and color configuration
        const textColor = dataset.datalabelColor || "#4A455E";
        ctx.font = "bold 9px sans-serif";
        ctx.fillStyle = textColor;
        ctx.textAlign = "center";
        
        let x = element.x;
        let y = element.y;

        if (chart.config.type === "doughnut" || chart.config.type === "pie") {
          // Inside slice centers
          const midAngle = element.startAngle + (element.endAngle - element.startAngle) / 2;
          const r = (element.outerRadius + element.innerRadius) / 2;
          x = element.x + Math.cos(midAngle) * r;
          y = element.y + Math.sin(midAngle) * r;
          ctx.textBaseline = "middle";
          ctx.fillStyle = "#FFFFFF";
          ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
          ctx.shadowBlur = 3;
          ctx.fillText(text, x, y);
          ctx.shadowBlur = 0; // reset
        } else if (chart.config.options.indexAxis === "y") {
          // Horizontal bar chart text to the right
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          x = element.x + 5;
          ctx.fillText(text, x, y);
        } else if (chart.config.options.scales?.x?.stacked) {
          // Stacked vertical bar chart (NPS Breakdown) centered inside each stack piece
          const base = element.base;
          const height = Math.abs(base - y);
          if (height > 12) {
            ctx.textBaseline = "middle";
            ctx.fillStyle = "#FFFFFF";
            const bg = dataset.backgroundColor;
            if (bg === "#F0EDD8" || bg === "rgba(240, 237, 216, 1)") {
              ctx.fillStyle = "#2D2B3D";
            }
            ctx.fillText(text, x, (y + base) / 2);
          }
        } else {
          // Standard vertical bar or line, draw on top
          ctx.textBaseline = "bottom";
          y = element.y - 4;
          ctx.fillText(text, x, y);
        }
      });
    });

    ctx.restore();
  }
};

// Custom dynamic InfoTooltip to render informative descriptors for each business indicator
function InfoTooltip({ text, title }: { text: string; title: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-block ml-1.5 align-middle">
      <button
        type="button"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onClick={() => setOpen(!open)}
        className="text-[#6B6B8A]/60 hover:text-[#9990CC] hover:bg-stone-100/80 p-0.5 rounded-full transition-all duration-150 inline-flex items-center justify-center cursor-pointer outline-none select-none focus:ring-1 focus:ring-[#9990CC]/30"
        aria-label={`Mais informações sobre ${title}`}
      >
        <Info className="w-3.5 h-3.5" />
      </button>

      {open && (
        <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2.5 w-56 sm:w-64 max-w-[calc(100vw-2rem)] p-3.5 bg-[#2D2B3D] text-white rounded-xl shadow-xl text-xs leading-relaxed border border-stone-800 font-sans normal-case animate-fade-in text-left select-none pointer-events-none">
          <p className="font-bold text-[#C8C2E8] mb-1 font-serif text-[12px] tracking-wide">{title}</p>
          <p className="text-[11px] text-stone-200 font-normal font-sans leading-relaxed">{text}</p>
          <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-[#2D2B3D]" />
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [selectedYear, setSelectedYear] = useState<string>("2025");
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [selectedStrategy, setSelectedStrategy] = useState<string>("expansion");

  // Authentication states
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem("vitrine_is_logged_in") === "true";
  });
  const [loggedUser, setLoggedUser] = useState<string>(() => {
    return localStorage.getItem("vitrine_logged_user") || "Geane Ferreira de Brito";
  });
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Chart References
  const revenueChartRef = useRef<HTMLCanvasElement | null>(null);
  const mixChartRef = useRef<HTMLCanvasElement | null>(null);
  const doubleLineChartRef = useRef<HTMLCanvasElement | null>(null);
  const npsEvolutionChartRef = useRef<HTMLCanvasElement | null>(null);
  const npsBreakdownChartRef = useRef<HTMLCanvasElement | null>(null);
  const purchaseCmvChartRef = useRef<HTMLCanvasElement | null>(null);
  const stockTurnoverChartRef = useRef<HTMLCanvasElement | null>(null);
  const vendorRankingChartRef = useRef<HTMLCanvasElement | null>(null);
  const vendorEvolutionChartRef = useRef<HTMLCanvasElement | null>(null);

  // Chart Instances
  const revenueChartInst = useRef<Chart | null>(null);
  const mixChartInst = useRef<Chart | null>(null);
  const doubleLineChartInst = useRef<Chart | null>(null);
  const npsEvolutionChartInst = useRef<Chart | null>(null);
  const npsBreakdownChartInst = useRef<Chart | null>(null);
  const purchaseCmvChartInst = useRef<Chart | null>(null);
  const stockTurnoverChartInst = useRef<Chart | null>(null);
  const vendorRankingChartInst = useRef<Chart | null>(null);
  const vendorEvolutionChartInst = useRef<Chart | null>(null);

  // Helper index for annual data based on selected year
  const getYearIndex = (year: string) => {
    const idx = resumoAnual.anos.indexOf(parseInt(year));
    return idx === -1 ? 4 : idx; // default to 2025
  };

  const getPrevYearIndex = (year: string) => {
    const currentIdx = getYearIndex(year);
    return currentIdx > 0 ? currentIdx - 1 : null;
  };

  // KPI Calculations
  const yearIdx = getYearIndex(selectedYear);
  const prevYearIdx = getPrevYearIndex(selectedYear);

  // Dynamic values depending on year
  const getFaturamento = () => {
    if (selectedYear === "Todos") {
      return resumoAnual.receitaBruta.reduce((acc, curr) => acc + curr, 0);
    }
    return resumoAnual.receitaBruta[yearIdx];
  };

  const getLucroLiquido = () => {
    if (selectedYear === "Todos") {
      return resumoAnual.lucroLiquido.reduce((acc, curr) => acc + curr, 0);
    }
    return resumoAnual.lucroLiquido[yearIdx];
  };

  const getNpsScore = () => {
    if (selectedYear === "Todos") {
      return Math.round(clientesNPS.npsScore.reduce((acc, curr) => acc + curr, 0) / clientesNPS.npsScore.length);
    }
    return clientesNPS.npsScore[yearIdx];
  };

  const getClientesAtivos = () => {
    if (selectedYear === "Todos") {
      return clientesNPS.clientesAtivos[4]; // 2025 snapshot as current active
    }
    return clientesNPS.clientesAtivos[yearIdx];
  };

  const getTicketMedio = () => {
    if (selectedYear === "Todos") {
      const sum = resumoAnual.ticketMedio.reduce((acc, curr) => acc + curr, 0);
      return sum / resumoAnual.ticketMedio.length;
    }
    return resumoAnual.ticketMedio[yearIdx];
  };

  const getMargemBruta = () => {
    if (selectedYear === "Todos") return 56.0;
    return resumoAnual.margemBruta[yearIdx];
  };

  const getEbitda = () => {
    if (selectedYear === "Todos") {
      return resumoAnual.ebitda.reduce((acc, curr) => acc + curr, 0);
    }
    return resumoAnual.ebitda[yearIdx];
  };

  const getDespesasOp = () => {
    if (selectedYear === "Todos") {
      return resumoAnual.despesasOp.reduce((acc, curr) => acc + curr, 0);
    }
    return resumoAnual.despesasOp[yearIdx];
  };

  const getCmv = () => {
    if (selectedYear === "Todos") {
      return resumoAnual.cmv.reduce((acc, curr) => acc + curr, 0);
    }
    return resumoAnual.cmv[yearIdx];
  };

  // Percentage growth helper vs previous year
  const getGrowth = (current: number, prev: number | null) => {
    if (prev === null || prev === 0) return null;
    const pct = ((current - prev) / prev) * 100;
    return pct;
  };

  // Renders the appropriate charts when view state changes
  useEffect(() => {
    // 1. Faturamento Evolution Chart (Visão Geral)
    if (activeTab === "overview" && revenueChartRef.current) {
      if (revenueChartInst.current) {
        revenueChartInst.current.destroy();
      }

      const ctx = revenueChartRef.current.getContext("2d");
      if (ctx) {
        let labels: string[] = [];
        let data: number[] = [];
        let datasetLabel = "";

        if (selectedYear === "Todos") {
          labels = resumoAnual.anos.map(String);
          data = resumoAnual.receitaBruta;
          datasetLabel = "Faturamento Anual (R$)";
        } else {
          labels = receitaMensal.labels;
          data = receitaMensal[parseInt(selectedYear)];
          datasetLabel = `Faturamento Mensal ${selectedYear} (R$)`;
        }

        const revenueGrad = ctx.createLinearGradient(0, 0, 0, 320);
        revenueGrad.addColorStop(0, "rgba(153, 144, 204, 0.90)");
        revenueGrad.addColorStop(1, "rgba(200, 194, 232, 0.45)");

        revenueChartInst.current = new Chart(ctx, {
          type: "bar",
          data: {
            labels,
            datasets: [
              {
                label: datasetLabel,
                data,
                backgroundColor: revenueGrad,
                borderColor: "#9990CC",
                borderWidth: 1.5,
                borderRadius: 6,
                hoverBackgroundColor: "rgba(153, 144, 204, 0.95)",
                datalabelType: "currency",
                datalabelColor: "#4A455E"
              } as any
            ]
          },
          plugins: [datalabelsPlugin],
          options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: {
              padding: {
                top: 15,
                right: 8
              }
            },
            plugins: {
              legend: {
                display: false
              },
              tooltip: {
                callbacks: {
                  label: (context) => `Faturamento: ${formatBRL(context.parsed.y)}`
                }
              }
            },
            scales: {
              y: {
                ticks: {
                  callback: (value) => formatBRL(value as number).split(",")[0]
                },
                grid: {
                  color: "#FAF9F3"
                }
              },
              x: {
                grid: {
                  display: false
                }
              }
            }
          }
        });
      }
    }

    // 2. Mix Pattern Chart (Visão Geral - Donut)
    if (activeTab === "overview" && mixChartRef.current) {
      if (mixChartInst.current) {
        mixChartInst.current.destroy();
      }

      const ctx = mixChartRef.current.getContext("2d");
      if (ctx) {
        // Vary category mix percentages slightly over years for extra realism
        let mixData = [...categorias.percentual];
        if (selectedYear === "2021") mixData = [40, 24, 15, 12, 9];
        else if (selectedYear === "2022") mixData = [42, 22, 14, 13, 9];
        else if (selectedYear === "2023") mixData = [41, 23, 13, 14, 9];
        else if (selectedYear === "2024") mixData = [43, 21, 13, 14, 9];

        mixChartInst.current = new Chart(ctx, {
          type: "doughnut",
          data: {
            labels: categorias.nomes,
            datasets: [
              {
                data: mixData,
                backgroundColor: categorias.cores,
                borderWidth: 2,
                borderColor: "#ffffff",
                datalabelType: "percent_int"
              } as any
            ]
          },
          plugins: [datalabelsPlugin],
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: "bottom",
                labels: {
                  boxWidth: 12,
                  font: {
                    family: "Inter",
                    size: 11
                  },
                  color: "#2D2B3D"
                }
              },
              tooltip: {
                callbacks: {
                  label: (context) => `Participação: ${context.parsed}%`
                }
              }
            },
            cutout: "65%"
          }
        });
      }
    }

    // 3. Faturamento vs Lucro Líquido Line Chart (Financeiro)
    if (activeTab === "finance" && doubleLineChartRef.current) {
      if (doubleLineChartInst.current) {
        doubleLineChartInst.current.destroy();
      }

      const ctx = doubleLineChartRef.current.getContext("2d");
      if (ctx) {
        let labels: string[] = [];
        let rData: number[] = [];
        let lData: number[] = [];

        if (selectedYear === "Todos") {
          labels = resumoAnual.anos.map(String);
          rData = resumoAnual.receitaBruta;
          lData = resumoAnual.lucroLiquido;
        } else {
          // Monthly breakdown model
          labels = receitaMensal.labels;
          rData = receitaMensal[parseInt(selectedYear)];
          
          // Generate realistic monthly net profit based on annual ratios
          const ratio = resumoAnual.margemLiquida[getYearIndex(selectedYear)] / 100;
          lData = rData.map(val => Math.round(val * ratio));
        }

        doubleLineChartInst.current = new Chart(ctx, {
          type: "line",
          data: {
            labels,
            datasets: [
              {
                label: "Faturamento Bruto",
                data: rData,
                borderColor: "#9990CC",
                backgroundColor: "rgba(153, 144, 204, 0.08)",
                tension: 0.35,
                fill: true,
                borderWidth: 3,
                pointBackgroundColor: "#9990CC",
                datalabelType: "currency",
                datalabelColor: "#9990CC"
              } as any,
              {
                label: "Lucro Líquido",
                data: lData,
                borderColor: "#7DBFA0",
                backgroundColor: "rgba(125, 191, 160, 0.08)",
                tension: 0.35,
                fill: true,
                borderWidth: 3,
                pointBackgroundColor: "#7DBFA0",
                datalabelType: "currency",
                datalabelColor: "#2F7354"
              } as any
            ]
          },
          plugins: [datalabelsPlugin],
          options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: {
              padding: {
                top: 15,
                right: 5
              }
            },
            plugins: {
              legend: {
                position: "top",
                labels: {
                  color: "#2D2B3D"
                }
              },
              tooltip: {
                callbacks: {
                  label: (context) => `${context.dataset.label}: ${formatBRL(context.parsed.y)}`
                }
              }
            },
            scales: {
              y: {
                ticks: {
                  callback: (value) => formatBRL(value as number).split(",")[0]
                },
                grid: {
                  color: "#F0EDD8"
                }
              },
              x: {
                grid: {
                  display: false
                }
              }
            }
          }
        });
      }
    }

    // 4. NPS Evolution 5 Years (Clientes)
    if (activeTab === "customers" && npsEvolutionChartRef.current) {
      if (npsEvolutionChartInst.current) {
        npsEvolutionChartInst.current.destroy();
      }

      const ctx = npsEvolutionChartRef.current.getContext("2d");
      if (ctx) {
        npsEvolutionChartInst.current = new Chart(ctx, {
          type: "line",
          data: {
            labels: clientesNPS.anos.map(String),
            datasets: [
              {
                label: "NPS Score",
                data: clientesNPS.npsScore,
                borderColor: "#2D2B3D",
                borderWidth: 3,
                pointBackgroundColor: "#9990CC",
                pointHoverRadius: 8,
                pointRadius: 6,
                tension: 0.3,
                fill: false,
                datalabelType: "nps",
                datalabelColor: "#2D2B3D"
              } as any
            ]
          },
          plugins: [datalabelsPlugin],
          options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: {
              padding: {
                top: 15
              }
            },
            plugins: {
              legend: {
                display: false
              },
              tooltip: {
                callbacks: {
                  label: (context) => `NPS Index: ${context.parsed.y} pts`
                }
              }
            },
            scales: {
              y: {
                min: 40,
                max: 90,
                grid: {
                  color: "#EAE7F5"
                },
                ticks: {
                  stepSize: 10
                }
              },
              x: {
                grid: {
                  display: false
                }
              }
            }
          }
        });
      }
    }

    // 5. NPS Breakdown Stacked Bars (Clientes)
    if (activeTab === "customers" && npsBreakdownChartRef.current) {
      if (npsBreakdownChartInst.current) {
        npsBreakdownChartInst.current.destroy();
      }

      const ctx = npsBreakdownChartRef.current.getContext("2d");
      if (ctx) {
        npsBreakdownChartInst.current = new Chart(ctx, {
          type: "bar",
          data: {
            labels: clientesNPS.anos.map(String),
            datasets: [
              {
                label: "Promotores (%)",
                data: clientesNPS.promotores,
                backgroundColor: "#7DBFA0",
                datalabelType: "percent_int",
                datalabelColor: "#FFFFFF"
              } as any,
              {
                label: "Neutros (%)",
                data: clientesNPS.neutros,
                backgroundColor: "#F0EDD8",
                datalabelType: "percent_int",
                datalabelColor: "#2D2B3D"
              } as any,
              {
                label: "Detratores (%)",
                data: clientesNPS.detratores,
                backgroundColor: "#D4A8C0",
                datalabelType: "percent_int",
                datalabelColor: "#FFFFFF"
              } as any
            ]
          },
          plugins: [datalabelsPlugin],
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              x: {
                stacked: true,
                grid: { display: false }
              },
              y: {
                stacked: true,
                max: 100,
                ticks: {
                  callback: (value) => `${value}%`
                }
              }
            },
            plugins: {
              legend: {
                position: "bottom"
              }
            }
          }
        });
      }
    }

    // 6. Compras vs CMV Grouped (Estoque)
    if (activeTab === "inventory" && purchaseCmvChartRef.current) {
      if (purchaseCmvChartInst.current) {
        purchaseCmvChartInst.current.destroy();
      }

      const ctx = purchaseCmvChartRef.current.getContext("2d");
      if (ctx) {
        const comprasGrad = ctx.createLinearGradient(0, 0, 0, 280);
        comprasGrad.addColorStop(0, "rgba(200, 194, 232, 0.90)");
        comprasGrad.addColorStop(1, "rgba(234, 231, 245, 0.50)");
        const cmvGrad = ctx.createLinearGradient(0, 0, 0, 280);
        cmvGrad.addColorStop(0, "rgba(153, 144, 204, 0.95)");
        cmvGrad.addColorStop(1, "rgba(153, 144, 204, 0.55)");

        purchaseCmvChartInst.current = new Chart(ctx, {
          type: "bar",
          data: {
            labels: estoque.anos.map(String),
            datasets: [
              {
                label: "Compras de Estoque",
                data: estoque.compras,
                backgroundColor: comprasGrad,
                borderRadius: 5,
                datalabelType: "currency",
                datalabelColor: "#4A455E"
              } as any,
              {
                label: "Custo de Mercadorias Vendidas (CMV)",
                data: estoque.cmv,
                backgroundColor: cmvGrad,
                borderRadius: 5,
                datalabelType: "currency",
                datalabelColor: "#2C2A3D"
              } as any
            ]
          },
          plugins: [datalabelsPlugin],
          options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: {
              padding: {
                top: 15
              }
            },
            plugins: {
              tooltip: {
                callbacks: {
                  label: (context) => `${context.dataset.label}: ${formatBRL(context.parsed.y)}`
                }
              }
            },
            scales: {
              y: {
                ticks: {
                  callback: (value) => formatBRL(value as number).split(",")[0]
                }
              },
              x: {
                grid: { display: false }
              }
            }
          }
        });
      }
    }

    // 7. Giro de Estoque por Ano (Estoque)
    if (activeTab === "inventory" && stockTurnoverChartRef.current) {
      if (stockTurnoverChartInst.current) {
        stockTurnoverChartInst.current.destroy();
      }

      const ctx = stockTurnoverChartRef.current.getContext("2d");
      if (ctx) {
        stockTurnoverChartInst.current = new Chart(ctx, {
          type: "line",
          data: {
            labels: estoque.anos.map(String),
            datasets: [
              {
                label: "Giro de Estoque (vezes/ano)",
                data: estoque.giroEstoque,
                borderColor: "#9990CC",
                backgroundColor: "#C8C2E8",
                pointRadius: 5,
                borderWidth: 2,
                fill: false,
                tension: 0.2,
                datalabelType: "turnover",
                datalabelColor: "#9990CC"
              } as any
            ]
          },
          plugins: [datalabelsPlugin],
          options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: {
              padding: {
                top: 15
              }
            },
            scales: {
              y: {
                min: 3,
                max: 6,
                ticks: {
                  stepSize: 0.5
                }
              },
              x: {
                grid: { display: false }
              }
            }
          }
        });
      }
    }

    // 8. Vendedores Performance Horizontal Chart (Vendedores)
    if (activeTab === "sales" && vendorRankingChartRef.current) {
      if (vendorRankingChartInst.current) {
        vendorRankingChartInst.current.destroy();
      }

      const ctx = vendorRankingChartRef.current.getContext("2d");
      if (ctx) {
        // Find sales data for selectedYear (if "Todos", use 2025 performance)
        const activeYear = selectedYear === "Todos" ? 2025 : parseInt(selectedYear);
        const sortedVendedores = [...vendedores].sort((a, b) => b.vendas[activeYear] - a.vendas[activeYear]);

        vendorRankingChartInst.current = new Chart(ctx, {
          type: "bar",
          data: {
            labels: sortedVendedores.map(v => v.nome.split(" ")[0]), // short first name
            datasets: [
              {
                label: `Vendas Realizadas (R$)`,
                data: sortedVendedores.map(v => v.vendas[activeYear]),
                backgroundColor: ["#C8C2E8", "#9990CC", "#D4A8C0", "#EAE7F5", "#F0EDD8"],
                borderRadius: 4,
                datalabelType: "currency",
                datalabelColor: "#2C2A3D"
              } as any
            ]
          },
          plugins: [datalabelsPlugin],
          options: {
            indexAxis: "y",
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: (context) => `Vendas: ${formatBRL(context.parsed.x)}`
                }
              }
            },
            scales: {
              x: {
                ticks: {
                  callback: (value) => formatBRL(value as number).split(",")[0]
                }
              },
              y: {
                grid: { display: false }
              }
            }
          }
        });
      }
    }

    // 9. Vendedores Evolution across all 5 years (Vendedores)
    if (activeTab === "sales" && vendorEvolutionChartRef.current) {
      if (vendorEvolutionChartInst.current) {
        vendorEvolutionChartInst.current.destroy();
      }

      const ctx = vendorEvolutionChartRef.current.getContext("2d");
      if (ctx) {
        const lineColors = ["#C8C2E8", "#9990CC", "#D4A8C0", "#7DBFA0", "#E0D9B8"];

        vendorEvolutionChartInst.current = new Chart(ctx, {
          type: "line",
          data: {
            labels: resumoAnual.anos.map(String),
            datasets: vendedores.map((vendor, idx) => ({
              label: vendor.nome.split(" ")[0],
              data: vendor.vendasHistorico,
              borderColor: lineColors[idx],
              backgroundColor: "transparent",
              borderWidth: 2.5,
              tension: 0.15,
              pointRadius: 4,
              datalabelType: "currency",
              datalabelColor: lineColors[idx]
            } as any))
          },
          plugins: [datalabelsPlugin],
          options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: {
              padding: {
                top: 15,
                right: 5
              }
            },
            plugins: {
              legend: {
                position: "bottom"
              },
              tooltip: {
                callbacks: {
                  label: (context) => `${context.dataset.label}: ${formatBRL(context.parsed.y)}`
                }
              }
            },
            scales: {
              y: {
                ticks: {
                  callback: (value) => formatBRL(value as number).split(",")[0]
                }
              },
              x: {
                grid: { display: false }
              }
            }
          }
        });
      }
    }

    // Unmount cleanup
    return () => {
      revenueChartInst.current?.destroy();
      mixChartInst.current?.destroy();
      doubleLineChartInst.current?.destroy();
      npsEvolutionChartInst.current?.destroy();
      npsBreakdownChartInst.current?.destroy();
      purchaseCmvChartInst.current?.destroy();
      stockTurnoverChartInst.current?.destroy();
      vendorRankingChartInst.current?.destroy();
      vendorEvolutionChartInst.current?.destroy();
    };
  }, [activeTab, selectedYear]);

  if (!isLoggedIn) {
    const handleLogin = (e: React.FormEvent) => {
      e.preventDefault();
      const normPass = loginPassword.trim().toLowerCase();
      if (normPass === "vitrine2025" || normPass === "pucgo2025" || normPass === "admin" || normPass === "123456") {
        localStorage.setItem("vitrine_is_logged_in", "true");
        localStorage.setItem("vitrine_logged_user", loggedUser);
        setIsLoggedIn(true);
        setLoginError("");
        setLoginPassword("");
      } else {
        setLoginError("Senha incorreta. Use a credencial sugerida abaixo para acessar.");
      }
    };

    return (
      <div className="min-h-screen font-sans antialiased flex">
        {/* ── Painel decorativo esquerdo (oculto em mobile) ── */}
        <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-14 overflow-hidden"
          style={{ background: "linear-gradient(135deg, #2D2B3D 0%, #9990CC 65%, #D4A8C0 100%)" }}>

          {/* Padrão diagonal de fundo */}
          <div className="absolute inset-0 login-pattern" />

          {/* Círculos decorativos de fundo */}
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full border border-white/10" />
          <div className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full border border-white/08" />
          <div className="absolute top-1/3 -right-10 w-44 h-44 rounded-full bg-white/5" />

          {/* Logo mark */}
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-white" />
              </div>
              <span className="text-white/70 text-xs font-bold uppercase tracking-[0.2em]">Vitrine Modas</span>
            </div>
          </div>

          {/* Conteúdo central */}
          <div className="relative z-10 flex flex-col items-start">
            <div className="animate-float mb-10">
              <ShoppingBag className="w-20 h-20 text-white/20" strokeWidth={1} />
            </div>
            <h1 className="text-5xl font-bold font-serif text-white leading-tight tracking-tight mb-4">
              VITRINE<br />MODAS
            </h1>
            <p className="text-white/65 text-base font-serif italic mb-8 max-w-xs leading-relaxed">
              Vestimos sonhos com elegância e gerimos com inteligência.
            </p>
            <div className="flex flex-col gap-3">
              {[
                { icon: <Star className="w-3.5 h-3.5" />, text: "NPS 76 pts — Zona de Excelência" },
                { icon: <TrendingUp className="w-3.5 h-3.5" />, text: "R$ 600 mil faturados em 2025" },
                { icon: <Users className="w-3.5 h-3.5" />, text: "4.000+ clientes ativos na boutique" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2.5 text-white/70 text-xs font-medium">
                  <span className="text-white/50">{item.icon}</span>
                  {item.text}
                </div>
              ))}
            </div>
          </div>

          {/* Rodapé do painel */}
          <div className="relative z-10 text-white/40 text-[10px] font-medium uppercase tracking-widest">
            Boutique Premium · Goiânia, GO · Desde 2013
          </div>
        </div>

        {/* ── Painel direito: formulário ── */}
        <div className="flex-1 flex flex-col justify-center px-8 sm:px-14 lg:px-20 py-12 bg-white relative">
          {/* Gradiente sutil no topo */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#9990CC] via-[#C8C2E8] to-[#D4A8C0]" />

          <div className="max-w-sm w-full mx-auto select-none">
            {/* Logo compacto (visível em mobile) */}
            <div className="lg:hidden flex items-center gap-3 mb-10">
              <div className="w-10 h-10 rounded-xl bg-[#C8C2E8] flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-bold font-serif text-[#2D2B3D] text-lg tracking-tight">VITRINE MODAS</p>
                <p className="text-[10px] text-[#6B6B8A] uppercase tracking-wider font-semibold">Console Gerencial</p>
              </div>
            </div>

            {/* Logo SVG animado (versão desktop) */}
            <div className="hidden lg:flex justify-center mb-10">
              <div className="relative">
                <svg className="animate-spin-slow absolute inset-0 w-full h-full" viewBox="0 0 64 64" fill="none">
                  <circle cx="32" cy="32" r="30" stroke="#C8C2E8" strokeWidth="1.5" strokeDasharray="6 4" />
                </svg>
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#C8C2E8] to-[#9990CC] flex items-center justify-center shadow-lg">
                  <span className="font-serif text-4xl text-white font-bold tracking-tighter">V</span>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-2xl font-bold font-serif text-[#2D2B3D] mb-1">Bem-vinda de volta</h2>
              <p className="text-sm text-[#6B6B8A]">Console de Indicadores Gerenciais · PUC Goiás 2025</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              {/* User Selection */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6B8A] mb-2">
                  Usuário / Consultor(a)
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9990CC]/60 pointer-events-none" />
                  <select
                    value={loggedUser}
                    onChange={(e) => setLoggedUser(e.target.value)}
                    className="block w-full pl-10 pr-10 py-3.5 bg-[#FAF9F3] border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#9990CC]/40 focus:border-[#9990CC] text-[#2D2B3D] font-medium cursor-pointer appearance-none transition-all"
                  >
                    <option value="Geane Ferreira de Brito">Geane Ferreira de Brito (Diretora)</option>
                    <option value="Bianca Iannicelli Portinho">Bianca Iannicelli Portinho (Consultora)</option>
                    <option value="Carlos Eduardo Lima">Carlos Eduardo Lima (Consultor Sênior)</option>
                    <option value="Administrador Geral">Administrador Geral (Admin)</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-[#6B6B8A]">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Password Input */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6B8A] mb-2">
                  Senha de Acesso
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9990CC]/60 pointer-events-none" />
                  <input
                    type="password"
                    required
                    placeholder="Digite a senha"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="block w-full pl-10 pr-4 py-3.5 bg-[#FAF9F3] border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#9990CC]/40 focus:border-[#9990CC] text-[#2D2B3D] transition-all"
                  />
                </div>
              </div>

              {/* Error Alert */}
              {loginError && (
                <div className="p-3 bg-rose-50 border border-rose-100 text-rose-600 text-xs font-semibold rounded-xl font-sans">
                  {loginError}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-3.5 px-4 bg-gradient-to-r from-[#2D2B3D] to-[#4A455E] hover:from-[#9990CC] hover:to-[#7A71B8] text-white rounded-xl font-bold text-sm shadow-lg shadow-[#9990CC]/20 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
              >
                Acessar Painel
                <ChevronRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-7 pt-6 border-t border-stone-100 text-center text-xs text-[#6B6B8A]">
              <p className="font-semibold text-stone-500 mb-2">Credencial para acesso acadêmico:</p>
              <code className="bg-[#EAE7F5] px-3 py-1.5 rounded-lg border border-[#C8C2E8] font-mono text-[#9990CC] inline-block font-bold text-[11px] tracking-wider">
                vitrine2025
              </code>
            </div>
          </div>

          {/* Footer */}
          <p className="absolute bottom-6 left-0 right-0 text-center text-[10px] text-[#6B6B8A]">
            Vitrine Modas · Goiânia, GO · Dados simulados PUC Goiás 2025
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F3] text-[#2D2B3D] font-sans antialiased flex flex-col justify-between">
      {/* Top Header */}
      <header id="main-header" className="header-gradient-border bg-white/85 backdrop-blur-lg shadow-[0_2px_24px_rgba(153,144,204,0.13)] sticky top-0 z-40 transition-shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col gap-2">
          {/* Linha 1: Logo + Controls */}
          <div className="flex items-center justify-between gap-3">
          {/* Logo & Slogan */}
          <div id="logo-block" className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <svg className="animate-spin-slow absolute inset-0 w-full h-full" viewBox="0 0 44 44" fill="none">
                <circle cx="22" cy="22" r="20" stroke="#C8C2E8" strokeWidth="1.2" strokeDasharray="5 3.5" />
              </svg>
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#C8C2E8] to-[#9990CC] flex items-center justify-center shadow-md shadow-[#9990CC]/25">
                <ShoppingBag className="w-5 h-5 text-white" strokeWidth={1.8} />
              </div>
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl font-bold tracking-tight text-[#2D2B3D] font-serif leading-none truncate">
                VITRINE MODAS
              </h1>
              <p className="text-[10px] text-[#6B6B8A] italic mt-0.5 hidden sm:block">
                Vestimos sonhos com elegância e gerimos com inteligência.
              </p>
            </div>
          </div>

            {/* User Profile & Logout Option */}
            <div id="user-profile-menu" className="flex items-center gap-2 shrink-0">
              <div className="flex flex-col items-end hidden md:flex">
                <span className="text-[11px] font-bold text-[#2D2B3D] truncate max-w-[140px]">{loggedUser}</span>
                <span className="text-[9px] font-bold uppercase tracking-wider text-[#9990CC]">Conectado</span>
              </div>
              <button
                id="btn-logout"
                onClick={() => {
                  localStorage.removeItem("vitrine_is_logged_in");
                  setIsLoggedIn(false);
                }}
                className="flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs px-3 py-1.5 rounded-lg border border-rose-200 transition-all duration-200 cursor-pointer whitespace-nowrap"
                title="Sair do Sistema"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-600" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            </div>
          </div>

          {/* Linha 2: Year selector (visível em todas as telas) */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            <div className="bg-[#FAF9F3] p-1 rounded-xl flex items-center shadow-inner border border-stone-200 shrink-0">
              {resumoAnual.anos.map((yr) => (
                <button
                  key={yr}
                  id={`btn-year-${yr}`}
                  onClick={() => setSelectedYear(String(yr))}
                  className={`px-2.5 sm:px-3.5 py-1 sm:py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg transition-all duration-200 whitespace-nowrap ${
                    selectedYear === String(yr)
                      ? "bg-white text-[#2D2B3D] shadow-sm font-bold"
                      : "text-[#6B6B8A] hover:text-[#2D2B3D]"
                  }`}
                >
                  {yr}
                </button>
              ))}
              <button
                id="btn-year-todos"
                onClick={() => setSelectedYear("Todos")}
                className={`px-2.5 sm:px-3.5 py-1 sm:py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg transition-all duration-200 whitespace-nowrap ${
                  selectedYear === "Todos"
                    ? "bg-[#9990CC] text-white shadow-sm font-bold"
                    : "text-[#6B6B8A] hover:text-[#2D2B3D]"
                }`}
              >
                Todos
              </button>
            </div>
            <span id="badge-puc" className="bg-[#EAE7F5] text-[#2D2B3D] text-[10px] tracking-wider font-semibold uppercase px-3 py-1.5 rounded-full border border-[#C8C2E8] hidden sm:inline-block whitespace-nowrap shrink-0">
              PUC Goiás 2025
            </span>
          </div>
        </div>

        {/* Dynamic Navigation Tabs */}
        <div id="tabs-navigation" className="border-t border-stone-100/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="tabs-nav-wrapper">
              <nav className="flex items-center gap-1 py-2 overflow-x-auto no-scrollbar pr-10" aria-label="Tabs">
                {([
                  { id: "overview",   label: "Visão Geral",      icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
                  { id: "finance",    label: "Financeiro",        icon: <LineChartIcon   className="w-3.5 h-3.5" /> },
                  { id: "customers",  label: "Clientes & NPS",   icon: <Users           className="w-3.5 h-3.5" /> },
                  { id: "inventory",  label: "Estoque",           icon: <Package         className="w-3.5 h-3.5" /> },
                  { id: "sales",      label: "Vendedores",        icon: <Award           className="w-3.5 h-3.5" /> },
                  { id: "insights",   label: "Análise",           icon: <Lightbulb       className="w-3.5 h-3.5" /> },
                ] as { id: string; label: string; icon: React.ReactNode }[]).map((tab) => (
                  <button
                    key={tab.id}
                    id={`tab-link-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all duration-200 shrink-0 ${
                      activeTab === tab.id
                        ? "bg-[#9990CC] text-white shadow-md shadow-[#9990CC]/30"
                        : "text-[#6B6B8A] hover:bg-[#EAE7F5] hover:text-[#2D2B3D]"
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow">
        
        {/* Dynamic section banner */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between bg-gradient-to-r from-[#EAE7F5]/70 via-white to-[#FAF9F3] px-6 py-4 rounded-2xl border border-[#C8C2E8]/30 border-l-4 border-l-[#9990CC] shadow-[0_2px_16px_rgba(153,144,204,0.09)]">
          <div>
            <h2 className="text-lg font-bold text-[#2D2B3D] font-serif">
              {selectedYear === "Todos"
                ? "Indicadores Consolidados de 2021 a 2025"
                : `Indicadores Gerenciais — Exercício ${selectedYear}`}
            </h2>
            <p className="text-xs text-[#6B6B8A] mt-0.5">
              Análise estratégica e financeira de varejo boutique da Vitrine Modas.
            </p>
          </div>
          <div className="mt-3 md:mt-0 flex items-center gap-2 text-xs font-semibold text-[#7DBFA0] bg-[#7DBFA0]/10 px-4 py-2 rounded-full border border-[#7DBFA0]/25">
            <span className="w-2 h-2 rounded-full bg-[#7DBFA0] animate-pulse-dot shrink-0" />
            Online · Atualizado hoje
          </div>
        </div>

        {/* Tab - 1: Visão Geral */}
        {activeTab === "overview" && (
          <div id="tab-overview-content" className="space-y-6 animate-fade-in">
            {/* Master Bento Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* Card 1: Receita Bruta (Bento 2-Col-Span on Big Screens) */}
              <div id="kpi-receita-bruta" className="bento-card p-6 bg-gradient-to-br from-white to-[#EAE7F5]/30 md:col-span-2 flex flex-col justify-between min-h-[170px]">
                <div className="flex items-center justify-between text-[#6B6B8A]">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#2D2B3D]/80 flex items-center">
                    Faturamento Bruto
                    <InfoTooltip 
                      title="Faturamento Bruto" 
                      text="Soma das vendas presenciais e online na boutique antes de descontar custos ou impostos. Representa a receita bruta total registrada no caixa." 
                    />
                  </span>
                  <div className="p-3 bg-gradient-to-br from-[#EAE7F5] to-[#C8C2E8]/60 rounded-2xl text-[#9990CC] shadow-sm">
                    <DollarSign className="w-4 h-4" />
                  </div>
                </div>
                <div className="my-3">
                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black font-serif text-[#2D2B3D] tracking-tight">
                    {formatBRL(getFaturamento())}
                  </h3>
                </div>
                <div>
                  <p className="text-xs flex items-center gap-1.5">
                    {prevYearIdx !== null ? (
                      <>
                        {getGrowth(resumoAnual.receitaBruta[yearIdx], resumoAnual.receitaBruta[prevYearIdx])! >= 0 ? (
                          <span className="text-[#7DBFA0] bg-[#7DBFA0]/10 px-2.5 py-1 rounded-full font-bold flex items-center gap-0.5">
                            <ArrowUpRight className="w-3.5 h-3.5" />
                            {formatPct(getGrowth(resumoAnual.receitaBruta[yearIdx], resumoAnual.receitaBruta[prevYearIdx])!)}
                          </span>
                        ) : (
                          <span className="text-[#D4A8C0] bg-[#D4A8C0]/10 px-2.5 py-1 rounded-full font-bold flex items-center gap-0.5">
                            <ArrowDownRight className="w-3.5 h-3.5" />
                            {formatPct(getGrowth(resumoAnual.receitaBruta[yearIdx], resumoAnual.receitaBruta[prevYearIdx])!)}
                          </span>
                        )}
                        <span className="text-[#6B6B8A] font-medium font-sans">vs ano anterior</span>
                      </>
                    ) : (
                      <span className="text-[#6B6B8A] font-bold uppercase tracking-wider text-[10px] bg-stone-100 px-2 py-1 rounded-md">Sólido patamar de varejo</span>
                    )}
                  </p>
                </div>
              </div>

              {/* Card 2: Lucro Líquido (Bento 2-Col-Span on Big Screens) */}
              <div id="kpi-lucro-liquido" className="bento-card p-6 bg-gradient-to-br from-white to-[#FAF9F3]/60 md:col-span-2 flex flex-col justify-between min-h-[160px]">
                <div className="flex items-center justify-between text-[#6B6B8A]">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#2D2B3D]/80 flex items-center">
                    Lucro Líquido do Exercício
                    <InfoTooltip 
                      title="Lucro Líquido" 
                      text="Resultado monetário líquido real final após descontar do faturamento bruto o custo completo das roupas (CMV), impostos, folha, comissões de consultoria e despesas gerais." 
                    />
                  </span>
                  <div className="p-3 bg-gradient-to-br from-[#7DBFA0]/20 to-[#7DBFA0]/10 rounded-2xl text-[#7DBFA0] shadow-sm">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>
                <div className="my-3">
                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black font-serif text-[#2D2B3D] tracking-tight">
                    {formatBRL(getLucroLiquido())}
                  </h3>
                </div>
                <div>
                  <p className="text-xs flex items-center gap-1.5">
                    {prevYearIdx !== null ? (
                      <>
                        {getGrowth(resumoAnual.lucroLiquido[yearIdx], resumoAnual.lucroLiquido[prevYearIdx])! >= 0 ? (
                          <span className="text-[#7DBFA0] bg-[#7DBFA0]/10 px-2.5 py-1 rounded-full font-bold flex items-center gap-0.5">
                            <ArrowUpRight className="w-3.5 h-3.5" />
                            {formatPct(getGrowth(resumoAnual.lucroLiquido[yearIdx], resumoAnual.lucroLiquido[prevYearIdx])!)}
                          </span>
                        ) : (
                          <span className="text-[#D4A8C0] bg-[#D4A8C0]/10 px-2.5 py-1 rounded-full font-bold flex items-center gap-0.5">
                            <ArrowDownRight className="w-3.5 h-3.5" />
                            {formatPct(getGrowth(resumoAnual.lucroLiquido[yearIdx], resumoAnual.lucroLiquido[prevYearIdx])!)}
                          </span>
                        )}
                        <span className="text-[#6B6B8A] font-medium font-sans">vs ano anterior</span>
                      </>
                    ) : (
                      <span className="text-[#7DBFA0] font-bold uppercase tracking-wider text-[10px] bg-[#7DBFA0]/15 px-2 py-1 rounded-md">Alta rentabilidade de boutique</span>
                    )}
                  </p>
                </div>
              </div>

              {/* Card 3: Evolução do Faturamento (Bento 3-Col Tall Box) */}
              <div className="bento-card p-6 lg:col-span-3 flex flex-col justify-between min-h-0 lg:min-h-[460px]">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold font-serif text-[#2D2B3D]">Evolução do Faturamento</h3>
                    <p className="text-xs text-[#6B6B8A]">Representação monetária bruta expressada em Reais (BRL)</p>
                  </div>
                  <TrendingUp className="text-[#9990CC] w-5 h-5" />
                </div>
                <div className="h-48 sm:h-64 lg:h-80 relative w-full">
                  <canvas ref={revenueChartRef} id="revenueChart"></canvas>
                </div>
              </div>

              {/* Card 4: NPS Score (Bento 1-Col Tall Box - Aligns exactly with Card 3) */}
              <div id="kpi-nps-score" className="bento-card p-6 bg-gradient-to-br from-white to-[#FAF9F3] flex flex-col justify-between min-h-0 lg:min-h-[460px]">
                <div>
                  <div className="flex items-center justify-between text-[#6B6B8A] mb-4">
                    <span className="text-xs font-bold uppercase tracking-widest text-[#2D2B3D]/80 flex items-center">
                      NPS Score
                      <InfoTooltip 
                        title="Net Promoter Score (NPS)" 
                        text="Calculado subtraindo o percentual de clientes detratores do percentual de promotores. Mede o grau de recomendação e fidelidade das clientes sobre a marca." 
                      />
                    </span>
                    <div className="p-3 bg-gradient-to-br from-[#D4A8C0]/25 to-[#D4A8C0]/10 rounded-2xl text-[#D4A8C0] shadow-sm">
                      <Star className="w-4 h-4 fill-[#D4A8C0]/40" />
                    </div>
                  </div>
                  
                  <div className="text-center my-6">
                    <h3 className="text-4xl font-extrabold font-serif text-[#2D2B3D] inline-block tracking-tight text-[#9990CC]">
                      {getNpsScore()}
                    </h3>
                    <span className="text-xs font-bold text-[#6B6B8A] block mt-1 uppercase tracking-wider">Pontos NPS</span>
                  </div>

                  <div className="text-center">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest bg-[#7DBFA0]/15 text-[#2D2B3D] px-3.5 py-1.5 rounded-full border border-[#7DBFA0]/20">
                      <Target className="w-3 h-3 text-[#7DBFA0]" /> Zona de Excelência
                    </span>
                  </div>
                </div>

                {/* Sub-breakdown meters inside Bento space for rich visual depth */}
                <div className="space-y-3 pt-6 border-t border-stone-100">
                  <h4 className="text-[11px] font-bold uppercase text-[#6B6B8A] tracking-wider mb-2">Comportamento de Satisfação</h4>
                  
                  {/* Promotores */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold">
                      <span className="text-[#2D2B3D]">Promotores</span>
                      <span className="text-[#7DBFA0] font-bold">{clientesNPS.promotores[yearIdx]}%</span>
                    </div>
                    <div className="w-full bg-stone-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-[#7DBFA0] h-full" style={{ width: `${clientesNPS.promotores[yearIdx]}%` }}></div>
                    </div>
                  </div>

                  {/* Neutros */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold">
                      <span className="text-[#2D2B3D]">Neutros</span>
                      <span className="text-amber-600 font-bold">{clientesNPS.neutros[yearIdx]}%</span>
                    </div>
                    <div className="w-full bg-stone-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-[#F0EDD8] h-full" style={{ width: `${clientesNPS.neutros[yearIdx]}%` }}></div>
                    </div>
                  </div>

                  {/* Detratores */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold">
                      <span className="text-[#2D2B3D]">Detratores</span>
                      <span className="text-[#D4A8C0] font-bold">{clientesNPS.detratores[yearIdx]}%</span>
                    </div>
                    <div className="w-full bg-stone-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-[#D4A8C0] h-full" style={{ width: `${clientesNPS.detratores[yearIdx]}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 5: Mix de Categorias (Bento 2-Col Medium Box) */}
              <div className="bento-card p-6 lg:col-span-2 flex flex-col justify-between min-h-0 lg:min-h-[410px]">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold font-serif text-[#2D2B3D]">Mix de Categorias</h3>
                    <p className="text-xs text-[#6B6B8A]">Participação percentual nas vendas da boutique (%)</p>
                  </div>
                  <Package className="text-[#9990CC] w-5 h-5" />
                </div>
                <div className="h-40 sm:h-48 lg:h-56 relative w-full">
                  <canvas ref={mixChartRef} id="categoryChart"></canvas>
                </div>
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] pt-3 border-t border-stone-100">
                  {categorias.nomes.map((nome, i) => (
                    <div key={nome} className="flex items-center gap-1.5 text-[#2D2B3D] font-sans">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0 inline-block" style={{ backgroundColor: categorias.cores[i] }}></span>
                      <span className="font-medium truncate">{nome}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card 6: Clientes Ativos (Bento 1-Col Medium Box) */}
              <div id="kpi-clientes-ativos" className="bento-card p-6 flex flex-col justify-between min-h-0 lg:min-h-[410px]">
                <div className="flex items-center justify-between text-[#6B6B8A]">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#2D2B3D]/80 flex items-center">
                    Clientes Ativos
                    <InfoTooltip 
                      title="Clientes Ativos" 
                      text="O número de clientes registradas na base de dados que realizaram pelo menos uma compra (física ou virtual) nos últimos 12 meses." 
                    />
                  </span>
                  <div className="p-3 bg-gradient-to-br from-emerald-100 to-emerald-50 rounded-2xl text-emerald-600 shadow-sm">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                
                <div className="my-4">
                  <h3 className="text-3xl font-black font-serif text-[#2D2B3D] tracking-tight">
                    {formatInt(getClientesAtivos())}
                  </h3>
                  <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-100 px-2 py-0.5 rounded-md font-bold inline-block mt-1">
                    Taxa Retenção: {formatPct(clientesNPS.taxaRetencao[yearIdx])}
                  </span>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-stone-100 text-xs">
                  <h4 className="text-[10px] font-bold uppercase text-[#6B6B8A] tracking-wider">Métricas de Fidelidade</h4>
                  <div className="flex justify-between items-center py-1 border-b border-dashed border-stone-100">
                    <span className="text-stone-500">Novos Clientes</span>
                    <strong className="text-[#2D2B3D]">{formatInt(clientesNPS.novosClientes[yearIdx])}</strong>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-dashed border-stone-100">
                    <span className="text-stone-500">Recorrentes</span>
                    <strong className="text-[#2D2B3D]">{formatInt(clientesNPS.clientesRecorrentes[yearIdx])}</strong>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-stone-500">Taxa Churn</span>
                    <strong className="text-rose-600 font-bold">{formatPct(clientesNPS.taxaChurn[yearIdx])}</strong>
                  </div>
                </div>
              </div>

              {/* Card 7: Ticket Médio (Bento 1-Col Medium Box) */}
              <div id="kpi-ticket-medio" className="bento-card p-6 flex flex-col justify-between min-h-0 lg:min-h-[410px]">
                <div className="flex items-center justify-between text-[#6B6B8A]">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#2D2B3D]/80 flex items-center">
                    Ticket Médio
                    <InfoTooltip 
                      title="Ticket Médio" 
                      text="Informa o valor médio consumido por sacola de compras na boutique (Faturamento liquido total de vendas dividido pelo número total de transações atendidas)." 
                    />
                  </span>
                  <div className="p-3 bg-gradient-to-br from-[#EAE7F5] to-[#C8C2E8]/60 rounded-2xl text-[#9990CC] shadow-sm">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                </div>

                <div className="my-4">
                  <h3 className="text-3xl font-black font-serif text-[#2D2B3D] tracking-tight">
                    {formatBRL(getTicketMedio())}
                  </h3>
                  <span className="text-[10px] bg-purple-50 text-purple-800 border border-purple-100 px-2 py-0.5 rounded-md font-bold inline-block mt-1">
                    {resumoAnual.totalTransacoes[yearIdx]} Vendas Efetuadas
                  </span>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-stone-100 text-xs">
                  <h4 className="text-[10px] font-bold uppercase text-[#6B6B8A] tracking-wider">Transação e Valor</h4>
                  <div className="flex justify-between items-center py-1 border-b border-dashed border-stone-100">
                    <span className="text-stone-500">Freq. Compra / Ano</span>
                    <strong className="text-[#2D2B3D]">{clientesNPS.freqCompra[yearIdx].toFixed(1)}x</strong>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-dashed border-stone-100">
                    <span className="text-stone-500">Gasto Médio Anual</span>
                    <strong className="text-[#2D2B3D]">{formatBRL(clientesNPS.ltv[yearIdx])}</strong>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-stone-500">Filial Bueno</span>
                    <strong className="text-[#7DBFA0] font-bold">100% Ativa</strong>
                  </div>
                </div>
              </div>

              {/* Card 8: Linha do Tempo de Crescimento e Marcos Históricos (Bento 4-Col Full Width) */}
              <div className="bento-card p-6 lg:col-span-4 bg-gradient-to-br from-white via-white to-[#FAF9F3]">
                <h3 className="text-lg font-bold font-serif text-[#2D2B3D] mb-5 flex items-center gap-2">
                  <Calendar className="text-[#D4A8C0] w-5 h-5" />
                  Linha do Tempo de Crescimento e Marcos Históricos
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
                  {marcosHistoricos.map((marco) => (
                    <div 
                      key={marco.ano}
                      className={`p-4 rounded-2xl border transition-all duration-300 ${
                        selectedYear === String(marco.ano)
                          ? "bg-[#EAE7F5]/50 border-[#9990CC] ring-2 ring-[#C8C2E8]/20 shadow-sm font-semibold"
                          : "bg-white/80 border-stone-200/50 hover:border-[#9990CC]/50"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-lg font-black font-serif text-[#9990CC]">{marco.ano}</span>
                        <span className="bg-[#FAF9F3] px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-stone-200 text-[#2D2B3D]">
                          {marco.faturamento}
                        </span>
                      </div>
                      <p className="text-xs text-[#2D2B3D] leading-relaxed">
                        {marco.evento}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card 9: Directing Bio Info Block (Bento 4-Col Full Width) */}
              <div className="bento-card p-6 lg:col-span-4 bg-[#FAF9F3]/40 border border-stone-200/50 flex flex-col md:flex-row items-center md:items-start gap-6">
                <div className="flex -space-x-3 shrink-0">
                  <div className="w-12 h-12 rounded-full border-2 border-white bg-[#C8C2E8] flex items-center justify-center font-bold text-[#2D2B3D] shadow-xs">GF</div>
                  <div className="w-12 h-12 rounded-full border-2 border-white bg-[#9990CC] flex items-center justify-center font-bold text-white shadow-xs">BI</div>
                </div>
                <div className="space-y-2 text-center md:text-left">
                  <h4 className="font-bold text-xs text-[#2D2B3D] uppercase tracking-wider">Liderança Executiva Vitrine Modas</h4>
                  <p className="text-xs text-[#6B6B8A] leading-relaxed">
                    Gerido com precisão tecnológica e sofisticação pelas fundadoras <strong className="text-[#2D2B3D]">Geane Ferreira de Brito</strong> (Diretora Executiva) & <strong className="text-[#2D2B3D]">Bianca Iannicelli Portinho</strong> (Diretora de Operações). Fundada em 2013 no prestigiado Setor Bueno, Goiânia-GO, a empresa cresce perpetuando sonhos com finas táticas acadêmicas e comerciais.
                  </p>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Tab - 2: Financeiro */}
        {activeTab === "finance" && (
          <div id="tab-finance-content" className="space-y-6 animate-fade-in">
            {/* KPI Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Margem Bruta */}
              <div className="bento-card p-6 flex flex-col justify-between bg-gradient-to-br from-white to-[#FAF9F3]/40 border-l-[4px] border-[#C8C2E8]">
                <span className="text-[10px] uppercase font-bold text-[#6B6B8A] tracking-wider block mb-1 flex items-center">
                  Margem Bruta Média
                  <InfoTooltip 
                    title="Margem Bruta Média" 
                    text="A sobra percentual das vendas líquidas pós abatimento do Custo de Mercadorias Vendidas (CMV). Na Vitrine Modas, mantém-se firme em 56%, indicando forte poder de marca e precificação equilibrada." 
                  />
                </span>
                <h3 className="text-3xl font-black font-serif text-[#2D2B3D]">{formatPct(getMargemBruta())}</h3>
                <p className="text-xs text-[#7DBFA0] mt-2 font-semibold flex items-center gap-1.5">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#7DBFA0]" /> Matriz CMV estável em 44%
                </p>
              </div>

              {/* Margem Líquida */}
              <div className="bento-card p-6 flex flex-col justify-between bg-gradient-to-br from-white to-[#EAE7F5]/20 border-l-[4px] border-[#9990CC]">
                <span className="text-[10px] uppercase font-bold text-[#6B6B8A] tracking-wider block mb-1 flex items-center">
                  Margem Líquida
                  <InfoTooltip 
                    title="Margem Líquida" 
                    text="O índice de lucratividade comercial real. Mostra quantos centavos de lucro líquido sobram para cada R$ 1,00 faturado pela boutique." 
                  />
                </span>
                <h3 className="text-3xl font-black font-serif text-[#2D2B3D]">
                  {selectedYear === "Todos" 
                    ? formatPct(27.1) // Average over years
                    : formatPct(resumoAnual.margemLiquida[yearIdx])}
                </h3>
                <p className="text-xs text-[#7DBFA0] mt-2 font-semibold flex items-center gap-1.5">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#7DBFA0]" /> 
                  {selectedYear === "Todos" ? "Máxima eficiência de varejo" : `Rentabilidade líquida de ${selectedYear}`}
                </p>
              </div>

              {/* EBITDA */}
              <div className="bento-card p-6 flex flex-col justify-between bg-gradient-to-br from-white to-[#FAF9F3]/40 border-l-[4px] border-[#7DBFA0]">
                <span className="text-[10px] uppercase font-bold text-[#6B6B8A] tracking-wider block mb-1 flex items-center">
                  EBITDA Operacional
                  <InfoTooltip 
                    title="EBITDA Operacional" 
                    text="Lucro antes de juros, impostos, depreciação e amortização (Lajida). Demonstra a saúde e capacidade de geração de caixa operacional da Vitrine." 
                  />
                </span>
                <h3 className="text-3xl font-black font-serif text-[#2D2B3D]">{formatBRL(getEbitda())}</h3>
                <p className="text-xs text-[#6B6B8A] mt-2 font-medium">
                  Margem EBITDA de {formatPct(resumoAnual.margemEbitda[yearIdx])}
                </p>
              </div>

              {/* Despesa Operacional */}
              <div className="bento-card p-6 flex flex-col justify-between bg-gradient-to-br from-white to-[#FAF9F3]/40 border-l-[4px] border-[#D4A8C0]">
                <span className="text-[10px] uppercase font-bold text-[#6B6B8A] tracking-wider block mb-1 flex items-center">
                  Despesas Operacionais
                  <InfoTooltip 
                    title="Despesas Operacionais" 
                    text="Soma de todos os custos para manter a boutique em operação (aluguel no Setor Bueno, consultorias de moda, marketing, energia, comissões de venda)." 
                  />
                </span>
                <h3 className="text-3xl font-black font-serif text-[#2D2B3D]">{formatBRL(getDespesasOp())}</h3>
                <p className="text-xs text-[#6B6B8A] mt-2 font-medium font-sans">
                  Eficiência em folha e despesas gerais
                </p>
              </div>
            </div>

            {/* Line Chart */}
            <div className="bento-card p-6 bg-white">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold font-serif text-[#2D2B3D]">Faturamento vs Lucro Líquido</h3>
                  <p className="text-xs text-[#6B6B8A]">Histórico conceitual anual ou demonstrativo mensal de consolidação</p>
                </div>
                <Percent className="text-[#9990CC] w-5 h-5" />
              </div>
              <div className="h-48 sm:h-64 lg:h-80 relative w-full">
                <canvas ref={doubleLineChartRef} id="financeDoubleLineChart"></canvas>
              </div>
            </div>

            {/* Tabela DRE Estilizada de Moda */}
            <div className="bento-card overflow-hidden bg-white">
              <div className="p-6 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold font-serif text-[#2D2B3D]">Demonstrativo de Resultados do Exercício (DRE)</h3>
                  <p className="text-xs text-[#6B6B8A]">Análise corporativa evolutiva consolidada de 2021 a 2025</p>
                </div>
                <span className="text-xs bg-[#FAF9F3] text-[#2D2B3D] font-bold px-3 py-1.5 rounded-lg border border-stone-200 self-start sm:self-auto">
                  Em Moeda Corrente (BRL)
                </span>
              </div>
              
              <div className="table-scroll">
                <table className="min-w-full text-left font-sans text-sm">
                  <thead>
                    <tr className="bg-[#FAF9F3]/60 text-[#2D2B3D] border-b border-stone-200/60 text-xs tracking-wider uppercase font-semibold">
                      <th className="px-6 py-4 font-bold">Item / Rubrica Financeira</th>
                      {resumoAnual.anos.map(ano => (
                        <th key={ano} className="px-6 py-4 font-bold text-right">{ano}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-[#2D2B3D]">
                    <tr className="hover:bg-[#FAF9F3]/40 transition-colors">
                      <td className="px-6 py-4 font-medium text-[#2D2B3D] flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#7DBFA0]" />
                        (+) Receita Bruta de Vendas
                      </td>
                      {resumoAnual.receitaBruta.map((rec, idx) => (
                        <td key={idx} className="px-6 py-4 text-right font-medium">{formatBRL(rec)}</td>
                      ))}
                    </tr>

                    <tr className="bg-stone-50/20 hover:bg-[#FAF9F3]/40 transition-colors">
                      <td className="px-6 py-4 font-medium text-[#6B6B8A] flex items-center gap-2 pl-6">
                        <span>(-) Custo de Mercadoria Vendida (CMV 44%)</span>
                      </td>
                      {resumoAnual.cmv.map((c, idx) => (
                        <td key={idx} className="px-6 py-4 text-right text-[#D4A8C0]">({formatBRL(c)})</td>
                      ))}
                    </tr>

                    <tr className="hover:bg-[#FAF9F3]/40 transition-colors font-bold text-[#2D2B3D] bg-[#EAE7F5]/10">
                      <td className="px-6 py-4 flex items-center gap-2 pl-6 font-semibold">
                        <span>(=) Lucro Bruto Operacional</span>
                      </td>
                      {resumoAnual.lucroBruto.map((lb, idx) => (
                        <td key={idx} className="px-6 py-4 text-right">{formatBRL(lb)}</td>
                      ))}
                    </tr>

                    <tr className="bg-stone-50/20 hover:bg-[#FAF9F3]/40 transition-colors">
                      <td className="px-6 py-4 font-medium text-[#6B6B8A] flex items-center gap-2 pl-6">
                        <span>(-) Despesas Operacionais Gerais</span>
                      </td>
                      {resumoAnual.despesasOp.map((des, idx) => (
                        <td key={idx} className="px-6 py-4 text-right text-[#D4A8C0]">({formatBRL(des)})</td>
                      ))}
                    </tr>

                    <tr className="hover:bg-[#FAF9F3]/40 transition-colors font-semibold text-[#2D2B3D]">
                      <td className="px-6 py-4 flex items-center gap-2 pl-6">
                        <span className="w-2 h-2 rounded-full bg-[#9990CC]" />
                        (=) EBITDA Realizado
                      </td>
                      {resumoAnual.ebitda.map((eb, idx) => (
                        <td key={idx} className="px-6 py-4 text-right text-[#9990CC] font-bold">{formatBRL(eb)}</td>
                      ))}
                    </tr>

                    <tr className="hover:bg-[#FAF9F3]/40 transition-colors font-bold text-[#2D2B3D] bg-[#7DBFA0]/10 border-t border-stone-200">
                      <td className="px-6 py-4 flex items-center gap-2 text-emerald-800">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#7DBFA0]" />
                        (=) Lucro Líquido do Exercício
                      </td>
                      {resumoAnual.lucroLiquido.map((ll, idx) => (
                        <td key={idx} className="px-6 py-4 text-right text-emerald-900">{formatBRL(ll)}</td>
                      ))}
                    </tr>

                    <tr className="bg-stone-50/10 text-[11px] text-[#6B6B8A]">
                      <td className="px-6 py-3 font-semibold text-left">Margem Líquida Resultante (%)</td>
                      {resumoAnual.margemLiquida.map((ml, idx) => (
                        <td key={idx} className="px-6 py-3 text-right font-bold text-stone-700">{formatPct(ml)}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab - 3: Clientes & NPS */}
        {activeTab === "customers" && (
          <div id="tab-customers-content" className="space-y-6 animate-fade-in">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              <div className="bento-card p-6 flex flex-col justify-between bg-gradient-to-br from-white to-[#EAE7F5]/20 border-l-[4px] border-[#C8C2E8]">
                <span className="text-[10px] uppercase font-bold text-[#6B6B8A] tracking-wider block mb-1 flex items-center">
                  NPS Consolidado
                  <InfoTooltip 
                    title="NPS Consolidado" 
                    text="Net Promoter Score consolidado do exercício analisado. Diferença percentual entre clientes fãs promotoras e clientes insatisfeitas detratoras." 
                  />
                </span>
                <h3 className="text-3xl font-black font-serif text-[#2D2B3D]">{clientesNPS.npsScore[yearIdx]} pts</h3>
                <span className="text-xs text-[#7DBFA0] font-semibold mt-2 block">Excelente fidelização</span>
              </div>

              <div className="bento-card p-6 flex flex-col justify-between bg-gradient-to-br from-white to-[#FAF9F3]/40 border-l-[4px] border-[#9990CC]">
                <span className="text-[10px] uppercase font-bold text-[#6B6B8A] tracking-wider block mb-1 flex items-center">
                  Lifetime Value (LTV)
                  <InfoTooltip 
                    title="Lifetime Value (LTV)" 
                    text="Faturamento bruto estimado que cada cliente de carteira gera em compras para a Vitrine Modas ao longo do ciclo de fidelidade." 
                  />
                </span>
                <h3 className="text-3xl font-black font-serif text-[#2D2B3D]">{formatBRL(clientesNPS.ltv[yearIdx])}</h3>
                <span className="text-xs text-[#6B6B8A] font-medium mt-2 block">Por cliente ativo recorrente</span>
              </div>

              <div className="bento-card p-6 flex flex-col justify-between bg-gradient-to-br from-white to-[#EAE7F5]/20 border-l-[4px] border-[#7DBFA0]">
                <span className="text-[10px] uppercase font-bold text-[#6B6B8A] tracking-wider block mb-1 flex items-center">
                  Taxa de Retenção
                  <InfoTooltip 
                    title="Taxa de Retenção" 
                    text="Fração da base de clientes ativas que permanece realizando compras de coleções sucessivas na boutique, diminuindo a evasão (churn)." 
                  />
                </span>
                <h3 className="text-3xl font-black font-serif text-[#2D2B3D]">{formatPct(clientesNPS.taxaRetencao[yearIdx])}</h3>
                <span className="text-xs text-[#7DBFA0] font-semibold mt-2 block">Churn Rate de {formatPct(clientesNPS.taxaChurn[yearIdx])}</span>
              </div>

              <div className="bento-card p-6 flex flex-col justify-between bg-gradient-to-br from-white to-[#FAF9F3]/40 border-l-[4px] border-[#D4A8C0]">
                <span className="text-[10px] uppercase font-bold text-[#6B6B8A] tracking-wider block mb-1 flex items-center">
                  Inadimplência Média
                  <InfoTooltip 
                    title="Inadimplência Média" 
                    text="Soma de recebíveis em atrasos prolongados no crediário, carnê ou faturamentos diretos da loja em relação ao volume de vendas concedido." 
                  />
                </span>
                <h3 className="text-3xl font-black font-serif text-[#D4A8C0]">{formatPct(clientesNPS.inadimplencia[yearIdx])}</h3>
                <span className="text-xs text-[#7DBFA0] font-semibold mt-2 block">Risco sob controle estrito</span>
              </div>
            </div>

            {/* Graphs Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* NPS Line Chart with Target zones */}
              <div className="bento-card p-6 bg-white">
                <div className="mb-4">
                  <h3 className="text-lg font-bold font-serif text-[#2D2B3D]">Evolução Histórica do NPS (2021-2025)</h3>
                  <p className="text-xs text-[#6B6B8A]">Monitoria contínua de satisfação do cliente boutique</p>
                </div>
                <div className="h-40 sm:h-52 lg:h-64 relative w-full">
                  <canvas ref={npsEvolutionChartRef} id="npsEvolutionChart"></canvas>
                </div>
                <div className="mt-4 flex flex-wrap justify-between gap-2 text-[10px] font-bold text-[#6B6B8A] uppercase tracking-wider pt-3 border-t border-stone-100">
                  <span className="text-[#D4A8C0]">Abaixo 50: Zona Crítica</span>
                  <span className="text-[#9990CC]">50-75: Zona Ótima</span>
                  <span className="text-[#7DBFA0]">Acima 75: Zona de Excelência</span>
                </div>
              </div>

              {/* Stacked Promoters/Detractors */}
              <div className="bento-card p-6 bg-white">
                <div className="mb-4">
                  <h3 className="text-lg font-bold font-serif text-[#2D2B3D]">NPS Breakdown (Categoria de Clientes)</h3>
                  <p className="text-xs text-[#6B6B8A]">Proporção histórica de promotores, neutros e detratores (%)</p>
                </div>
                <div className="h-40 sm:h-52 lg:h-64 relative w-full">
                  <canvas ref={npsBreakdownChartRef} id="npsBreakdownChart"></canvas>
                </div>
              </div>
            </div>

            {/* Funil Visual Progress Rows */}
            <div className="bento-card p-6 bg-gradient-to-br from-white via-white to-[#FAF9F3]/30">
              <h3 className="text-lg font-bold font-serif text-[#2D2B3D] mb-6">Funil de Atendimento &amp; Conversão de Clientes</h3>
              <div className="space-y-4">
                
                {/* Stage 1: Cadastrados */}
                <div>
                  <div className="flex justify-between items-center text-xs mb-1">
                    <span className="font-bold text-[#2D2B3D]">Base Cadastrada Total</span>
                    <span className="text-[#6B6B8A] font-semibold">{formatInt(clientesNPS.clientesCadastrados[yearIdx])} clientes (100%)</span>
                  </div>
                  <div className="w-full bg-[#FAF9F3] h-3.5 rounded-full overflow-hidden border border-stone-200/60 shadow-inner">
                    <div className="bg-[#C8C2E8] h-full rounded-full transition-all duration-500" style={{ width: "100%" }}></div>
                  </div>
                </div>

                {/* Stage 2: Ativos */}
                <div>
                  <div className="flex justify-between items-center text-xs mb-1">
                    <span className="font-bold text-[#2D2B3D]">Clientes Ativos (Compra nos últimos 12 Meses)</span>
                    <span className="text-[#6B6B8A] font-semibold">
                      {formatInt(clientesNPS.clientesAtivos[yearIdx])} clientes ({formatPct((clientesNPS.clientesAtivos[yearIdx] / clientesNPS.clientesCadastrados[yearIdx]) * 100)})
                    </span>
                  </div>
                  <div className="w-full bg-[#FAF9F3] h-3.5 rounded-full overflow-hidden border border-stone-200/60 shadow-inner">
                    <div className="bg-[#9990CC] h-full rounded-full transition-all duration-500" style={{ width: `${(clientesNPS.clientesAtivos[yearIdx] / clientesNPS.clientesCadastrados[yearIdx]) * 100}%` }}></div>
                  </div>
                </div>

                {/* Stage 3: Recorrentes */}
                <div>
                  <div className="flex justify-between items-center text-xs mb-1">
                    <span className="font-bold text-[#2D2B3D]">Clientes Recorrentes (Fidelizados)</span>
                    <span className="text-[#6B6B8A] font-semibold">
                      {formatInt(clientesNPS.clientesRecorrentes[yearIdx])} clientes ({formatPct((clientesNPS.clientesRecorrentes[yearIdx] / clientesNPS.clientesCadastrados[yearIdx]) * 100)})
                    </span>
                  </div>
                  <div className="w-full bg-[#FAF9F3] h-3.5 rounded-full overflow-hidden border border-stone-200/60 shadow-inner">
                    <div className="bg-[#D4A8C0] h-full rounded-full transition-all duration-500" style={{ width: `${(clientesNPS.clientesRecorrentes[yearIdx] / clientesNPS.clientesCadastrados[yearIdx]) * 100}%` }}></div>
                  </div>
                </div>

                {/* Stage 4: Clube VIP */}
                <div>
                  <div className="flex justify-between items-center text-xs mb-1">
                    <span className="font-bold text-[#2D2B3D]">Clube Vitrine (Elite / Promotores)</span>
                    <span className="text-[#6B6B8A] font-semibold">
                      {formatInt(Math.round(clientesNPS.clientesAtivos[yearIdx] * (clientesNPS.promotores[yearIdx]/100)))} clientes ({formatPct((clientesNPS.clientesAtivos[yearIdx] * (clientesNPS.promotores[yearIdx]/100) / clientesNPS.clientesCadastrados[yearIdx]) * 100)})
                    </span>
                  </div>
                  <div className="w-full bg-[#FAF9F3] h-3.5 rounded-full overflow-hidden border border-stone-200/60 shadow-inner">
                    <div className="bg-[#7DBFA0] h-full rounded-full transition-all duration-500" style={{ width: `${(clientesNPS.clientesAtivos[yearIdx] * (clientesNPS.promotores[yearIdx]/100) / clientesNPS.clientesCadastrados[yearIdx]) * 100}%` }}></div>
                  </div>
                </div>

              </div>
            </div>

            {/* Complete Clientes Table */}
            <div className="bento-card overflow-hidden bg-white">
              <div className="p-6 border-b border-stone-100">
                <h3 className="text-lg font-bold font-serif text-[#2D2B3D]">Tabela Consolidada de Clientes e Satisfação</h3>
                <p className="text-xs text-[#6B6B8A]">Informações de retenção, NPS e performance de carteira por ano</p>
              </div>
              <div className="table-scroll">
                <table className="min-w-full text-left font-sans text-sm">
                  <thead>
                    <tr className="bg-[#FAF9F3]/60 text-[#2D2B3D] border-b border-stone-200/60 text-xs tracking-wider uppercase font-semibold">
                      <th className="px-6 py-4">Ano</th>
                      <th className="px-6 py-4 text-right">Cadastrados</th>
                      <th className="px-6 py-4 text-right">Ativos</th>
                      <th className="px-6 py-4 text-right">Novos</th>
                      <th className="px-6 py-4 text-right">Recorrentes</th>
                      <th className="px-6 py-4 text-right">Taxa Retenção</th>
                      <th className="px-6 py-4 text-right">Taxa Churn</th>
                      <th className="px-6 py-4 text-right">Frequência/Ano</th>
                      <th className="px-6 py-4 text-right">LTV</th>
                      <th className="px-6 py-4 text-right">NPS Index</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-[#2D2B3D]">
                    {clientesNPS.anos.map((ano, idx) => (
                      <tr key={ano} className={`hover:bg-[#FAF9F3]/40 transition-colors ${selectedYear === String(ano) ? "bg-[#EAE7F5]/20 font-semibold text-[#2D2B3D]" : ""}`}>
                        <td className="px-6 py-4 font-bold font-serif">{ano}</td>
                        <td className="px-6 py-4 text-right font-medium">{formatInt(clientesNPS.clientesCadastrados[idx])}</td>
                        <td className="px-6 py-4 text-right font-medium">{formatInt(clientesNPS.clientesAtivos[idx])}</td>
                        <td className="px-6 py-4 text-right text-stone-600">{formatInt(clientesNPS.novosClientes[idx])}</td>
                        <td className="px-6 py-4 text-right text-stone-600">{formatInt(clientesNPS.clientesRecorrentes[idx])}</td>
                        <td className="px-6 py-4 text-right text-emerald-700 font-semibold">{formatPct(clientesNPS.taxaRetencao[idx])}</td>
                        <td className="px-6 py-4 text-right text-rose-600 font-semibold">{formatPct(clientesNPS.taxaChurn[idx])}</td>
                        <td className="px-6 py-4 text-right text-stone-600 font-medium">{clientesNPS.freqCompra[idx].toFixed(1)}x</td>
                        <td className="px-6 py-4 text-right font-medium">{formatBRL(clientesNPS.ltv[idx])}</td>
                        <td className="px-6 py-4 text-right">
                          <span className="bg-[#FAF9F3] px-2.5 py-1 rounded-lg border border-stone-200 text-[#2D2B3D] font-bold">
                            {clientesNPS.npsScore[idx]} pts
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab - 4: Estoque */}
        {activeTab === "inventory" && (
          <div id="tab-inventory-content" className="space-y-6 animate-fade-in">
            {/* KPI row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              <div className="bento-card p-6 flex flex-col justify-between bg-gradient-to-br from-white to-[#FAF9F3]/40 border-l-[4px] border-[#C8C2E8]">
                <span className="text-[10px] uppercase font-bold text-[#6B6B8A] tracking-wider block mb-1 flex items-center">
                  Giro de Estoque
                  <InfoTooltip 
                    title="Giro de Estoque" 
                    text="Indica quantas vezes o estoque médio de roupas girou (foi totalmente vendido e reposto) no decorrer do ano. Quanto maior, mais rápido o retorno financeiro." 
                  />
                </span>
                <h3 className="text-3xl font-black font-serif text-[#2D2B3D]">{estoque.giroEstoque[yearIdx].toFixed(1)}x / ano</h3>
                <span className="text-xs text-[#7DBFA0] font-semibold mt-2 block">Excelente liquidez</span>
              </div>

              <div className="bento-card p-6 flex flex-col justify-between bg-gradient-to-br from-white to-[#EAE7F5]/20 border-l-[4px] border-[#9990CC]">
                <span className="text-[10px] uppercase font-bold text-[#6B6B8A] tracking-wider block mb-1 flex items-center">
                  Prazo Médio de Estocagem
                  <InfoTooltip 
                    title="Prazo Médio de Estocagem" 
                    text="O número médio de dias que as peças de vestuário ficam armazenadas ou expostas na arara até a finalização da venda." 
                  />
                </span>
                <h3 className="text-3xl font-black font-serif text-[#2D2B3D]">{estoque.prazoMedio[yearIdx].toFixed(1)} dias</h3>
                <span className="text-xs text-[#6B6B8A] font-medium mt-2 block">Tempo de renovação</span>
              </div>

              <div className="bento-card p-6 flex flex-col justify-between bg-gradient-to-br from-white to-[#FAF9F3]/40 border-l-[4px] border-[#7DBFA0]">
                <span className="text-[10px] uppercase font-bold text-[#6B6B8A] tracking-wider block mb-1 flex items-center">
                  Estoque Obsoleto (%)
                  <InfoTooltip 
                    title="Estoque Obsoleto" 
                    text="Porcentagem de mercadorias no acervo residencial que não possuem movimentação ou vendas registradas por mais de 120 dias seguidos." 
                  />
                </span>
                <h3 className="text-3xl font-black font-serif text-[#D4A8C0]">{formatPct(estoque.estoqueObsoleto[yearIdx])}</h3>
                <span className="text-xs text-[#7DBFA0] font-semibold mt-2 block">↓ Declínio constante</span>
              </div>

              <div className="bento-card p-6 flex flex-col justify-between bg-gradient-to-br from-white to-[#EAE7F5]/20 border-l-[4px] border-[#D4A8C0]">
                <span className="text-[10px] uppercase font-bold text-[#6B6B8A] tracking-wider block mb-1 flex items-center">
                  Ruptura de Estoque
                  <InfoTooltip 
                    title="Ruptura de Estoque" 
                    text="Mede o percentual de faltas de roupas de alta saída e tamanhos-chave na hora que o cliente demandou, acarretando perda real de oportunidade de vendas." 
                  />
                </span>
                <h3 className="text-3xl font-black font-serif text-[#2D2B3D]">{formatPct(estoque.rupturaEstoque[yearIdx])}</h3>
                <span className="text-xs text-[#7DBFA0] font-semibold mt-2 block">Meta sob controle</span>
              </div>
            </div>

            {/* Graphs row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Compras vs CMV Grouped */}
              <div className="bento-card p-6 bg-white">
                <div className="mb-4">
                  <h3 className="text-lg font-bold font-serif text-[#2D2B3D]">Compras para Reposição vs CMV Anual</h3>
                  <p className="text-xs text-[#6B6B8A]">Monitoria de equilíbrio de compra vs custo de saída</p>
                </div>
                <div className="h-40 sm:h-52 lg:h-64 relative w-full">
                  <canvas ref={purchaseCmvChartRef} id="purchaseCmvChart"></canvas>
                </div>
              </div>

              {/* Stock Turnover line */}
              <div className="bento-card p-6 bg-white">
                <div className="mb-4">
                  <h3 className="text-lg font-bold font-serif text-[#2D2B3D]">Evolução de Velocidade (Giro de Estoque)</h3>
                  <p className="text-xs text-[#6B6B8A]">Número de vezes que o estoque girou ao ano</p>
                </div>
                <div className="h-40 sm:h-52 lg:h-64 relative w-full">
                  <canvas ref={stockTurnoverChartRef} id="stockTurnoverChart"></canvas>
                </div>
              </div>
            </div>

            {/* Complete Stock Table */}
            <div className="bento-card overflow-hidden bg-white">
              <div className="p-6 border-b border-stone-100">
                <h3 className="text-lg font-bold font-serif text-[#2D2B3D]">Tabela Consolidada de Estoque e Compras</h3>
                <p className="text-xs text-[#6B6B8A]">Histórico evolutivo de inventário da boutique de modas</p>
              </div>
              
              <div className="table-scroll">
                <table className="min-w-full text-left font-sans text-sm">
                  <thead>
                    <tr className="bg-[#FAF9F3]/60 text-[#2D2B3D] border-b border-stone-200/60 text-xs tracking-wider uppercase font-semibold">
                      <th className="px-6 py-4">Métrica de Inventário</th>
                      {estoque.anos.map(ano => (
                        <th key={ano} className="px-6 py-4 text-right">{ano}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-[#2D2B3D]">
                    <tr className="hover:bg-[#FAF9F3]/40 transition-colors">
                      <td className="px-6 py-4 font-medium text-[#2D2B3D]">Estoque Inicial (BRL)</td>
                      {estoque.estoqueInicial.map((val, idx) => (
                        <td key={idx} className="px-6 py-4 text-right font-medium">{formatBRL(val)}</td>
                      ))}
                    </tr>
                    <tr className="hover:bg-[#FAF9F3]/40 transition-colors">
                      <td className="px-6 py-4 font-medium text-[#2D2B3D] flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#C8C2E8]"></span> (+) Compras Realizadas (BRL)
                      </td>
                      {estoque.compras.map((val, idx) => (
                        <td key={idx} className="px-6 py-4 text-right font-semibold text-purple-950">{formatBRL(val)}</td>
                      ))}
                    </tr>
                    <tr className="hover:bg-[#FAF9F3]/40 transition-colors">
                      <td className="px-6 py-4 font-medium text-[#6B6B8A] pl-8">(-) Baixa de Estoque por CMV</td>
                      {estoque.cmv.map((val, idx) => (
                        <td key={idx} className="px-6 py-4 text-right text-[#D4A8C0]">({formatBRL(val)})</td>
                      ))}
                    </tr>
                    <tr className="hover:bg-[#FAF9F3]/40 transition-colors font-bold bg-[#FAF9F3]/30">
                      <td className="px-6 py-4 text-[#2D2B3D] font-semibold">(=) Estoque Final (BRL)</td>
                      {estoque.estoqueFinal.map((val, idx) => (
                        <td key={idx} className="px-6 py-4 text-right font-black text-[#2D2B3D]">{formatBRL(val)}</td>
                      ))}
                    </tr>
                    <tr className="hover:bg-[#FAF9F3]/40 transition-colors">
                      <td className="px-6 py-4 font-medium text-[#6B6B8A]">Giro do Estoque (x)</td>
                      {estoque.giroEstoque.map((val, idx) => (
                        <td key={idx} className="px-6 py-4 text-right font-bold text-stone-700">{val.toFixed(1)}x</td>
                      ))}
                    </tr>
                    <tr className="hover:bg-[#FAF9F3]/40 transition-colors">
                      <td className="px-6 py-4 font-medium text-[#6B6B8A]">Prazo Médio de Estocagem (Dias)</td>
                      {estoque.prazoMedio.map((val, idx) => (
                        <td key={idx} className="px-6 py-4 text-right">{val.toFixed(1)} dias</td>
                      ))}
                    </tr>
                    <tr className="hover:bg-[#FAF9F3]/40 transition-colors text-xs text-[#6B6B8A] bg-stone-50/10">
                      <td className="px-6 py-4 font-medium">Gatilho de Rupturas de Estoque (%)</td>
                      {estoque.rupturaEstoque.map((val, idx) => (
                        <td key={idx} className="px-6 py-4 text-right font-bold text-rose-600">{formatPct(val)}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab - 5: Vendedores */}
        {activeTab === "sales" && (
          <div id="tab-sales-content" className="space-y-6 animate-fade-in">
            {/* High Performance Cards Top Sellers in 2025 */}
            <div>
              <h3 className="text-lg font-bold font-serif text-[#2D2B3D] mb-4 flex items-center gap-2">
                <Award className="text-[#9990CC] w-5 h-5" />
                Destaque e Pódio dos Vendedores (Exercício de Referência 2025)
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* 1st Place */}
                <div className="bento-card p-6 bg-gradient-to-br from-white to-[#FAF9F3]/60 flex items-center justify-between gap-2 sm:gap-4 border-l-[4px] border-[#7DBFA0]">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-[#7DBFA0]/15 flex items-center justify-center text-[#7DBFA0] font-black text-lg border border-[#7DBFA0]/30 shadow-inner font-serif">
                      1º
                    </div>
                    <div>
                      <h4 className="font-bold text-[#2D2B3D] text-[15px] font-sans">Geane Ferreira de Brito</h4>
                      <p className="text-xs text-[#6B6B8A] font-semibold mt-0.5">Diretora e Consultora Campeã</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-black font-serif text-[#2D2B3D] block">{formatBRL(127472)}</span>
                    <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-100 px-2 py-0.5 rounded-md font-bold inline-block mt-1">
                      187% Atingido
                    </span>
                  </div>
                </div>

                {/* 2nd Place */}
                <div className="bento-card p-6 bg-gradient-to-br from-white to-[#EAE7F5]/20 flex items-center justify-between gap-2 sm:gap-4 border-l-[4px] border-[#9990CC]">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-[#9990CC]/15 flex items-center justify-center text-[#9990CC] font-black text-lg border border-[#9990CC]/30 shadow-inner font-serif">
                      2º
                    </div>
                    <div>
                      <h4 className="font-bold text-[#2D2B3D] text-[15px] font-sans">Bianca Iannicelli Portinho</h4>
                      <p className="text-xs text-[#6B6B8A] font-semibold mt-0.5">Consultora de Alta Performance</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-black font-serif text-[#2D2B3D] block">{formatBRL(120336)}</span>
                    <span className="text-[10px] bg-purple-50 text-purple-800 border border-purple-100 px-2 py-0.5 rounded-md font-bold inline-block mt-1">
                      194% Atingido
                    </span>
                  </div>
                </div>

                {/* 3rd Place */}
                <div className="bento-card p-6 bg-gradient-to-br from-white to-[#FAF9F3]/40 flex items-center justify-between gap-2 sm:gap-4 border-l-[4px] border-[#C8C2E8]">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-[#C8C2E8]/15 flex items-center justify-center text-[#9990CC] font-black text-lg border border-[#C8C2E8]/30 shadow-inner font-serif">
                      3º
                    </div>
                    <div>
                      <h4 className="font-bold text-[#2D2B3D] text-[15px] font-sans">Carlos Eduardo Lima</h4>
                      <p className="text-xs text-[#6B6B8A] font-semibold mt-0.5">Consultor Sênior Modas</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-black font-serif text-[#2D2B3D] block">{formatBRL(116622)}</span>
                    <span className="text-[10px] bg-purple-50 text-purple-800 border border-purple-100 px-2 py-0.5 rounded-md font-bold inline-block mt-1">
                      182% Atingido
                    </span>
                  </div>
                </div>

              </div>
            </div>

            {/* Graphs row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Ranking chart */}
              <div className="bento-card p-6 bg-white">
                <div className="mb-4">
                  <h3 className="text-lg font-bold font-serif text-[#2D2B3D]">Ranking de Vendas do Ano</h3>
                  <p className="text-xs text-[#6B6B8A]">Total de vendas e faturamento em BRL por vendedor</p>
                </div>
                <div className="h-44 sm:h-56 lg:h-72 relative w-full">
                  <canvas ref={vendorRankingChartRef} id="vendorRankingChart"></canvas>
                </div>
              </div>

              {/* Multi-line seller timeline */}
              <div className="bento-card p-6 bg-white">
                <div className="mb-4">
                  <h3 className="text-lg font-bold font-serif text-[#2D2B3D]">Evolução Individual de Consultores (2021-2025)</h3>
                  <p className="text-xs text-[#6B6B8A]">Trajetória de crescimento e contribuição para a marca</p>
                </div>
                <div className="h-44 sm:h-56 lg:h-72 relative w-full">
                  <canvas ref={vendorEvolutionChartRef} id="vendorEvolutionChart"></canvas>
                </div>
              </div>

            </div>

            {/* Complete sales vs meta list table */}
            <div className="bento-card overflow-hidden bg-white">
              <div className="p-6 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold font-serif text-[#2D2B3D]">Tabela Comparativa de Performance: Meta vs Realizado</h3>
                  <p className="text-xs text-[#6B6B8A]">Monitoria de faturamento acumulado e atingimento individual</p>
                </div>
                <span className="text-xs bg-[#FAF9F3] border border-stone-200 text-stone-700 font-bold px-3 py-1.5 rounded-lg uppercase tracking-wider self-start sm:self-auto">
                  Mapeamento PUC GO 2025
                </span>
              </div>
              
              <div className="table-scroll">
                <table className="min-w-full text-left font-sans text-sm">
                  <thead>
                    <tr className="bg-[#FAF9F3]/60 text-[#2D2B3D] border-b border-stone-200/60 text-xs tracking-wider uppercase font-semibold">
                      <th className="px-6 py-4">Nome do Consultor(a)</th>
                      <th className="px-6 py-4 text-right">Vendas 2021</th>
                      <th className="px-6 py-4 text-right">Vendas 2022</th>
                      <th className="px-6 py-4 text-right">Vendas 2023</th>
                      <th className="px-6 py-4 text-right">Vendas 2024</th>
                      <th className="px-6 py-4 text-right bg-[#EAE7F5]/20">Vendas 2025</th>
                      <th className="px-6 py-4 text-right">Meta Estab. 2025</th>
                      <th className="px-6 py-4 text-right">Atingimento 2025 (%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-[#2D2B3D]">
                    {vendedores.map((v) => (
                      <tr key={v.nome} className={`hover:bg-[#FAF9F3]/40 transition-colors`}>
                        <td className="px-6 py-4 font-bold text-[#2D2B3D] font-serif">{v.nome}</td>
                        <td className="px-6 py-4 text-right font-medium">{formatBRL(v.vendasHistorico[0])}</td>
                        <td className="px-6 py-4 text-right font-medium">{formatBRL(v.vendasHistorico[1])}</td>
                        <td className="px-6 py-4 text-right font-medium">{formatBRL(v.vendasHistorico[2])}</td>
                        <td className="px-6 py-4 text-right font-medium">{formatBRL(v.vendasHistorico[3])}</td>
                        <td className="px-6 py-4 text-right bg-[#EAE7F5]/20 font-black text-[#9990CC]">{formatBRL(v.vendasHistorico[4])}</td>
                        <td className="px-6 py-4 text-right text-[#6B6B8A] font-semibold">{formatBRL(v.meta2025)}</td>
                        <td className="px-6 py-4 text-right text-emerald-700 font-bold">
                          {formatPct(v.atingimento2025 * 100)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab - 6: Análise Gerencial e Insights */}
        {activeTab === "insights" && (
          <div id="tab-insights-content" className="space-y-6 animate-fade-in text-slate-700">
            {/* Header / Intro Card */}
            <div className="bento-card p-6 bg-gradient-to-br from-white via-white to-[#FAF9F3]/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-1">
                <span className="text-[10px] bg-[#9990CC]/15 text-[#9990CC] border border-[#9990CC]/20 px-3 py-1 rounded-full font-bold uppercase tracking-wider inline-flex items-center gap-1">
                  <Lightbulb className="w-3 h-3" /> Inteligência Analítica &amp; Estratégica
                </span>
                <h3 className="text-xl font-bold font-serif text-[#2D2B3D] mt-2">Diagnóstico de Performance &amp; Alavancas de Lucratividade</h3>
                <p className="text-xs text-[#6B6B8A]">
                  Relatório executivo estruturado com base nas séries históricas de 2021 a 2025 para subsidiar tomadas de decisão da Vitrine Modas.
                </p>
              </div>
              <div className="bg-[#FAF9F3] border border-stone-200 text-[#2D2B3D] px-4 py-3 rounded-2xl text-xs space-y-1 self-stretch md:self-auto flex flex-col justify-center shrink-0">
                <div className="flex justify-between gap-4">
                  <span className="text-stone-500 font-medium">Período de Referência:</span>
                  <strong className="font-bold text-[#9990CC]">{selectedYear === "Todos" ? "2021-2025" : selectedYear}</strong>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-stone-500 font-medium">Satisfação Média:</span>
                  <strong className="font-bold text-emerald-700">{getNpsScore()} pts (Excelente)</strong>
                </div>
              </div>
            </div>

            {/* Bento Grid layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Box 1: Análise de Alavancas Drásticas de Crescimento (2-Col Span) */}
              <div className="bento-card p-6 lg:col-span-2 flex flex-col justify-between bg-white border-t-2 border-[#9990CC]">
                <div className="space-y-2 mb-4">
                  <h4 className="text-sm font-bold uppercase text-[#2D2B3D] tracking-wider font-serif flex items-center gap-2">
                    <span className="p-1.5 bg-[#C8C2E8]/20 text-[#9990CC] rounded-lg inline-flex"><BarChart2 className="w-4 h-4" /></span>
                    Diagnóstico dos Principais Indicadores e Alavancas de Valor
                  </h4>
                  <p className="text-xs text-[#6B6B8A]">As causas de performance identificadas no acervo financeiro e mercadológico da marca.</p>
                </div>

                <div className="space-y-4 text-xs">
                  {/* Item 1: Elasticidade & Precificação */}
                  <div className="p-4 bg-stone-50/50 rounded-2xl border border-stone-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#2D2B3D] text-[13px]">1. Solidez de Margem Bruta (56%) &amp; Precificação</span>
                      <span className="bg-[#7DBFA0]/15 text-[#2D2B3D] border border-[#7DBFA0]/30 px-2 py-0.5 rounded-full font-bold text-[10px] uppercase">Alavanca Estável</span>
                    </div>
                    <p className="text-[#6B6B8A] leading-relaxed font-sans">
                      A Margem Bruta histórica estável em <strong className="text-[#2D2B3D]">56,0%</strong> demonstra perfeito controle sobre o CMV (Custo de Mercadorias Vendidas) fixo em 44%. Isso prova que a boutique consegue repassar integralmente a inflação de tecidos finos e coleções de marca exclusiva sem corroer margens, um sinal nítido de <strong className="text-[#2D2B3D]">poder de marca e prestígio</strong> junto às consumidoras do Setor Bueno.
                    </p>
                  </div>

                  {/* Item 2: Retenção e LTV */}
                  <div className="p-4 bg-stone-50/50 rounded-2xl border border-stone-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#2D2B3D] text-[13px]">2. Alavancagem por Recorrência de Compra (LTV em Alta)</span>
                      <span className="bg-[#9990CC]/15 text-[#9990CC] border border-[#9990CC]/30 px-2 py-0.5 rounded-full font-bold text-[10px] uppercase">Grande Impulsionador</span>
                    </div>
                    <p className="text-[#6B6B8A] leading-relaxed font-sans">
                      O Lifetime Value (LTV) escalou agressivamente de <strong className="text-[#2D2B3D]">R$ 210,00</strong> em 2021 para <strong className="text-[#2D2B3D]">R$ 520,00</strong> em 2025, um salto de <strong className="text-[#2D2B3D]">+147,6%</strong> em valor acumulado. Este crescimento é diretamente justificado pelo incremento de frequência (clientes compram agora <strong className="text-[#2D2B3D]">3,1 vezes ao ano</strong> frente a 1,9 vezes em 2021) e pela excelente melhora da Retenção Geral, que subiu para <strong className="text-[#2D2B3D]">65,5%</strong>.
                    </p>
                  </div>

                  {/* Item 3: Giro de Estoque */}
                  <div className="p-4 bg-stone-50/50 rounded-2xl border border-stone-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#2D2B3D] text-[13px]">3. Desbloqueio de Liquidez no Acervo de Estoque</span>
                      <span className="bg-[#7DBFA0]/15 text-[#2D2B3D] border border-[#7DBFA0]/30 px-2 py-0.5 rounded-full font-bold text-[10px] uppercase">Eficiência Física</span>
                    </div>
                    <p className="text-[#6B6B8A] leading-relaxed font-sans">
                      A redução contínua do Prazo Médio de Estocagem de <strong className="text-[#2D2B3D]">86,2 dias</strong> (2021) para <strong className="text-[#2D2B3D]">74,5 dias</strong> (2025) desbloqueia caixa substancial. O giro anual aumentou de <strong className="text-[#2D2B3D]">4,2x para 4,9x</strong> e o estoque obsoleto decaiu pela metade (para apenas <strong className="text-[#2D2B3D]">4,2%</strong> da carteira física de mercadorias), provando que o acervo de moda da Vitrine está extremamente ágil no escoamento de coleções.
                    </p>
                  </div>
                </div>
              </div>

              {/* Box 2: SWOT / Matriz de Forças de Mercado (1-Col Span) */}
              <div className="bento-card p-6 flex flex-col justify-between bg-[#FAF9F3]/40 border-t-2 border-[#D4A8C0]">
                <div className="space-y-1 mb-4">
                  <h4 className="text-sm font-bold uppercase text-[#2D2B3D] tracking-wider font-serif flex items-center gap-2">
                    <span className="p-1.5 bg-[#D4A8C0]/20 text-[#D4A8C0] rounded-lg inline-flex"><Target className="w-4 h-4" /></span>
                    Posicionamento e Forças (SWOT)
                  </h4>
                  <p className="text-xs text-[#6B6B8A]">Fatores internos e de mercado mapeados com finura gerencial.</p>
                </div>

                <div className="space-y-3 text-xs flex-grow">
                  {/* Força (F) */}
                  <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100/50 hover:shadow-xs transition-shadow">
                    <h5 className="font-bold text-emerald-950 flex items-center gap-1.5 mb-1 text-[11px] uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" /> FORÇAS (Interno)
                    </h5>
                    <p className="text-emerald-900/80 leading-relaxed text-[11px]">
                      NPS em zona de excelência (76 pts), baixo churn (34,5%), retenção sólida e alto nível de engajamento do time de comissões (Geane, Bianca e Carlos superando metas).
                    </p>
                  </div>

                  {/* Oportunidade (O) */}
                  <div className="p-3 bg-purple-50/60 rounded-xl border border-purple-100/50 hover:shadow-xs transition-shadow">
                    <h5 className="font-bold text-purple-950 flex items-center gap-1.5 mb-1 text-[11px] uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#9990CC]" /> OPORTUNIDADES (Mercado)
                    </h5>
                    <p className="text-purple-900/80 leading-relaxed text-[11px]">
                      Ampliar a gama de crédito de crediário próprio para as clientes promotoras (baixo risco histórico de apenas 1,9% de inadimplência em 2025).
                    </p>
                  </div>

                  {/* Fraqueza (A) */}
                  <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-100/50 hover:shadow-xs transition-shadow">
                    <h5 className="font-bold text-amber-950 flex items-center gap-1.5 mb-1 text-[11px] uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-600" /> VULNERABILIDADE / ATENÇÃO
                    </h5>
                    <p className="text-amber-900/80 leading-relaxed text-[11px]">
                      Preservação da cadeia de reposição curta em moda rápida para evitar que a ruptura de estoque (2,8%) sofra variações devido a atrasos logísticos de marcas renomadas.
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-200/50 mt-4 text-[10px] text-center font-semibold text-[#6B6B8A]">
                  Consolidado PUCGO 2025 para Geane &amp; Bianca
                </div>
              </div>

            </div>

            {/* Simulador Interativo de Sensibilidade para Alta Direção */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Simulador de Decisão de Lucratividade */}
              <div className="bento-card p-6 lg:col-span-2 bg-gradient-to-br from-[#EAE7F5]/25 via-white to-white border-l-[4px] border-[#9990CC] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-bold uppercase text-[#2D2B3D] tracking-wider font-serif flex items-center gap-2">
                      <span className="p-1 text-[#9990CC]">⚙️</span>
                      Simulador Gerencial de Projetos e Impacto no Lucro
                    </h4>
                    <span className="text-[10px] bg-white text-[#2D2B3D] px-2.5 py-1 rounded-full border border-stone-200 font-bold uppercase">Planejamento Prático</span>
                  </div>
                  <p className="text-xs text-[#6B6B8A] mb-4">
                    Selecione uma estratégia de negócio para calcular a projeção de incremento de lucro anual estimado, baseado nos dados acumulados:
                  </p>
                  
                  {/* Selector / Strategy List */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
                    {[
                      {
                        id: "expansion",
                        title: "1. Ampliar Limite do Crediário",
                        desc: "Incrementa receita em +8% (Inadimplência de 1.9%)",
                        calculatedProfit: "R$ 44.500"
                      },
                      {
                        id: "turnover",
                        title: "2. Liquidar Peças Obsoletas",
                        desc: "Limpa obsoleto (4.2%) e gera caixa imediato",
                        calculatedProfit: "R$ 28.300"
                      },
                      {
                        id: "crm",
                        title: "3. Retomar Clientes Churn",
                        desc: "Reduz churn em 5% com foco em clientes recorrentes de LTV",
                        calculatedProfit: "R$ 67.200"
                      }
                    ].map((strat) => (
                      <button
                        key={strat.id}
                        id={`btn-strat-${strat.id}`}
                        onClick={() => setSelectedStrategy(strat.id)}
                        className={`p-4 rounded-xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[120px] ${
                          selectedStrategy === strat.id
                            ? "bg-white border-[#9990CC] ring-2 ring-[#C8C2E8]/20 shadow-sm"
                            : "bg-white border-stone-200/60 hover:border-[#9990CC]/50"
                        }`}
                      >
                        <h5 className="font-bold text-[12px] text-[#2D2B3D] line-clamp-1">{strat.title}</h5>
                        <p className="text-[10px] text-[#6B6B8A] leading-tight line-clamp-2 my-1.5">{strat.desc}</p>
                        <div className="flex items-center justify-between text-[11px] font-black font-serif text-[#9990CC] pt-1.5 border-t border-stone-100 w-full mt-auto">
                          <span>Ganho Potencial:</span>
                          <span>{strat.calculatedProfit}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Simulated Result panel */}
                <div className="p-4 bg-white/75 rounded-2xl border border-[#9990CC]/20 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
                  <div className="space-y-1 text-center md:text-left">
                    <h5 className="font-semibold text-[#2D2B3D] flex items-center gap-1">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#7DBFA0]" /> 
                      Projeção Calculada para 2026 com base na estratégia selecionada:
                    </h5>
                    <p className="text-[#6B6B8A] text-[11px] max-w-xl">
                      {selectedStrategy === "expansion" && "Expandindo o limite em carteiras seguras (Promotoras de NPS Alto), estima-se atrair R$ 48.068 extra de faturamento com perdas residuais calculadas inferiores a R$ 3.500 no ano."}
                      {selectedStrategy === "turnover" && "A liquidação controlada de ponta de estoque para as peças sem movimentação há 120 dias destrava cerca de R$ 25.000 em dinheiro ocioso, otimizando o giro final de 4.9x para 5.3x."}
                      {selectedStrategy === "crm" && "Investir R$ 12.000 em campanhas com as 4.000 clientes cadastradas para reduzir a saída (churn) destrava vendas de altíssimo LTV (R$ 520 por cliente ativa fidelizada)."}
                    </p>
                  </div>
                  <div className="px-5 py-3.5 bg-[#FAF9F3] text-center border border-stone-200 rounded-xl shrink-0 self-stretch md:self-auto flex flex-col justify-center min-w-[130px]">
                    <span className="text-[10px] text-stone-500 font-bold uppercase">ROI Estimado</span>
                    <strong className="text-xl font-black font-serif text-[#2D2B3D] block mt-0.5 animate-pulse">
                      {selectedStrategy === "expansion" && "+345%"}
                      {selectedStrategy === "turnover" && "+480%"}
                      {selectedStrategy === "crm" && "+280%"}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Actionable Next Steps Checklist */}
              <div className="bento-card p-6 bg-white border-t-2 border-[#7DBFA0] flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-bold uppercase text-[#2D2B3D] tracking-wider font-serif flex items-center gap-2 mb-2">
                    <CheckSquare className="text-[#7DBFA0] w-4.5 h-4.5" />
                    Agenda de Implementação
                  </h4>
                  <p className="text-xs text-[#6B6B8A] mb-4">Mapeie as ações executadas e acompanhe progresso direto no console:</p>

                  <div className="space-y-2.5">
                    {[
                      { id: "agenda-1", text: "Promover Geane Ferreira para mentora acadêmica interna devido ao recorde em 2025" },
                      { id: "agenda-2", text: "Ampliar limite de crédito do crediário em 15% para clientes de NPS Promotor" },
                      { id: "agenda-3", text: "Projetar liquidação outono de estoque com mais de 120 dias sem rotação" },
                      { id: "agenda-4", text: "Garantir taxa de ruptura abaixo de 3% para grades principais do Setor Bueno" }
                    ].map((agenda) => (
                      <label 
                        key={agenda.id} 
                        className="flex items-start gap-2.5 p-2 px-3 hover:bg-[#FAF9F3]/50 rounded-xl cursor-pointer text-xs select-none transition-colors border border-transparent hover:border-stone-100"
                      >
                        <input 
                          type="checkbox"
                          className="mt-0.5 rounded text-[#9990CC] focus:ring-[#9990CC] border-stone-300 cursor-pointer h-4 w-4"
                          defaultChecked={agenda.id === "agenda-1"}
                        />
                        <span className="text-[#2D2B3D]/80 leading-relaxed font-sans">{agenda.text}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-100/60 mt-4 text-[11px] text-[#6B6B8A] italic flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-[#9990CC] shrink-0" />
                  Checklist interativo para acompanhamento de Geane &amp; Bianca.
                </div>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* Styled Footer */}
      <footer id="main-footer" className="bg-[#FAF9F3]/80 border-t border-stone-200/60 py-8 text-xs text-[#6B6B8A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left space-y-1">
            <p className="font-bold text-[#2D2B3D] text-[13px]">Vitrine Modas · Geane Ferreira de Brito &amp; Bianca Iannicelli Portinho · Goiânia, GO</p>
            <p>Dashboard de Indicadores Gerenciais · Dados de Consolidação de Resultados · PUC Goiás 2025</p>
          </div>
          <div className="flex gap-4">
            <a href="#" className="hover:underline hover:text-[#2D2B3D] transition-colors">Políticas de Privacidade</a>
            <span>·</span>
            <a href="#" className="hover:underline hover:text-[#2D2B3D] transition-colors">Suporte Interno</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
