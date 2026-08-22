import Image from "next/image";
import Link from "next/link";
import { discountPercent, formatBRL, timeAgo } from "@/lib/format";
import type { Deal } from "@/lib/types";
import { RelatedSection } from "./RelatedSection";

export function DealCard({
  deal,
  related,
  open,
  onToggle,
}: {
  deal: Deal;
  related: Deal[];
  open: boolean;
  onToggle: () => void;
}) {
  const discount = discountPercent(deal.price, deal.originalPrice);
  const expired = deal.status !== "active";
  const cats = deal.categories?.length ? deal.categories : [deal.category];

  return (
    <article className="card-glow overflow-hidden rounded-2xl border-2 border-gold/30 bg-card transition">
      <div className="flex">
        <button type="button" onClick={onToggle} className="flex min-w-0 flex-1 gap-4 p-4 text-left">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border-2 border-gold/40 bg-white">
            {deal.thumbnail ? (
              <Image src={deal.thumbnail} alt={deal.title} fill className="object-contain p-1" sizes="96px" />
            ) : null}
            {discount ? (
              <span className="absolute left-1 top-1 rounded-full bg-chili px-1.5 py-0.5 text-[10px] font-bold text-white">
                -{discount}%
              </span>
            ) : null}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-sunset">
              {cats.join(" · ")} · {timeAgo(deal.createdAt)}
            </p>
            <h3 className={`mt-1 line-clamp-2 font-semibold ${expired ? "text-ink/40" : "text-ink"}`}>
              {deal.title}
            </h3>
            <div className="mt-2 flex flex-wrap items-end gap-2">
              {deal.originalPrice ? (
                <span className="text-xs text-ink/40 line-through">{formatBRL(deal.originalPrice)}</span>
              ) : null}
              <strong className="text-lg text-sunset">{formatBRL(deal.price)}</strong>
              {expired ? <span className="text-xs text-chili">Oferta encerrada</span> : null}
            </div>
            <p className="mt-1 text-xs font-medium text-ink/50">Vendido por {deal.store}</p>
          </div>
        </button>
        <Link
          href={`/promo/${deal.id}`}
          className="hidden shrink-0 self-center pr-4 text-sm font-bold text-teal sm:block"
        >
          Ver promoção
        </Link>
      </div>
      {open ? <RelatedSection deals={related} compact /> : null}
    </article>
  );
}
