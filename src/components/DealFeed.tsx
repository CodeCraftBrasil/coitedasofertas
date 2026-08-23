"use client";

import { useEffect, useMemo, useState } from "react";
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

const PAGE_SIZES = [10, 25, 50, 100] as const;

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
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZES)[number]>(10);
  const [page, setPage] = useState(1);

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

  useEffect(() => {
    setPage(1);
    setOpenId(null);
  }, [query]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const pageNumbers = (() => {
    if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1);
    const start = Math.min(Math.max(1, currentPage - 2), Math.max(1, pageCount - 4));
    const end = Math.min(pageCount, start + 4);
    const numbers: number[] = [];
    if (start > 1) numbers.push(1);
    for (let number = start; number <= end; number += 1) numbers.push(number);
    if (end < pageCount) numbers.push(pageCount);
    return [...new Set(numbers)];
  })();

  function changeCategory(next: string) {
    setCategory(next);
    setPage(1);
    setOpenId(null);
  }

  function changeTab(next: (typeof tabs)[number]["id"]) {
    setTab(next);
    setPage(1);
    setOpenId(null);
  }

  function changePageSize(next: (typeof PAGE_SIZES)[number]) {
    setPageSize(next);
    setPage(1);
    setOpenId(null);
  }

  return (
    <section id="ofertas">
      <div className="mb-4 flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => changeTab(item.id)}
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
        <CategoryChip label="Todas" active={!category} onClick={() => changeCategory("")} />
        {CATEGORIES.map((item) => (
          <CategoryChip key={item} label={item} active={category === item} onClick={() => changeCategory(item)} />
        ))}
      </div>

      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-xl font-bold text-ink">
          {category ? `Promoções de ${category}` : "Promoções caçadas pelo Coiote"}
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm font-semibold text-ink/70">
            Ver
            <select
              value={pageSize}
              onChange={(event) => changePageSize(Number(event.target.value) as (typeof PAGE_SIZES)[number])}
              className="rounded-full border-2 border-ink/15 bg-white px-3 py-1 font-bold text-ink"
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
            por página
          </label>
          <p className="text-sm font-semibold text-sunset">{filtered.length} ofertas</p>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-sunset/40 bg-white px-6 py-12 text-center text-ink/60">
          {query || category
            ? "Nenhuma oferta nessa categoria."
            : "Ainda não tem caçada por aqui. O Coiote já já traz umas ofertas."}
        </div>
      ) : (
        <>
          <div key={`${tab}-${category}-${query}-${pageSize}-${currentPage}`} className="deal-list space-y-3">
            {visible.map((deal) => (
              <DealCard
                key={deal.id}
                deal={deal}
                related={pickRelatedDeals(deals, deal.id)}
                open={openId === deal.id}
                onToggle={() => setOpenId((current) => (current === deal.id ? null : deal.id))}
              />
            ))}
          </div>

          {pageCount > 1 ? (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-ink/55">
                Página {currentPage} de {pageCount}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  className="rounded-full border-2 border-ink/15 bg-white px-3 py-1.5 text-sm font-bold disabled:opacity-40"
                >
                  Anterior
                </button>
                {pageNumbers.map((number) => (
                  <button
                    key={number}
                    type="button"
                    onClick={() => setPage(number)}
                    className={`rounded-full px-3 py-1.5 text-sm font-bold ${
                      number === currentPage ? "bg-sunset text-white" : "border-2 border-ink/15 bg-white"
                    }`}
                  >
                    {number}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={currentPage >= pageCount}
                  onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
                  className="rounded-full border-2 border-ink/15 bg-white px-3 py-1.5 text-sm font-bold disabled:opacity-40"
                >
                  Próxima
                </button>
              </div>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
