import {
  Code2,
  ShieldCheck,
  ChartNoAxesCombined,
  BrainCircuit,
  Cloud,
  Palette,
  BriefcaseBusiness,
  Megaphone,
  Calculator,
  Network,
  Smartphone,
  Headphones,
  UsersRound,
  Layers3,
} from "lucide-react";

const categoryStyles = [
  {
    keywords: ["cyber", "security"],
    icon: ShieldCheck,
    color: "#2563eb",
    background: "#eaf1ff",
  },

  {
    keywords: ["artificial intelligence", "machine learning", "ai", "ml"],
    icon: BrainCircuit,
    color: "#7c3aed",
    background: "#f1e9ff",
  },

  {
    keywords: ["data", "analytics"],
    icon: ChartNoAxesCombined,
    color: "#0891b2",
    background: "#e4f7fb",
  },

  {
    keywords: ["cloud", "devops"],
    icon: Cloud,
    color: "#0284c7",
    background: "#e5f4ff",
  },

  {
    keywords: ["mobile", "android", "ios"],
    icon: Smartphone,
    color: "#0d9488",
    background: "#e5f7f3",
  },

  {
    keywords: ["software", "development", "engineering"],
    icon: Code2,
    color: "#6254d9",
    background: "#f0edff",
  },

  {
    keywords: ["design", "ui", "ux"],
    icon: Palette,
    color: "#db2777",
    background: "#fceaf4",
  },

  {
    keywords: ["marketing", "sales"],
    icon: Megaphone,
    color: "#c26a13",
    background: "#fff1e2",
  },

  {
    keywords: ["finance", "accounting"],
    icon: Calculator,
    color: "#16835b",
    background: "#e8f8ef",
  },

  {
    keywords: ["network", "infrastructure"],
    icon: Network,
    color: "#475569",
    background: "#edf1f7",
  },

  {
    keywords: ["human resources", "recruitment"],
    icon: UsersRound,
    color: "#9333ea",
    background: "#f3e8ff",
  },

  {
    keywords: ["support", "customer"],
    icon: Headphones,
    color: "#0f766e",
    background: "#e4f6f2",
  },

  {
    keywords: ["business", "management", "product"],
    icon: BriefcaseBusiness,
    color: "#b45309",
    background: "#fff3dc",
  },
];

export function getCategoryStyle(name = "") {
  const normalized = String(name).toLowerCase();

  const words = normalized.split(/[^a-z0-9]+/);

  const match = categoryStyles.find((item) =>
    item.keywords.some((keyword) =>
      keyword.length <= 3
        ? words.includes(keyword)
        : normalized.includes(keyword)
    )
  );

  return (
    match || {
      icon: Layers3,
      color: "#6254d9",
      background: "#f0edff",
    }
  );
}