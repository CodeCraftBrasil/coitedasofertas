import Image from "next/image";
import Link from "next/link";
import { discountPercent, formatBRL, timeAgo } from "@/lib/format";
import type { Deal } from "@/lib/types";

export function RelatedCard({ deal }: { deal: Deal }) {
  const discount = discountPercent(deal.price, deal.originalPrice);

  return (
    <Link href={`/promo/${deal.id}`} className="card-glow block overflow-hidden rounded-2xl border-2 border-gold/30 bg-card">
      <div className="relative aspect-square bg-white">
        {deal.thumbnail ? (
          <Image src={deal.thumbnail} alt={deal.title} fill className="object-contain p-3" sizes="250px" />
        ) : null}
        {discount ? (
          <span className="absolute left-2 top-2 rounded-full bg-chili px-2 py-0.5 text-xs font-bold text-white">
            -{discount}%
          </span>
        ) : null}
      </div>
      <div className="p-3">
        <p className="text-xs font-semibold text-sunset">
          {deal.store} · {timeAgo(deal.createdAt)}
        </p>
        <h3 className="mt-1 line-clamp-2 text-sm font-bold text-ink">{deal.title}</h3>
        <div className="mt-2">
          {deal.originalPrice ? (
            <p className="text-xs text-ink/40 line-through">{formatBRL(deal.originalPrice)}</p>
          ) : null}
          <p className="text-lg font-bold text-sunset">{formatBRL(deal.price)}</p>
        </div>
      </div>
    </Link>
  );
}
