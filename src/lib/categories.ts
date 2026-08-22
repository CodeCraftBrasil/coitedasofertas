export const CATEGORIES = [
  "Casa",
  "Beleza",
  "Moda",
  "Eletrônicos",
  "Celulares",
  "Informática",
  "Games",
  "Mercado",
  "Academia",
  "Saúde",
  "Esportes",
  "Bebê",
  "Pets",
  "Automotivo",
  "Outros",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LOOK: Record<Category, { emoji: string; tint: string }> = {
  Casa: { emoji: "🏠", tint: "#ff8a1a" },
  Beleza: { emoji: "💄", tint: "#ff4d8d" },
  Moda: { emoji: "👕", tint: "#7c5cff" },
  Eletrônicos: { emoji: "📺", tint: "#00b4d8" },
  Celulares: { emoji: "📱", tint: "#00c2ff" },
  Informática: { emoji: "💻", tint: "#2dd4bf" },
  Games: { emoji: "🎮", tint: "#8b5cf6" },
  Mercado: { emoji: "🛒", tint: "#22c55e" },
  Academia: { emoji: "💪", tint: "#ef4444" },
  Saúde: { emoji: "🩺", tint: "#14b8a6" },
  Esportes: { emoji: "⚽", tint: "#f59e0b" },
  Bebê: { emoji: "🍼", tint: "#fb7185" },
  Pets: { emoji: "🐾", tint: "#d97706" },
  Automotivo: { emoji: "🚗", tint: "#64748b" },
  Outros: { emoji: "✨", tint: "#ff6a1a" },
};

export const ALL_CATEGORY_LOOK = { emoji: "🔥", tint: "#00d4aa" };

const KEYWORDS: Record<Exclude<Category, "Outros">, string[]> = {
  Casa: [
    "air fryer",
    "panela",
    "geladeira",
    "sofá",
    "cama",
    "travesseiro",
    "liquidificador",
    "cafeteira",
    "ventilador",
    "aspirador",
    "fogão",
    "toalha",
    "organizador",
  ],
  Beleza: [
    "perfume",
    "maquiagem",
    "gloss",
    "shampoo",
    "creme",
    "skincare",
    "batom",
    "base",
    "protetor solar",
    "escova",
  ],
  Moda: [
    "cueca",
    "camiseta",
    "calça",
    "tênis",
    "sapato",
    "vestido",
    "bolsa",
    "relógio",
    "óculos",
    "jaqueta",
    "meia",
  ],
  Eletrônicos: [
    "tv",
    "smart tv",
    "fone",
    "headphone",
    "caixa de som",
    "carregador",
    "smartwatch",
    "drone",
  ],
  Celulares: ["iphone", "samsung", "xiaomi", "motorola", "celular", "smartphone", "capinha"],
  Informática: ["notebook", "mouse", "teclado", "monitor", "ssd", "pendrive", "webcam", "impressora"],
  Games: ["playstation", "xbox", "nintendo", "controle", "jogo", "console"],
  Mercado: ["café", "chocolate", "arroz", "feijão", "óleo", "leite", "biscoito", "snack"],
  Academia: [
    "creatina",
    "whey",
    "pre treino",
    "pré treino",
    "pre-treino",
    "bcaa",
    "glutamina",
    "hipercalórico",
    "hipercalorico",
    "suplemento",
    "halter",
    "anilha",
    "barra w",
    "corda naval",
    "luva de academia",
    "cinta abdominal",
    "coqueteleira",
    "academia",
  ],
  Saúde: ["vitamina", "colágeno", "termômetro", "máscara", "álcool", "ômega"],
  Esportes: ["yoga", "bicicleta", "bola", "futebol", "natação", "corrida"],
  Bebê: ["fralda", "mamadeira", "carrinho de bebê", "berço", "lenço umedecido"],
  Pets: ["ração", "cachorro", "gato", "pet", "areia sanitária"],
  Automotivo: ["pneu", "óleo motor", "som automotivo", "capa de banco", "carro"],
};

export function isCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value);
}

export function guessCategory(title: string): Category {
  return guessCategories(title)[0] || "Outros";
}

export function guessCategories(title: string): Category[] {
  const text = title.toLowerCase();
  const found = (Object.entries(KEYWORDS) as [Exclude<Category, "Outros">, string[]][])
    .filter(([, words]) => words.some((word) => text.includes(word)))
    .map(([category]) => category);
  return found.length ? found : ["Outros"];
}

export function normalizeCategory(value?: string, title = ""): Category {
  return normalizeCategories(value, title)[0];
}

export function normalizeCategories(value?: string | string[], title = ""): Category[] {
  const list = Array.isArray(value) ? value : value ? [value] : [];
  const cleaned = [...new Set(list.map((item) => item.trim()).filter((item) => isCategory(item)))] as Category[];
  if (cleaned.length) return cleaned;
  return guessCategories(title);
}

export function dealCategories(deal: { categories?: string[]; category?: string; title?: string }) {
  return normalizeCategories(deal.categories?.length ? deal.categories : deal.category, deal.title || "");
}
