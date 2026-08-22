"use client";

import { useMemo, useState } from "react";
import { CATEGORIES } from "@/lib/categories";
import { discountPercent } from "@/lib/format";
import { pickRelatedDeals } from "@/lib/related";
import type { Deal } from "@/lib/types";
import { CategoryChip } from "./CategoryChip";
import { DealCard } from "./DealCard";

const tabs = [
  { id: "recentes", label: "Recentes" },
  { id: "destaques", label: "Destaques" },
  { id: "quentes", label: "Quentes" },
] as const;

export function DealFeed({
  deals,
  query = "",
  initialCategory = "",
}: {
  deals: Deal[];
  query?: string;
  initialCategory?: string;
}) {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("recentes");
  const [category, setCategory] = useState(initialCategory);
  const [openId, setOpenId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = deals;

    if (category) {
      list = list.filter((deal) => (deal.categories?.length ? deal.categories : [deal.category]).includes(category));
    }
    if (q) {
      list = list.filter((deal) => {
        const cats = (deal.categories?.length ? deal.categories : [deal.category]).join(" ").toLowerCase();
        return (
          deal.title.toLowerCase().includes(q) ||
          deal.store.toLowerCase().includes(q) ||
          cats.includes(q)
        );
      });
    }
    if (tab === "destaques") list = list.filter((deal) => deal.featured);
    if (tab === "quentes") {
      list = [...list].sort((a, b) => {
        const da = discountPercent(a.price, a.originalPrice) ?? 0;
        const db = discountPercent(b.price, b.originalPrice) ?? 0;
        return db + b.clicks - (da + a.clicks);
      });
    }
    return list;
  }, [deals, query, tab, category]);

  return (
    <section id="ofertas">
      <div className="mb-4 flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`chip rounded-full px-4 py-1.5 text-sm font-bold ${
              tab === item.id ? "chip-active bg-sunset text-white" : "border-2 border-ink/15 bg-white text-ink"
            }`}
            style={{ "--chip": "#ff6a1a" } as React.CSSProperties}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="chip-row mb-5 flex gap-2 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-wrap">
        <CategoryChip label="Todas" active={!category} onClick={() => setCategory("")} />
        {CATEGORIES.map((item) => (
          <CategoryChip key={item} label={item} active={category === item} onClick={() => setCategory(item)} />
        ))}
      </div>

      <div className="mb-4 flex items-end justify-between">
        <h2 className="text-xl font-bold text-ink">
          {category ? `Promoções de ${category}` : "Promoções caçadas pelo Coiote"}
        </h2>
        <p className="text-sm font-semibold text-sunset">{filtered.length} ofertas</p>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-sunset/40 bg-white px-6 py-12 text-center text-ink/60">
          {query || category
            ? "Nenhuma oferta nessa categoria."
            : "Ainda não tem caçada por aqui. O Coiote já já traz umas ofertas."}
        </div>
      ) : (
        <div key={`${tab}-${category}-${query}`} className="deal-list space-y-3">
          {filtered.map((deal) => (
            <DealCard
              key={deal.id}
              deal={deal}
              related={pickRelatedDeals(deals, deal.id)}
              open={openId === deal.id}
              onToggle={() => setOpenId((current) => (current === deal.id ? null : deal.id))}
            />
          ))}
        </div>
      )}
    </section>
  );
}
